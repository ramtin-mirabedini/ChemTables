const test = require('node:test')
const assert = require('node:assert/strict')
const { lookup } = require('../js/engine.js')
const close = (n, expected, tol = 1e-9) =>
  assert.ok(Math.abs(n - expected) <= tol, n + ' vs ' + expected)

test('NISTIR 5078 Table 1 at 100 °C, including saturation pressure and liquid/vapor enthalpy', () => {
  const r = lookup('steam', { T: 100 })
  assert.equal(r.method, 'Direct equation')
  close(r.values.P, 101.42, 0.005)
  close(r.values.hf, 419.17, 0.08)
  close(r.values.hg, 2675.6, 0.05)
  close(r.values.hfg, 2256.4, 0.08)
})

test('heat and mass transfer charts have independent anchor points', () => {
  close(lookup('blackbody', { lt: 3000 }).values.rad, 0.2732, 0.0002)
  close(lookup('heisler', { Fo: 1, Bi: 1 }).values.wall, 0.534, 0.001)
  close(lookup('heisler', { Fo: 1, Bi: 1 }).values.sphere, 0.108, 0.001)
  close(lookup('kremser', { A: 1 }).values.stage3, 75)
})

test('viscosity in mPa s, Henry solubility, NTU, distillation and ideal reactor limits', () => {
  close(lookup('liquids', { T: 20 }).values.water, 1.002, 0.001)
  close(lookup('gases', { T: 20 }).values.air, 0.0182, 0.0001)
  close(lookup('henry', { T: 25 }).values.kh, 0.035)
  close(lookup('ntu', { N: 1, C: 1 }).values.counter, 0.5)
  close(lookup('xy', { x: 100 }).values.T, 80.1, 0.1)
  close(lookup('reactors', { Da: 1 }).values.cstr, 50)
})

test('course tables include thermal, flow, gas, solvent, equilibrium and quality data', () => {
  close(lookup('air', { T: 20 }).values.rho, 1.205, 0.002)
  close(lookup('water', { T: 25 }).values.rho, 997.05, 0.01)
  close(lookup('friction', { Re: 100000, e: 0.001 }).values.f, 0.022175, 1e-6)
  close(lookup('nitrogen', { T: 25 }).values.dh, 0)
  close(lookup('vle', { T: 80, x: 100 }).values.y, 100)
  close(lookup('wet', { T: 100, q: 50 }).values.h, 1547.37, 0.05)
  assert.ok(Object.keys(globalThis.grids).length >= 19)
})

test('unit conversion preserves the state and handles absolute pressure', () => {
  const { convert } = require('../js/engine')
  close(convert(212, '°F', '°C'), 100)
  close(convert(100, '°C', 'K'), 373.15)
  close(convert(1, 'atm', 'Pa'), 101325)
  close(convert(0.5, 'MPa', 'bar'), 5)
  assert.throws(() => convert(50, 'K', 'bar'))
  assert.throws(() => lookup('steam', { T: '' }))
  assert.throws(() => lookup('steam', { T: 371 }))
  assert.throws(() => lookup('steam', { T: 100, P: 100 }))
})

test('published CoolProp examples and NISTIR 5078 compressed water at 8 MPa', () => {
  close(lookup('r134a', { T: 25 }).values.hg, 412.33395, 0.00001)
  close(lookup('compressed', { T: 100, P: 8000 }).values.h, 425.11, 0.08)
  close(lookup('compressed', { T: 100, P: 9000 }).values.h, 425.86, 0.08)
  close(lookup('steamP', { P: 101.325 }).values.T, 99.9743, 0.0002)
  close(lookup('humid', { T: 25, R: 50 }).values.W, 0.009926, 0.000001)
})

test('water diffusion at standard conditions and on a four-corner cell', () => {
  close(lookup('diffusion', { T: 0, P: 101.325 }).values.D, 0.0000211, 1e-12)
  const r = lookup('diffusion', { T: 0.5, P: 99.5 })
  assert.equal(r.method, 'Direct equation')
  assert.deepEqual(
    r.points.map((p) => p.weight),
    [0.25, 0.25, 0.25, 0.25],
  )
  close(r.values.D, 2.156e-5, 1e-8)
})

test('two neighboring temperatures contribute equally at 100.5 °C', () => {
  const r = lookup('steam', { T: 100.5 })
  assert.equal(r.method, 'Direct equation')
  close(r.values.P, 103.255, 0.02)
  assert.deepEqual(
    r.points.map((p) => [p.coords.T, p.weight]),
    [
      [100, 0.5],
      [101, 0.5],
    ],
  )
  const w = lookup('water', { T: 25.5 })
  assert.equal(w.method, 'Linear interpolation')
  assert.deepEqual(
    w.points.map((p) => [p.coords.T, p.weight]),
    [
      [25, 0.5],
      [26, 0.5],
    ],
  )
})
