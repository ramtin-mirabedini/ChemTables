const test = require('node:test')
const assert = require('node:assert/strict')
const { lookup, inverse, loadAllChunks } = require('../js/engine')
loadAllChunks()
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const catalog = new Function(
  'grids',
  'library',
  ['catalog.js', 'release.js'].map((x) => readFileSync(join(__dirname, '../js', x), 'utf8')).join('\n') +
    '\nreturn {tables,fields,subjects,sources}',
)(globalThis.grids, globalThis.library)
test('every release entry has working defaults, field names, sources, ordered axes and rectangular data', () => {
  const seen = new Set()
  for (const t of Object.values(catalog.tables)) {
    assert.ok(catalog.subjects[t.group])
    for (const s of t.refs) assert.ok(catalog.sources[s][1].startsWith('https://'), s)
    for (const id of ['steam', 'r134a'].includes(t.id) ? [t.id, t.id + 'P'] : [t.id]) {
      const g = grids[id],
        names = Object.keys(g.axes)
      seen.add(id)
      for (const k of names.concat(g.cols)) assert.ok(catalog.fields[k], id + ' ' + k)
      const r = lookup(
        id,
        Object.fromEntries(names.map((k, i) => [k, id === t.id ? t.defaults[i] : 500])),
      )
      assert.ok(
        Object.values(r.values).some((n) => Number.isFinite(n) || typeof n === 'string'),
        id,
      )
      const count = Object.values(g.axes).reduce((n, x) => {
        assert.ok(
          x.every((v, i) => Number.isFinite(v) && (!i || v > x[i - 1])),
          id,
        )
        return n * x.length
      }, 1)
      assert.equal(g.rows.length, count)
      for (const row of g.rows) {
        assert.equal(row.length, g.cols.length, id)
        assert.ok(
          row.every(
            (n) =>
              Number.isFinite(n) ||
              (g.evaluate && n === null) ||
              (id === 'laplace' && typeof n === 'string'),
          ),
          id,
        )
      }
    }
  }
  assert.equal(seen.size, Object.keys(grids).length)
})
test('inverse lookup handles Heisler and avoids transition gaps', () => {
  const x = inverse('heisler', 'Fo', 'wall', 0.533859401409, { Bi: 1 })
  assert.ok(Math.abs(x[0] - 1) < 1e-8)
  assert.deepEqual(
    inverse('friction', 'Re', 'f', 0.035, { e: 0.05 }).filter((r) => r >= 2100 && r < 4000),
    [],
  )
})
test('reference temperatures and VLE phase conventions', () => {
  for (let i = 0; i < 8; i++) {
    const r = lookup('ideal' + i, { T: 25 }).values
    assert.equal(r.hig, 0)
    assert.equal(r.prig, 1)
  }
  assert.ok(lookup('ethanolVLE', { xi: 80 }).values.yi > 80)
  assert.ok(lookup('ethanolVLE', { xi: 95 }).values.yi < 95)
  assert.throws(() => lookup('drying101', { T: 150, R: 80 }))
  assert.ok(lookup('drying101', { T: 150, R: 10 }).values.W > 0)
})
test('non-grid Dittus–Boelter and physical flow invariants', () => {
  const r = lookup('nusselt', { Re: 12345, Pr: 2.34 })
  assert.equal(r.method, 'Direct equation')
  assert.ok(Math.abs(r.values.heating - 0.023 * 12345 ** 0.8 * 2.34 ** 0.4) < 1e-10)
  for (const gamma of [1.1, 1.4, 1.66]) {
    assert.ok(Math.abs(lookup('isentropic', { Ma: 1, gamma }).values.Astar - 1) < 1e-12)
    assert.ok(Math.abs(lookup('fanno', { Ma: 1, gamma }).values.fannoL) < 1e-12)
    assert.ok(Math.abs(lookup('rayleigh', { Ma: 1, gamma }).values.t0s - 1) < 1e-12)
  }
})
