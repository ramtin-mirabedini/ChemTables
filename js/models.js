// Definitions are shared by the browser and the Node test suite.
;(function (root) {
  const defs = {},
    labels = {},
    refs = {}
  const { log, exp, expm1, sqrt, sin, cos, tanh, abs, PI, acos, acosh, atan, log10, pow } = Math
  const span = (a, b, n = 60) =>
    Array.from({ length: n + 1 }, (_, i) => Number((a + ((b - a) * i) / n).toPrecision(12)))
  const geom = (a, b, n = 80) => span(0, 1, n).map((t) => Number((a * (b / a) ** t).toPrecision(12)))
  function fields(list) {
    for (const [id, title, sym, u = '–'] of list) labels[id] = [title, sym, u]
  }
  function model(
    id,
    group,
    title,
    description,
    axes,
    defaults,
    cols,
    fn,
    source,
    note = '',
    more = {},
  ) {
    const names = Object.keys(axes)
    const list = cols.split(' ')
    const evaluate = (input) => fn(...names.map((k) => input[k]))
    let cache
    const grid = {
      axes,
      cols: list,
      evaluate,
      get rows() {
        if (!cache) {
          cache = []
          for (const x of axes[names[0]])
            for (const y of axes[names[1]] || [undefined]) {
              const vals = fn(x, y)
              cache.push(vals.map((v) => (Number.isFinite(v) ? v : null)))
            }
        }
        return cache
      },
    }
    root.grids[id] = grid
    defs[id] = {
      id,
      group,
      title,
      description,
      defaults,
      plot: list[0],
      refs: source.split(' '),
      note,
      ...more,
    }
  }
  function ntu(n, c) {
    const one = -expm1(-n)
    if (c === 0 || n === 0) return Array(7).fill(one)
    const shell = (k) => {
      const a = sqrt(1 + c * c)
      const e = 2 / (1 + c + a / tanh((n * a) / (2 * k)))
      return k === 1 ? e : (e * (2 - e * (1 + c))) / (1 - c * e * e)
    }
    const diff = -expm1(-n * (1 - c))
    return [
      c === 1 ? n / (1 + n) : diff / (1 - c + c * diff),
      -expm1(-n * (1 + c)) / (1 + c),
      shell(1),
      shell(2),
      -expm1((expm1(-c * n ** 0.78) * n ** 0.22) / c),
      -expm1(-c * one) / c,
      -expm1(expm1(-c * n) / c),
    ]
  }
  fields([
    ['shell1', 'One shell pass', 'ε₁₋₂'],
    ['shell2', 'Two shell passes', 'ε₂₋₄'],
    ['unmixed', 'Crossflow · both unmixed', 'εᵤ'],
    ['maxMix', 'Crossflow · Cmax mixed', 'εₘₐₓ'],
    ['minMix', 'Crossflow · Cmin mixed', 'εₘᵢₙ'],
  ])
  model(
    'ntu',
    1,
    'Heat Exchanger Effectiveness',
    'Seven flow arrangements, including the phase-change limit at Cᵣ = 0.',
    { N: span(0, 12, 120), C: span(0, 1, 20) },
    [2, 0.5],
    'counter parallel shell1 shell2 unmixed maxMix minMix',
    ntu,
    'ntu',
    'Cᵣ = Cmin/Cmax. One or two shell passes, each with an even number of tube passes. Both-unmixed crossflow uses the standard 0.22/0.78 approximation. At Cᵣ = 0 all cases reduce to 1 − exp(−NTU).',
  )
  refs.lk = [
    'Lee–Kesler · NIST coefficients',
    'https://pages.nist.gov/teqp-docs/en/main/models/LKP.html',
  ]
  fields([
    ['Tr', 'Reduced temperature', 'Tᵣ'],
    ['Prd', 'Reduced pressure', 'Pᵣ'],
    ['z0', 'Simple fluid', 'Z⁽⁰⁾'],
    ['z1', 'Acentric correction', 'Z⁽¹⁾'],
    ['hr0', 'Residual enthalpy · base', 'Hᴿ₀/RTc'],
    ['hr1', 'Residual enthalpy · correction', 'Hᴿ₁/RTc'],
    ['sr0', 'Residual entropy · base', 'Sᴿ₀/R'],
    ['sr1', 'Residual entropy · correction', 'Sᴿ₁/R'],
    ['phi0', 'Fugacity coefficient · base', 'φ⁽⁰⁾'],
    ['phi1', 'Fugacity multiplier', 'φ⁽¹⁾'],
  ])
  const lkCoefficients = [
    [
      0.1181193, 0.265728, 0.15479, 0.030323, 0.0236744, 0.0186984, 0, 0.042724, 0.0000155428,
      0.0000623689, 0.65392, 0.060167,
    ],
    [
      0.2026579, 0.331511, 0.027655, 0.203488, 0.0313385, 0.0503618, 0.016901, 0.041577, 0.000048736,
      0.00000740336, 1.226, 0.03754,
    ],
  ]
  // r = rho R Tc / Pc. Integrate (Z-1)/r and differentiate w.r.t. inverse Tr.
  function lkFluid(T, p, coeff) {
    const [b1, b2, b3, b4, c1, c2, c3, c4, d1, d2, beta, gamma] = coeff
    const t = 1 / T,
      B = b1 - b2 * t - b3 * t * t - b4 * t ** 3,
      C = c1 - c2 * t + c3 * t ** 3,
      D = d1 + d2 * t
    function residual(r) {
      const q = gamma * r * r
      return (
        r * (1 + B * r + C * r * r + D * r ** 5 + c4 * t ** 3 * r * r * (beta + q) * exp(-q)) - p * t
      )
    }
    function properties(r) {
      const z = (p * t) / r,
        q = gamma * r * r
      const E = ((c4 * t ** 3) / (2 * gamma)) * (1 + beta - (1 + beta + q) * exp(-q))
      const a = B * r + (C * r * r) / 2 + (D * r ** 5) / 5 + E
      const d =
        (-b2 - 2 * b3 * t - 3 * b4 * t * t) * r +
        ((-c2 + 3 * c3 * t * t) * r * r) / 2 +
        (d2 * r ** 5) / 5 +
        (3 * E) / t
      const g = a + z - 1 - log(z),
        h = d + (z - 1) * T
      return [z, h, h / T - g, g, r]
    }
    let best = null,
      lo = 0
    for (let i = 1; i <= 360; i++) {
      const hi = i / 20
      if (residual(lo) <= 0 && residual(hi) > 0) {
        let a = lo,
          b = hi
        for (let j = 0; j < 52; j++) {
          const m = (a + b) / 2
          if (residual(m) > 0) b = m
          else a = m
        }
        const candidate = properties((a + b) / 2)
        if (!best || candidate[3] < best[3]) best = candidate
        if (T >= 1.01) break
      }
      lo = hi
    }
    if (!best) throw RangeError('No stable Lee–Kesler root found.')
    return best
  }
  function lk(T, p) {
    const [a, b] = lkCoefficients.map((c) => lkFluid(T, p, c))
    // Do not mix the low- and high-density branches of different reference fluids.
    const mismatch = T < 1 && Math.max(a[4] / b[4], b[4] / a[4]) > 2
    const output = []
    for (let i = 0; i < 4; i++) {
      const f = i === 3 ? exp : (x) => x
      output.push(f(a[i]), mismatch ? null : f((b[i] - a[i]) / 0.3978))
    }
    return output
  }
  model(
    'lk',
    0,
    'Lee–Kesler Tables',
    'Generalized compressibility, departures and fugacity by reduced state.',
    {
      Tr: span(0.5, 4, 140),
      Prd: [
        0.01, 0.025, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.5, 2, 2.5,
        3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30,
      ],
    },
    [1.5, 1],
    'z0 z1 hr0 hr1 sr0 sr1 phi0 phi1',
    lk,
    'lk',
    'At fixed Tᵣ and Pᵣ the lowest Gibbs energy root is selected for each reference fluid. Y = Y⁽⁰⁾ + ωY⁽¹⁾ for Z, Hᴿ/RTc and Sᴿ/R. ln φ = ln φ⁽⁰⁾ + ω ln φ⁽¹⁾. Corrections are omitted for density ratios above 2 below critical temperature. Avoid states near coexistence.',
  )
  function solveIncreasing(fn, value, a, b) {
    if (value > fn(b) || value < fn(a)) return null
    for (let i = 0; i < 55; i++) {
      const x = (a + b) / 2
      if (fn(x) < value) a = x
      else b = x
    }
    return (a + b) / 2
  }
  const flowNames = ['shell1', 'shell2', 'unmixed', 'maxMix', 'minMix']
  fields([
    ['PR', 'Cold-side effectiveness', 'P'],
    ['RR', 'Terminal change ratio', 'R'],
    ...flowNames.map((k, i) => ['F' + k, labels[k][0], 'F' + (i + 1)]),
  ])
  model(
    'lmtd',
    1,
    'LMTD Correction Factors',
    'Shell-and-tube and crossflow configurations at specified P and R.',
    { PR: span(0.01, 0.99, 98), RR: geom(0.1, 10, 40) },
    [0.4, 0.8],
    flowNames.map((k) => 'F' + k).join(' '),
    (p, r) => {
      const e = p * Math.max(1, r),
        c = Math.min(r, 1 / r)
      const u = 1 - p,
        v = 1 - p * r
      if (e >= 1) return flowNames.map(() => null)
      const lm = abs(u - v) < 1e-10 ? u : (u - v) / log(u / v)
      return flowNames.map((k, i) => {
        const n = solveIncreasing((x) => ntu(x, c)[i + 2], e, 0, 100)
        return n ? e / (lm * n) : null
      })
    },
    'ntu',
    'P = ΔTcold/(Th,in − Tc,in), R = |ΔThot|/ΔTcold. Solve the effectiveness relation for NTU, then F = ε/(NTU × normalized counterflow LMTD). Dashes indicate no solution within 100 NTU. Crossflow with both fluids unmixed uses an approximation.',
    { compare: true },
  )
  model(
    'diffusion',
    3,
    'Water Vapor Diffusivity',
    'Mass diffusivity of dilute water vapor in air.',
    { T: span(-40, 40, 80), P: span(60, 110, 50) },
    [25, 101.325],
    'D',
    (t, p) => [(2.11e-5 * ((t + 273.15) / 273.15) ** 1.94 * 101.325) / p],
    'diffusion',
    'Hall–Pruppacher correlation. D = 2.11 × 10⁻⁵ (T/273.15 K)¹·⁹⁴ × (1 atm/P).',
  )
  model(
    'henry',
    3,
    'Henry’s Law · CO₂',
    'Dilute carbon dioxide solubility in water.',
    { T: span(1, 29, 28) },
    [25],
    'kh',
    (t) => [0.035 * exp(2400 * (1 / (t + 273.15) - 1 / 298.15))],
    'henry',
    'Molality per CO₂ partial pressure. Selected NIST coefficient 0.035 mol/(kg·bar), slope 2400 K. No chemical reaction correction.',
  )
  model(
    'reactors',
    6,
    'First-Order Conversion',
    'Compare ideal plug flow and stirred tanks.',
    { Da: span(0, 10, 100) },
    [1],
    'cstr pfr',
    (d) => [(100 * d) / (1 + d), -100 * expm1(-d)],
    'fogler',
    'Constant density isothermal first-order reaction. Da = kτ.',
  )
  model(
    'friction',
    2,
    'Moody Chart',
    'Darcy and Fanning factors for laminar and turbulent pipe flow.',
    {
      Re: [...geom(100, 2099, 30), 2100, 3000, ...geom(4000, 1e8, 130)],
      e: [0, ...geom(0.000001, 0.05, 30)],
    },
    [1e5, 0.001],
    'f ff',
    (r, e) => {
      if (r < 2100) return [64 / r, 16 / r]
      if (r < 4000) return [null, null]
      let y = 6
      for (let i = 0; i < 24; i++) y = -2 * log10(e / 3.7 + (2.51 * y) / r)
      return [1 / y ** 2, 0.25 / y ** 2]
    },
    'pipe',
    'Re below 2100 uses 64/Re. From 4000 the implicit Colebrook equation is solved iteratively. No prediction in transition. Fanning = Darcy / 4.',
  )
  model(
    'nusselt',
    1,
    'Turbulent Pipe Convection',
    'Dittus–Boelter for heating and cooling in smooth tubes.',
    { Re: geom(1e4, 1e6), Pr: geom(0.7, 100) },
    [1e5, 7],
    'heating cooling',
    (r, p) => [0.4, 0.3].map((n) => 0.023 * r ** 0.8 * p ** n),
    'nu',
    'Fully developed flow with L/D ≥ 10 and small property changes. Nu = 0.023 Re⁰·⁸ Prⁿ.',
  )
  model(
    'blackbody',
    1,
    'Blackbody Radiation',
    'Fraction of radiant power below a specified wavelength.',
    { lt: geom(500, 50000) },
    [3000],
    'rad',
    (lt) => {
      const u = 14387.76877 / lt
      let v = 0
      for (let j = 1; j <= 200; j++) {
        const a = j * u,
          d = (exp(-a) * (a ** 3 + 3 * a * a + 6 * a + 6)) / j ** 4
        v += d
        if (d < 1e-16) break
      }
      return [(15 * v) / PI ** 4]
    },
    'radiation',
    'Integrated Planck series with λ in μm and absolute temperature in K.',
  )
  const stageCounts = [1, 2, 3, 5, 10, 20]
  for (const stripping of [false, true]) {
    const k = stripping ? 'strip' : 'kremser',
      a = stripping ? 'Stripping' : 'Absorption'
    const axis = stripping ? 'Sf' : 'A'
    fields([
      ['Sf', 'Stripping factor', 'S'],
      ['recovery', 'Target removal', 'η', '%'],
      ['stages', 'Ideal stages', 'N'],
      ['whole', 'Minimum whole stages', '⌈N⌉'],
    ])
    model(
      k,
      3,
      'Kremser ' + a,
      'Removal by ideal countercurrent stages with linear equilibrium.',
      { [axis]: span(0.05, 5, 99) },
      [1.2],
      stageCounts.map((n) => 'stage' + n).join(' '),
      (q) =>
        stageCounts.map(
          (n) =>
            100 * (1 - 1 / Array.from({ length: n + 1 }, (_, i) => q ** i).reduce((a, b) => a + b)),
        ),
      'kremser',
      'Constant flows and solute-free entering ' +
        (stripping ? 'gas. S = mV/L.' : 'solvent. A = L/(mV).'),
      { compare: true },
    )
    model(
      k + 'N',
      3,
      a + ' Stage Count',
      'Minimum ideal stages for a specified removal.',
      { [axis]: span(0.05, 5, 99), recovery: span(1, 99.9) },
      [1.3, 90],
      'stages whole',
      (q, r) => {
        const y = r / 100
        if (q <= y) return [null, null]
        const n = abs(q - 1) < 1e-10 ? y / (1 - y) : Math.log1p((q - 1) / (1 - y)) / log(q) - 1
        return [n, Math.ceil(n - 1e-10)]
      },
      'kremser',
      'Clean entering phase and constant flows. A target at or above the limiting recovery for a factor below one is infeasible.',
    )
  }
  Object.assign(refs, {
    conduction: [
      'Conduction shape factors · ht',
      'https://ht.readthedocs.io/en/latest/ht.conduction.html',
    ],
    view: [
      'Radiation view factors · UCSB',
      'https://sites.me.ucsb.edu/~bennett/heatlib/rad/view/index.html',
    ],
    free: ['Free convection · ht', 'https://ht.readthedocs.io/en/latest/ht.conv_free_immersed.html'],
    forced: ['External convection · ht', 'https://ht.readthedocs.io/en/latest/ht.conv_external.html'],
    banks: [
      'Tube-bank correlations · ht',
      'https://ht.readthedocs.io/en/latest/ht.conv_tube_bank.html',
    ],
    nasa: ['Isentropic relations · NASA', 'https://www.grc.nasa.gov/WWW/BGH/isentrop.html'],
    gas: ['Perfect gas dynamics · pygasflow', 'https://pygasflow.readthedocs.io/en/latest/'],
    ljref: [
      'Lennard–Jones · Chemicals',
      'https://chemicals.readthedocs.io/chemicals.lennard_jones.html',
    ],
    chapman: [
      'Chapman–Enskog · UCSB',
      'https://sites.engineering.ucsb.edu/~jbraw/chemreacfun/CHEMREACFUN-book-2nd-edition-5th-printing.pdf#page=391',
    ],
    fin: ['Fin efficiency · UW', 'https://courses.washington.edu/mengr503/Fins_Incropera.pdf'],
    drag: ['Sphere drag · Fluids', 'https://fluids.readthedocs.io/fluids.drag.html'],
    loss: [
      'Head loss · DOE',
      'https://engineeringlibrary.org/reference/head-loss-fluid-flow-doe-handbook',
    ],
  })
  fields([
    ['eta', 'Similarity coordinate', 'η'],
    ['erf', 'Error function', 'erf'],
    ['erfc', 'Complement', 'erfc'],
    ['Xg', 'First dimension ratio', 'X'],
    ['Yg', 'Second dimension ratio', 'Y'],
    ['parallelF', 'Parallel rectangles', 'F₁₂'],
    ['perpF', 'Perpendicular rectangles', 'F₁₂'],
    ['diskF', 'Coaxial disks', 'F₁₂'],
    ['depth', 'Center depth / diameter', 'z/D'],
    ['buried', 'Buried pipe', 'S/L'],
    ['buriedBall', 'Buried sphere', 'S/D'],
    ['rr', 'Outer / inner radius', 'r₂/r₁'],
    ['offset', 'Fractional offset', 'δ'],
    ['cylS', 'Cylindrical shell', 'S/L'],
    ['sphereS', 'Concentric spheres', 'S/r₁'],
    ['tubeS', 'Two parallel pipes', 'S/L'],
    ['twoF', 'Parallel cylinders', 'F₁₂'],
    ['cylF', 'Outer to inner cylinder', 'F₂₁'],
    ['ballF', 'Outer to inner sphere', 'F₂₁'],
  ])
  model(
    'erf',
    1,
    'Error Function',
    'Semi-infinite diffusion with a prescribed surface value.',
    { eta: span(0, 6, 120) },
    [1],
    'erf erfc',
    (x) => {
      // Positive erfc via incomplete gamma series or continued fraction.
      if (!x) return [0, 1]
      const z = x * x,
        k = (exp(-z) * x) / sqrt(PI)
      if (z < 1.5) {
        let s = 2,
          p = 2
        for (let i = 1; i < 40; i++) {
          p *= z / (i + 0.5)
          s += p
        }
        return [k * s, 1 - k * s]
      }
      let b = z + 0.5,
        d = 1 / b,
        c = 1e30,
        h = d
      for (let i = 1; i < 100; i++) {
        const a = -i * (i - 0.5)
        b += 2
        d = 1 / (a * d + b)
        c = b + a / c
        h *= d * c
      }
      return [1 - k * h, k * h]
    },
    'transient',
    'η = x/(2√(αt)) for thermal diffusion, or x/(2√(Dt)) for mass diffusion.',
    { compare: true },
  )
  model(
    'view',
    1,
    'Radiation View Factors',
    'Aligned rectangles, perpendicular surfaces and coaxial disks.',
    { Xg: geom(0.05, 20), Yg: geom(0.05, 20, 40) },
    [1, 1],
    'parallelF perpF diskF',
    (x, y) => {
      const a = sqrt(1 + x * x),
        b = sqrt(1 + y * y),
        d = sqrt(x * x + y * y),
        s = 1 + (1 + y * y) / (x * x)
      const parallelF =
        (2 / (PI * x * y)) *
        (log((a * b) / sqrt(1 + d * d)) +
          x * b * atan(x / b) +
          y * a * atan(y / a) -
          x * atan(x) -
          y * atan(y))
      const perpF =
        (x * atan(1 / x) +
          y * atan(1 / y) -
          d * atan(1 / d) +
          0.25 *
            (log((a * a * b * b) / (1 + d * d)) +
              x * x * log((x * x * (1 + d * d)) / (a * a * d * d)) +
              y * y * log((y * y * (1 + d * d)) / (b * b * d * d)))) /
        (PI * x)
      return [parallelF, perpF, (2 * (y / x) ** 2) / (s + sqrt(s * s - 4 * (y / x) ** 2))]
    },
    'view',
    'Parallel identical rectangles use width/gap and height/gap. Perpendicular surfaces use emitting depth/common edge and receiving depth/common edge. Disks use emitting and receiving radii divided by gap.',
  )
  model(
    'buried',
    1,
    'Buried Pipe & Sphere',
    'Conduction to an isothermal plane in a semi-infinite medium.',
    { depth: geom(1.5, 100) },
    [3],
    'buried buriedBall',
    (x) => [(2 * PI) / acosh(2 * x), (2 * PI) / (1 - 1 / (4 * x))],
    'conduction',
    'Use Q = k S ΔT. Long pipe with negligible ends. Sphere relation is a deep-burial approximation.',
  )
  model(
    'shells',
    1,
    'Cylinders & Spheres',
    'Conduction shape factors and concentric radiation exchange.',
    { rr: geom(1.02, 20), offset: span(0, 0.98, 49) },
    [2, 0],
    'cylS sphereS cylF ballF',
    (r, e) => [
      (2 * PI) / acosh((1 + r * r - (e * (r - 1)) ** 2) / (2 * r)),
      (4 * PI * r) / (r - 1),
      1 / r,
      1 / r ** 2,
    ],
    'conduction view',
    'Offset = distance between axes divided by radial clearance. Only the cylindrical conduction factor uses offset. Other results assume concentric surfaces. Long cylinders neglect end effects.',
  )
  model(
    'pipes',
    1,
    'Parallel Cylinders',
    'Conduction and radiation between two equal, long cylinders.',
    { Xg: geom(1.01, 100) },
    [2],
    'tubeS twoF',
    (x) => [PI / acosh(x), (sqrt(x * x - 1) + Math.asin(1 / x) - x) / PI],
    'conduction view',
    'X = center spacing / diameter. Conduction assumes an infinite medium. Radiation assumes an unobstructed view.',
  )
  fields([
    ['nuG', 'Gnielinski', 'Nu'],
    ['nuS', 'Sieder–Tate', 'Nu'],
    ['nuCB', 'Churchill–Bernstein', 'Nu'],
    ['nuW', 'Whitaker sphere', 'Nu'],
    ['inline', 'Inline tubes', 'Nu'],
    ['staggered', 'Staggered tubes', 'Nu'],
    ['Ra', 'Rayleigh number', 'Ra'],
    ['vertical', 'Vertical plate', 'Nu'],
    ['horizontal', 'Horizontal cylinder', 'Nu'],
    ['naturalBall', 'Sphere', 'Nu'],
    ['aspect', 'Short / long side', 'a/b'],
    ['nuT', 'Isothermal walls', 'Nuₜ'],
    ['nuQ', 'Uniform heat flux', 'Nuq'],
    ['po', 'Darcy Poiseuille number', 'f Re'],
  ])
  model(
    'duct',
    1,
    'Laminar Rectangular Ducts',
    'Fully developed flow with all four walls exchanging heat.',
    { aspect: span(0, 1, 100) },
    [1],
    'nuT nuQ po',
    (x) => [
      7.541 * (1 - 2.61 * x + 4.97 * x * x - 5.119 * x ** 3 + 2.702 * x ** 4 - 0.548 * x ** 5),
      8.235 * (1 - 2.0421 * x + 3.0853 * x * x - 2.4765 * x ** 3 + 1.0578 * x ** 4 - 0.1861 * x ** 5),
      96 * (1 - 1.3553 * x + 1.9467 * x * x - 1.7012 * x ** 3 + 0.9564 * x ** 4 - 0.2537 * x ** 5),
    ],
    'nu',
    'Shah–London polynomials on hydraulic diameter. Zero aspect ratio is the parallel-plate limit. Circular tube benchmarks are 3.66, 4.36 and 64.',
  )
  model(
    'gnielinski',
    1,
    'Gnielinski & Sieder–Tate',
    'Turbulent convection in a smooth tube.',
    { Re: geom(1e4, 1e6), Pr: geom(0.7, 500, 40) },
    [1e5, 7],
    'nuG nuS',
    (r, p) => {
      const a = (0.79 * log(r) - 1.64) ** -2 / 8
      return [
        (a * (r - 1000) * p) / (1 + 12.7 * sqrt(a) * (p ** (2 / 3) - 1)),
        0.027 * r ** 0.8 * p ** (1 / 3),
      ]
    },
    'nu',
    'Sieder–Tate assumes bulk and wall viscosities are equal. Fully developed flow.',
    { compare: true },
  )
  model(
    'external',
    1,
    'External Forced Convection',
    'Cylinder in crossflow and an isolated sphere.',
    { Re: geom(4, 76000), Pr: geom(0.71, 380, 40) },
    [1000, 1],
    'nuCB nuW',
    (r, p) => [
      0.3 +
        ((0.62 * sqrt(r) * p ** (1 / 3)) / (1 + (0.4 / p) ** (2 / 3)) ** 0.25) *
          (1 + (r / 282000) ** 0.625) ** 0.8,
      2 + (0.4 * sqrt(r) + 0.06 * r ** (2 / 3)) * p ** 0.4,
    ],
    'forced',
    'Whitaker assumes equal bulk and surface viscosities. Use film properties for Churchill–Bernstein.',
  )
  model(
    'tubeBanks',
    1,
    'Tube Banks',
    'Zukauskas crossflow over deep inline and staggered banks.',
    { Re: geom(1000, 2e5), Pr: geom(0.7, 100, 40) },
    [10000, 1],
    'inline staggered',
    (r, p) => [0.27 * r ** 0.63 * p ** 0.36, 0.35 * r ** 0.6 * p ** 0.36],
    'banks',
    'At least 20 rows, equal transverse and longitudinal pitch, Pr/Prwall = 1. Reynolds number is based on maximum gap velocity.',
  )
  model(
    'natural',
    1,
    'Natural Convection',
    'Churchill–Chu plates and cylinders with Churchill spheres.',
    { Ra: geom(1, 1e11), Pr: geom(0.7, 1000, 40) },
    [1e6, 0.71],
    'vertical horizontal naturalBall',
    (r, p) => [
      (0.825 + (0.387 * r ** (1 / 6)) / (1 + (0.492 / p) ** (9 / 16)) ** (8 / 27)) ** 2,
      (0.6 + (0.387 * r ** (1 / 6)) / (1 + (0.559 / p) ** (9 / 16)) ** (8 / 27)) ** 2,
      2 + (0.589 * r ** 0.25) / (1 + (0.469 / p) ** (9 / 16)) ** (4 / 9),
    ],
    'free',
    'Use plate height or body diameter for the Rayleigh number. Evaluate properties at film temperature.',
  )
  fields([
    ['Ma', 'Mach number', 'M'],
    ['gamma', 'Heat capacity ratio', 'γ'],
    ['pRatio', 'Static pressure', 'P/P₀'],
    ['tRatio', 'Static temperature', 'T/T₀'],
    ['rhoRatio', 'Static density', 'ρ/ρ₀'],
    ['Astar', 'Area ratio', 'A/A*'],
    ['M2', 'Downstream Mach', 'M₂'],
    ['p21', 'Pressure ratio', 'P₂/P₁'],
    ['t21', 'Temperature ratio', 'T₂/T₁'],
    ['rho21', 'Density ratio', 'ρ₂/ρ₁'],
    ['p021', 'Total pressure ratio', 'P₀₂/P₀₁'],
    ['ps', 'Pressure ratio', 'P/P*'],
    ['ts', 'Temperature ratio', 'T/T*'],
    ['p0s', 'Total pressure', 'P₀/P₀*'],
    ['t0s', 'Total temperature', 'T₀/T₀*'],
    ['fannoL', 'Friction length', '4fꜰL*/D'],
    ['cd', 'Sphere drag', 'Cᴅ'],
  ])
  const gasAxes = { Ma: span(0.1, 5, 98), gamma: span(1.1, 1.67, 19) }
  model(
    'isentropic',
    2,
    'Isentropic Flow',
    'Perfect gas in an adiabatic reversible nozzle.',
    gasAxes,
    [2, 1.4],
    'pRatio tRatio rhoRatio Astar',
    (m, g) => {
      const t = 1 / (1 + ((g - 1) * m * m) / 2)
      return [
        t ** (g / (g - 1)),
        t,
        t ** (1 / (g - 1)),
        (2 / ((g + 1) * t)) ** ((g + 1) / (2 * (g - 1))) / m,
      ]
    },
    'nasa',
    'Subscript 0 denotes stagnation. A* is the sonic area.',
  )
  model(
    'normal',
    2,
    'Normal Shock',
    'Downstream state relative to the upstream state.',
    { ...gasAxes, Ma: span(1, 6, 100) },
    [2, 1.4],
    'M2 p21 rho21 t21 p021',
    (m, g) => {
      const p = 1 + ((2 * g) / (g + 1)) * (m * m - 1),
        r = ((g + 1) * m * m) / (2 + (g - 1) * m * m)
      return [
        sqrt((1 + ((g - 1) / 2) * m * m) / (g * m * m - (g - 1) / 2)),
        p,
        r,
        p / r,
        r ** (g / (g - 1)) * p ** (-1 / (g - 1)),
      ]
    },
    'gas',
    'Normal shock in a calorically perfect gas.',
  )
  model(
    'fanno',
    2,
    'Fanno Flow',
    'Constant-area adiabatic flow with friction.',
    gasAxes,
    [0.5, 1.4],
    'ps ts p0s fannoL',
    (m, g) => {
      const t = (g + 1) / (2 + (g - 1) * m * m)
      return [
        sqrt(t) / m,
        t,
        t ** (-(g + 1) / (2 * (g - 1))) / m,
        (1 - m * m) / (g * m * m) + ((g + 1) / (2 * g)) * log(t * m * m),
      ]
    },
    'gas',
    'Star denotes the sonic state on the same Fanno line. fꜰ is Fanning friction factor.',
  )
  model(
    'rayleigh',
    2,
    'Rayleigh Flow',
    'Constant-area frictionless flow with heat exchange.',
    gasAxes,
    [0.5, 1.4],
    'ps ts p0s t0s',
    (m, g) => {
      const p = (1 + g) / (1 + g * m * m),
        a = (2 + (g - 1) * m * m) / (1 + g)
      return [p, (p * m) ** 2, p * a ** (g / (g - 1)), (p * m) ** 2 * a]
    },
    'gas',
    'Star denotes the sonic state on the same Rayleigh line.',
  )
  model(
    'drag',
    2,
    'Sphere Drag',
    'Schiller–Naumann drag on an isolated rigid sphere.',
    { Re: geom(0.001, 1000) },
    [100],
    'cd',
    (r) => [(24 / r) * (1 + 0.15 * r ** 0.687)],
    'drag',
    'Dilute suspension, particle Reynolds number based on slip velocity.',
  )
  Object.assign(refs, {
    fuller: [
      'Fuller volumes · Case Western',
      'https://engineering.case.edu/sites/default/files/table_transport_and_reaction_properties.pdf#page=2',
    ],
    wilke: ['Liquid diffusion · UCLA', 'https://seas.ucla.edu/stenstro/d/d14.pdf#page=50'],
    sh: [
      'Sherwood correlations · Michigan',
      'https://websites.umich.edu/~elements/6e/14chap/Ch14_Web-Additional%20Material.pdf#page=3',
    ],
    ergun: [
      'Packed beds · Auburn',
      'https://www.eng.auburn.edu/~tplacek/courses/2610/2610notesPackedBeds.pdf#page=12',
    ],
    distill: [
      'Shortcut distillation · CMU',
      'https://schneider.cheme.cmu.edu/Files/Perry%27s%20Chemical%20Engineers%27%20Handbook%207th%20Edition/13.%20Distillation.pdf#page=35',
    ],
    pellet: [
      'Catalyst effectiveness · Michigan',
      'https://public.websites.umich.edu/~elements/6e/powerpoints/2013lectures/Lec28_PDF.pdf#page=20',
    ],
    control: [
      'Second-order response · Michigan',
      'https://ctms.engin.umich.edu/CTMS/index.php?example=Introduction&section=SystemAnalysis',
    ],
    pid: [
      'Closed-loop tuning · Michigan',
      'https://eecs.umich.edu/courses/eng100/lec5/ZieglerNichols.html',
    ],
  })
  function omegaD(t) {
    return (
      1.06036 / t ** 0.1561 +
      0.193 / exp(0.47635 * t) +
      1.03587 / exp(1.52996 * t) +
      1.76474 / exp(3.89411 * t)
    )
  }
  fields([
    ['reduced', 'Reduced temperature', 'kT/ε'],
    ['collision', 'Diffusion collision integral', 'Ωᴅ'],
    ['kelvin', 'Absolute temperature', 'T', 'K'],
    ['atmP', 'Pressure', 'P', 'atm'],
    ['Sh', 'Sherwood number', 'Sh'],
    ['jD', 'Colburn factor', 'jᴅ'],
  ])
  model(
    'collision',
    3,
    'Collision Integral',
    'Neufeld diffusion collision integral for the 12–6 potential.',
    { reduced: geom(0.3, 100) },
    [2],
    'collision',
    (x) => [omegaD(x)],
    'ljref',
    'Reduced temperature is kT/ε for the interacting pair.',
  )
  const gases = {
    Hydrogen: 7.07,
    Nitrogen: 17.9,
    Oxygen: 16.6,
    CarbonDioxide: 26.9,
    CarbonMonoxide: 18.9,
    Helium: 2.88,
    Ammonia: 14.9,
    Water: 12.7,
  }
  const lj = (key) => root.grids.lj.rows[root.grids.lj.categories.indexOf(key)]
  const selected = [
    'Hydrogen',
    'Oxygen',
    'CarbonDioxide',
    'CarbonMonoxide',
    'Helium',
    'Ammonia',
    'Water',
  ]
  fields(selected.map((k) => ['gas' + k, k, 'D', 'm²/s']))
  const gasCols = selected.map((k) => 'gas' + k).join(' ')
  const gasDomain = { kelvin: span(280, 800, 104), atmP: span(0.1, 2, 19) }
  model(
    'chapman',
    3,
    'Chapman–Enskog Diffusion',
    'Binary gas diffusivities with nitrogen as the carrier gas.',
    gasDomain,
    [300, 1],
    gasCols,
    (t, p) =>
      selected.map((key) => {
        const [a, e, m] = lj(key),
          [b, f, n] = lj('Nitrogen')
        const tr = t / sqrt(e * f)
        return tr < 0.3 || tr > 100
          ? null
          : (1.8583e-7 * sqrt(t ** 3 * (1 / m + 1 / n))) / (p * ((a + b) / 2) ** 2 * omegaD(tr))
      }),
    'chapman ljref',
    'Low-density gases only. Lorentz–Berthelot mixing and Neufeld integral. Estimates for polar molecules are less reliable. Check phase separately.',
    { compare: true },
  )
  model(
    'fuller',
    3,
    'Fuller Diffusion in Air',
    'Gas diffusivities for dilute solutes in dry air.',
    gasDomain,
    [300, 1],
    gasCols,
    (t, p) =>
      selected.map(
        (key) =>
          (1e-7 * t ** 1.75 * sqrt(1 / lj(key)[2] + 1 / 28.965)) /
          (p * (Math.cbrt(gases[key]) + Math.cbrt(20.1)) ** 2),
      ),
    'fuller',
    'Low-pressure empirical method. Diffusion volumes for air, H₂, O₂, CO₂, CO, He, NH₃ and H₂O are 20.1, 7.07, 16.6, 26.9, 18.9, 2.88, 14.9 and 12.7.',
    { compare: true },
  )
  const solutes = ['Ethanol', 'Methanol', 'Acetone', 'Benzene', 'Toluene']
  fields(solutes.map((k) => ['aq' + k, k, 'D', 'm²/s']))
  model(
    'wilke',
    3,
    'Wilke–Chang in Water',
    'Infinite-dilution liquid diffusivities in water at 1 atm.',
    { T: span(5, 60, 55) },
    [25],
    solutes.map((k) => 'aq' + k).join(' '),
    (t) => {
      const g = root.grids.volumes,
        mu = root.chem.lookup('water', { T: t }).values.mu
      return solutes.map(
        (k) =>
          (7.4e-12 * sqrt(2.6 * 18.01528) * (t + 273.15)) /
          (mu * g.rows[g.categories.indexOf(k)][1] ** 0.6),
      )
    },
    'wilke cp',
    'Water association parameter 2.6. Saturated liquid volumes at normal boiling and interpolated solvent viscosity from HEOS. Dilute non-electrolytes only.',
    { compare: true },
  )
  for (const [id, title, r0, r1, s0, s1, fn] of [
    ['sphereSh', 'Ranz–Marshall Sphere', 2, 200, 0.6, 2.5, (r, s) => 2 + 0.6 * sqrt(r) * Math.cbrt(s)],
    ['plateSh', 'Laminar Flat Plate', 100, 5e5, 0.6, 50, (r, s) => 0.664 * sqrt(r) * Math.cbrt(s)],
    ['bedSh', 'Wakao Packed Bed', 3, 3000, 0.6, 1000, (r, s) => 2 + 1.1 * r ** 0.6 * Math.cbrt(s)],
    ['tubeSh', 'Turbulent Tube', 1e4, 1e5, 0.6, 100, (r, s) => 0.023 * r ** 0.8 * s ** 0.4],
  ])
    model(
      id,
      3,
      title,
      'Sherwood number and Chilton–Colburn mass transfer factor.',
      { Re: geom(r0, r1), Sc: geom(s0, s1, 30) },
      [Math.sqrt(r0 * r1), 1],
      'Sh jD',
      (r, s) => [fn(r, s), fn(r, s) / (r * Math.cbrt(s))],
      'sh',
      'jᴅ = Sh / (Re Sc¹ᐟ³). Use average plate length, tube diameter or particle diameter as appropriate. Tube uses the Dittus–Boelter analogy.',
    )
  fields([
    ['reBed', 'Modified Reynolds number', 'Re*'],
    ['bedF', 'Bed friction factor', 'f*'],
    ['visc', 'Viscous fraction', 'χ'],
    ['gillX', 'Reduced reflux', 'X'],
    ['gillY', 'Reduced stages', 'Y'],
    ['nMin', 'Minimum stages', 'Nmin'],
    ['kp', 'Affinity × pressure', 'KP'],
    ['theta', 'Fractional coverage', 'θ'],
    ['pRatioAds', 'Relative pressure', 'P/Pref'],
    ['invN', 'Freundlich exponent', '1/n'],
    ['qRatio', 'Relative uptake', 'q/qref'],
  ])
  model(
    'ergun',
    5,
    'Ergun Packed Bed',
    'Dimensionless pressure drop for spherical particles.',
    { reBed: geom(0.01, 1e5) },
    [100],
    'bedF visc',
    (r) => [150 / r + 1.75, 150 / (150 + 1.75 * r)],
    'ergun',
    'Re* = ρu dₚ/[μ(1−ε)]. ΔP/L = f* ρu² (1−ε)/(dₚ ε³). Use superficial velocity.',
  )
  model(
    'gilliland',
    5,
    'Gilliland Distillation',
    'Eduljee approximation and theoretical stage count.',
    { gillX: span(0.01, 0.99, 98), nMin: span(1, 100, 99) },
    [0.5, 10],
    'gillY stages whole',
    (x, n) => {
      const y = -expm1(((1 + 54.4 * x) * (x - 1)) / ((11 + 117.2 * x) * sqrt(x))),
        N = (n + y) / (1 - y)
      return [y, N, Math.ceil(N)]
    },
    'distill',
    'X = (R − Rmin)/(R + 1). Y = (N − Nmin)/(N + 1). Specify minimum stages independently.',
  )
  model(
    'langmuir',
    5,
    'Langmuir Isotherm',
    'Single-site equilibrium on a homogeneous surface.',
    { kp: geom(0.001, 1000) },
    [1],
    'theta',
    (x) => [x / (1 + x)],
    'pellet',
    'Fractional coverage θ = KP/(1 + KP). Multiply by saturation capacity to obtain uptake.',
  )
  model(
    'freundlich',
    5,
    'Freundlich Isotherm',
    'Equilibrium loading relative to a reference measurement.',
    { pRatioAds: geom(0.01, 100), invN: span(0.1, 1, 18) },
    [0.5, 0.5],
    'qRatio',
    (p, n) => [p ** n],
    'pellet',
    'q/qref = (P/Pref)^(1/n). Empirical fit with no saturation limit. Restrict use to the fitted pressure interval.',
  )
  fields([
    ['expansion', 'Volume expansion factor', 'εA'],
    ['order', 'Reaction order', 'n'],
    ['conversion', 'Conversion', 'X', '%'],
    ['ratioV', 'Reactor volume ratio', 'VCSTR/VPFR'],
    ['Pe', 'Péclet number', 'Pe'],
    ['dispX', 'Conversion', 'X', '%'],
    ['thiele', 'Thiele modulus', 'φ'],
    ['slabEff', 'Slab', 'η'],
    ['cylEff', 'Cylinder', 'η'],
    ['sphEff', 'Sphere', 'η'],
  ])
  for (const n of [0, 0.5, 1, 2, 3]) {
    const id = 'order' + String(n).replace('.', '')
    model(
      id,
      6,
      'Order ' + n + ' · Variable Volume',
      'Isothermal PFR and CSTR conversion with volume change.',
      { Da: span(0, 8, 80), expansion: span(-0.8, 2, 28) },
      [0.75, 0.2],
      'cstr pfr',
      (d, e) => {
        if (!n) return Array(2).fill(100 * Math.min(1, d))
        const fn = (x) => x * ((1 + e * x) / (1 - x)) ** n
        const cstr = solveIncreasing(fn, d, 0, 1)
        // Substitution u = −ln(1−X). Half-order instead uses u = 1−sqrt(1−X).
        function integral(y) {
          if (n === 1) return (1 + e) * y + e * expm1(-y)
          if (n === 2) return (1 + e) ** 2 * expm1(y) - 2 * e * (1 + e) * y - e * e * expm1(-y)
          if (n === 3)
            return (
              ((1 + e) ** 3 * expm1(2 * y)) / 2 -
              3 * e * (1 + e) ** 2 * expm1(y) +
              3 * e * e * (1 + e) * y +
              e ** 3 * expm1(-y)
            )
          let sum = 0
          for (let j = 0; j <= 60; j++) {
            const v = (y * j) / 60
            sum += (j === 0 || j === 60 ? 1 : j % 2 ? 4 : 2) * sqrt(1 + e * v * (2 - v))
          }
          return (2 * sum * y) / 180
        }
        const sol = solveIncreasing(integral, d, 0, n === 0.5 ? 1 : 50)
        return [100 * cstr, 100 * (n === 0.5 ? (sol === null ? 1 : sol * (2 - sol)) : -expm1(-sol))]
      },
      'fogler',
      'Irreversible isothermal reaction, constant pressure. CA/CA₀ = (1−X)/(1+εA X). Da = kτ CA₀^(n−1). Zero order is capped at complete consumption.',
      { compare: true },
    )
  }
  model(
    'levenspiel',
    6,
    'Levenspiel Volume Ratio',
    'CSTR to plug-flow volume at equal conversion.',
    { conversion: span(0.1, 99, 100), order: span(0, 3, 30) },
    [70, 2],
    'ratioV',
    (pct, n) => {
      const x = pct / 100,
        u = -log(1 - x)
      return [(x * exp(n * u)) / (abs(n - 1) < 1e-9 ? u : expm1((n - 1) * u) / (n - 1))]
    },
    'fogler',
    'Constant density and a single power-law reaction. Ratio of the rectangle to the area under the Levenspiel curve.',
  )
  model(
    'series',
    6,
    'Tanks in Series',
    'First-order conversion at fixed total residence time.',
    { Da: span(0, 10, 100) },
    [1],
    stageCounts.map((n) => 'tank' + n).join(' '),
    (d) => stageCounts.map((n) => -100 * expm1(-n * Math.log1p(d / n))),
    'fogler',
    'N equal-volume, perfectly mixed tanks. X = 1 − (1 + Da/N)⁻ᴺ.',
    { compare: true },
  )
  fields(stageCounts.map((n) => ['tank' + n, n + ' tank' + (n > 1 ? 's' : ''), 'X', '%']))
  model(
    'dispersion',
    6,
    'Axial Dispersion',
    'Wehner–Wilhelm first-order conversion for closed boundaries.',
    { Pe: geom(0.01, 1000), Da: span(0, 10, 50) },
    [10, 1],
    'dispX',
    (p, d) => {
      const a = sqrt(1 + (4 * d) / p)
      return [
        100 * (1 - (4 * a * exp(((1 - a) * p) / 2)) / ((1 + a) ** 2 - (1 - a) ** 2 * exp(-a * p))),
      ]
    },
    'fogler',
    'Steady state with Danckwerts inlet and zero-gradient outlet. Pe = uL/Dax. Da = kL/u.',
  )
  model(
    'pellet',
    6,
    'Catalyst Effectiveness',
    'First-order isothermal catalyst pellets.',
    { thiele: geom(0.01, 100) },
    [2],
    'slabEff cylEff sphEff',
    (x) => {
      let den = 300
      for (let j = 149; j >= 1; j--) den = 2 * j + (x * x) / den
      return [tanh(x) / x, 2 / den, (3 * (x / tanh(x) - 1)) / x ** 2]
    },
    'pellet',
    'Use half-thickness or pellet radius for φ = L√(k/De). Uniform surface concentration and constant effective diffusivity.',
    { compare: true },
  )
  fields([
    ['zeta', 'Damping ratio', 'ζ'],
    ['wn', 'Natural frequency', 'ωₙ', 'rad/s'],
    ['overshoot', 'Peak overshoot', 'Mp', '%'],
    ['decay', 'Decay ratio', 'DR'],
    ['peak', 'Peak time', 'tp', 's'],
    ['settle', '2% settling estimate', 'ts', 's'],
    ['Ku', 'Ultimate gain', 'Ku'],
    ['Tu', 'Ultimate period', 'Tu', 's'],
    ['gain', 'Proportional gain', 'Kp'],
    ['integ', 'Integral time', 'Ti', 's'],
    ['deriv', 'Derivative time', 'Td', 's'],
  ])
  model(
    'step',
    7,
    'Second-Order Step Response',
    'Underdamped response to a unit step.',
    { zeta: span(0.05, 0.99, 94), wn: geom(0.1, 100, 40) },
    [0.5, 1],
    'overshoot decay peak settle',
    (z, w) => {
      const p = PI / sqrt(1 - z * z),
        m = exp(-z * p)
      return [100 * m, m * m, p / w, 4 / (z * w)]
    },
    'control',
    'Canonical second-order plant without zeros. Settling time uses the approximate 4/(ζωₙ) rule.',
  )
  model(
    'pid',
    7,
    'Ziegler–Nichols PID',
    'Closed-loop textbook tuning in ideal PID form.',
    { Ku: geom(0.1, 100), Tu: geom(0.1, 1000, 40) },
    [10, 20],
    'gain integ deriv',
    (k, t) => [0.6 * k, t / 2, t / 8],
    'pid',
    'Ideal PID for dimensionless signals. Educational calculations only. These settings require independent stability verification.',
  )
  refs.henWater = [
    'IAPWS G7-04 · equations 3 and 4',
    'https://iapws.org/technical-guidance/release/HenGuide',
  ]
  refs.psy = [
    'ASHRAE relations · PsychroLib',
    'https://psychrometrics.github.io/psychrolib/_modules/psychrolib.html',
  ]
  const henry = [
    ['O2', -9.44833, 4.43822, 11.42005],
    ['N2', -9.67578, 4.72162, 11.70585],
    ['CO2', -8.55445, 4.01195, 9.52345],
    ['H2S', -4.51499, 5.23538, 4.42126],
    ['H2', -4.73284, 6.08954, 6.06066],
    ['CH4', -10.44708, 4.66491, 12.12986],
    ['CO', -10.52862, 5.13259, 12.01421],
    ['Ar', -8.40954, 4.29587, 10.52779],
  ]
  function waterPressure(t) {
    const tr = (t + 273.15) / 647.096,
      x = 1 - tr
    return (
      22064 *
      exp(
        (-7.85951783 * x +
          1.84408259 * x ** 1.5 -
          11.7866497 * x ** 3 +
          22.6807411 * x ** 3.5 -
          15.9618719 * x ** 4 +
          1.80122502 * x ** 7.5) /
          tr,
      )
    )
  }
  fields(henry.map(([k]) => ['h' + k, k, 'kH', 'GPa']))
  model(
    'henryWater',
    3,
    'Henry Constants in Water',
    'Eight gases at infinite dilution, using the pressure convention.',
    { T: span(0.01, 100, 100) },
    [25],
    henry.map(([k]) => 'h' + k).join(' '),
    (t) => {
      const tr = (t + 273.15) / 647.096,
        x = 1 - tr
      return henry.map(
        ([, a, b, c]) =>
          (waterPressure(t) / 1e6) * exp(a / tr + (b * x ** 0.355) / tr + c * tr ** -0.41 * exp(x)),
      )
    },
    'henWater',
    'kH = fugacity / liquid mole fraction, not molality per pressure. Pure-water correlation from the triple point. Below 5 °C some gases lie below the lowest fitted measurements.',
  )
  fields([
    ['pv', 'Water partial pressure', 'pᵥ', 'kPa'],
    ['pSat', 'Water saturation pressure', 'Psat', 'kPa'],
  ])
  for (const pressure of [80, 101.325, 120]) {
    model(
      'drying' + Math.round(pressure),
      4,
      'Drying Air · ' + pressure + ' kPa',
      'Ideal moist air for drying calculations up to 150 °C.',
      { T: span(5, 150, 145), R: span(0.1, 100, 100) },
      [90, 10],
      'W ha va pv pSat',
      (t, r) => {
        const ps = waterPressure(t),
          p = (ps * r) / 100,
          w = (0.621945 * p) / (pressure - p)
        if (p >= pressure || w > 3) return Array(5).fill(null)
        return [
          w,
          1.006 * t + w * (2501 + 1.86 * t),
          (0.287042 * (t + 273.15) * (1 + 1.607858 * w)) / pressure,
          p,
          ps,
        ]
      },
      'psy henWater',
      'Ideal mixture with dry-air mass basis. Water pressure must be below total pressure and humidity ratio at most 3 kg/kg. Use a smaller relative humidity at high temperature. No real-gas correction.',
    )
  }
  function dataset(id, group, title, axis, columns, rows, source, note) {
    fields([[id + 'ID', axis, 'Selection'], ...columns])
    const cols = columns.map((c) => c[0])
    root.grids[id] = {
      categories: rows.map((r) => r[0]),
      axes: { [id + 'ID']: rows.map((r, i) => i) },
      cols,
      rows: rows.map((r) => r.slice(1)),
    }
    defs[id] = {
      id,
      group,
      title,
      description: 'Select a ' + axis.toLowerCase() + ' to look up reference values.',
      defaults: [0],
      plot: cols[0],
      refs: [source],
      note,
    }
  }
  refs.solar = [
    'NRAES 33 · Table 4-3',
    'https://blog.uvm.edu/cwcallah/files/2021/03/NRAES-33_Web.pdf#page=70',
  ]
  refs.phe = [
    'Plate exchanger fouling · Colorado School of Mines',
    'https://people.mines.edu/jjechura/wp-content/uploads/sites/120/2019/02/CBEN408_03_Heat_Exchange.pdf#page=38',
  ]
  refs.overall = [
    'Tubular exchanger ranges · Engineering ToolBox',
    'https://www.engineeringtoolbox.com/heat-transfer-coefficients-exchangers-d_450.html',
  ]
  dataset(
    'emissivity',
    1,
    'Radiative Surface Properties',
    'Surface',
    [
      ['solar', 'Solar absorptivity', 'αs'],
      ['emis', 'Longwave emissivity', 'ε'],
    ],
    [
      ['Concrete', 0.6, 0.88],
      ['Brick · red', 0.55, 0.92],
      ['Glass · window', 0.03, 0.9],
      ['White gloss coating', 0.35, 0.95],
      ['Aluminum · commercial finish', 0.32, 0.1],
      ['Aluminum · white coating', 0.2, 0.91],
      ['Aluminum · black coating', 0.96, 0.88],
    ],
    'solar',
    'Approximate emissivity near 27 °C. Finish, oxidation and wavelength affect these quantities.',
  )
  dataset(
    'fouling',
    1,
    'Plate Exchanger Fouling',
    'Water service',
    [
      ['rf', 'Fouling resistance', 'Rf', 'm²·K/W'],
      ['rfUS', 'Fouling resistance', 'Rf', 'ft²·°F·h/Btu'],
    ],
    [
      ['Distilled', 1],
      ['Soft municipal', 2],
      ['Hard municipal', 5],
      ['Treated cooling tower', 4],
      ['Open ocean', 3],
      ['River', 5],
    ].map(([k, n]) => [k, n * 1e-5 * 0.1761101838, n * 1e-5]),
    'phe',
    'Illustrative plate exchanger values, converted from US customary units. Verify service-specific data separately.',
  )
  dataset(
    'overallU',
    1,
    'Typical Overall U',
    'Service',
    [
      ['ulo', 'Lower estimate', 'Umin', 'W/(m²·K)'],
      ['uhi', 'Upper estimate', 'Umax', 'W/(m²·K)'],
    ],
    [
      ['Gas to gas · atmospheric', 5, 35],
      ['Condensing steam to water', 1500, 4000],
      ['Steam to viscous evaporating liquid', 300, 900],
    ],
    'overall',
    'Indicative tubular heat exchanger ranges. Geometry and fouling are unspecified.',
  )
  dataset(
    'minor',
    2,
    'Fitting Losses',
    'Fitting',
    [
      ['led', 'Equivalent length', 'Le/D'],
      ['kl', 'Example loss coefficient', 'KL'],
    ],
    [
      ['Elbow · 90°', 30],
      ['Elbow · 45°', 16],
      ['Return bend', 50],
      ['Tee · straight', 10],
      ['Tee · branch', 60],
      ['Globe · standard', 400],
      ['Globe · Y pattern', 160],
      ['Gate · open', 10],
      ['Gate · half open', 150],
    ].map(([k, n]) => [k, n, n * 0.02]),
    'loss',
    'Illustrative ratios. KL = fD × Le/D. The example uses Darcy fD = 0.02. Replace with the applicable friction factor.',
  )
  dataset(
    'gasConstant',
    4,
    'Universal Gas Constant',
    'Unit system',
    [['Rgas', 'Gas constant', 'R']],
    [
      ['J/(mol·K)', 8.31446261815324],
      ['kPa·m³/(kmol·K)', 8.31446261815324],
      ['L·atm/(mol·K)', 8.31446261815324 / 101.325],
      ['L·bar/(mol·K)', 0.0831446261815324],
      ['cal/(mol·K)', 8.31446261815324 / 4.184],
      ['psia·ft³/(lbmol·°R)', 10.731577],
    ],
    'cp',
    'Read the result in the unit system selected above. Pressures and temperatures are absolute.',
  )
  dataset(
    'units',
    4,
    'US & SI Unit Conversions',
    'Conversion',
    [
      ['factor', 'Multiply by', 'k'],
      ['intercept', 'Then add', 'b'],
    ],
    [
      ['psi → kPa', 6.894757293, 0],
      ['atm → kPa', 101.325, 0],
      ['bar → kPa', 100, 0],
      ['°F → °C', 5 / 9, -160 / 9],
      ['°R → K', 5 / 9, 0],
      ['lbm → kg', 0.45359237, 0],
      ['ft → m', 0.3048, 0],
      ['ft³ → m³', 0.028316846592, 0],
      ['US gal → L', 3.785411784, 0],
      ['Btu (IT) → kJ', 1.055055853, 0],
      ['cP → Pa·s', 0.001, 0],
      ['Btu (IT)/(h·ft²·°F) → W/(m²·K)', 5.67826334, 0],
    ],
    'cp',
    'Output = k × input + b. Reverse using (output − b) / k.',
  )
  refs.nistUnits = [
    'NIST · conversion factors',
    'https://www.nist.gov/pml/owm/metric-si/unit-conversion',
  ]
  refs.codata = ['NIST · CODATA gas constant', 'https://physics.nist.gov/cgi-bin/cuu/Value?r=']
  defs.units.refs = ['nistUnits']
  defs.gasConstant.refs = ['codata']
  refs.laplace = [
    'Transform pairs · University of Utah',
    'https://ctools.ece.utah.edu/LaplaceTransform/TransformPairs/LaplacePairTable.pdf',
  ]
  dataset(
    'laplace',
    7,
    'Laplace Transform Pairs',
    'Signal',
    [['lap', 'Laplace transform', 'F(s)']],
    [
      ['Impulse δ(t)', '1'],
      ['Unit step u(t)', '1/s'],
      ['Ramp t', '1/s²'],
      ['Power tⁿ', 'n! / sⁿ⁺¹'],
      ['Exponential exp(−at)', '1/(s + a)'],
      ['t exp(−at)', '1/(s + a)²'],
      ['sin(ωt)', 'ω/(s² + ω²)'],
      ['cos(ωt)', 's/(s² + ω²)'],
      ['Delayed step u(t − a)', 'exp(−as)/s'],
      ['1 − exp(−at)', 'a/[s(s + a)]'],
      ['exp(−at) sin(ωt)', 'ω/[(s + a)² + ω²]'],
      ['exp(−at) cos(ωt)', '(s + a)/[(s + a)² + ω²]'],
    ],
    'laplace',
    'Unilateral transforms for causal signals, nonnegative delay and nonnegative integer n.',
  )
  refs.roh = [
    'Ghajar · Table 2.4.11',
    'https://aghajar.okstate.edu/sites/default/files/pub-pdfs/Ghajar_Marks%20Section%202.4_Heat%20Transfer%20by%20Conduction%20and%20Convection.pdf#page=22',
  ]
  dataset(
    'rohsenow',
    1,
    'Rohsenow Boiling Constants',
    'Fluid and surface',
    [
      ['csf', 'Surface coefficient', 'Csf'],
      ['boilN', 'Prandtl exponent', 'n'],
    ],
    [
      ['Water · polished copper', 0.013, 1],
      ['Water · scored copper', 0.0068, 1],
      ['Water · ground and polished stainless', 0.006, 1],
      ['Water · brass', 0.006, 1],
      ['n-Pentane · polished copper', 0.0154, 1.7],
      ['Ethanol · chromium', 0.0027, 1.7],
    ],
    'roh',
    'Illustrative nucleate pool boiling coefficients. Surface preparation strongly affects applicability.',
  )
  refs.pack = [
    'Packed towers · Buffalo CE407',
    'https://wwwcourses.sens.buffalo.edu/ce407/notes/ce407_notes_packed_towers_HTU_example.pdf#page=5',
  ]
  dataset(
    'packing',
    3,
    'Random Tower Packing',
    'Packing type',
    [
      ['specificA', 'Specific area', 'aₚ', 'm²/m³'],
      ['void', 'Porosity', 'ε'],
      ['fp', 'Packing factor', 'Fp', 'm⁻¹'],
    ],
    [
      ['Raschig · ceramic', 56, 0.74, 155],
      ['Pall · metal', 63, 0.94, 56],
      ['Pall · plastic', 63, 0.9, 55],
      ['Berl saddle · ceramic', 76, 0.68, 110],
      ['Intalox · ceramic', 78, 0.73, 92],
    ].map(([s, a, v, f]) => [s, a / 0.3048, v, f / 0.3048]),
    'pack',
    'One-inch nominal random packings only. Surface area and historical packing factor converted from inverse feet. Use the factor convention of the associated chart.',
  )

  root.library = { defs, labels, refs, span, geom, fields, model, ntu }
})(globalThis)
