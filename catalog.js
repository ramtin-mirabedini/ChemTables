// Academic reading guides the subject coverage. Each grid has a separate numerical source.
const sources = {
  cp: ['CoolProp 8.1.0 · HEOS', 'https://coolprop.org/coolprop/HighLevelAPI.html'],
  humid: ['CoolProp · Humid air', 'https://coolprop.org/fluid_properties/HumidAir.html'],
  diffusion: [
    'Hall & Pruppacher · Eq. A12.1',
    'https://downloads.psl.noaa.gov/BLO/Air-Sea/wcrp_wgsf/flux_handbook/Constants_functions_ELA_05.pdf#page=20',
  ],
  henry: [
    'NIST Chemistry WebBook · Sander',
    'https://webbook.nist.gov/cgi/cbook.cgi?ID=C124389&Mask=10',
  ],
  vle: [
    'Raoult’s law · LearnChemE',
    'https://learncheme.com/simulations/mass-energy-balances/flash-distillation-of-a-benzene-toluene-p-xylene-mixture/',
  ],
  pipe: [
    'Colebrook–White · USDA',
    'https://directives.nrcs.usda.gov/sites/default/files2/1720463089/Chapter%204%20-%20Pipe%20Flow.pdf',
  ],
  ntu: ['Effectiveness–NTU relations', 'https://ht.readthedocs.io/en/release/ht.hx.html'],
  nu: ['Dittus–Boelter correlation', 'https://ht.readthedocs.io/en/latest/ht.conv_internal.html'],
  fogler: [
    'Fogler · Conversion and reactor sizing',
    'https://public.websites.umich.edu/~elements/7e/02chap/summary.html',
  ],
}
const subjects = [
  [
    'Thermodynamics',
    'thermo',
    'Smith, Van Ness, Abbott & Swihart · Introduction to Chemical Engineering Thermodynamics, 9th ed.',
    'https://www.mheducation.com/highered/product/Introduction-to-Chemical-Engineering-Thermodynamics-Smith.html',
    'assets/subjects/thermodynamics.webp',
  ],
  [
    'Heat Transfer',
    'flame',
    'Çengel & Ghajar · Heat and Mass Transfer, 2025 release',
    'https://www.mheducation.com/highered/product/heat-and-mass-transfer-fundamentals-and-applications-cengel.html',
  ],
  [
    'Fluid Mechanics',
    'waves',
    'Bird, Stewart & Lightfoot · Transport Phenomena · MIT 10.302',
    'https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/pages/syllabus/',
    'assets/subjects/fluid-mechanics.webp',
  ],
  [
    'Mass Transfer',
    'atoms',
    'Treybal · Mass-Transfer Operations, 3rd ed. · NIT Trichy',
    'https://www.nitt.edu/home/academics/departments/chem/programmes/btech/curriculum/sem5/cl307/',
    'assets/subjects/mass-transfer.webp',
  ],
  [
    'Material & Energy Balances',
    'scale',
    'Felder, Rousseau & Bullard · Elementary Principles of Chemical Processes, 4th ed. · NMSU',
    'https://chme.nmsu.edu/academics/courses/chme-102.html',
    'assets/subjects/material-energy-balances.webp',
  ],
  [
    'Unit Operations',
    'tower',
    'McCabe, Smith & Harriott · Unit Operations of Chemical Engineering, 7th ed.',
    'https://www.pvamu.edu/sites/hb2504/courses/Spring%202017/cheg%203043-p03.pdf',
    'assets/subjects/unit-operations.webp',
  ],
  [
    'Reaction Engineering',
    'flask',
    'Fogler · Elements of Chemical Reaction Engineering · University of Michigan',
    sources.fogler[1],
    'assets/subjects/reaction-engineering.webp',
  ],
]
const fields = {
  T: ['Temperature', 'T', '°C'],
  P: ['Pressure', 'P', 'kPa'],
  R: ['Relative humidity', 'RH', '%'],
  e: ['Relative roughness', 'ε/D', '–'],
  Re: ['Reynolds number', 'Re', '–'],
  x: ['Liquid benzene', 'x', '%'],
  q: ['Vapor quality', 'x', '%'],
  C: ['Capacity ratio', 'Cᵣ', '–'],
  N: ['Transfer units', 'NTU', '–'],
  Da: ['Damköhler number', 'Da', '–'],
  Pr: ['Prandtl number', 'Pr', '–'],
  v: ['Specific volume', 'v', 'm³/kg'],
  rho: ['Density', 'ρ', 'kg/m³'],
  u: ['Internal energy', 'u', 'kJ/kg'],
  h: ['Enthalpy', 'h', 'kJ/kg'],
  s: ['Entropy', 's', 'kJ/(kg·K)'],
  hfg: ['Latent heat', 'hfg', 'kJ/kg'],
  cp: ['Specific heat', 'cₚ', 'kJ/(kg·K)'],
  mu: ['Dynamic viscosity', 'μ', 'mPa·s'],
  nu: ['Kinematic viscosity', 'ν', 'm²/s'],
  k: ['Thermal conductivity', 'k', 'W/(m·K)'],
  alpha: ['Thermal diffusivity', 'α', 'm²/s'],
  dh: ['Sensible enthalpy', 'Δh', 'kJ/kg'],
  W: ['Humidity ratio', 'ω', 'kg/kg dry air'],
  ha: ['Enthalpy', 'h', 'kJ/kg dry air'],
  va: ['Specific volume', 'v', 'm³/kg dry air'],
  dew: ['Dew point', 'Tdp', '°C'],
  wet: ['Wet-bulb temperature', 'Twb', '°C'],
  D: ['Mass diffusivity', 'D', 'm²/s'],
  Sc: ['Schmidt number', 'Sc', '–'],
  kh: ['Henry solubility', 'kₕ', 'mol/(kg·bar)'],
  Z: ['Compressibility factor', 'Z', '–'],
  f: ['Darcy friction factor', 'fᴅ', '–'],
  ff: ['Fanning friction factor', 'fꜰ', '–'],
  heating: ['Nusselt · heating', 'Nuₕ', '–'],
  cooling: ['Nusselt · cooling', 'Nu𝚌', '–'],
  counter: ['Counterflow', 'ε₁', '–'],
  parallel: ['Parallel flow', 'ε₂', '–'],
  pfr: ['Plug flow conversion', 'X₁', '%'],
  cstr: ['Mixed tank conversion', 'X₂', '%'],
  y: ['Vapor benzene', 'y', '%'],
  volatility: ['Relative volatility', 'α', '–'],
  bubble: ['Bubble pressure', 'P', 'kPa'],
}
const phases = ['v', 'rho', 'h', 'u', 's']
for (const k of phases)
  for (const phase of ['f', 'g']) {
    const [name, symbol, unit] = fields[k]
    fields[k + phase] = [name + (phase === 'f' ? ' · liquid' : ' · vapor'), symbol + phase, unit]
  }
for (const [i, k] of [
  'water',
  'ethanol',
  'methanol',
  'benzene',
  'toluene',
  'air',
  'nitrogen',
  'oxygen',
  'co2',
  'hydrogen',
].entries()) {
  const name = k === 'co2' ? 'Carbon dioxide' : k[0].toUpperCase() + k.slice(1)
  fields[k] = [name, 'μ' + ((i % 5) + 1), 'mPa·s']
  if (i < 5) fields[['pw', 'pe', 'pm', 'pb', 'pt'][i]] = [name, 'P' + (i + 1), 'kPa']
}
const tables = {}
function table(id, group, title, description, defaults, plot, refs = 'cp', note = '') {
  tables[id] = { id, group, title, description, defaults, plot, refs: refs.split(' '), note }
}
const atm = ' at 1 atm.'
table(
  'steam',
  0,
  'Saturated Water & Steam',
  'Liquid and vapor properties along the water saturation curve.',
  [100],
  'P',
)
table(
  'super',
  0,
  'Superheated Steam',
  'Single-phase steam properties at a given temperature and pressure.',
  [300, 500],
  'h',
)
table(
  'compressed',
  0,
  'Compressed Water',
  'Subcooled liquid water at elevated absolute pressure.',
  [100, 8000],
  'h',
)
table(
  'r134a',
  0,
  'Saturated R134a',
  'Liquid and vapor properties of refrigerant R134a at saturation.',
  [25],
  'P',
)
for (const [id, fluid] of [
  ['co2Z', 'CO₂'],
  ['methaneZ', 'Methane'],
])
  table(
    id,
    0,
    fluid + ' Compressibility',
    'Real-gas compressibility and density above the critical temperature.',
    [100, 5000],
    'Z',
  )
for (const [id, fluid] of [
  ['water', 'Liquid Water'],
  ['air', 'Dry Air'],
  ['co2', 'Carbon Dioxide'],
])
  table(
    id,
    1,
    fluid + ' Properties',
    'Thermal and transport properties of ' + fluid.toLowerCase() + atm,
    [25],
    'k',
  )
table(
  'liquids',
  2,
  'Liquid Viscosity',
  'Compare the dynamic viscosity of five pure liquids' + atm,
  [25],
  'water',
)
table('gases', 2, 'Gas Viscosity', 'Compare the dynamic viscosity of five gases' + atm, [25], 'air')
for (const id of ['ethanol', 'methanol'])
  table(id, 2, fields[id][0] + ' Properties', 'Liquid density and viscosity of ' + id + atm, [20], 'mu')
table(
  'schmidt',
  3,
  'Schmidt Number',
  'Water vapor in dry air' + atm,
  [25],
  'Sc',
  'diffusion cp',
  'Sc = ν / D. Dry air is the carrier gas.',
)
table(
  'solvents',
  3,
  'Solvent Vapor Pressures',
  'Pure-component saturation pressures for five common solvents.',
  [50],
  'pw',
)
table(
  'humid',
  4,
  'Psychrometric Chart',
  'Moist air properties at 1 atm using dry-bulb temperature.',
  [25, 50],
  'W',
  'humid',
  'Humidity ratio, enthalpy and volume use a dry-air mass basis.',
)
for (const id of ['nitrogen', 'oxygen'])
  table(
    id,
    4,
    fields[id][0] + ' Enthalpy',
    'Sensible enthalpy relative to 25 °C at a constant 1 atm.',
    [300],
    'dh',
  )
table(
  'xy',
  5,
  'Benzene–Toluene x–y',
  'Equilibrium vapor composition and bubble temperature at 1 atm.',
  [50],
  'y',
  'vle cp',
  'Ideal binary solution. Compositions are mole percentages. Bubble temperature is solved at 101.325 kPa.',
)
table(
  'vle',
  5,
  'Isothermal VLE',
  'Benzene–toluene bubble pressure and equilibrium vapor composition.',
  [80, 50],
  'bubble',
  'vle cp',
  'Ideal liquid and ideal vapor. Compositions are mole percentages.',
)
table(
  'wet',
  5,
  'Wet Steam',
  'Two-phase water properties by temperature and vapor mass fraction.',
  [100, 50],
  'h',
  'cp',
  'Properties are mass-weighted between saturated liquid and vapor.',
)
function isSat(id) {
  return id === 'steam' || id === 'r134a'
}
sources.transient = [
  'Transient conduction · A Heat Transfer Textbook, §5.3',
  'https://people.sabanciuniv.edu/syesilyurt/courses/me309/ahttv131.pdf#page=219',
]
sources.radiation = [
  'Planck’s law · Purdue ME 418',
  'https://www.purdue.edu/freeform/me418/wp-content/uploads/sites/30/2024/09/ME-418-Heat-Transfer_Completed.pdf#page=9',
]
sources.kremser = [
  'Kremser equations · Carnegie Mellon',
  'https://kitchingroup.cheme.cmu.edu/differentiable-flowsheets/docs/unit-operations-chemical.html',
]
Object.assign(fields, {
  Fo: ['Fourier number', 'Fo', '–'],
  Bi: ['Biot number', 'Bi', '–'],
  A: ['Absorption factor', 'A', '–'],
  wall: ['Plane wall', 'θ₀', '–'],
  cylinder: ['Long cylinder', 'θ₀', '–'],
  sphere: ['Sphere', 'θ₀', '–'],
  lt: ['Wavelength × temperature', 'λT', 'μm·K'],
  rad: ['Blackbody fraction', 'F₀–λ', '–'],
})
for (const n of [1, 2, 3, 5, 10, 20])
  fields['stage' + n] = [n + ' ideal stage' + (n > 1 ? 's' : ''), 'η', '%']
table(
  'heisler',
  1,
  'Heisler Charts',
  'Center temperature ratios for a plane wall, long cylinder and sphere.',
  [1, 1],
  'wall',
  'transient',
  'Uniform initial temperature and constant ambient temperature, properties and convection coefficient. θ₀ = (Tcenter − T∞)/(Ti − T∞). Bi = hL/k and Fo = αt/L² use half-thickness or radius. At least eight eigenmodes.',
)
