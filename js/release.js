// Bind the data generator and equation registry to the same catalog.
subjects.push([
  'Process Control',
  'sliders',
  'University of Michigan · Control tutorials',
  library.refs.control[1],
  'assets/subjects/process-control.webp',
])
Object.assign(sources, library.refs, {
  pipebook: ['Pipe schedules · Fluids', 'https://fluids.readthedocs.io/fluids.piping.html'],
  rough: ['Pipe roughness · Fluids', 'https://fluids.readthedocs.io/fluids.friction.html'],
  mats: ['Building materials · ht', 'https://ht.readthedocs.io/en/release/tutorial.html'],
  prop: ['Chemicals 1.5.2', 'https://chemicals.readthedocs.io/'],
  vap: ['Antoine · Poling data', 'https://chemicals.readthedocs.io/chemicals.vapor_pressure.html'],
  heatcap: ['Ideal gas Cp · Poling', 'https://chemicals.readthedocs.io/chemicals.heat_capacity.html'],
  std: [
    'Standard thermochemistry · Chemicals',
    'https://chemicals.readthedocs.io/chemicals.reaction.html',
  ],
})
Object.assign(tables, library.defs)
tables.wet.group = 0
sources.nrtl = ['ChemSep parameters · Thermo NRTL', 'https://thermo.readthedocs.io/thermo.nrtl.html']
library.fields([
  ['xi', 'Liquid component 1', 'x₁', '%'],
  ['yi', 'Vapor component 1', 'y₁', '%'],
  ['g1', 'Activity coefficient 1', 'γ₁'],
  ['g2', 'Activity coefficient 2', 'γ₂'],
  ['b12', 'Forward interaction', 'b₁₂', 'K'],
  ['b21', 'Reverse interaction', 'b₂₁', 'K'],
  ['nonrandom', 'Nonrandomness', 'α'],
  ['nrtlID', 'Component pair', 'Selection'],
])
for (const [id, title] of [
  ['ethanolVLE', 'Ethanol–Water'],
  ['methanolVLE', 'Methanol–Water'],
  ['acetoneVLE', 'Acetone–Water'],
  ['hexaneVLE', 'Hexane–Heptane'],
]) {
  const ideal = id === 'hexaneVLE'
  table(
    id,
    5,
    title + ' VLE',
    'Bubble temperature and vapor mole fraction at 101.325 kPa.',
    [50],
    'yi',
    ideal ? 'vle cp' : 'nrtl cp',
    'The first named component defines both mole percentages. ' +
      (ideal
        ? 'Ideal solution using Raoult’s law.'
        : 'NRTL with ChemSep parameters, ideal vapor and no Poynting correction. These are model predictions.'),
  )
}
table(
  'nrtl',
  5,
  'NRTL Parameters',
  'ChemSep binary parameters used in the equilibrium tables.',
  [0],
  'b12',
  'nrtl',
  'Component order matters. τij = bij / T, with T in K and symmetric α.',
)
library.fields([
  ['beta', 'Thermal expansion', 'β', 'K⁻¹'],
  ['pos', 'Position ratio', 'x/L'],
  ['res', 'Mass transfer resistance', 'm'],
  ['Fom', 'Mass Fourier number', 'Foₘ'],
  ['BFo', 'Scaled Fourier number', 'Bi²Fo'],
  ['mL', 'Fin parameter', 'mL'],
  ['eff', 'Fin efficiency', 'η'],
  ['rect', 'Rectangular', 'η'],
  ['tri', 'Triangular', 'η'],
  ['para', 'Parabolic', 'η'],
  ['pin', 'Uniform pin', 'η'],
  ...['w', 'c', 's'].flatMap((p, i) => [
    [p + 'root', ['Plane wall', 'Cylinder', 'Sphere'][i] + ' eigenvalue', 'λ₁'],
    [p + 'amp', ['Plane wall', 'Cylinder', 'Sphere'][i] + ' amplitude', 'A₁'],
  ]),
  ['pbub', 'Bubble pressure', 'Pb', 'kPa'],
  ['pdew', 'Dew pressure', 'Pd', 'kPa'],
  ...['Water', 'EtOH', 'Met', 'NH3'].map((k, i) => [
    'sig' + k,
    ['Water', 'Ethanol', 'Methanol', 'Ammonia'][i],
    'σ',
    'mN/m',
  ]),
  ['hig', 'Sensible enthalpy', 'Δh', 'kJ/mol'],
  ['uig', 'Internal energy change', 'Δu', 'kJ/mol'],
  ['sig', 'Standard entropy change', 'Δs°', 'J/(mol·K)'],
  ['cpig', 'Ideal gas heat capacity', 'Cp', 'J/(mol·K)'],
  ['prig', 'Relative pressure', 'Pr'],
  ['vrig', 'Relative volume', 'vr'],
  ['tc', 'Critical temperature', 'Tc', 'K'],
  ['pc', 'Critical pressure', 'Pc', 'MPa'],
  ['vc', 'Critical molar volume', 'Vc', 'cm³/mol'],
  ['zc', 'Critical compressibility', 'Zc'],
  ['omega', 'Acentric factor', 'ω'],
  ['mw', 'Molar mass', 'M', 'g/mol'],
  ['antA', 'Antoine A', 'A'],
  ['antB', 'Antoine B', 'B', 'K'],
  ['antC', 'Antoine C', 'C', 'K'],
  ['tmin', 'Lower limit', 'Tmin', 'K'],
  ['tmax', 'Upper limit', 'Tmax', 'K'],
  ...[0, 1, 2, 3, 4].map((i) => ['a' + i, 'Coefficient ' + i, 'a' + i, i ? 'K⁻' + i : '–']),
  ['hfstd', 'Formation enthalpy', 'ΔHf°', 'kJ/mol'],
  ['gfstd', 'Formation Gibbs energy', 'ΔGf°', 'kJ/mol'],
  ['sigmaLJ', 'Collision diameter', 'σ', 'Å'],
  ['epsLJ', 'Well depth', 'ε/k', 'K'],
  ['tb', 'Normal boiling point', 'Tb', 'K'],
  ['tm', 'Melting point', 'Tm', 'K'],
  ['vm', 'Boiling liquid molar volume', 'Vb', 'cm³/mol'],
  ['vap', 'Heat of vaporization', 'ΔHv', 'kJ/mol'],
  ['melt', 'Heat of fusion', 'ΔHm', 'J/mol'],
  ['od', 'Outside diameter', 'OD', 'mm'],
  ['bore', 'Inside diameter', 'ID', 'mm'],
  ['thick', 'Wall thickness', 't', 'mm'],
  ['area', 'Flow area', 'A', 'mm²'],
  ['inch', 'Wall thickness', 't', 'in'],
  ['roughMM', 'Absolute roughness', 'ε', 'mm'],
])
library.fields([
  ['boreRatio', 'Orifice / pipe diameter', 'β'],
  ['orificeC', 'Discharge coefficient', 'Cd'],
])
sources.flowmeter = ['Orifice plates · Fluids', 'https://fluids.readthedocs.io/fluids.flow_meter.html']
sources.incomp = [
  'CoolProp · incompressible fluids',
  'https://coolprop.org/fluid_properties/Incompressibles.html',
]
Object.assign(fields, library.labels)
generated(
  'orifice',
  2,
  'Orifice Discharge Coefficient',
  'Sharp-edged orifice with corner taps in a 100 mm pipe.',
  [100000, 0.5],
  'flowmeter',
  'Reader–Harris/Gallagher correlation. Use pipe Reynolds number. Fixed upstream diameter and tap configuration.',
)
for (const [id, title, code, t] of [
  ['glycol', 'Ethylene Glycol · 50%', 'MEG-50%', 25],
  ['glycerol', 'Glycerol · 50%', 'MGL-50%', 25],
  ['thermalOil', 'Thermal Oil · T66', 'T66', 150],
  ['sodium', 'Liquid Sodium', 'LiqNa', 300],
])
  generated(
    id,
    1,
    title,
    'Incompressible fluid properties at 1 atm.',
    [t],
    'incomp',
    'CoolProp INCOMP::' +
      code +
      '. Solution percentages are by mass. Thermal expansion = −(∂ρ/∂T)P / ρ.',
  )
function generated(id, group, title, desc, defaults, ref = 'cp', note = '', compare = false) {
  const g = grids[id]
  const plot = g ? g.cols[0] : globalThis.gridManifest?.[id]?.plot
  table(id, group, title, desc, defaults, plot, ref, note)
  tables[id].compare = compare
}
for (const [id, title, t, p] of [
  ['lowSteam', 'Low-Pressure Steam', 150, 50],
  ['midSteam', 'Steam · 1.5–5 MPa', 300, 3000],
  ['highSteam', 'Steam · 5–15 MPa', 400, 10000],
  ['powerSteam', 'Water · 15–30 MPa', 500, 25000],
  ['coldWater', 'Liquid Water · 0.1–1.1 MPa', 25, 100],
  ['warmWater', 'Water · 4–9 MPa', 230, 5000],
  ['hotWater', 'Water · 9–30 MPa', 275, 20000],
  ['r134aGas', 'Superheated R134a', 60, 400],
]) {
  generated(
    id,
    0,
    title,
    id === 'powerSteam'
      ? 'High-temperature vapor and supercritical water.'
      : 'Single-phase states in a bounded temperature and pressure window.',
    [t, p],
  )
}
for (const [id, name] of [
  ['r717', 'Ammonia · R717'],
  ['r290', 'Propane · R290'],
  ['r22', 'R22'],
  ['r410', 'R410A'],
])
  generated(
    id,
    0,
    'Saturated ' + name,
    id === 'r410'
      ? 'Bubble and dew states at the same temperature and different pressures.'
      : 'Liquid and vapor properties at saturation.',
    [20],
  )
for (const [id, name] of [
  ['ammonia', 'Ammonia'],
  ['hydrogen', 'Hydrogen'],
  ['helium', 'Helium'],
  ['vapor', 'Steam'],
])
  generated(id, 1, name + ' at 1 atm', 'Thermal and transport properties in the gas phase.', [
    id === 'vapor' ? 150 : 25,
  ])
generated(
  'surface',
  1,
  'Surface Tension',
  'Surface tension at liquid–vapor equilibrium.',
  [25],
  'cp',
  'Pure substances at their respective saturation pressures.',
  true,
)
const idealNames = [
  'Air',
  'Nitrogen',
  'Oxygen',
  'Carbon Dioxide',
  'Carbon Monoxide',
  'Water Vapor',
  'Hydrogen',
  'Methane',
]
idealNames.forEach((s, i) =>
  generated(
    'ideal' + i,
    4,
    'Ideal Gas · ' + s,
    'Thermal properties relative to 298.15 K and 1 bar.',
    [300],
    'cp',
    'Ideal contribution of the fluid EOS. h, u and s° are changes from 298.15 K. Pr = exp(Δs°/R), vr = (T/298.15 K)/Pr. The ideal-gas convention applies even below the boiling point.',
  ),
)
generated(
  'roots',
  1,
  'Heisler Coefficients',
  'First eigenvalue and amplitude for three geometries.',
  [1],
  'transient',
  'Use half-thickness or radius in Bi = hL/k.',
)
generated(
  'profiles',
  1,
  'Heisler Temperature Profiles',
  'Off-center temperature difference divided by the center difference.',
  [0.5, 1],
  'transient',
  'One-term approximation, Fo ≥ 0.2. Coordinate is x/L for a wall and r/R for a cylinder or sphere.',
  true,
)
generated(
  'energy',
  1,
  'Gröber Energy Fraction',
  'Total energy transferred as a fraction of the limiting transfer.',
  [1, 1],
  'transient',
  'Q/Q∞ from volume-averaged transient solutions. The first input is Bi² Fo, not Fo.',
  true,
)
for (const [id, title, desc] of [
  [
    'massCenter',
    'Transient Mass Diffusion',
    'Center concentration ratio relative to the initial driving force.',
  ],
  [
    'massProfile',
    'Concentration Profiles',
    'Position-dependent concentration difference divided by the center difference.',
  ],
  ['massEnergy', 'Fractional Mass Transfer', 'Fraction of total transferable mass exchanged.'],
])
  generated(
    id,
    3,
    title,
    desc,
    [id === 'massProfile' ? 0.5 : 1, 1],
    'transient',
    'Heat–mass analogy with constant D, m = D/(kc L) and Foₘ = Dt/L². For profiles use the first term at Foₘ ≥ 0.2. Length is half-thickness or radius.',
    true,
  )
generated(
  'fins',
  1,
  'Straight & Pin Fins',
  'Fin efficiency as a function of dimensionless length.',
  [1],
  'fin',
  'Use m² = hP/(kA) at the base. Uniform sections use insulated tips or corrected lengths. Thin tapered profiles neglect slope effects.',
  true,
)
generated(
  'annular',
  1,
  'Annular Fin Efficiency',
  'Constant-thickness annular fin with corrected outer radius.',
  [1, 2],
  'fin',
  'L = r₂c − r₁ and m = √(2h/kt). Use the corrected outer radius for the ratio.',
)
for (const [id, g, name, axis, ref, note, example] of [
  [
    'critical',
    0,
    'Critical Properties',
    'Compound',
    'cp',
    'HEOS pure-fluid critical points with molar volume and acentric factor.',
    'Water',
  ],
  [
    'antoine',
    0,
    'Antoine Coefficients',
    'Compound',
    'vap',
    'log₁₀(P/Pa) = A − B/(T + C), T in K. Use only within the listed temperature bounds.',
    'Ethanol',
  ],
  [
    'poling',
    0,
    'Ideal Gas Cp Coefficients',
    'Compound',
    'heatcap',
    'Cp/R = a₀ + a₁T + a₂T² + a₃T³ + a₄T⁴, T in K.',
    'Oxygen',
  ],
  [
    'formation',
    0,
    'Standard Formation Data',
    'Compound',
    'std',
    'Gas-phase values at 298.15 K from the CRC dataset in Chemicals.',
    'CarbonDioxide',
  ],
  [
    'lj',
    3,
    'Lennard–Jones Parameters',
    'Compound',
    'ljref',
    'Default tabulated diameter and Stockmayer temperature. Do not mix units across parameter sets.',
    'Nitrogen',
  ],
  [
    'volumes',
    3,
    'Normal Boiling Volumes',
    'Compound',
    'cp',
    'Liquid molar volume and enthalpy of vaporization at 101.325 kPa.',
    'Benzene',
  ],
  [
    'physical',
    4,
    'Phase Change Properties',
    'Compound',
    'prop cp',
    'Boiling and vaporization at 101.325 kPa. Melting and fusion data use the available reference conditions in Chemicals.',
    'Water',
  ],
  [
    'materials',
    1,
    'Solids & Building Materials',
    'Material',
    'mats',
    'Representative constant properties from the ht building materials collection. No temperature dependence is implied.',
    'Metals, copper',
  ],
  [
    'pipe40',
    2,
    'Schedule 40 Pipe',
    'Nominal size',
    'pipebook',
    'Nominal catalog dimensions. Confirm against the applicable standard for procurement.',
    'NPS 2 in',
  ],
  [
    'pipe80',
    2,
    'Schedule 80 Pipe',
    'Nominal size',
    'pipebook',
    'Nominal catalog dimensions. Confirm against the applicable standard for procurement.',
    'NPS 2 in',
  ],
  [
    'bwg',
    2,
    'Birmingham Wire Gauge',
    'Gauge',
    'pipebook',
    'Nominal gauge thickness for heat exchanger tubing.',
    'BWG 16',
  ],
  [
    'roughness',
    2,
    'Pipe Roughness',
    'Material',
    'rough loss',
    'Indicative absolute roughness. Condition, lining and age can change the value.',
    'Commercial steel',
  ],
]) {
  const cats = grids[id].categories
  fields[id + 'ID'] = [axis, 'Selection', '–']
  generated(
    id,
    g,
    name,
    cats.length + ' entries · Choose a ' + axis.toLowerCase() + ' or browse the complete data table.',
    [Math.max(0, cats.indexOf(example))],
    ref,
    note,
  )
}
if (globalThis.v3) {
  Object.assign(sources, v3.refs)
  Object.assign(fields, v3.labels)
  Object.assign(tables, v3.defs)
  for (const id of v3.hideTables || []) if (tables[id]) tables[id].hidden = true
  for (const id of ['steam', 'super', 'compressed', 'wet']) {
    if (tables[id]) {
      tables[id].refs = ['if97']
      tables[id].note = 'Direct IAPWS-IF97 evaluation (zero grid interpolation error).'
    }
  }
}
