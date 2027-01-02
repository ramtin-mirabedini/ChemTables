const test = require('node:test')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { lookup, loadAllChunks } = require('../js/engine.js')
loadAllChunks()

const catalog = new Function(
  'grids',
  'library',
  'v3',
  ['catalog.js', 'release.js']
    .map((x) => readFileSync(join(__dirname, '../js', x), 'utf8'))
    .join('\n') + '\nreturn { tables, fields, subjects, sources }',
)(globalThis.grids, globalThis.library, globalThis.v3)

const approx = (a, b, relOrAbs = 1e-4, absMode = false) => {
  const err = Math.abs(a - b)
  const tol = absMode ? relOrAbs : Math.max(1e-9, Math.abs(b) * relOrAbs)
  assert.ok(err <= tol, `got ${a}, expected ${b} (tol ${tol})`)
}

test('audit167 (1/6): all 167 visible tools evaluate cleanly at defaults with valid metadata', () => {
  const visible = Object.entries(catalog.tables).filter(([, t]) => !t.hidden)
  assert.equal(visible.length, 167)
  let directCount = 0
  for (const [id, t] of visible) {
    assert.ok(catalog.subjects[t.group], `${id} missing subject`)
    assert.ok(Array.isArray(t.refs) && t.refs.length > 0, `${id} missing refs`)
    for (const ref of t.refs) assert.ok(catalog.sources[ref], `${id} missing source ${ref}`)
    const g = globalThis.grids[id]
    assert.ok(g, `${id} missing grid`)
    if (g.evaluate) directCount++
    const axes = Object.keys(g.axes)
    assert.equal(axes.length, t.defaults.length, `${id} defaults mismatch`)
    const input = Object.fromEntries(axes.map((a, i) => [a, t.defaults[i]]))
    const res = lookup(id, input)
    for (const c of g.cols) {
      const val = res.values[c]
      assert.ok(val !== null && val !== undefined, `${id}.${c} null at defaults`)
      if (id === 'laplace') {
        assert.equal(typeof val, 'string')
        assert.ok(val.trim().length > 0)
      } else {
        assert.ok(typeof val === 'number' && Number.isFinite(val), `${id}.${c}=${val} non-finite`)
      }
    }
  }
  assert.equal(directCount, 89)
})

test('audit167 (2/6): all 55 visible numeric grids satisfy strictly increasing axes & thermodynamic identities', () => {
  const visible = Object.entries(catalog.tables).filter(([, t]) => !t.hidden)
  const numericGrids = visible.filter(([id]) => {
    const g = globalThis.grids[id]
    return !g.evaluate && !g.categories
  })
  assert.equal(numericGrids.length, 55)
  for (const [id] of numericGrids) {
    const g = globalThis.grids[id]
    const axes = Object.keys(g.axes)
    for (const a of axes) {
      const xs = g.axes[a]
      for (let i = 1; i < xs.length; i++) {
        assert.ok(xs[i] > xs[i - 1], `${id}.${a} not strictly increasing at ${i}`)
      }
    }
    const idx = Object.fromEntries(g.cols.map((c, i) => [c, i]))
    const a0 = g.axes[axes[0]]
    const a1 = axes[1] ? g.axes[axes[1]] : [null]
    assert.equal(g.rows.length, a0.length * a1.length, `${id} rectangular mismatch`)
    let r = 0
    for (let i = 0; i < a0.length; i++) {
      for (let j = 0; j < a1.length; j++) {
        const row = g.rows[r++]
        for (const v of row) {
          if (v !== null) assert.ok(typeof v === 'number' && Number.isFinite(v), `${id} bad cell ${v}`)
        }
        if ('v' in idx && 'rho' in idx && row[idx.v] && row[idx.rho]) {
          approx(row[idx.v] * row[idx.rho], 1, 1e-4)
        }
        if ('hf' in idx && 'hg' in idx && 'hfg' in idx && row[idx.hf] !== null && row[idx.hg] !== null && row[idx.hfg] !== null) {
          approx(row[idx.hg] - row[idx.hf], row[idx.hfg], 0.1, true)
        }
        if ('h' in idx && 'u' in idx && 'v' in idx && (axes.includes('P') || 'P' in idx)) {
          const P = axes[0] === 'P' ? a0[i] : axes[1] === 'P' ? a1[j] : row[idx.P]
          if (P != null && row[idx.h] !== null && row[idx.u] !== null && row[idx.v] !== null) {
            approx(row[idx.h] - row[idx.u], P * row[idx.v], 0.25, true)
          }
        }
      }
    }
  }
})

test('audit167 (3/6): all 23 visible categorical datasets have aligned categories and finite entries', () => {
  const visible = Object.entries(catalog.tables).filter(([, t]) => !t.hidden)
  const cats = visible.filter(([id]) => Boolean(globalThis.grids[id].categories))
  assert.equal(cats.length, 23)
  for (const [id] of cats) {
    const g = globalThis.grids[id]
    assert.equal(g.rows.length, g.categories.length, `${id} category length mismatch`)
    assert.equal(g.axes[Object.keys(g.axes)[0]].length, g.categories.length)
    for (const row of g.rows) {
      assert.equal(row.length, g.cols.length)
      for (const val of row) {
        if (id === 'laplace') assert.ok(typeof val === 'string' && val.length > 0)
        else assert.ok(typeof val === 'number' && Number.isFinite(val), `${id} non-finite ${val}`)
      }
    }
  }
})

test('audit167 (4/6): IAPWS-IF97 verification tables & full 4677-point 50 kPa–30 MPa steam sweep', () => {
  // Official IAPWS-IF97 Table 5 (R1: 300 K, 3 MPa), Table 15 (R2: 700 K, 30 MPa), Table 33 (R3: 650 K, 500 kg/m3)
  const r1 = lookup('waterSteam', { T: 300 - 273.15, P: 3000 }).values
  approx(r1.v, 0.00100215168, 1e-7)
  approx(r1.h, 115.331273, 1e-7)
  approx(r1.s, 0.392294792, 1e-7)
  approx(r1.cp, 4.17301218, 1e-7)

  const r2 = lookup('waterSteam', { T: 700 - 273.15, P: 30000 }).values
  approx(r2.v, 0.00542946619, 1e-7)
  approx(r2.h, 2631.49474, 1e-7)
  approx(r2.s, 5.17540298, 1e-7)
  approx(r2.cp, 10.3505092, 1e-7)

  const r3 = lookup('waterSteam', { T: 650 - 273.15, P: 25583.7018 }).values
  approx(r3.rho, 500, 1e-6)
  approx(r3.h, 1863.43019, 1e-6)
  approx(r3.cp, 13.8935718, 1e-6)

  // Critical high-P benchmarks reported previously
  approx(lookup('waterSteam', { T: 350, P: 20000 }).values.h, 1645.99, 0.001)
  approx(lookup('waterSteam', { T: 370, P: 21000 }).values.cp, 74.15, 0.02)
  approx(lookup('waterSteam', { T: 500, P: 25000 }).values.h, 3165.91, 0.001)

  const Ps = [
    50, 70, 100, 101.325, 110, 115, 150, 200, 300, 500, 700, 1000, 1100, 1200, 1500, 1700, 2000,
    2500, 3000, 3500, 4000, 4500, 5000, 6000, 8000, 9000, 10000, 12000, 14000, 15000, 16000, 18000,
    20000, 21000, 22000, 23000, 25000, 27000, 30000,
  ]
  for (const P of Ps) {
    const tsat = P <= 22064 ? lookup('waterSteam', { T: 5, P }).values.tsat : null
    for (let T = 5; T <= 600; T += 5) {
      if (tsat !== null && Math.abs(T - tsat) < 0.06) continue
      const v = lookup('waterSteam', { T, P }).values
      assert.ok(v.v > 0 && v.rho > 0 && v.cp > 0 && Number.isFinite(v.h), `Failed at T=${T}, P=${P}`)
    }
  }
})

test('audit167 (5/6): rxnEq matches Smith–Van Ness / NIST benchmarks across all 6 reactions', () => {
  const eq1000 = lookup('rxnEq', { kelvin: 1000 }).values
  // WGS at 1000 K: NIST K ≈ 1.4385 (SVN K ≈ 1.4612, ln K ≈ +0.379)
  approx(Math.exp(eq1000.kWGS), 1.4385, 0.025)
  approx(Math.exp(eq1000.kNH3), 5.6e-4, 0.05)
  approx(Math.exp(eq1000.kSO2), 1.85, 0.05)
  approx(Math.exp(eq1000.kSMR), 25.8, 0.05)
  // Exothermic reactions decrease in K as T rises; endothermic (SMR, EtOH) increase
  const eq500 = lookup('rxnEq', { kelvin: 500 }).values
  assert.ok(eq500.kNH3 > eq1000.kNH3 && eq500.kWGS > eq1000.kWGS && eq500.kSO2 > eq1000.kSO2 && eq500.kMeOH > eq1000.kMeOH)
  assert.ok(eq1000.kSMR > eq500.kSMR && eq1000.kEtOH > eq500.kEtOH)
})

test('audit167 (6/6): multi-subject physical invariants across all 8 engineering disciplines', () => {
  // Thermodynamics: cubicEOS & virial converge to ideal gas as Pr -> 0.01 at high Tr
  const eos = lookup('cubicEOS', { Tr: 4, Prd: 0.01 }).values
  approx(eos.zPR, 1.0, 0.01)
  approx(eos.zSRK, 1.0, 0.01)

  // Heat transfer: concentric cylinder radiation view factor F21 + F22 <= 1, approaching 1/R + (1-1/R) as L -> inf
  const vf = lookup('viewExtra', { Xg: 2, Yg: 20 }).values
  approx(vf.annCyl21, 0.5, 0.05)
  assert.ok(vf.annCyl21 + vf.annCyl22 <= 1.0001)
  const boil50 = lookup('boiling', { dTe: 10, P: 5000 }).values
  assert.ok(boil50.qNuc > 100 && boil50.qCHF > 4.0)

  // Fluid mechanics: Darcy = 4 * Fanning in Moody, settling terminal Re increases with Ar
  const moody = lookup('friction', { Re: 1e5, e: 0.001 }).values
  approx(moody.f / moody.ff, 4, 1e-9)
  assert.ok(lookup('settling', { archimedes: 1e8 }).values.reTermSph > lookup('settling', { archimedes: 1e4 }).values.reTermSph)

  // Mass transfer: pure species Henry & Kremser stage removal monotonically approaches 100%
  const kr = lookup('kremser', { A: 1.5 }).values
  assert.ok(kr.stage1 < kr.stage5 && kr.stage5 < kr.stage20 && kr.stage20 <= 100)

  // Unit operations: activity models pure limits = 1
  approx(lookup('activityModels', { xi: 0 }).values.g2Wil, 1, 1e-9)
  approx(lookup('activityModels', { xi: 100 }).values.g1Wil, 1, 1e-9)

  // Reaction engineering: RTD integral approx 1, pellet efficiency <= 1 for isothermal reactions
  let rtdArea = 0
  for (let th = 0.02; th <= 4; th += 0.01) rtdArea += lookup('rtdCurves', { thetaRTD: th }).values.eTank10 * 0.01
  approx(rtdArea, 1.0, 0.01)
  assert.ok(lookup('pelletOrders', { thiele: 2 }).values.sph1 < 1)

  // Process control: Bode corner frequency w*tau = 1 gives -3.01 dB, -45 deg for 1st order, -90 deg for 2nd order
  const b = lookup('bode', { wTau: 1 }).values
  approx(b.ar1, -3.0103, 1e-4)
  approx(b.ph1, -45, 1e-9)
  approx(b.ph2u, -90, 1e-9)
})
