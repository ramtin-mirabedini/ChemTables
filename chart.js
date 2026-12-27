const palette = ['#079789', '#4a85d5', '#d48725', '#9562ce', '#db5671', '#4b9b41', '#827e6f', '#9a5b3c']
const compareTables = [
  'liquids',
  'gases',
  'solvents',
  'ntu',
  'reactors',
  'nusselt',
  'heisler',
  'kremser',
]
const families = {
  friction: [0, 0.0001, 0.001, 0.005, 0.01, 0.03, 0.05],
  humid: [10, 20, 40, 60, 80, 100],
  ntu: [0, 0.25, 0.5, 0.75, 1],
  wet: [0, 20, 40, 60, 80, 100],
}
const CURVE_SAMPLES = 300
const MIN_BREAK_PIXELS = 12
const BREAK_SEARCH_STEPS = 30
// Direct equations are also evaluated between the stored points, so their curves stay smooth.
function samplePoints(stored, logarithmic) {
  const steps = grid.evaluate ? Math.ceil(CURVE_SAMPLES / (stored.length - 1)) : 1
  return stored.flatMap((start, i) => {
    if (i === stored.length - 1) return [start]
    const end = stored[i + 1]
    return Array.from({ length: steps }, (_, j) =>
      logarithmic ? start * (end / start) ** (j / steps) : start + ((end - start) * j) / steps,
    )
  })
}
function drawChart(axisName, mode) {
  const out = $('#output'),
    id = current.id,
    axes = Object.keys(grid.axes)
  const x = axisName || axes[0],
    z = axes.find((a) => a !== x)
  const xs = grid.axes[x],
    min = xs[0],
    max = xs.at(-1),
    center = inputs[x]
  const compare = compareTables.includes(id) || current.compare
  const family = families[id] && x === axes[0]
  mode = mode || (compare ? 'compare' : family ? 'family' : 'single')
  if (mode === 'family' && !family) mode = 'single'
  const logX =
    unitName(x) !== '°C' &&
    ((min > 0 && (grid.logAxes?.includes(x) || max / min >= 100)) ||
      x === 'Re' ||
      x === 'Bi' ||
      x === 'lt' ||
      (x === 'P' && max / min > 100))
  const logY =
    property === 'f' ||
    property === 'ff' ||
    (id === 'heisler' && x === 'Fo') ||
    ['depriester', 'gpdc', 'dragShapes', 'pelletOrders', 'settling', 'henryPolar'].includes(id) ||
    (id === 'weiszHicks' && x === 'thiele') ||
    (id === 'eqConversion' && property === 'keq')
  const fixed = z ? fields[z][0] + ' = ' + quantity(z, inputs[z]) : ''
  const columns =
    mode === 'compare'
      ? [property, ...grid.cols.filter((k) => k !== property && unitName(k) === unitName(property))]
      : [property]
  const series =
    mode === 'family'
      ? [inputs[z], ...families[id].filter((n) => n !== inputs[z])].map((n) => ({
          k: property,
          n,
          label: fields[z][1] + ' = ' + quantity(z, n),
        }))
      : columns.map((k) => ({ k, n: inputs[z], label: fields[k][0] }))
  function valuesAt(t, n) {
    try {
      return chem.lookup(key, z ? { [x]: t, [z]: n } : { [x]: t }).values
    } catch {
      return {}
    }
  }
  const evalAt = (t, s) => valuesAt(t, s.n)[s.k] ?? null
  const points = samplePoints(xs, logX)
  const rowsByFixedValue = new Map()
  series.forEach((s, i) => {
    if (!rowsByFixedValue.has(s.n))
      rowsByFixedValue.set(s.n, points.map((t) => valuesAt(t, s.n)))
    s.color = palette[i % palette.length]
    s.data = rowsByFixedValue.get(s.n).map((values) => values[s.k] ?? null)
  })
  const ys = series.flatMap((s) => s.data).filter(Number.isFinite)
  if (!ys.length) ys.push(0, 1)
  const w = out.clientWidth,
    h = w < 530 ? 340 : 330,
    left = w < 530 ? 74 : 92,
    right = w - 30,
    top = 20,
    bottom = h - 55
  const x0 = logX ? Math.log10(min) : min,
    x1 = logX ? Math.log10(max) : max
  const X = (n) => left + (((logX ? Math.log10(n) : n) - x0) / (x1 - x0)) * (right - left)
  const lo = Math.min(...ys),
    hi = Math.max(...ys)
  const pad = (hi - lo) * 0.06 || Math.abs(lo) * 0.05 || 1
  const y0 = logY ? Math.log10(lo) - 0.02 : lo - pad,
    y1 = logY ? Math.log10(hi) + 0.02 : hi + pad
  const Y = (n) => bottom - (((logY ? Math.log10(n) : n) - y0) / (y1 - y0)) * (bottom - top)
  const tick = (n) =>
    Math.abs(n) < 1e-14
      ? '0'
      : Math.abs(n) >= 10000 || Math.abs(n) < 0.001
        ? Number(n.toPrecision(3)).toExponential()
        : fmt(n, 4)
  let lines = ''
  function ticks(start, end, log, count) {
    const raw = (end - start) / count
    const power = 10 ** Math.floor(Math.log10(raw))
    const step = power * [1, 2, 2.5, 5, 10].find((a) => a * power >= raw * 0.9)
    const result = []
    if (log && end - start > 0.6) {
      const stride = Math.max(1, Math.ceil((end - start) / count))
      const multipliers = (end - start) * 3 < count * 1.3 ? [1, 2, 5] : [1]
      for (let i = Math.floor(start); i <= end; i += stride) {
        for (const m of multipliers) {
          const t = m * 10 ** i
          if (t >= 10 ** start && t <= 10 ** end) result.push(t)
        }
      }
    } else {
      const first = Math.ceil(start / step - 1e-10) * step
      for (let i = 0; i <= count + 2; i++) {
        const t = first + i * step
        if (t > end + step * 1e-9) break
        result.push(log ? 10 ** t : t)
      }
    }
    return result
  }
  for (const v of ticks(x0, x1, logX, w < 520 ? 4 : 8)) {
    const a = X(v)
    lines += `<path d="M${a} ${top}V${bottom}" stroke="var(--line)"/><text x="${a}" y="${bottom + 19}" text-anchor="middle">${tick(v)}</text>`
  }
  for (const v of ticks(y0, y1, logY, 7)) {
    const a = Y(v)
    lines += `<path d="M${left} ${a}H${right}" stroke="var(--line)"/><text x="${left - 9}" y="${a + 4}" text-anchor="end">${tick(v)}</text>`
  }
  // A jump that does not shrink while its two points close in is a real break, such as a phase change.
  function isBreak(s, i) {
    let [start, end] = [points[i - 1], points[i]],
      [yStart, yEnd] = [s.data[i - 1], s.data[i]]
    if (!grid.evaluate || yStart === null || yEnd === null) return false
    const jump = Math.abs(Y(yEnd) - Y(yStart))
    if (jump < MIN_BREAK_PIXELS) return false
    for (let step = 0; step < BREAK_SEARCH_STEPS; step++) {
      const middle = (start + end) / 2,
        y = evalAt(middle, s)
      if (y === null) return true
      if (Math.abs(y - yStart) > Math.abs(y - yEnd)) [end, yEnd] = [middle, y]
      else [start, yStart] = [middle, y]
    }
    return Math.abs(Y(yEnd) - Y(yStart)) > jump / 2
  }
  function curve(s) {
    const paths = [[]]
    points.forEach((v, i) => {
      const y = s.data[i]
      if (y === null || (i && isBreak(s, i))) paths.push([])
      if (y !== null) paths.at(-1).push(X(v).toFixed(2) + ',' + Y(y).toFixed(2))
    })
    // Repeating the last point keeps a one-point step visible as a dot.
    return paths
      .filter((path) => path.length)
      .map(
        (path) =>
          `<polyline fill="none" stroke="${s.color}" stroke-width="${series[0] === s ? 2.8 : 1.9}" stroke-linejoin="round" stroke-linecap="round" points="${[...path, path.at(-1)].join(' ')}"/>`,
      )
      .join('')
  }
  const yName =
    mode === 'compare'
      ? unitName(property) || 'Dimensionless'
      : `${fields[property][0]} (${fields[property][2]})`
  const yMiddle = (top + bottom) / 2
  const select = (name, label, items, val) =>
    `<select id="${name}" aria-label="${label}">${opts(items, val)}</select>`
  const choices = [['single', 'Single curve']]
  if (compare) choices.push(['compare', 'Compare properties'])
  if (family) choices.push(['family', 'Compare ' + fields[z][0].toLowerCase()])
  out.innerHTML = `<div class="tools">${select(
    'property',
    'Chart property',
    grid.cols.map((k) => [k, fields[k][0] + ' (' + fields[k][2] + ')']),
    property,
  )}
 ${
   z
     ? select(
         'horizontal',
         'Horizontal axis',
         axes.map((k) => [k, 'vs. ' + fields[k][0]]),
         x,
       )
     : ''
 }
 ${choices.length > 1 ? select('mode', 'Curve display', choices, mode) : ''}
 <div class="chartActions">
   <button type="button" id="saveSvg">${icon('download', 14)}SVG</button>
   <button type="button" id="savePng">${icon('image', 14)}PNG</button>
 </div></div>
 <div class="legend">${series.map((s) => `<span><i class="dot" style="background:${s.color}"></i>${s.label}</span>`).join('')}${mode !== 'family' && z ? '<small>' + fixed + '</small>' : ''}</div>
 <svg id="plot" role="img" aria-label="${fields[property][0]} vs. ${fields[x][0]}" viewBox="0 0 ${w} ${h}" style="cursor:crosshair">
 <g font-size="${w < 520 ? 11 : 12}" fill="currentColor">${lines}
 <text x="14" y="${yMiddle}" text-anchor="middle" transform="rotate(-90 14 ${yMiddle})">${yName}${logY ? ' · log scale' : ''}</text>
 <text x="${(left + right) / 2}" y="${h - 10}" text-anchor="middle">${fields[x][0]} (${fields[x][2]})${logX ? ' · log scale' : ''}</text></g>
 ${(id === 'xy' && property === 'y') || (x === 'xi' && property === 'yi') ? '<path d="M' + left + ' ' + Y(0) + 'L' + right + ' ' + Y(100) + '" stroke="currentColor" stroke-dasharray="5 5"/>' : ''}
 ${series.slice().reverse().map(curve).join('')}
 <g id="indicator"></g></svg><p class="chartread"></p>
 <div class="tools"><small>Move over the chart to read values. Select a point to update the lookup.</small></div>`
  $('#property').onchange = (e) => {
    property = e.target.value
    drawChart(x, mode)
  }
  if (z) $('#horizontal').onchange = (e) => drawChart(e.target.value, mode)
  if ($('#mode')) $('#mode').onchange = (e) => drawChart(x, e.target.value)
  function escXml(s) {
    return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  }
  function exportChart(kind) {
    const svg = $('#plot')
    if (!svg) return
    const cs = getComputedStyle(document.documentElement)
    const card = cs.getPropertyValue('--card').trim() || '#ffffff'
    const ink = cs.getPropertyValue('--ink').trim() || '#0f1f2e'
    const muted = cs.getPropertyValue('--muted').trim() || '#5b6d7f'
    const line = cs.getPropertyValue('--line').trim() || '#dde5ec'
    const inner = svg.innerHTML
      .replaceAll('var(--line)', line)
      .replaceAll('var(--card)', card)
      .replaceAll('currentColor', muted)
    const titleText = `${current.title} — ${fields[property][0]} (${fields[property][2]})`
    const subParts = []
    if (mode !== 'family' && fixed) subParts.push(fixed)
    if (series.length === 1) {
      const ptVal = evalAt(center, series[0])
      subParts.push(
        Number.isFinite(ptVal)
          ? `${fields[x][0]} = ${quantity(x, center)} → ${fmt(ptVal)} ${unitName(property)}`
          : `${fields[x][0]} = ${quantity(x, center)}`,
      )
    } else {
      subParts.push(`${fields[x][0]} = ${quantity(x, center)}`)
    }
    subParts.push('ChemTables')
    const subText = subParts.join(' · ')
    let legendSvg = '',
      legendBottomY = 44
    if (series.length > 1) {
      const items = series.map((s) => {
        const yVal = evalAt(center, s)
        const valStr =
          series.length <= 6 && Number.isFinite(yVal) ? `: ${fmt(yVal)} ${unitName(property)}` : ''
        return { color: s.color, text: s.label + valStr }
      })
      let lx = left,
        ly = 56
      const rowH = 18
      for (const item of items) {
        const itemW = 16 + item.text.length * 6.4 + 14
        if (lx > left && lx + itemW > right) {
          lx = left
          ly += rowH
        }
        legendSvg += `<circle cx="${lx + 4}" cy="${ly - 4}" r="4" fill="${item.color}"/><text x="${lx + 12}" y="${ly}" font-size="11" fill="${ink}">${escXml(item.text)}</text>`
        lx += itemW
      }
      legendBottomY = ly + 10
    }
    const padTop = legendBottomY,
      totalH = h + padTop
    const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${totalH}" viewBox="0 0 ${w} ${totalH}" font-family="Inter, Arial, sans-serif">
<rect width="${w}" height="${totalH}" fill="${card}"/>
<text x="${left}" y="22" font-size="14" font-weight="650" fill="${ink}">${escXml(titleText)}</text>
<text x="${left}" y="38" font-size="11" fill="${muted}">${escXml(subText)}</text>
${legendSvg}
<g transform="translate(0,${padTop})">${inner}</g>
</svg>`
    const name = `ChemTables-${key}-${property}.${kind}`
    if (kind === 'svg') {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([doc], { type: 'image/svg+xml;charset=utf-8' }))
      a.download = name
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      return
    }
    const img = new Image()
    img.onload = () => {
      const scale = 2
      const canvas = document.createElement('canvas')
      canvas.width = w * scale
      canvas.height = totalH * scale
      const ctx = canvas.getContext('2d')
      ctx.scale(scale, scale)
      ctx.drawImage(img, 0, 0)
      canvas.toBlob((blob) => {
        if (!blob) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = name
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      }, 'image/png')
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(doc)
  }
  $('#saveSvg').onclick = () => exportChart('svg')
  $('#savePng').onclick = () => exportChart('png')
  const plot = $('#plot')
  function cursor(t) {
    const values = series.map((s) => evalAt(t, s))
    $('#indicator').innerHTML =
      `<path stroke="currentColor" stroke-dasharray="4 4" d="M${X(t)} ${top}V${bottom}"/>` +
      values
        .map((y, i) =>
          y === null
            ? ''
            : `<circle cx="${X(t)}" cy="${Y(y)}" r="4.3" stroke="var(--card)" stroke-width="1.8" fill="${series[i].color}"/>`,
        )
        .join('')
    $('.chartread').innerHTML =
      '<b>' +
      quantity(x, t) +
      '</b> &nbsp; ' +
      values
        .map(
          (y, i) =>
            `<span style="display:inline-block"><i class="dot" style="background:${series[i].color}"></i>${fmt(y)} ${unitName(property)}</span>`,
        )
        .join(' &nbsp; ')
  }
  function at(e) {
    const r = plot.getBoundingClientRect()
    const f = Math.max(0, Math.min(1, (((e.clientX - r.left) * w) / r.width - left) / (right - left)))
    const coord = x0 + f * (x1 - x0)
    return Math.min(max, Math.max(min, Number(fmt(logX ? 10 ** coord : coord, 6))))
  }
  plot.onpointermove = (e) => cursor(at(e))
  plot.onpointerleave = () => cursor(center)
  plot.onclick = (e) => {
    const t = at(e)
    inputs = { ...inputs, [x]: t }
    if (mode === 'family') {
      const rect = plot.getBoundingClientRect()
      const pointerY = ((e.clientY - rect.top) * h) / rect.height
      const distance = (s) => Math.abs(Y(evalAt(t, s)) - pointerY)
      const nearest = series.reduce((a, b) => (distance(a) < distance(b) ? a : b))
      if (distance(nearest) < 12) inputs[z] = nearest.n
    }
    try {
      result = chem.lookup(key, inputs)
    } catch {
      inputs = { ...inputs, [x]: center }
      notify('This point is outside the model domain.')
      return
    }
    renderForm()
    pageIndex = Math.floor(result.points[0].i / 30)
    drawChart(x, mode)
  }
  cursor(center)
}
let resizeTimer
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    if (tab === 'chart' && result && openSubject === null) drawChart($('#horizontal')?.value, $('#mode')?.value)
  }, 120)
})
