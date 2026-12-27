const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { lookup, convert } = require('../js/engine')

const approx = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`)

test('bug fixes: Ergun viscous fraction, Ideal Gas Pr interpolation, Heisler & Grober ranges', () => {
  const e1 = lookup('ergun', { reBed: 100 }).values
  approx(e1.visc, 150 / (150 + 175), 1e-9)
  const e2 = lookup('ergun', { reBed: 10000 }).values
  approx(e2.visc, 150 / (150 + 17500), 1e-9)

  // Off-grid methane ideal gas Pr/vr consistency with interpolated sig
  const m = lookup('ideal7', { T: 1237.5 }).values
  const expectedPr = Math.exp(m.sig / 8.31446261815324)
  approx(m.prig, expectedPr, 1e-9)
  approx(m.vrig, (1237.5 + 273.15) / 298.15 / expectedPr, 1e-9)

  // Extended Heisler & Grober domains
  approx(lookup('heisler', { Fo: 1, Bi: 1 }).values.wall, 0.533859, 1e-4)
  const hLong = lookup('heisler', { Fo: 10, Bi: 0.1 }).values
  assert.ok(hLong.wall > 0.3 && hLong.wall < 0.5)
  const g1 = lookup('energy', { BFo: 0.05, Bi: 0.05 }).values
  const g2 = lookup('energy', { BFo: 50, Bi: 5 }).values
  assert.ok(g1.wall > 0 && g1.wall < 1 && g2.sphere > 0.9 && g2.sphere <= 1)
})

test('waterSteam bridges all former dead gaps accurately vs IAPWS-95 benchmarks', () => {
  // Former gap 1: (250 C, 3000 kPa) -> IAPWS-95 h = 2856.5 kJ/kg
  const s1 = lookup('waterSteam', { T: 250, P: 3000 }).values
  assert.ok(Math.abs(s1.h - 2856.5) / 2856.5 < 0.005, `h=${s1.h}`)
  // Former gap 2: (160 C, 500 kPa) -> IAPWS-95 h = 2767.4 kJ/kg
  const s2 = lookup('waterSteam', { T: 160, P: 500 }).values
  assert.ok(Math.abs(s2.h - 2767.4) / 2767.4 < 0.005, `h=${s2.h}`)
  // Former gap 3: (310 C, 8000 kPa) -> IAPWS-95 h = 2833.4 kJ/kg
  const s3 = lookup('waterSteam', { T: 310, P: 8000 }).values
  assert.ok(Math.abs(s3.h - 2833.4) / 2833.4 < 0.005, `h=${s3.h}`)
  // NISTIR 5078 compressed water (100 C, 8000 kPa) -> IAPWS-95 425.11 kJ/kg, IAPWS-IF97 425.04 kJ/kg
  const s4 = lookup('waterSteam', { T: 100, P: 8000 }).values
  approx(s4.h, 425.11, 0.15)
  // Low-pressure liquid (50 C, 70 kPa)
  const s5 = lookup('waterSteam', { T: 50, P: 70 }).values
  approx(s5.h, 209.3, 0.2)
  // Supercritical (500 C, 25000 kPa) and near-critical dense vapor (370 C, 21000 kPa)
  const s6 = lookup('waterSteam', { T: 500, P: 25000 }).values
  approx(s6.h, 3165.91, 0.5)
  const s7 = lookup('waterSteam', { T: 370, P: 21000 }).values
  approx(s7.cp, 74.15, 1.0)
  // Near-saturation throws outside-domain error rather than bogus phase-crossing
  assert.throws(() => lookup('waterSteam', { T: 99.974, P: 101.325 }))
})

test('thermodynamics: cubicEOS, virial, rxnEq', () => {
  const eos = lookup('cubicEOS', { Tr: 1.5, Prd: 1 }).values
  assert.ok(eos.zPR > 0.9 && eos.zPR < 0.96 && eos.zSRK > 0.91 && eos.zSRK < 0.97)
  const vir = lookup('virial', { Tr: 1.5, Prd: 0.5 }).values
  approx(vir.b0, 0.083 - 0.422 / 1.5 ** 1.6, 1e-9)
  const eq = lookup('rxnEq', { kelvin: 600 }).values
  assert.ok(eq.kWGS > 1 && eq.kSMR < -1)
})

test('virial equation gives no Z or φ where the fluid is too dense for it', () => {
  const dense = lookup('virial', { Tr: 0.5, Prd: 2 }).values
  assert.ok(Number.isFinite(dense.b0) && dense.z0 === null && dense.phi0 === null)
  assert.equal(lookup('virial', { Tr: 0.7, Prd: 0.2 }).values.z0, null)
  assert.ok(lookup('virial', { Tr: 0.7, Prd: 0.09 }).values.z0 > 0.9)
  const { cols, rows } = globalThis.grids.virial
  const z0 = cols.indexOf('z0')
  assert.ok(rows.every((row) => row[z0] === null || row[z0] > 0))
})

test('heat transfer: condensation, boiling, viewExtra, shapeExtra, naturalHoriz, hilpert, metals', () => {
  const cond = lookup('condensation', { reFilm: 200, nTubes: 4 }).values
  approx(cond.tubeRatio, 4 ** -0.25, 1e-9)
  const boil = lookup('boiling', { dTe: 10, P: 101.325 }).values
  assert.ok(boil.qCHF > 1.0 && boil.qCHF < 1.35 && boil.qNuc > 50)
  approx(lookup('shapeExtra', { Xg: 2 }).values.diskSemiS, 2, 1e-9)
  assert.ok(lookup('viewExtra', { Xg: 2, Yg: 2 }).values.sphereDiskF > 0.2)
  assert.ok(lookup('naturalHoriz', { Ra: 1e6, Pr: 0.71 }).values.horizUp > 10)
  const hil = lookup('hilpert', { Re: 10000, Pr: 0.71 }).values
  approx(hil.hilpertC, 0.193, 1e-9)
  approx(hil.hilpertM, 0.618, 1e-9)
  approx(lookup('metalsK', { kelvin: 300 }).values.kCu, 401, 1e-6)
  assert.ok(globalThis.grids.overallU.rows.length >= 18)
  assert.ok(globalThis.grids.emissivity.rows.length >= 28)
  assert.ok(globalThis.grids.fouling.rows.length >= 18)
  assert.ok(globalThis.grids.rohsenow.rows.length >= 15)
})

test('pool boiling flux matches Rohsenow with CoolProp liquid properties above 1 atm', () => {
  for (const [P, flux] of [[101.325, 139.7], [500, 428.1], [1000, 679.4], [2000, 1075.2], [5000, 2098.3]])
    approx(lookup('boiling', { dTe: 10, P }).values.qNuc, flux, flux * 0.02)
})

test('fluid mechanics: dragShapes, flowMeters, settling, npsh, minor, extended units', () => {
  const dLow = lookup('dragShapes', { Re: 1000 }).values
  const dCrisis = lookup('dragShapes', { Re: 5e5 }).values
  assert.ok(dLow.cdSphere > 0.42 && dLow.cdSphere < 0.52 && dCrisis.cdSphere < 0.25)
  assert.ok(lookup('flowMeters', { Re: 2e5, boreRatio: 0.5 }).values.cdVenturi > 0.99)
  assert.equal(lookup('dragShapes', { Re: 0.5 }).values.cdCyl, null)
  for (const Re of [1.5, 133]) {
    const below = lookup('dragShapes', { Re: Re * 0.999 }).values.cdDisk
    const above = lookup('dragShapes', { Re: Re * 1.001 }).values.cdDisk
    approx(below, above, above * 0.005)
  }
  const set = lookup('settling', { archimedes: 1e4 }).values
  assert.ok(set.reTermSph > 100 && set.reTermSph < 250)
  assert.ok(lookup('npsh', { T: 100 }).values.hv0 > 10)
  assert.ok(globalThis.grids.minor.rows.length >= 22)
  approx(convert(1, 'ft', 'm'), 0.3048, 1e-9)
  approx(convert(10, 'cP', 'Pa·s'), 0.01, 1e-9)
  approx(convert(100, 'Btu/(h·ft²·°F)', 'W/(m²·K)'), 567.826334, 1e-4)
})

test('only fittings with an equivalent length scale with the friction factor', () => {
  const supplementFor = (name) => {
    const minorID = globalThis.grids.minor.categories.indexOf(name)
    return globalThis.v3Supplements.minor(lookup('minor', { minorID }).values, { minorID }, String)
  }
  assert.equal(supplementFor('Pipe entrance · sharp-edged'), null)
  assert.equal(supplementFor('Pipe exit (submerged)'), null)
  assert.equal(supplementFor('Elbow · 90° standard').compute(0.03), 'KL = ' + 0.03 * 30)
})

test('mass transfer & balances: gpdc, gasPairD, wettedWall, henryPolar, packing, dryingAir, heatSolution, combustion', () => {
  const g1 = lookup('gpdc', { flv: 0.1 }).values
  const g2 = lookup('gpdc', { flv: 1.0 }).values
  assert.ok(g1.yFlood > 0.08 && g1.yFlood < 0.18 && g2.yFlood > 0.018 && g2.yFlood < 0.04)
  const gp = lookup('gasPairD', { kelvin: 298.15, atmP: 1 }).values
  assert.ok(gp.dCE > 1e-5 && gp.dCE < 2.2e-5 && gp.dFuller > 1e-5 && gp.dFuller < 2.2e-5)
  assert.ok(lookup('wettedWall', { Re: 10000, Sc: 0.6 }).values.Sh > 30)
  assert.ok(lookup('henryPolar', { T: 25 }).values.khNH3 > 50)
  assert.ok(globalThis.grids.packing.rows.length >= 22)
  approx(lookup('dryingAir', { T: 90, R: 10 }).values.pSat, 70.18, 0.2)
  approx(lookup('heatSolution', { rSol: 10 }).values.h2so4, -67.03, 0.05)
  approx(lookup('combustion', { combustionID: 3 }).values.hhvMol, 890.36, 0.05)
  assert.ok(globalThis.grids.units.rows.length >= 26)
})

test('unit operations: depriester, fairFlood, oconnell, fenskeUnderwood, activityModels, LLE, Ponchon, Azeotrope, Solubility', () => {
  const dp = lookup('depriester', { T: 0, P: 101.325 }).values
  assert.ok(dp.knC4 > 0.85 && dp.knC4 < 1.2 && dp.kC3 > 3 && dp.knC5 < 0.4)
  const ff = lookup('fairFlood', { flv: 0.1, traySpace: 610 }).values
  assert.ok(ff.csbSI > 0.08 && ff.csbSI < 0.125)
  assert.ok(lookup('oconnell', { alphaMu: 0.5 }).values.eoDist > 50)
  const fug = lookup('fenskeUnderwood', { alphaKey: 2.2, purity: 98 }).values
  assert.ok(fug.nMinF > 9 && fug.nMinF < 11 && fug.stagesFUG > 18 && fug.stagesFUG < 24)
  assert.ok(lookup('activityModels', { xi: 25 }).values.g1Wil > 1.5)
  const az = lookup('acetoneChloroformVLE', { xi: 35 }).values
  assert.ok(az.T > 63.8 && az.T < 65.8 && Math.abs(az.yi - 35) < 5)
  assert.ok(lookup('lleEther', { xRaf: 13 }).values.xExt > 4)
  assert.ok(lookup('lleMibk', { xRaf: 10 }).values.xExt > 15)
  const pon = lookup('ponchon', { xWt: 30 }).values
  assert.ok(pon.hVap > 1450 && pon.hLiq > 200)
  approx(lookup('solubility', { T: 20 }).values.solNaCl, 35.9, 0.05)
})

test('reaction engineering & process control: varVolume, weiszHicks, pelletOrders, catalystCriteria, eqConversion, rtdCurves, fopdtTuning, bode', () => {
  const vv = lookup('varVolume', { Da: 1, expansion: 0 }).values
  approx(vv.cstr1, 50, 1e-6)
  approx(vv.pfr1, 100 * (1 - Math.exp(-1)), 1e-6)
  const wh0 = lookup('weiszHicks', { thiele: 1, betaPellet: 0 }).values
  approx(wh0.eta20, 3 * (1 / Math.tanh(1) - 1), 1e-3)
  const whExo = lookup('weiszHicks', { thiele: 1, betaPellet: 0.25 }).values
  assert.ok(whExo.eta20 > 1.5)
  const po = lookup('pelletOrders', { thiele: 2 }).values
  approx(po.slab0, Math.sqrt(2) / 2, 1e-9)
  assert.ok(lookup('catalystCriteria', { thiele: 0.2, BiM: 100 }).values.cWP < 0.05)
  assert.ok(lookup('eqConversion', { T: 25, dHrxn: -50 }).values.xeAB > 90)
  assert.ok(lookup('rtdCurves', { thetaRTD: 1 }).values.eTank10 > 1)
  const tune = lookup('fopdtTuning', { deadRatio: 0.25 }).values
  approx(tune.kcSIMC, 2.0, 1e-9)
  const bd = lookup('bode', { wTau: 1 }).values
  approx(bd.ar1, -10 * Math.log10(2), 1e-9)
  approx(bd.ph1, -45, 1e-9)
  assert.ok(globalThis.grids.laplace.rows.length >= 22)
})

test('Mears criterion of 0.15 means a 5% loss across the external film', () => {
  const { cWP, cMears, etaOverall } = lookup('catalystCriteria', { thiele: 1, BiM: 5 }).values
  approx(cMears, cWP / 5, 1e-12)
  const internalEffectiveness = cWP / 1 ** 2
  approx(internalEffectiveness / etaOverall, 1 + cMears / 3, 1e-12)
})

test('catalog release binds v3 and hides consolidated duplicates while keeping backward-compatible grids', () => {
  const root = path.resolve(__dirname, '..')
  const catalog = new Function(
    'grids',
    'library',
    'v3',
    ['catalog.js', 'release.js'].map((x) => fs.readFileSync(path.join(root, 'js', x), 'utf8')).join('\n') +
      '\nreturn {tables,fields,subjects,sources}',
  )(globalThis.grids, globalThis.library, globalThis.v3)
  assert.equal(catalog.tables.lowSteam.hidden, true)
  assert.equal(catalog.tables.drying80.hidden, true)
  assert.equal(catalog.tables.order0.hidden, true)
  assert.ok(catalog.tables.waterSteam && !catalog.tables.waterSteam.hidden)
  assert.ok(catalog.tables.dryingAir && !catalog.tables.dryingAir.hidden)
  assert.ok(catalog.tables.varVolume && !catalog.tables.varVolume.hidden)
  assert.ok(globalThis.grids.order2 && globalThis.grids.lowSteam && globalThis.grids.drying80)
  const visibleTables = Object.values(catalog.tables).filter((t) => !t.hidden).length
  assert.ok(visibleTables >= 150, `Expected >= 150 visible tables, got ${visibleTables}`)
})
