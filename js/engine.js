;(function (root) {
  if (typeof module !== 'undefined') {
    require('../data/core.js')
    require('../data/manifest.js')
    require('./models.js')
    if (require('fs').existsSync(require('path').join(__dirname, 'v3.js'))) require('./v3.js')
  }
  function ensureChunk(id) {
    if (root.grids[id]) return true
    if (typeof require === 'function' && root.gridManifest?.[id]?.chunk) {
      require('../data/chunks/' + root.gridManifest[id].chunk + '.js')
      return !!root.grids[id]
    }
    return false
  }
  function loadAllChunks() {
    if (typeof require !== 'function' || !root.gridManifest) return
    const loaded = new Set()
    for (const meta of Object.values(root.gridManifest)) {
      if (!loaded.has(meta.chunk)) {
        require('../data/chunks/' + meta.chunk + '.js')
        loaded.add(meta.chunk)
      }
    }
  }
  // Fritsch–Carlson monotone cubic Hermite (PCHIP) interpolation with zero overshoot.
  function pchipSlope(xs, ys, k) {
    const n = xs.length
    if (k === 0) {
      const h0 = xs[1] - xs[0],
        h1 = xs[2] - xs[1]
      const d0 = (ys[1] - ys[0]) / h0,
        d1 = (ys[2] - ys[1]) / h1
      let m = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1)
      if (Math.sign(m) !== Math.sign(d0)) m = 0
      else if (Math.sign(d0) !== Math.sign(d1) && Math.abs(m) > Math.abs(3 * d0)) m = 3 * d0
      return m
    }
    if (k === n - 1) {
      const hn = xs[n - 1] - xs[n - 2],
        hnm1 = xs[n - 2] - xs[n - 3]
      const dn = (ys[n - 1] - ys[n - 2]) / hn,
        dnm1 = (ys[n - 2] - ys[n - 3]) / hnm1
      let m = ((2 * hn + hnm1) * dn - hn * dnm1) / (hn + hnm1)
      if (Math.sign(m) !== Math.sign(dn)) m = 0
      else if (Math.sign(dn) !== Math.sign(dnm1) && Math.abs(m) > Math.abs(3 * dn)) m = 3 * dn
      return m
    }
    const hm = xs[k] - xs[k - 1],
      hp = xs[k + 1] - xs[k]
    const dm = (ys[k] - ys[k - 1]) / hm,
      dp = (ys[k + 1] - ys[k]) / hp
    if (dm * dp <= 0) return 0
    const w1 = 2 * hp + hm,
      w2 = hp + 2 * hm
    return (w1 + w2) / (w1 / dm + w2 / dp)
  }
  function pchip1D(xs, ys, x) {
    const n = xs.length
    if (!Number.isFinite(x) || x < xs[0] || x > xs[n - 1]) throw new RangeError('Outside table')
    const i = xs.findIndex((v) => v >= x)
    if (xs[i] === x) return ys[i]
    if (n < 3 || !Number.isFinite(ys[i - 1]) || !Number.isFinite(ys[i])) {
      const w = (x - xs[i - 1]) / (xs[i] - xs[i - 1])
      return (1 - w) * ys[i - 1] + w * ys[i]
    }
    // Check immediate stencil needed for Fritsch–Carlson tangents on [i-1, i]
    const lo = Math.max(0, i - 2),
      hi = Math.min(n - 1, i + 1)
    for (let k = lo; k <= hi; k++) {
      if (!Number.isFinite(ys[k])) {
        const w = (x - xs[i - 1]) / (xs[i] - xs[i - 1])
        return (1 - w) * ys[i - 1] + w * ys[i]
      }
    }
    const m0 = pchipSlope(xs, ys, i - 1)
    const m1 = pchipSlope(xs, ys, i)
    const h = xs[i] - xs[i - 1],
      t = (x - xs[i - 1]) / h
    const t2 = t * t,
      t3 = t2 * t
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i - 1] +
      (t3 - 2 * t2 + t) * h * m0 +
      (-2 * t3 + 3 * t2) * ys[i] +
      (t3 - t2) * h * m1
    )
  }
  function pchip2D(xs, ys, getVal, x, y, logX = false, logY = false) {
    const nx = xs.length,
      ny = ys.length
    const ix = xs.findIndex((v) => v >= x)
    const iy = ys.findIndex((v) => v >= y)
    const xT = logX ? xs.map(Math.log) : xs
    const yT = logY ? ys.map(Math.log) : ys
    const qx = logX ? Math.log(x) : x
    const qy = logY ? Math.log(y) : y
    const rowLo = ix === 0 ? 0 : Math.max(0, ix - 2),
      rowHi = ix === 0 ? 0 : Math.min(nx - 1, ix + 1)
    const colLo = iy === 0 ? 0 : Math.max(0, iy - 2),
      colHi = iy === 0 ? 0 : Math.min(ny - 1, iy + 1)
    const subY = yT.slice(colLo, colHi + 1)
    const rowVals = []
    for (let r = rowLo; r <= rowHi; r++) {
      const vals = []
      for (let c = colLo; c <= colHi; c++) {
        const v = getVal(r, c)
        if (!Number.isFinite(v)) return null
        vals.push(v)
      }
      rowVals.push(iy === 0 ? vals[0] : pchip1D(subY, vals, qy))
    }
    if (ix === 0) return rowVals[0]
    return pchip1D(xT.slice(rowLo, rowHi + 1), rowVals, qx)
  }
  function lookup(id, inputs, options = {}) {
    ensureChunk(id)
    const grid = root.grids[id]
    if (!grid || Object.keys(grid.axes).length !== Object.keys(inputs).length)
      throw new RangeError('Wrong inputs')
    if (grid.categories) {
      const k = Object.keys(grid.axes)[0],
        i = inputs[k]
      if (!Number.isInteger(i) || i < 0 || i >= grid.rows.length) throw Error('Choose a listed item')
      return {
        method: 'Exact match',
        points: [{ i, weight: 1, coords: inputs }],
        values: Object.fromEntries(grid.cols.map((c, j) => [c, grid.rows[i][j]])),
      }
    }
    let points = [{ i: 0, weight: 1, coords: {} }]
    for (const [key, axis] of Object.entries(grid.axes)) {
      const neighbors = bracket(axis, inputs[key], grid.logAxes?.includes(key))
      points = points.flatMap((p) =>
        neighbors.map(([i, weight]) => ({
          i: p.i * axis.length + i,
          weight: weight * p.weight,
          coords: { ...p.coords, [key]: axis[i] },
        })),
      )
    }
    if (grid.evaluate) {
      const numbers = grid.evaluate(inputs)
      if (numbers.every((v) => !Number.isFinite(v)))
        throw new RangeError('Outside the physical domain of this model.')
      const values = Object.fromEntries(
        grid.cols.map((k, i) => [k, Number.isFinite(numbers[i]) ? numbers[i] : null]),
      )
      return { method: 'Direct equation', values, points, direct: true }
    }
    const base = result(grid, points, inputs)
    if (options.mode !== 'pchip' || points.length === 1) return base
    const axisEntries = Object.entries(grid.axes)
    const values = { ...base.values }
    let usedPchip = false
    if (axisEntries.length === 1) {
      const [k, ax] = axisEntries[0]
      const logX = !!grid.logAxes?.includes(k)
      const xT = logX ? ax.map(Math.log) : ax
      const qx = logX ? Math.log(inputs[k]) : inputs[k]
      const ix = ax.findIndex((v) => v >= inputs[k])
      const lo = Math.max(0, ix - 2),
        hi = Math.min(ax.length - 1, ix + 1)
      const subX = xT.slice(lo, hi + 1)
      grid.cols.forEach((col, j) => {
        const subY = []
        for (let r = lo; r <= hi; r++) subY.push(grid.rows[r][j])
        if (subY.every(Number.isFinite)) {
          values[col] = pchip1D(subX, subY, qx)
          usedPchip = true
        }
      })
    } else if (axisEntries.length === 2) {
      const [[kx, xs], [ky, ys]] = axisEntries
      const ny = ys.length
      const logX = !!grid.logAxes?.includes(kx),
        logY = !!grid.logAxes?.includes(ky)
      grid.cols.forEach((col, j) => {
        const v = pchip2D(
          xs,
          ys,
          (r, c) => grid.rows[r * ny + c][j],
          inputs[kx],
          inputs[ky],
          logX,
          logY,
        )
        if (v !== null && Number.isFinite(v)) {
          values[col] = v
          usedPchip = true
        }
      })
    }
    if (grid.cols.includes('prig') && grid.cols.includes('sig') && Number.isFinite(inputs.T)) {
      values.prig = Math.exp(values.sig / 8.31446261815324)
      values.vrig = (inputs.T + 273.15) / 298.15 / values.prig
    }
    return {
      ...base,
      values,
      linearValues: base.values,
      method: usedPchip
        ? axisEntries.length === 2
          ? 'Bicubic (Tensor-PCHIP)'
          : 'Monotone cubic (PCHIP)'
        : base.method,
    }
  }
  function bracket(axis, x, logarithmic) {
    if (!Number.isFinite(x) || x < axis[0] || x > axis.at(-1)) throw new RangeError('Outside table')
    const i = axis.findIndex((n) => n >= x)
    if (axis[i] === x) return [[i, 1]]
    const w = logarithmic
      ? Math.log(x / axis[i - 1]) / Math.log(axis[i] / axis[i - 1])
      : (x - axis[i - 1]) / (axis[i] - axis[i - 1])
    return [
      [i - 1, 1 - w],
      [i, w],
    ]
  }
  function result(grid, points, inputs = {}) {
    const values = Object.fromEntries(
      grid.cols.map((key, j) => [
        key,
        points.reduce((sum, p) => sum + p.weight * grid.rows[p.i][j], 0),
      ]),
    )
    if (grid.cols.includes('prig') && grid.cols.includes('sig') && Number.isFinite(inputs.T)) {
      values.prig = Math.exp(values.sig / 8.31446261815324)
      values.vrig = (inputs.T + 273.15) / 298.15 / values.prig
    }
    const method = { 1: 'Exact match', 2: 'Linear interpolation', 4: 'Bilinear interpolation' }[
      points.length
    ]
    const logAxes = (grid.logAxes || []).filter((k) => new Set(points.map((p) => p.coords[k])).size > 1)
    return { method: logAxes.length ? 'Log-axis interpolation' : method, values, points, logAxes }
  }
  const units = [
    { '°C': [1, 0], K: [1, -273.15], '°F': [5 / 9, -160 / 9] },
    { 'Δ°C': [1, 0], 'ΔK': [1, 0], 'Δ°F': [5 / 9, 0] },
    {
      kPa: [1, 0],
      bar: [100, 0],
      MPa: [1000, 0],
      Pa: [0.001, 0],
      atm: [101.325, 0],
      psi: [6.894757293168, 0],
    },
    { '%': [1, 0], fraction: [100, 0] },
    { m: [1, 0], cm: [0.01, 0], mm: [0.001, 0], ft: [0.3048, 0], in: [0.0254, 0] },
    { 'mPa·s': [1, 0], cP: [1, 0], 'Pa·s': [1000, 0], 'lbm/(ft·s)': [1488.16394357, 0] },
    { 'kJ/kg': [1, 0], 'J/kg': [0.001, 0], 'Btu/lbm': [2.326, 0] },
    { 'W/(m²·K)': [1, 0], 'Btu/(h·ft²·°F)': [5.67826334, 0] },
    { 'W/(m·K)': [1, 0], 'Btu/(h·ft·°F)': [1.73073467, 0] },
    { 'm/s': [1, 0], 'ft/s': [0.3048, 0] },
  ]
  function convert(n, from, to) {
    const group = units.find((g) => Object.hasOwn(g, from) && Object.hasOwn(g, to))
    if (!Number.isFinite(n) || !group) throw new RangeError('Invalid unit conversion')
    const [a, b] = group[from],
      [c, d] = group[to]
    return Number(((n * a + b - d) / c).toPrecision(14))
  }
  // Unit written at the end of a column header, such as "T (K)" or "P [bar]". Null when there is none.
  function unitFromHeader(header, baseUnit) {
    const group = units.find((g) => Object.hasOwn(g, baseUnit))
    if (!group) return null
    const simplify = (text) => String(text).replace(/[\s°Δ]|deg/gi, '').toLowerCase()
    const name = simplify(header)
    const written = (unit) => name.endsWith(`(${simplify(unit)})`) || name.endsWith(`[${simplify(unit)}]`)
    return Object.keys(group).find(written) ?? null
  }
  // Search each continuous interval separately. Never interpolate a root across a phase jump.
  function inverse(id, axis, output, target, fixed) {
    ensureChunk(id)
    const g = root.grids[id],
      samples = g.axes[axis]
    if (!samples || !g.cols.includes(output) || !Number.isFinite(target) || g.categories)
      throw Error('Choose a numeric axis and property.')
    function residual(x) {
      try {
        const y = lookup(id, { ...fixed, [axis]: x }).values[output]
        return y === null ? NaN : y - target
      } catch {
        return NaN
      }
    }
    const roots = []
    let a = samples[0],
      fa = residual(a)
    for (let i = 0; i < samples.length; i++) {
      const b = samples[i],
        fb = i ? residual(b) : fa
      if (i && fa === 0 && fb === 0)
        throw Error('Non-unique solution over an interval. Choose a different property.')
      if (fb === 0) roots.push(b)
      else if (fa * fb < 0) {
        let l = a,
          h = b
        for (let j = 0; j < 65; j++) {
          const mid = (l + h) / 2,
            v = residual(mid)
          if (!Number.isFinite(v)) break
          if (v * fa > 0) l = mid
          else h = mid
        }
        const x = (l + h) / 2
        if (absResidual(residual(x), target)) roots.push(x)
      }
      a = b
      fa = fb
    }
    return roots
  }
  function absResidual(delta, target) {
    return Math.abs(delta) <= 1e-8 * Math.max(Math.abs(target), 1e-9)
  }
  function parseNumber(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? val : NaN
    if (val === null || val === undefined) return NaN
    const v = String(val)
      .trim()
      .replace(/[۰-۹٠-٩]/g, (d) => d.charCodeAt(0) & 15)
      .replace('٫', '.')
      .replace('−', '-')
    return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(v) ? Number(v) : NaN
  }
  function detectDelimiter(sampleLine) {
    let tabs = 0,
      commas = 0,
      semis = 0,
      inQ = false
    for (let i = 0; i < sampleLine.length; i++) {
      const ch = sampleLine[i]
      if (ch === '"') inQ = !inQ
      else if (!inQ) {
        if (ch === '\t') tabs++
        else if (ch === ',') commas++
        else if (ch === ';') semis++
      }
    }
    if (tabs > 0 && tabs >= commas && tabs >= semis) return '\t'
    return semis > commas ? ';' : ','
  }
  function parseDelimited(text) {
    const src = String(text || '').replace(/^\uFEFF/, '')
    const firstLine = src.split(/\r?\n/).find((l) => l.trim().length > 0) || ''
    const delimiter = detectDelimiter(firstLine)
    const rows = []
    let row = [],
      cell = '',
      inQ = false
    for (let i = 0; i < src.length; i++) {
      const ch = src[i]
      if (inQ) {
        if (ch === '"' && src[i + 1] === '"') {
          cell += '"'
          i++
        } else if (ch === '"') {
          inQ = false
        } else {
          cell += ch
        }
      } else if (ch === '"') {
        inQ = true
      } else if (ch === delimiter) {
        row.push(cell.trim())
        cell = ''
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && src[i + 1] === '\n') i++
        row.push(cell.trim())
        if (row.some((c) => c !== '')) rows.push(row)
        row = []
        cell = ''
      } else {
        cell += ch
      }
    }
    row.push(cell.trim())
    if (row.some((c) => c !== '')) rows.push(row)
    return { rows, delimiter }
  }
  function unescapeXml(s) {
    return String(s)
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, '&')
      .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
      .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
  }
  function escapeXml(s) {
    return String(s)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
  }
  function colIndexFromRef(ref) {
    const m = /^([A-Z]+)/i.exec(ref)
    if (!m) return -1
    let idx = 0
    for (const ch of m[1].toUpperCase()) idx = idx * 26 + (ch.charCodeAt(0) - 64)
    return idx - 1
  }
  function colLetters(n) {
    let s = '',
      k = n + 1
    while (k > 0) {
      const rem = (k - 1) % 26
      s = String.fromCharCode(65 + rem) + s
      k = Math.floor((k - 1) / 26)
    }
    return s
  }
  async function decompressRaw(compBytes) {
    if (typeof require === 'function' && typeof module !== 'undefined') {
      return new Uint8Array(require('zlib').inflateRawSync(compBytes))
    }
    if (typeof DecompressionStream !== 'undefined') {
      const ds = new DecompressionStream('deflate-raw')
      const writer = ds.writable.getWriter()
      writer.write(compBytes)
      writer.close()
      return new Uint8Array(await new Response(ds.readable).arrayBuffer())
    }
    throw Error('Deflate decompression is not supported in this browser.')
  }
  async function parseXlsx(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer)
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    const dec = new TextDecoder('utf-8')
    let eocd = -1
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i
        break
      }
    }
    if (eocd === -1) throw Error('Invalid .xlsx archive.')
    const total = view.getUint16(eocd + 10, true)
    let off = view.getUint32(eocd + 16, true)
    const entries = {}
    for (let k = 0; k < total; k++) {
      if (view.getUint32(off, true) !== 0x02014b50) break
      const method = view.getUint16(off + 10, true)
      const compSize = view.getUint32(off + 20, true)
      const nameLen = view.getUint16(off + 28, true)
      const extraLen = view.getUint16(off + 30, true)
      const commentLen = view.getUint16(off + 32, true)
      const localOff = view.getUint32(off + 42, true)
      const name = dec.decode(bytes.subarray(off + 46, off + 46 + nameLen))
      entries[name] = { method, compSize, localOff }
      off += 46 + nameLen + extraLen + commentLen
    }
    async function readEntry(name) {
      const e = entries[name]
      if (!e) return null
      if (view.getUint32(e.localOff, true) !== 0x04034b50) throw Error('Corrupt ZIP entry: ' + name)
      const lName = view.getUint16(e.localOff + 26, true)
      const lExtra = view.getUint16(e.localOff + 28, true)
      const start = e.localOff + 30 + lName + lExtra
      const comp = bytes.subarray(start, start + e.compSize)
      if (e.method === 0) return dec.decode(comp)
      if (e.method === 8) return dec.decode(await decompressRaw(comp))
      throw Error('Unsupported ZIP compression method: ' + e.method)
    }
    const sheetName =
      entries['xl/worksheets/sheet1.xml']
        ? 'xl/worksheets/sheet1.xml'
        : Object.keys(entries)
            .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(n))
            .sort()[0]
    if (!sheetName) throw Error('No worksheet found inside .xlsx file.')
    const sstXml = await readEntry('xl/sharedStrings.xml')
    const shared = []
    if (sstXml) {
      for (const m of sstXml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)) {
        let str = ''
        for (const t of m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) str += unescapeXml(t[1])
        shared.push(str)
      }
    }
    const sheetXml = await readEntry(sheetName)
    const rows = []
    for (const rm of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
      const row = []
      let col = -1
      for (const cm of rm[1].matchAll(/<c\b([^>]*)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = cm[1]
        const body = cm[2] || ''
        const rAttr = /\br="([^"]+)"/.exec(attrs)
        const idx = rAttr ? colIndexFromRef(rAttr[1]) : -1
        col = idx >= 0 ? idx : col + 1
        while (row.length < col) row.push('')
        const tAttr = /\bt="([^"]+)"/.exec(attrs)
        const type = tAttr ? tAttr[1] : ''
        let val = ''
        if (type === 's') {
          const vm = /<v>(\d+)<\/v>/.exec(body)
          val = vm ? (shared[Number(vm[1])] ?? '') : ''
        } else if (type === 'inlineStr') {
          for (const tm of body.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) val += unescapeXml(tm[1])
        } else {
          const vm = /<v>([\s\S]*?)<\/v>/.exec(body)
          val = vm ? unescapeXml(vm[1]) : ''
        }
        row[col] = val.trim()
      }
      if (row.some((c) => c !== '')) rows.push(row)
    }
    return { rows }
  }
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256)
    for (let i = 0; i < 256; i++) {
      let c = i
      for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[i] = c >>> 0
    }
    return t
  })()
  function crc32(bytes) {
    let c = 0xffffffff
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  function buildXlsx(sheetTitle, headers, dataRows) {
    const safeTitle = escapeXml(String(sheetTitle || 'ChemTables').replace(/[\\/*?:[\]]/g, '').slice(0, 31) || 'Results')
    const allRows = [headers, ...dataRows]
    const rowXml = allRows
      .map((r, ri) => {
        const cells = r
          .map((v, ci) => {
            const ref = colLetters(ci) + (ri + 1)
            if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}"><v>${v}</v></c>`
            if (v === null || v === undefined || v === '') return ''
            return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(v)}</t></is></c>`
          })
          .filter(Boolean)
          .join('')
        return `<row r="${ri + 1}">${cells}</row>`
      })
      .join('')
    const sheetXml =
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<sheetData>' +
      rowXml +
      '</sheetData></worksheet>'
    const enc = new TextEncoder()
    const files = [
      [
        '[Content_Types].xml',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
          '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
          '<Default Extension="xml" ContentType="application/xml"/>' +
          '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
          '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
          '</Types>',
      ],
      [
        '_rels/.rels',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
          '</Relationships>',
      ],
      [
        'xl/workbook.xml',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
          `<sheets><sheet name="${safeTitle}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
      ],
      [
        'xl/_rels/workbook.xml.rels',
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
          '</Relationships>',
      ],
      ['xl/worksheets/sheet1.xml', sheetXml],
    ].map(([name, body]) => ({ nameBytes: enc.encode(name), data: enc.encode(body) }))
    const locals = [],
      centrals = []
    let offset = 0
    for (const f of files) {
      const crc = crc32(f.data)
      const len = f.data.length
      const nLen = f.nameBytes.length
      const lh = new Uint8Array(30 + nLen)
      const lv = new DataView(lh.buffer)
      lv.setUint32(0, 0x04034b50, true)
      lv.setUint16(4, 20, true)
      lv.setUint16(8, 0, true)
      lv.setUint32(14, crc, true)
      lv.setUint32(18, len, true)
      lv.setUint32(22, len, true)
      lv.setUint16(26, nLen, true)
      lh.set(f.nameBytes, 30)
      locals.push(lh, f.data)
      const cd = new Uint8Array(46 + nLen)
      const cv = new DataView(cd.buffer)
      cv.setUint32(0, 0x02014b50, true)
      cv.setUint16(4, 20, true)
      cv.setUint16(6, 20, true)
      cv.setUint32(16, crc, true)
      cv.setUint32(20, len, true)
      cv.setUint32(24, len, true)
      cv.setUint16(28, nLen, true)
      cv.setUint32(42, offset, true)
      cd.set(f.nameBytes, 46)
      centrals.push(cd)
      offset += lh.length + len
    }
    const cdSize = centrals.reduce((s, c) => s + c.length, 0)
    const eocd = new Uint8Array(22)
    const ev = new DataView(eocd.buffer)
    ev.setUint32(0, 0x06054b50, true)
    ev.setUint16(8, files.length, true)
    ev.setUint16(10, files.length, true)
    ev.setUint32(12, cdSize, true)
    ev.setUint32(16, offset, true)
    const totalLen = offset + cdSize + 22
    const out = new Uint8Array(totalLen)
    let pos = 0
    for (const part of [...locals, ...centrals, eocd]) {
      out.set(part, pos)
      pos += part.length
    }
    return out
  }
  function runBatch(id, rows, options = {}) {
    ensureChunk(id)
    const grid = root.grids[id]
    if (!grid) throw Error('Unknown table: ' + id)
    if (!Array.isArray(rows) || !rows.length) throw Error('No data rows found.')
    const axes = Object.keys(grid.axes)
    const hasHeader = options.hasHeader !== false
    const maxRows = options.maxRows || 10000
    const colMap = options.colMap || Object.fromEntries(axes.map((k, i) => [k, i]))
    const unitMap = options.unitMap || {}
    const baseUnits = options.baseUnits || {}
    const maxCol = Math.max(
      ...rows.map((r) => r.length),
      ...Object.values(colMap).map((i) => i + 1),
    )
    const rawHeaders = hasHeader
      ? rows[0].slice()
      : Array.from({ length: maxCol }, (_, i) => 'Column ' + (i + 1))
    while (rawHeaders.length < maxCol) rawHeaders.push('Column ' + (rawHeaders.length + 1))
    const dataRows = hasHeader ? rows.slice(1) : rows.slice()
    if (!dataRows.length) throw Error('Include at least one data row.')
    if (dataRows.length > maxRows) throw Error(`Maximum ${maxRows.toLocaleString()} rows per batch.`)
    const results = []
    let okCount = 0,
      errCount = 0
    for (let idx = 0; idx < dataRows.length; idx++) {
      const raw = dataRows[idx]
      const padded = raw.slice()
      while (padded.length < rawHeaders.length) padded.push('')
      try {
        const args = {}
        if (grid.categories) {
          const k = axes[0]
          const ci = colMap[k] ?? 0
          const cell = String(padded[ci] ?? '').trim()
          if (!cell) throw Error('Missing selection value.')
          let catIdx = grid.categories.findIndex((c) => c.toLowerCase() === cell.toLowerCase())
          if (catIdx === -1) {
            const n = parseNumber(cell)
            if (Number.isInteger(n) && n >= 0 && n < grid.categories.length) catIdx = n
          }
          if (catIdx === -1) {
            const q = cell.toLowerCase()
            const matches = grid.categories
              .map((c, j) => (c.toLowerCase().includes(q) ? j : -1))
              .filter((j) => j >= 0)
            if (matches.length === 1) catIdx = matches[0]
          }
          if (catIdx === -1) throw Error(`Unknown category "${cell}".`)
          args[k] = catIdx
        } else {
          for (const k of axes) {
            const ci = colMap[k]
            const axis = grid.axes[k]
            let x = parseNumber(padded[ci])
            if (!Number.isFinite(x)) throw Error(`Invalid number in column "${rawHeaders[ci] || k}".`)
            if (unitMap[k] && baseUnits[k] && unitMap[k] !== baseUnits[k]) {
              x = convert(x, unitMap[k], baseUnits[k])
            }
            const nearest = axis.find((v) => Math.abs(x - v) < 1e-12 * Math.max(1, Math.abs(v)))
            if (nearest !== undefined) x = nearest
            if (x < axis[0] || x > axis.at(-1))
              throw Error(`${k} = ${Number(x.toPrecision(6))} outside [${axis[0]}, ${axis.at(-1)}].`)
            args[k] = x
          }
        }
        const res = lookup(id, args)
        okCount++
        results.push({ rowNum: idx + 1, raw: padded, status: 'OK', method: res.method, values: res.values })
      } catch (e) {
        errCount++
        results.push({
          rowNum: idx + 1,
          raw: padded,
          status: e.message || 'Lookup failed',
          method: '',
          values: {},
        })
      }
    }
    return {
      headers: rawHeaders,
      outCols: grid.cols,
      results,
      okCount,
      errCount,
    }
  }
  function batchExportRows(batchResult, colMeta) {
    const outHeaders = batchResult.outCols.map((c) => {
      const m = colMeta?.[c]
      return m ? `${m[0]} (${m[2]})` : c
    })
    const headers = [...batchResult.headers, 'Status', 'Method', ...outHeaders]
    const rows = batchResult.results.map((r) => [
      ...r.raw,
      r.status,
      r.method,
      ...batchResult.outCols.map((c) => r.values[c] ?? ''),
    ])
    return { headers, rows }
  }
  function batchToCsv(batchResult, colMeta, sep = ',') {
    const { headers, rows } = batchExportRows(batchResult, colMeta)
    return [headers, ...rows]
      .map((row) =>
        row
          .map((v) => {
            const text = String(v ?? '')
            return text.includes(sep) || text.includes('"') || text.includes('\n')
              ? '"' + text.replaceAll('"', '""') + '"'
              : text
          })
          .join(sep),
      )
      .join('\r\n')
  }
  function batchToXlsx(sheetTitle, batchResult, colMeta) {
    const { headers, rows } = batchExportRows(batchResult, colMeta)
    return buildXlsx(sheetTitle, headers, rows)
  }
  let _catalogCache = null
  function loadCatalog() {
    if (root.tables && root.fields && root.subjects && root.sources) {
      return {
        tables: root.tables,
        fields: root.fields,
        subjects: root.subjects,
        sources: root.sources,
      }
    }
    if (_catalogCache) return _catalogCache
    if (typeof require === 'function' && typeof module !== 'undefined') {
      const fs = require('fs')
      const path = require('path')
      const src = ['catalog.js', 'release.js']
        .map((f) => fs.readFileSync(path.join(__dirname, f), 'utf8'))
        .join('\n')
      _catalogCache = new Function(
        'grids',
        'library',
        'v3',
        src + '\nreturn { tables, fields, subjects, sources }',
      )(root.grids, root.library, root.v3)
      return _catalogCache
    }
    return null
  }
  function makePermalink(id, inputs) {
    const base = 'https://ramtin-mirabedini.github.io/ChemTables/'
    const params = [`t=${encodeURIComponent(id)}`]
    for (const [k, v] of Object.entries(inputs)) {
      const val = typeof v === 'number' && Number.isFinite(v) ? Number(v.toPrecision(10)) : v
      params.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(val))}`)
    }
    return `${base}?${params.join('&')}`
  }
  function search(query, options = {}) {
    const cat = loadCatalog()
    if (!cat) return []
    const q = String(query || '')
      .trim()
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
    const tokens = q ? q.split(/\s+/).filter(Boolean) : []
    const subjectFilter = options.subject ? String(options.subject).toLowerCase() : ''
    const limit = Number.isInteger(options.limit) && options.limit > 0 ? options.limit : 10
    const matches = []
    for (const t of Object.values(cat.tables)) {
      if (t.hidden) continue
      const subj = cat.subjects[t.group]?.[0] || ''
      if (subjectFilter && !subj.toLowerCase().includes(subjectFilter)) continue
      const g = root.grids[t.id]
      const m = root.gridManifest?.[t.id]
      const cols = g?.cols || m?.cols || []
      const hay = [
        t.id,
        t.title,
        t.description,
        t.note || '',
        subj,
        ...cols.flatMap((c) => cat.fields[c] || []),
        ...(g?.categories || []),
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
      if (tokens.every((tok) => hay.includes(tok))) {
        const titleHit = q && t.title.toLowerCase().includes(q) ? 2 : t.id.toLowerCase() === q ? 3 : 0
        matches.push({
          score: titleHit,
          item: {
            id: t.id,
            title: t.title,
            subject: subj,
            mode: g?.evaluate ? 'direct' : g?.categories ? 'category' : 'grid',
            chunk: m?.chunk || (g?.evaluate ? null : 'core'),
            description: t.description,
            refs: (t.refs || []).map((r) => cat.sources[r]?.[0]).filter(Boolean),
          },
        })
      }
    }
    matches.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title))
    return matches.slice(0, limit).map((x) => x.item)
  }
  function validate(id, inputs = {}, options = {}) {
    ensureChunk(id)
    const grid = root.grids[id]
    const cat = loadCatalog()
    const errors = []
    const warnings = []
    const normalizedInputs = {}
    if (!grid) return { ok: false, errors: [`Unknown table "${id}".`], warnings, normalizedInputs }
    const axes = Object.keys(grid.axes)
    const unitMap = options.unitMap || {}
    for (const k of axes) {
      if (!Object.hasOwn(inputs, k)) {
        errors.push(`Missing required input "${k}".`)
        continue
      }
      if (grid.categories) {
        const raw = inputs[k]
        let idx = -1
        if (typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw < grid.categories.length) {
          idx = raw
        } else {
          const s = String(raw).trim().toLowerCase()
          idx = grid.categories.findIndex((c) => c.toLowerCase() === s)
        }
        if (idx === -1) errors.push(`Invalid category "${raw}" for "${k}".`)
        else normalizedInputs[k] = idx
      } else {
        let val = typeof inputs[k] === 'number' ? inputs[k] : parseNumber(inputs[k])
        if (!Number.isFinite(val)) {
          errors.push(`Input "${k}" must be a finite number.`)
          continue
        }
        const baseUnit = cat?.fields?.[k]?.[2]
        if (unitMap[k] && baseUnit && baseUnit !== '–' && unitMap[k] !== baseUnit) {
          try {
            val = convert(val, unitMap[k], baseUnit)
          } catch {
            errors.push(`Cannot convert "${k}" from "${unitMap[k]}" to "${baseUnit}".`)
            continue
          }
        }
        const ax = grid.axes[k]
        const nearest = ax.find((v) => Math.abs(val - v) < 1e-12 * Math.max(1, Math.abs(v)))
        if (nearest !== undefined) val = nearest
        if (val < ax[0] || val > ax.at(-1)) {
          errors.push(`Input "${k}" = ${val} is outside valid bounds [${ax[0]}, ${ax.at(-1)}].`)
          continue
        }
        normalizedInputs[k] = val
      }
    }
    const extra = Object.keys(inputs).filter((k) => !axes.includes(k))
    if (extra.length) warnings.push(`Ignored unexpected input(s): ${extra.join(', ')}.`)
    return { ok: errors.length === 0, errors, warnings, normalizedInputs }
  }
  function compute(id, inputs, options = {}) {
    const check = validate(id, inputs, options)
    if (!check.ok) throw new RangeError(check.errors.join(' '))
    const cat = loadCatalog()
    const baseId = !cat?.tables?.[id] && id.endsWith('P') && cat?.tables?.[id.slice(0, -1)] ? id.slice(0, -1) : id
    const t = cat?.tables?.[baseId]
    const res = lookup(id, check.normalizedInputs, { mode: options.mode || 'linear' })
    const grid = root.grids[id]
    const units = Object.fromEntries(grid.cols.map((c) => [c, cat?.fields?.[c]?.[2] || '–']))
    const citation = t ? (t.refs || []).map((r) => cat.sources[r]?.[0]).filter(Boolean) : []
    const warnings = [...check.warnings]
    if (grid.cols.some((c) => res.values[c] === null)) {
      warnings.push('One or more outputs are undefined or outside correlation bounds at this state.')
    }
    return {
      id,
      title: t?.title || id,
      subject: t ? cat.subjects[t.group]?.[0] || '' : '',
      method: res.method,
      inputs: check.normalizedInputs,
      values: res.values,
      units,
      bounds_status: warnings.length ? 'warning' : 'ok',
      warnings,
      citation,
      permalink: makePermalink(baseId, check.normalizedInputs),
    }
  }
  function inverseQuery(id, axis, output, target, fixed = {}) {
    ensureChunk(id)
    const cat = loadCatalog()
    const baseId = !cat?.tables?.[id] && id.endsWith('P') && cat?.tables?.[id.slice(0, -1)] ? id.slice(0, -1) : id
    const t = cat?.tables?.[baseId]
    const solutions = inverse(id, axis, output, target, fixed)
    const permalinkInputs = solutions.length ? { ...fixed, [axis]: solutions[0] } : fixed
    return {
      id,
      axis,
      output,
      target,
      fixed,
      solutions,
      unit: cat?.fields?.[axis]?.[2] || '–',
      citation: t ? (t.refs || []).map((r) => cat.sources[r]?.[0]).filter(Boolean) : [],
      permalink: makePermalink(baseId, permalinkInputs),
    }
  }
  root.chem = {
    lookup,
    lookupPchip: (id, inputs) => lookup(id, inputs, { mode: 'pchip' }),
    pchip1D,
    pchip2D,
    ensureChunk,
    loadAllChunks,
    search,
    validate,
    compute,
    inverseQuery,
    inverse,
    convert,
    unitFromHeader,
    units,
    parseNumber,
    parseDelimited,
    parseXlsx,
    buildXlsx,
    runBatch,
    batchToCsv,
    batchToXlsx,
  }
  if (typeof module !== 'undefined') module.exports = root.chem
})(globalThis)
