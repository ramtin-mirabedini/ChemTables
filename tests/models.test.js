const test = require('node:test')
const assert = require('node:assert/strict')
const { lookup, inverse } = require('../js/engine')
const approx = (a, b, tol = 1e-8) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
test('NTU is evaluated at the input, including a continuous C=1 limit', () => {
  const r = lookup('ntu', { N: 1.234, C: 1 })
  assert.equal(r.method, 'Direct equation')
  approx(r.values.counter, 1.234 / 2.234)
  approx(lookup('ntu', { N: 1, C: 0 }).values.shell2, 0.63212055883)
  approx(lookup('ntu', { N: 1, C: 0.5 }).values.shell1, 0.53994, 0.00001)
})
test('inverse lookup returns every bracketed root and rejects missing states', () => {
  approx(inverse('ntu', 'N', 'counter', 0.5, { C: 1 })[0], 1)
  approx(inverse('super', 'T', 'h', 3090.33773342, { P: 502.5 })[0], 312.5, 1e-5)
  assert.deepEqual(inverse('ntu', 'N', 'counter', 1.2, { C: 0.5 }), [])
  assert.equal(inverse('water', 'T', 'rho', 999.96, {}).length, 2)
})
test('Lee–Kesler matches a printed low-temperature vapor and dense liquid reference', () => {
  approx(lookup('lk', { Tr: 0.9, Prd: 0.1 }).values.z0, 0.9528, 0.0001)
  approx(lookup('lk', { Tr: 0.9, Prd: 1 }).values.z0, 0.163, 0.0001)
})
test('geometric midpoints, categorical data and direct correlations', () => {
  const b = globalThis.grids.profiles.axes.Bi
  const p = lookup('profiles', { pos: 0.5, Bi: Math.sqrt(b[3] * b[4]) })
  approx(p.points[0].weight, 0.5)
  assert.throws(() => lookup('critical', { criticalID: 2.5 }))
  approx(lookup('friction', { Re: 1600, e: 0.001 }).values.f, 0.04)
  assert.throws(() => lookup('friction', { Re: 3000, e: 0 }))
  approx(lookup('blackbody', { lt: 3000 }).values.rad, 0.27323, 0.0001)
})
test('engineering landmarks for shape, exchanger, compressible flow and reactor models', () => {
  approx(lookup('view', { Xg: 1, Yg: 1 }).values.parallelF, 0.199825, 0.00001)
  approx(lookup('normal', { Ma: 2, gamma: 1.4 }).values.p21, 4.5)
  approx(lookup('erf', { eta: 1 }).values.erf, 0.84270079295, 2e-7)
  approx(lookup('step', { zeta: 0.5, wn: 1 }).values.overshoot, 16.30335, 0.0001)
  approx(lookup('order2', { Da: 1, expansion: 0 }).values.pfr, 50)
})
test('IAPWS G7-04 table 6 and pure-component VLE endpoints', () => {
  const h = lookup('henryWater', { T: 26.85 }).values
  approx(Math.log(h.hO2), 1.5024, 0.00006)
  approx(Math.log(h.hCO2), -1.7508, 0.00006)
  approx(lookup('ethanolVLE', { xi: 0 }).values.T, 99.9743, 0.001)
  approx(lookup('ethanolVLE', { xi: 100 }).values.T, 78.37, 0.1)
})
