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
  const condSup = globalThis.v3Supplements.condensation(null, { reFilm: 5000, nTubes: 1 }, (x) => x.toFixed(4))
  assert.ok(condSup.compute(5.0) !== condSup.compute(2.0), 'turbulent condensation must depend on Prl')
  const boil = lookup('boiling', { dTe: 10, P: 101.325 }).values
  assert.ok(boil.qCHF > 1.0 && boil.qCHF < 1.35 && boil.qNuc > 50)
  // Official IAPWS-2008 viscosity verification table (R12-08, μ2 = 1)
  approx(globalThis.v3.if97.if97Viscosity(298.15, 998) * 1e6, 889.73510015, 1e-5)
  approx(globalThis.v3.if97.if97Viscosity(873.15, 600) * 1e6, 77.43019523, 1e-5)
  approx(lookup('shapeExtra', { Xg: 2 }).values.diskSemiS, 2, 1e-9)
  // Incropera 7th/8th ed. horizDown = 0.52 Ra^0.2 for 1e4 <= Ra <= 1e9
  const nh = lookup('naturalHoriz', { Ra: 1e6, Pr: 0.71 }).values
  assert.ok(nh.horizUp > 10)
  approx(nh.horizDown, 0.52 * (1e6) ** 0.2, 1e-9)
  assert.equal(lookup('naturalHoriz', { Ra: 1e10, Pr: 0.71 }).values.horizDown, null)
  const nhSup = globalThis.v3Supplements.naturalHoriz(null, { Ra: 1e6, Pr: 0.71 }, (x) => x.toFixed(4))
  assert.ok(nhSup.compute(1.5).includes('Berkovsky–Polevikov') && nhSup.compute(25).includes('MacGregor–Emery'))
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
  // Sucker & Brauer (1975) cylinder drag: valid for Re <= 2e5, null above onset of drag crisis
  assert.ok(lookup('dragShapes', { Re: 0.5 }).values.cdCyl > 10)
  assert.equal(dCrisis.cdCyl, null)
  // ISO 5167-4 Classical Venturi: valid only for 2e5 <= Re <= 1e6 and 0.4 <= beta <= 0.75
  assert.ok(lookup('flowMeters', { Re: 2e5, boreRatio: 0.5 }).values.cdVenturi === 0.995)
  assert.equal(lookup('flowMeters', { Re: 1e5, boreRatio: 0.5 }).values.cdVenturi, null)
  assert.equal(lookup('flowMeters', { Re: 5e5, boreRatio: 0.3 }).values.cdVenturi, null)
  for (const Re of [1.5, 133]) {
    const below = lookup('dragShapes', { Re: Re * 0.999 }).values.cdDisk
    const above = lookup('dragShapes', { Re: Re * 1.001 }).values.cdDisk
    approx(below, above, above * 0.005)
  }
  const set = lookup('settling', { archimedes: 1e4 }).values
  assert.ok(set.reTermSph > 100 && set.reTermSph < 250)
  assert.ok(lookup('npsh', { T: 100 }).values.hv0 > 10)
  // NPSH exact IF97 water & Rackett organic densities at 20 C
  const npshSup = globalThis.v3Supplements.npsh(lookup('npsh', { T: 20 }).values, { T: 20 }, (x) => x.toFixed(2))
  assert.ok(npshSup.compute(101.325, '0').includes('998.21 kg/m³'))
  assert.ok(npshSup.compute(101.325, '3').includes('875.44 kg/m³'))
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
  approx(g1.y80 / g1.yFlood, 0.64, 1e-12)
  approx(g1.y70 / g1.yFlood, 0.49, 1e-12)
  approx(g1.y60 / g1.yFlood, 0.36, 1e-12)
  const gpdcSup = globalThis.v3Supplements.gpdc(g1, { flv: 0.1 }, (x) => x.toFixed(2)).compute(170)
  assert.ok(gpdcSup.includes('Kister–Gill ΔP_flood'), gpdcSup)
  const gp = lookup('gasPairD', { kelvin: 298.15, atmP: 1 }).values
  assert.ok(gp.dCE > 1e-5 && gp.dCE < 2.2e-5 && gp.dFuller > 1e-5 && gp.dFuller < 2.2e-5)
  assert.ok(lookup('wettedWall', { Re: 10000, Sc: 0.6 }).values.Sh > 30)
  const hp = lookup('henryPolar', { T: 25 }).values
  approx(hp.khNH3, 59, 1e-9)
  approx(hp.khSO2, 1.3, 1e-9)
  approx(hp.khHCl, 1500, 1e-9)
  approx(hp.khCl2, 0.095, 1e-9)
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

test('Phase 1 (v3.3.1): Fair (Lygeros & Magoulas), Eckert GPDC (Kessler & Wankat), NRTL reconciliation & Rohsenow Csf', () => {
  // 1. Fair tray flooding — Lygeros & Magoulas (1986) for Ts = 609.6 mm (24 in) and 457.2 mm (18 in)
  const f001 = lookup('fairFlood', { flv: 0.01, traySpace: 609.6 }).values
  const f010 = lookup('fairFlood', { flv: 0.1, traySpace: 609.6 }).values
  const f100 = lookup('fairFlood', { flv: 1.0, traySpace: 609.6 }).values
  approx(f001.csbSI, 0.1104, 1e-3)
  approx(f010.csbSI, 0.0939, 1e-3)
  approx(f100.csbSI, 0.0343, 1e-3)
  approx(f100.csbUS, 0.1127, 2e-3)
  // Cross-check Ts = 18 in (457.2 mm) vs Kessler & Wankat (1988) 18" fit at FLV = 0.1 and 1.0
  const f18_01 = lookup('fairFlood', { flv: 0.1, traySpace: 457.2 }).values.csbUS
  const kw18_01 = 10 ** (-1.0262 - 0.63153 * Math.log10(0.1) - 0.20097 * Math.log10(0.1) ** 2)
  approx(f18_01, kw18_01, kw18_01 * 0.05)
  const f18_10 = lookup('fairFlood', { flv: 1.0, traySpace: 457.2 }).values.csbUS
  const kw18_10 = 10 ** -1.0262
  approx(f18_10, kw18_10, kw18_10 * 0.05)

  // 2. Eckert GPDC flooding — Kessler & Wankat (1988)
  approx(lookup('gpdc', { flv: 0.01 }).values.yFlood, 0.2070, 5e-4)
  approx(lookup('gpdc', { flv: 0.1 }).values.yFlood, 0.1320, 5e-4)
  approx(lookup('gpdc', { flv: 1.0 }).values.yFlood, 0.02149, 2e-4)
  approx(lookup('gpdc', { flv: 5.0 }).values.yFlood, 0.00268, 2e-4)

  // 3. Activity models reconciled with ChemSep NRTL infinite-dilution limits & Van Laar negative deviation
  const aqPairs = [
    ['Ethanol / Water (1 atm · ChemSep NRTL basis)', 'ethanolVLE'],
    ['Methanol / Water (1 atm · ChemSep NRTL basis)', 'methanolVLE'],
    ['Acetone / Water (1 atm · ChemSep NRTL basis)', 'acetoneVLE'],
  ]
  for (const [label, vleId] of aqPairs) {
    const vle0 = lookup(vleId, { xi: 0 }).values
    const vle100 = lookup(vleId, { xi: 100 }).values
    const sup0 = globalThis.v3Supplements.activityModels(null, { xi: 0 }, (x) => Number(x.toPrecision(6)).toString()).compute(null, label)
    const sup100 = globalThis.v3Supplements.activityModels(null, { xi: 100 }, (x) => Number(x.toPrecision(6)).toString()).compute(null, label)
    assert.ok(sup0.includes('ChemSep NRTL'), `${label} missing NRTL comparison`)
    const g1Inf = Number(vle0.g1.toPrecision(4))
    const g2Inf = Number(vle100.g2.toPrecision(4))
    assert.ok(sup0.includes(String(g1Inf).slice(0, 4)), `${label} x=0 expected g1=${g1Inf} in ${sup0}`)
    assert.ok(sup100.includes(String(g2Inf).slice(0, 4)), `${label} x=100 expected g2=${g2Inf} in ${sup100}`)
  }
  // Check default Ethanol/Water table matches ethanolVLE infinite dilution exactly
  approx(lookup('activityModels', { xi: 0 }).values.g1Marg, lookup('ethanolVLE', { xi: 0 }).values.g1, 1e-3)
  approx(lookup('activityModels', { xi: 0 }).values.g1VL, lookup('ethanolVLE', { xi: 0 }).values.g1, 1e-3)
  approx(lookup('activityModels', { xi: 0 }).values.g1Wil, lookup('ethanolVLE', { xi: 0 }).values.g1, 1e-2)
  approx(lookup('activityModels', { xi: 100 }).values.g2Marg, lookup('ethanolVLE', { xi: 100 }).values.g2, 1e-3)
  approx(lookup('activityModels', { xi: 100 }).values.g2VL, lookup('ethanolVLE', { xi: 100 }).values.g2, 1e-3)
  approx(lookup('activityModels', { xi: 100 }).values.g2Wil, lookup('ethanolVLE', { xi: 100 }).values.g2, 1e-2)
  // Negative-deviation Acetone/Chloroform must compute genuine Van Laar (distinct from Margules) & match VLE
  const acOut = globalThis.v3Supplements.activityModels(null, { xi: 25 }, (x) => x.toFixed(4)).compute(null, 'Acetone / Chloroform (1 atm · 56–65 °C)')
  const mMatch = acOut.match(/Margules: γ₁ = ([\d.]+), γ₂ = ([\d.]+)/)
  const vMatch = acOut.match(/Van Laar: γ₁ = ([\d.]+), γ₂ = ([\d.]+)/)
  assert.ok(mMatch && vMatch, acOut)
  assert.notEqual(mMatch[1], vMatch[1], `Van Laar fell back to Margules: ${acOut}`)
  // Infinite-dilution consistency between activityModels and acetoneChloroformVLE
  const ac0 = lookup('acetoneChloroformVLE', { xi: 0 }).values.g1
  const ac100 = lookup('acetoneChloroformVLE', { xi: 100 }).values.g2
  const acSup0 = globalThis.v3Supplements.activityModels(null, { xi: 0 }, (x) => x.toFixed(4)).compute(null, 'Acetone / Chloroform (1 atm · 56–65 °C)')
  const acSup100 = globalThis.v3Supplements.activityModels(null, { xi: 100 }, (x) => x.toFixed(4)).compute(null, 'Acetone / Chloroform (1 atm · 56–65 °C)')
  assert.ok(acSup0.includes(ac0.toFixed(4)) && acSup100.includes(ac100.toFixed(4)), `${acSup0} | ${acSup100}`)
  // Ponchon endpoints match CoolProp steam & NIST/DIPPR ethanol
  const p0 = lookup('ponchon', { xWt: 0 }).values
  const p100 = lookup('ponchon', { xWt: 100 }).values
  approx(p0.hLiq, 419.06, 0.2)
  approx(p0.hVap, 2675.53, 0.5)
  approx(p100.hLiq, 202.84, 0.5)
  approx(p100.hVap, 1039.75, 1.0)

  // 4. Rohsenow Csf (Incropera Table 10.1 / Çengel Table 10-3)
  const rohVal = (name) => {
    const id = globalThis.grids.rohsenow.categories.indexOf(name)
    assert.ok(id >= 0, `Missing rohsenow entry: ${name}`)
    return lookup('rohsenow', { rohsenowID: id }).values.csf
  }
  assert.equal(rohVal('Water · stainless steel (ground & polished)'), 0.008)
  assert.equal(rohVal('Water · stainless steel (mechanically polished)'), 0.0132)
  assert.equal(rohVal('Water · stainless steel (chemically etched)'), 0.0133)
  assert.equal(rohVal('Water · brass'), 0.006)
  const boilOpts = globalThis.v3Supplements.boiling(null, { dTe: 10, P: 101.325 }, String).selects[0].options
  assert.ok(boilOpts.some(([v]) => v === '0.008'), 'boiling supplement missing 0.008 option')
})

test('Phase 2A (v3.4.0): PCHIP 1D & Tensor-PCHIP 2D monotone cubic interpolation', () => {
  const { pchip1D, lookupPchip } = require('../js/engine')
  // Exact linear polynomial & knot recovery
  const xs = [0, 1, 3, 6, 10]
  const ys = xs.map((x) => 2.5 * x - 1.2)
  approx(pchip1D(xs, ys, 2.0), 2.5 * 2.0 - 1.2, 1e-12)
  approx(pchip1D(xs, ys, 3.0), 2.5 * 3.0 - 1.2, 1e-12)
  // Monotonicity / zero overshoot on steep jump (solubility KNO3)
  for (let T = 10; T <= 90; T += 2.5) {
    const a = lookupPchip('solubility', { T }).values.solKNO3
    const b = lookupPchip('solubility', { T: T + 1 }).values.solKNO3
    assert.ok(b >= a - 1e-12, `overshoot/non-monotone at T=${T}: ${a} -> ${b}`)
  }
  // Curved grid accuracy: compare PCHIP vs linear on ideal Gas Pr / thermalOil / weiszHicks
  const toRes = lookupPchip('thermalOil', { T: 122.5 })
  assert.equal(toRes.method, 'Monotone cubic (PCHIP)')
  assert.ok(toRes.linearValues && Number.isFinite(toRes.values.Pr))
  const whRes = lookupPchip('weiszHicks', { thiele: 1.07, betaPellet: 0.137 })
  assert.equal(whRes.method, 'Bicubic (Tensor-PCHIP)')
  assert.ok(whRes.linearValues && Number.isFinite(whRes.values.eta20))
  // Verify exact knots match linear identically
  const knot = lookupPchip('metalsCp', { kelvin: 300 })
  assert.equal(knot.method, 'Exact match')
  approx(knot.values.cpCu, lookup('metalsCp', { kelvin: 300 }).values.cpCu, 1e-12)
  // Ideal gas Pr/vr consistency preserved under PCHIP
  const ig = lookupPchip('ideal7', { T: 1237.5 }).values
  const expPr = Math.exp(ig.sig / 8.31446261815324)
  approx(ig.prig, expPr, 1e-9)
  approx(ig.vrig, (1237.5 + 273.15) / 298.15 / expPr, 1e-9)
})
