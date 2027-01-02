const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const chem = require('../js/engine.js')

const ROOT = path.resolve(__dirname, '..')
const { if97Psat, if97Tsat, if97Region1, if97Region2, if97Region3, if97Sat, if97Viscosity } =
  globalThis.v3.if97

const rel = (got, ref, tol) => {
  const err = Math.abs(got - ref) / Math.max(Math.abs(ref), 1e-12)
  assert.ok(err <= tol, `got ${got}, expected ${ref} (rel err ${(err * 100).toFixed(5)}% > ${(tol * 100).toFixed(5)}%)`)
}
const absClose = (got, ref, tol) => {
  const err = Math.abs(got - ref)
  assert.ok(err <= tol, `got ${got}, expected ${ref} (abs err ${err} > ${tol})`)
}

test('benchmarks (1/5): IAPWS-IF97 Tables 5, 15, 33, 35 & phase-boundary continuity', () => {
  // Table 5 — Region 1
  const r1a = if97Region1(300, 3)
  rel(r1a.v, 0.100215168e-2, 1e-7)
  rel(r1a.h, 0.115331273e3, 1e-7)
  rel(r1a.s, 0.392294792, 1e-7)
  rel(r1a.cp, 0.417301218e1, 1e-7)

  const r1b = if97Region1(300, 80)
  rel(r1b.v, 0.971180894e-3, 1e-7)
  rel(r1b.h, 0.184142828e3, 1e-7)
  rel(r1b.s, 0.368563852, 1e-7)
  rel(r1b.cp, 0.401008987e1, 1e-7)

  const r1c = if97Region1(500, 3)
  rel(r1c.v, 0.120241800e-2, 1e-7)
  rel(r1c.h, 0.975542239e3, 1e-7)
  rel(r1c.s, 0.258041912e1, 1e-7)
  rel(r1c.cp, 0.465580682e1, 1e-7)

  // Table 15 — Region 2
  const r2a = if97Region2(300, 0.0035)
  rel(r2a.v, 0.394913866e2, 1e-7)
  rel(r2a.h, 0.254991145e4, 1e-7)
  rel(r2a.s, 0.852238967e1, 1e-7)
  rel(r2a.cp, 0.191300162e1, 1e-7)

  const r2b = if97Region2(700, 0.0035)
  rel(r2b.v, 0.923015898e2, 1e-7)
  rel(r2b.h, 0.333568375e4, 1e-7)
  rel(r2b.s, 0.101749996e2, 1e-7)
  rel(r2b.cp, 0.208141274e1, 1e-7)

  const r2c = if97Region2(700, 30)
  rel(r2c.v, 0.542946619e-2, 1e-7)
  rel(r2c.h, 0.263149474e4, 1e-7)
  rel(r2c.s, 0.517540298e1, 1e-7)
  rel(r2c.cp, 0.103505092e2, 1e-7)

  // Table 33 — Region 3
  const r3 = if97Region3(650, 25.5837018)
  rel(r3.rho, 500, 1e-6)
  rel(r3.h, 1863.43019, 1e-6)
  rel(r3.s, 4.05427273, 1e-6)
  rel(r3.cp, 13.8935718, 1e-6)

  // Table 35 — Region 4 saturation line
  rel(if97Psat(300), 0.353658941e-2, 1e-7)
  rel(if97Psat(500), 0.263889776e1, 1e-7)
  rel(if97Psat(600), 0.123443146e2, 1e-7)
  rel(if97Tsat(0.1), 0.372755919e3, 1e-7)
  rel(if97Tsat(1.0), 0.453035632e3, 1e-7)
  rel(if97Tsat(10.0), 0.584149488e3, 1e-7)

  // Region 1/2 -> Region 3 saturation seam continuity (349.9 C vs 350.1 C)
  const sBelow = if97Sat(349.9 + 273.15)
  const sAbove = if97Sat(350.1 + 273.15)
  assert.ok(sAbove.P > sBelow.P && sAbove.rhof < sBelow.rhof && sAbove.rhog > sBelow.rhog)
  absClose(sAbove.hf - sBelow.hf, 1.62, 0.2)
  absClose(sAbove.hg - sBelow.hg, -1.35, 0.25)

  // Phase-boundary continuity between waterSteam and saturated steam
  for (const P of [100, 1000, 5000, 15000]) {
    const tsat = if97Tsat(P / 1000) - 273.15
    const sat = chem.lookup('steam', { T: tsat }).values
    const sub = chem.lookup('waterSteam', { T: tsat - 0.1, P }).values
    const sup = chem.lookup('waterSteam', { T: tsat + 0.1, P }).values
    absClose(sub.h, sat.hf, 1.5)
    absClose(sup.h, sat.hg, 1.5)
  }
})

test('benchmarks (2/5): IAPWS-2008 viscosity verification table (R12-08)', () => {
  rel(if97Viscosity(298.15, 998) * 1e6, 889.7351, 1e-7)
  rel(if97Viscosity(873.15, 600) * 1e6, 77.430195, 1e-7)
  absClose(if97Viscosity(373.15, 958.35) * 1e6, 281.75, 0.5)
})

test('benchmarks (3/5): Gibbs–Duhem consistency & non-ideal VLE boundaries', () => {
  // Composite trapezoidal integral of ln(gamma1 / gamma2) from x1=0.005 to 0.995 must be ~0
  const integrateGD = (fn) => {
    const N = 198
    const a = 0.005,
      b = 0.995,
      h = (b - a) / N
    let sum = 0
    for (let i = 0; i <= N; i++) {
      const xPct = (a + i * h) * 100
      const [g1, g2] = fn(xPct)
      sum += (i === 0 || i === N ? 0.5 : 1) * Math.log(g1 / g2)
    }
    return sum * h
  }
  const actEth = integrateGD((xi) => {
    const v = chem.lookup('activityModels', { xi }).values
    return [v.g1Marg, v.g2Marg]
  })
  const actEthVL = integrateGD((xi) => {
    const v = chem.lookup('activityModels', { xi }).values
    return [v.g1VL, v.g2VL]
  })
  const actEthW = integrateGD((xi) => {
    const v = chem.lookup('activityModels', { xi }).values
    return [v.g1Wil, v.g2Wil]
  })
  assert.ok(Math.abs(actEth) < 0.015, `Margules GD integral = ${actEth}`)
  assert.ok(Math.abs(actEthVL) < 0.015, `Van Laar GD integral = ${actEthVL}`)
  assert.ok(Math.abs(actEthW) < 0.015, `Wilson GD integral = ${actEthW}`)

  // Acetone-Chloroform direct VLE (negative deviation) Gibbs–Duhem + endpoints + azeotrope
  const acGD = integrateGD((xi) => {
    const v = chem.lookup('acetoneChloroformVLE', { xi }).values
    return [v.g1, v.g2]
  })
  assert.ok(Math.abs(acGD) < 0.015, `Acetone-Chloroform GD integral = ${acGD}`)

  for (const id of ['ethanolVLE', 'methanolVLE', 'acetoneVLE', 'acetoneChloroformVLE']) {
    const lo = chem.lookup(id, { xi: 0 }).values
    const hi = chem.lookup(id, { xi: 100 }).values
    absClose(lo.yi, 0, 1e-9)
    absClose(hi.yi, 100, 1e-9)
    absClose(lo.g2, 1, 1e-6)
    absClose(hi.g1, 1, 1e-6)
  }
  // Ethanol-Water azeotrope crossing near 89–90 mol%
  assert.ok(chem.lookup('ethanolVLE', { xi: 85 }).values.yi > 85)
  assert.ok(chem.lookup('ethanolVLE', { xi: 95 }).values.yi < 95)
  // Acetone-Chloroform azeotrope peak near 64.43 C, 34.5 mol%
  const acAz = chem.lookup('acetoneChloroformVLE', { xi: 34.5 }).values
  absClose(acAz.T, 64.43, 0.05)
  absClose(acAz.yi, 34.5, 0.3)
})

test('benchmarks (4/5): 131 critical points, 82 Poling Cp, and 82 Antoine audits', () => {
  const R = 8.31446261815324
  const cr = globalThis.grids.critical
  assert.equal(cr.categories.length, 131)
  for (let i = 0; i < cr.categories.length; i++) {
    const [tc, pc, vc, zc, w, mw] = cr.rows[i]
    const zCalc = ((pc * 1e6) * (vc * 1e-6)) / (R * tc)
    assert.ok(Math.abs(zCalc - zc) < 1e-3, `${cr.categories[i]} Zc mismatch`)
    assert.ok(tc > 0 && pc > 0 && vc > 0 && mw > 0 && w > -0.5 && w < 1.5)
  }
  // NIST/CoolProp critical temperature anchors
  const critT = (name) => cr.rows[cr.categories.indexOf(name)][0]
  absClose(critT('Water'), 647.096, 0.01)
  absClose(critT('CarbonDioxide'), 304.128, 0.05)
  absClose(critT('Methane'), 190.564, 0.05)
  absClose(critT('Benzene'), 562.02, 0.1)

  const pol = globalThis.grids.poling
  assert.equal(pol.categories.length, 82)
  const cpAt = (name, T = 298.15) => {
    const [a0, a1, a2, a3, a4] = pol.rows[pol.categories.indexOf(name)]
    return R * (a0 + a1 * T + a2 * T ** 2 + a3 * T ** 3 + a4 * T ** 4)
  }
  for (let i = 0; i < pol.categories.length; i++) {
    const [a0, a1, a2, a3, a4, tmin, tmax] = pol.rows[i]
    const T = Math.max(tmin, Math.min(tmax, 298.15))
    const cpR = a0 + a1 * T + a2 * T ** 2 + a3 * T ** 3 + a4 * T ** 4
    assert.ok(Number.isFinite(cpR) && cpR >= 2.4 && cpR <= 100, `${pol.categories[i]} Cp/R=${cpR}`)
  }
  // NIST ideal-gas Cp° (298.15 K, J/(mol·K))
  rel(cpAt('Nitrogen'), 29.12, 0.005)
  rel(cpAt('Oxygen'), 29.38, 0.005)
  rel(cpAt('Water'), 33.59, 0.005)
  rel(cpAt('CarbonDioxide'), 37.13, 0.005)
  rel(cpAt('Methane'), 35.69, 0.005)

  const an = globalThis.grids.antoine
  const vol = globalThis.grids.volumes
  assert.equal(an.categories.length, 82)
  for (let i = 0; i < an.categories.length; i++) {
    const [, , , tmin, tmax] = an.rows[i]
    assert.ok(tmin < tmax, `${an.categories[i]} invalid bounds`)
  }
  for (const name of ['Water', 'Ethanol', 'Methanol', 'Benzene', 'Toluene', 'Acetone', 'n-Hexane', 'n-Heptane']) {
    const [A, B, C] = an.rows[an.categories.indexOf(name)]
    const tbExp = vol.rows[vol.categories.indexOf(name)][0]
    const tbAnt = B / (A - Math.log10(101325)) - C
    absClose(tbAnt, tbExp, 0.3)
  }
})

test('benchmarks (5/5): Headless Engine API, llms.txt & api/catalog.min.json', () => {
  // Search
  const hits = chem.search('steam', { limit: 5 })
  assert.ok(hits.length > 0 && hits.some((h) => h.id === 'waterSteam'))

  // Validate + Compute with unit conversion on direct model
  const ws = chem.compute('waterSteam', { T: 482, P: 30 }, { unitMap: { T: '°F', P: 'bar' } })
  assert.equal(ws.method, 'Direct equation')
  rel(ws.values.h, 2856.5, 0.002)
  assert.equal(ws.units.h, 'kJ/kg')
  assert.ok(ws.citation.length > 0 && ws.permalink.includes('t=waterSteam'))

  // Compute on chunked grid in both linear & pchip modes
  const cLin = chem.compute('co2Z', { T: 102.5, P: 5250 })
  const cPc = chem.compute('co2Z', { T: 102.5, P: 5250 }, { mode: 'pchip' })
  assert.equal(cLin.method, 'Bilinear interpolation')
  assert.equal(cPc.method, 'Bicubic (Tensor-PCHIP)')
  rel(cPc.values.Z, cLin.values.Z, 0.01)

  // Compute on categorical dataset by string name
  const crit = chem.compute('critical', { criticalID: 'water' })
  assert.equal(crit.method, 'Exact match')
  absClose(crit.values.tc, 647.096, 1e-3)

  // Out-of-bounds rejection
  const bad = chem.validate('waterSteam', { T: 999, P: 3000 })
  assert.equal(bad.ok, false)
  assert.throws(() => chem.compute('waterSteam', { T: 999, P: 3000 }))

  // Inverse query
  const inv = chem.inverseQuery('super', 'T', 'h', 3090.363488, { P: 502.5 })
  absClose(inv.solutions[0], 312.5, 1e-4)
  assert.ok(inv.permalink.includes('t=super'))

  // AI discovery artifacts
  const llmsPath = path.join(ROOT, 'llms.txt')
  const catPath = path.join(ROOT, 'api', 'catalog.min.json')
  const llms = fs.readFileSync(llmsPath, 'utf8')
  const catBuf = fs.readFileSync(catPath)
  assert.ok(Buffer.byteLength(llms, 'utf8') < 8192, 'llms.txt too large')
  assert.ok(llms.includes('IAPWS-IF97') && llms.includes('api/catalog.min.json'))
  assert.ok(llms.includes('api/ref/index.json') && llms.includes('api/ref/steam-sat.json'))
  assert.ok(catBuf.length < 51200, 'api/catalog.min.json too large')
  const catJson = JSON.parse(catBuf.toString('utf8'))
  assert.equal(catJson.tool_count, 167)
  assert.equal(catJson.tools.length, 167)

  // Static zero-account reference JSON exports (api/ref/*.json)
  const refDir = path.join(ROOT, 'api', 'ref')
  const refIndex = JSON.parse(fs.readFileSync(path.join(refDir, 'index.json'), 'utf8'))
  assert.equal(refIndex.count, 28)
  assert.equal(refIndex.files.length, 28)
  for (const entry of refIndex.files) {
    const fileBuf = fs.readFileSync(path.join(refDir, entry.file))
    assert.equal(fileBuf.length, entry.bytes, `${entry.file} byte mismatch`)
    assert.ok(fileBuf.length < 20480, `${entry.file} exceeds 20 KB (${fileBuf.length} bytes)`)
    JSON.parse(fileBuf.toString('utf8'))
  }

  const critRef = JSON.parse(fs.readFileSync(path.join(refDir, 'critical.json'), 'utf8'))
  assert.equal(Object.keys(critRef.rows).length, 131)
  absClose(critRef.rows.Water[0], 647.096, 1e-3)

  const antRef = JSON.parse(fs.readFileSync(path.join(refDir, 'antoine.json'), 'utf8'))
  assert.equal(Object.keys(antRef.rows).length, 82)

  const steamRef = JSON.parse(fs.readFileSync(path.join(refDir, 'steam-sat.json'), 'utf8'))
  const sTCols = steamRef.by_T.cols.map((c) => c[0])
  const sRow100 = steamRef.by_T.rows.find((r) => r[0] === 100)
  assert.ok(sRow100, 'missing T=100 row in steam-sat.json')
  absClose(sRow100[sTCols.indexOf('P')], 101.42, 0.1)
  absClose(sRow100[sTCols.indexOf('hg')], 2675.6, 0.5)
  const sP101 = steamRef.by_P.rows.find((r) => r[0] === 101.325)
  assert.ok(sP101, 'missing P=101.325 row in steam-sat.json')
  absClose(sP101[steamRef.by_P.cols.map((c) => c[0]).indexOf('T')], 99.974, 0.05)

  const vleRef = JSON.parse(fs.readFileSync(path.join(refDir, 'vle-binaries.json'), 'utf8'))
  const ethRows = vleRef.systems.ethanolVLE.rows
  assert.equal(ethRows.length, 21)
  absClose(ethRows[0][1], 100, 0.1)
  absClose(ethRows[ethRows.length - 1][1], 78.3, 0.2)
  const ac35 = vleRef.systems.acetoneChloroformVLE.rows.find((r) => r[0] === 35)
  assert.ok(ac35 && ac35[1] > 64.3, `expected Acetone-Chloroform peak > 64.3 C at x=35, got ${ac35?.[1]}`)
})
