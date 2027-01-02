const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const {
  lookup,
  loadAllChunks,
  parseNumber,
  parseDelimited,
  parseXlsx,
  buildXlsx,
  runBatch,
  unitFromHeader,
  convert,
  batchToCsv,
  batchToXlsx,
} = require('../js/engine.js')
loadAllChunks()

const catalog = new Function(
  'grids',
  'library',
  'v3',
  ['catalog.js', 'release.js']
    .map((x) => readFileSync(join(__dirname, '../js', x), 'utf8'))
    .join('\n') + '\nreturn { tables, fields }',
)(globalThis.grids, globalThis.library, globalThis.v3)

test('batch (1/5): parseNumber and parseDelimited handle BOM, quotes, delimiters, and Persian digits', () => {
  assert.equal(parseNumber('۳۱۲٫۵'), 312.5)
  assert.equal(parseNumber('−۴۰'), -40)
  assert.ok(Number.isNaN(parseNumber('not-a-number')))

  const csv = '\uFEFFT,P,"Note"\r\n250,3000,"high, pressure"\r\n۵۰۰;25000;"super ""crit"""\r\n'
  assert.equal(parseDelimited(csv).delimiter, ',')
  const semi = parseDelimited('T;P\n250;3000\n500;25000')
  assert.equal(semi.delimiter, ';')
  assert.deepEqual(semi.rows, [
    ['T', 'P'],
    ['250', '3000'],
    ['500', '25000'],
  ])
  const tsv = parseDelimited('T\tP\n250\t3000\n350\t20000')
  assert.equal(tsv.delimiter, '\t')
  assert.equal(tsv.rows.length, 3)
})

test('batch (2/5): runBatch succeeds across all 167 visible tools (grids, direct models & categories)', () => {
  const visible = Object.entries(catalog.tables).filter(([, t]) => !t.hidden)
  assert.equal(visible.length, 167)

  for (const [id, t] of visible) {
    const g = globalThis.grids[id]
    const axes = Object.keys(g.axes)
    const sampleRows = []
    if (g.categories) {
      for (let i = 0; i < Math.min(3, g.categories.length); i++) sampleRows.push([g.categories[i]])
    } else {
      const defRow = t.defaults.map((v) => String(v))
      sampleRows.push(defRow)
      // Pick 2 additional valid domain points around the defaults
      const xs0 = g.axes[axes[0]]
      const xs1 = axes[1] ? g.axes[axes[1]] : [null]
      for (let i = 0; i < xs0.length && sampleRows.length < 3; i += Math.max(1, Math.floor(xs0.length / 6))) {
        for (let j = 0; j < xs1.length && sampleRows.length < 3; j += Math.max(1, Math.floor(xs1.length / 6))) {
          const cand = axes.length === 1 ? [xs0[i]] : [xs0[i], xs1[j]]
          const argObj = Object.fromEntries(axes.map((a, idx) => [a, cand[idx]]))
          try {
            const res = lookup(id, argObj)
            if (Object.values(res.values).some((v) => v !== null)) {
              sampleRows.push(cand.map((v) => String(v)))
            }
          } catch {}
        }
      }
      while (sampleRows.length < 3) sampleRows.push(defRow)
    }

    const res = runBatch(id, [axes, ...sampleRows], { hasHeader: true })
    assert.equal(res.errCount, 0, `${id} batch had errors: ${res.results.map((r) => r.status).join('; ')}`)
    assert.equal(res.okCount, sampleRows.length, `${id} expected ${sampleRows.length} ok rows`)
  }
})

test('batch (3/5): runBatch handles unit conversion and mixed valid/invalid rows cleanly', () => {
  // waterSteam with inputs in degF and bar -> should match exact lookup in C and kPa
  const rows = [
    ['Temp (F)', 'Press (bar)', 'Tag'],
    ['482', '30', 'Superheated'],        // 250 C, 3000 kPa
    ['۹۳۲', '250', 'Supercritical'],     // 500 C, 25000 kPa (Persian digits!)
    ['1800', '30', 'Too hot'],           // Out of range (> 600 C)
    ['abc', '30', 'Bad text'],           // Non-numeric
  ]
  const out = runBatch('waterSteam', rows, {
    hasHeader: true,
    colMap: { T: 0, P: 1 },
    unitMap: { T: '°F', P: 'bar' },
    baseUnits: { T: '°C', P: 'kPa' },
  })
  assert.equal(out.okCount, 2)
  assert.equal(out.errCount, 2)
  assert.equal(out.results[0].status, 'OK')
  assert.ok(Math.abs(out.results[0].values.h - 2856.5485) < 0.05)
  assert.equal(out.results[1].status, 'OK')
  assert.ok(Math.abs(out.results[1].values.h - 3165.9152) < 0.05)
  assert.ok(out.results[2].status.includes('outside'))
  assert.ok(out.results[3].status.includes('Invalid number'))
})

test('batch (4/5): buildXlsx and parseXlsx preserve numeric & Unicode strings in round-trip', async () => {
  const bytes = buildXlsx(
    'Water & Steam',
    ['T (°C)', 'P (kPa)', 'Enthalpy (kJ/kg)'],
    [
      [250, 3000, 2856.55],
      [500, 25000, 3165.92],
    ],
  )
  const parsed = await parseXlsx(bytes)
  assert.deepEqual(parsed.rows, [
    ['T (°C)', 'P (kPa)', 'Enthalpy (kJ/kg)'],
    ['250', '3000', '2856.55'],
    ['500', '25000', '3165.92'],
  ])
})

test('batch (5/5): batchToCsv & batchToXlsx export complete results cleanly', async () => {
  const out = runBatch(
    'waterSteam',
    [
      ['T', 'P'],
      ['350', '20000'],
      ['370', '21000'],
    ],
    { hasHeader: true },
  )
  const csv = batchToCsv(out, catalog.fields)
  assert.ok(csv.includes('T,P,Status,Method,'))
  assert.ok(csv.includes('1645.95'))

  const xlsxBytes = batchToXlsx('Water & Steam (Unified)', out, catalog.fields)
  const round = await parseXlsx(xlsxBytes)
  assert.equal(round.rows.length, 3)
  assert.equal(round.rows[0][2], 'Status')
  assert.equal(round.rows[1][2], 'OK')
})

test('batch: the unit is read from the column header', () => {
  assert.equal(unitFromHeader('T (K)', '°C'), 'K')
  assert.equal(unitFromHeader('Temperature [degF]', '°C'), '°F')
  assert.equal(unitFromHeader('Temperature ( F )', '°C'), '°F')
  assert.equal(unitFromHeader('ΔTe (K)', 'Δ°C'), 'ΔK')
  assert.equal(unitFromHeader('P [bar]', 'kPa'), 'bar')
  assert.equal(unitFromHeader('Pressure (mpa)', 'kPa'), 'MPa')
  assert.equal(unitFromHeader('Temperature (T)', '°C'), null)
  assert.equal(unitFromHeader('Pressure', 'kPa'), null)
  assert.equal(unitFromHeader('Re (–)', ''), null)
})

test('a temperature difference converts without the 273.15 or 32 offset', () => {
  assert.equal(convert(10, 'Δ°C', 'ΔK'), 10)
  assert.equal(convert(10, 'Δ°C', 'Δ°F'), 18)
  assert.equal(convert(18, 'Δ°F', 'Δ°C'), 10)
})
