# Off-grid checks

For each stored numeric grid, 32 randomly selected cell centers were compared with direct model evaluations. The figures are the largest absolute differences in the sample for each output, in the base units of the grid. This checks interpolation only. It does not bound the model error or the error across all cells. Logarithmic axes use geometric centers. Categorical tables and direct equations are excluded. Column IDs are defined in catalog.js, release.js and models.js.

- **steam** — P 0.376, vf 8.08e-07, rhof 0.128, hf 0.174, uf 0.154, sf 0.000264, vg 0.0682, rhog 0.134, hg 0.299, ug 0.257, sg 0.000453, hfg 0.474
- **steamP** — T 0.000424, vf 6.68e-09, rhof 0.00106, hf 0.00174, uf 0.00174, sf 3.25e-06, vg 0.0103, rhog 0.00114, hg 0.00258, ug 0.00221, sg 3.89e-06, hfg 0.00403
- **r134a** — P 0.119, vf 5.01e-08, rhof 0.0267, hf 0.00291, uf 0.00252, sf 5.83e-06, vg 0.00026, rhog 0.0264, hg 0.00426, ug 0.00344, sg 9.76e-06, hfg 0.00717
- **r134aP** — T 0.00271, vf 1.84e-08, rhof 0.00913, hf 0.0036, uf 0.00359, sf 1.08e-05, vg 0.00196, rhog 0.00878, hg 0.00188, ug 0.00176, sg 6.26e-06, hfg 0.00236
- **super** — v 0.000773, rho 0.000187, h 0.0102, u 0.00797, s 6.26e-05, cp 0.000236
- **compressed** — v 3.85e-08, rho 0.0385, h 0.0113, u 0.0113, s 0.000173, cp 0.000303
- **humid** — W 2.78e-05, ha 0.0735, dew 0.0542, wet 0.00389, va 4.46e-05
- **air** — rho 5.35e-06, mu 1e-08, nu 2.91e-11, beta 1.56e-08, cp 1.06e-07, k 1.18e-08, Pr 1.47e-07, alpha 4.48e-11
- **water** — rho 0.00216, mu 0.000389, nu 3.93e-10, beta 7.3e-08, cp 2.91e-05, k 6.69e-06, Pr 0.0038, alpha 2.1e-12
- **co2** — rho 1.04e-05, mu 4.43e-09, nu 2.16e-11, beta 2.5e-08, cp 6.6e-07, k 1.71e-08, Pr 9.01e-07, alpha 2.84e-11
- **ethanol** — rho 0.000487, mu 0.00028, nu 3.18e-10, beta 1.65e-08
- **methanol** — rho 0.000303, mu 7.54e-05, nu 8.35e-11, beta 1.3e-08
- **nitrogen** — dh 0.000759, cp 2.52e-06, rho 0.000137
- **oxygen** — dh 0.000988, cp 5.65e-06, rho 0.000203
- **solvents** — pw 0.033, pe 0.0593, pm 0.0761, pb 0.022, pt 0.0132
- **vle** — bubble 0.0155, y 0.0155, volatility 3.1e-05
- **wet** — P 0.218, v 0.0165, h 0.00367, u 0.00285, s 1.37e-05
- **liquids** — water 0.000198, ethanol 9.82e-05, methanol 2.95e-05, benzene 4.11e-05, toluene 2.36e-05
- **gases** — air 1e-08, nitrogen 1.09e-08, oxygen 1.08e-08, co2 4.42e-09, hydrogen 3.39e-09
- **xy** — T 0.000646, y 0.00655, volatility 2.74e-06
- **co2Z** — Z 0.00129, rho 1.74
- **methaneZ** — Z 6.14e-05, rho 0.0153
- **schmidt** — Sc 8.18e-08, D 6.51e-11, nu 3.04e-11
- **heisler** — wall 0.000217, cylinder 0.000956, sphere 0.00149
- **roots** — wroot 0.000203, wamp 7.89e-05, croot 0.000343, camp 0.000208, sroot 0.000485, samp 0.000385
- **profiles** — wall 0.000162, cylinder 0.000174, sphere 0.000222
- **energy** — wall 0.00115, cylinder 0.0014, sphere 0.00123
- **massProfile** — wall 0.000117, cylinder 0.000152, sphere 0.000197
- **massEnergy** — wall 0.000698, cylinder 0.00185, sphere 0.00284
- **massCenter** — wall 0.000651, cylinder 0.00373, sphere 0.00644
- **annular** — eff 0.000348
- **fins** — rect 8.31e-06, tri 1.24e-05, para 2.46e-05, pin 8.31e-06
- **ammonia** — rho 3.68e-06, mu 7.23e-09, nu 4.94e-11, beta 3.92e-08, cp 1.24e-05, k 4.35e-08, Pr 4.62e-06, alpha 6.15e-11
- **hydrogen** — rho 3.47e-07, mu 3.29e-09, nu 1.84e-10, beta 1.41e-08, cp 1.12e-05, k 1.48e-07, Pr 9.24e-09, alpha 2.73e-10
- **helium** — rho 9.3e-07, mu 7.11e-09, nu 2.14e-10, beta 1.91e-08, cp 5.01e-09, k 5.96e-08, Pr 4.5e-08, alpha 3.25e-10
- **vapor** — rho 1.48e-06, mu 3.7e-09, nu 4.9e-11, beta 2.77e-08, cp 2.96e-05, k 1.6e-08, Pr 1.48e-05, alpha 1.58e-10
- **lowSteam** — v 0.0289, rho 3.2e-05, h 0.0063, u 0.00516, s 0.000397, cp 0.000222, beta 3.28e-07
- **midSteam** — v 4.99e-05, rho 0.00322, h 0.0865, u 0.0702, s 0.000187, cp 0.00351, beta 3.75e-06
- **highSteam** — v 1.23e-05, rho 0.0152, h 0.118, u 0.0935, s 0.000206, cp 0.00343, beta 4.94e-06
- **powerSteam** — v 2.08e-06, rho 0.0237, h 0.12, u 0.0952, s 0.000188, cp 0.00313, beta 4.53e-06
- **hotWater** — v 1.24e-07, rho 0.0445, h 0.0517, u 0.05, s 0.000172, cp 0.00115, beta 1.72e-06
- **warmWater** — v 6.11e-08, rho 0.0422, h 0.027, u 0.0266, s 0.00018, cp 0.000447, beta 1.16e-06
- **coldWater** — v 4.49e-08, rho 0.0449, h 0.00615, u 0.00615, s 0.000189, cp 0.000468, beta 1.28e-06
- **sodium** — rho 9.71e-05, cp 1.11e-07, mu 1.57e-06, k 1e-05, nu 1.67e-12, Pr 2.13e-08, alpha 7.13e-12, beta 1.42e-09
- **glycol** — rho 0.000661, cp 4.56e-06, mu 0.00251, k 1.96e-07, nu 2.31e-09, Pr 0.0212, alpha 1.72e-13, beta 4.53e-09
- **glycerol** — rho 0.00039, cp 2.19e-06, mu 0.00527, k 2.61e-07, nu 4.6e-09, Pr 0.0405, alpha 1.45e-13, beta 5.53e-09
- **thermalOil** — rho 0.000134, cp 2.82e-07, mu 0.0614, k 4.1e-08, nu 6.04e-08, Pr 0.788, alpha 4.21e-14, beta 1.87e-09
- **orifice** — orificeC 5.45e-05
- **r717** — P 0.22, vf 4.1e-08, rhof 0.00513, hf 0.00661, uf 0.00554, sf 1.06e-05, vg 0.00107, rhog 0.00485, hg 0.0113, ug 0.00893, sg 2.9e-05, hfg 0.0179
- **r290** — P 0.123, vf 4.11e-07, rhof 0.0338, hf 0.0175, uf 0.0151, sf 4.25e-05, vg 0.000123, rhog 0.0336, hg 0.0249, ug 0.0203, sg 6.31e-05, hfg 0.0424
- **r22** — P 0.154, vf 1.66e-07, rhof 0.079, hf 0.00885, uf 0.00767, sf 2.17e-05, vg 7.84e-05, rhog 0.0744, hg 0.0124, ug 0.0102, sg 3.1e-05, hfg 0.0213
- **r410** — pbub 0.169, pdew 0.171, hf 0.0051, hg 0.00779
- **r134aGas** — v 0.00255, rho 0.00521, h 0.00261, u 0.00172, s 0.000335, cp 0.000206, beta 2.88e-06
- **surface** — sigWater 8.11e-05, sigEtOH 4.42e-06, sigMet 3.89e-05, sigNH3 0.000176
- **ideal0** — hig 2.19e-05, uig 2.19e-05, sig 0.000742, cpig 7.13e-05, prig 0.0131, vrig 0.000157
- **ideal1** — hig 2.13e-05, uig 2.13e-05, sig 0.001, cpig 7.13e-05, prig 0.0119, vrig 0.000296
- **ideal2** — hig 3.19e-05, uig 3.19e-05, sig 0.000648, cpig 0.000121, prig 0.0192, vrig 0.000132
- **ideal3** — hig 0.000135, uig 0.000135, sig 0.000715, cpig 0.000295, prig 1.71, vrig 0.000323
- **ideal4** — hig 2.3e-05, uig 2.3e-05, sig 0.000609, cpig 8.34e-05, prig 0.0125, vrig 0.000102
- **ideal5** — hig 4e-05, uig 4e-05, sig 0.00134, cpig 0.000144, prig 0.113, vrig 0.000631
- **ideal6** — hig 1.44e-05, uig 1.44e-05, sig 0.00081, cpig 0.000244, prig 0.00778, vrig 0.000201
- **ideal7** — hig 0.000189, uig 0.000189, sig 0.00104, cpig 0.000938, prig 60.7, vrig 0.000605
- **ethanolVLE** — T 0.000264, yi 0.00101, g1 1.14e-05, g2 6.12e-07
- **methanolVLE** — T 0.000136, yi 0.000658, g1 1.35e-06, g2 2.79e-07
- **acetoneVLE** — T 0.00186, yi 0.00558, g1 4.5e-05, g2 3.67e-05
- **hexaneVLE** — T 5.86e-06, yi 6.41e-05, g1 0, g2 0

Node.js reproduced the expected cell averages for 2112 sampled points.

## v3 additions and interpolation fixes

- **ideal0–ideal7 (`prig`, `vrig`)** — `engine.js` now derives `prig = exp(sig / R)` and `vrig = (T_K / 298.15) / prig` directly from the interpolated entropy `sig`, eliminating the previous `60.7` (`ideal7`) and `1.71` (`ideal3`) exponential interpolation errors (`0` deviation from `exp(sig / R)` across all 300 cell midpoints of `ideal7`).
- **heisler** — wall 0.001, cylinder 0.00255, sphere 0.00281
- **energy** — wall 0.0012, cylinder 0.00163, sphere 0.00124
- **massCenter** — wall 0.000709, cylinder 0.00131, sphere 0.00115
- **massEnergy** — wall 0.000572, cylinder 0.000633, sphere 0.000826
- **weiszHicks** — eta10 0.0006, eta15 0.00163, eta20 0.0968
- **metalsK** — kCu 0, kAl 0, kSteel 1.42e-14, kSS304 3.55e-15, kBrass 0, kNi 1.42e-14
- **metalsCp** — cpCu 5.55e-17, cpAl 2.22e-16, cpSteel 1.11e-16, cpSS304 1.11e-16, cpBrass 5.55e-17, cpNi 1.11e-16
- **heatSolution** — h2so4 4.57e-09, naoh 4.16e-09, hcl 4.16e-09
- **solubility** — solNaCl 7.11e-15, solKCl 7.11e-15, solKNO3 7.11e-15, solNa2SO4 7.11e-15, solMgSO4 7.11e-15, solCuSO4 3.55e-15, solNa2CO3 7.11e-15, solSucrose 5.68e-14
- **lleEther** — wRaf 0.109, sRaf 0.109, xExt 0.0928, wExt 0.0655, sExt 0.119, kDist 0.00354
- **lleMibk** — wRaf 0.0111, sRaf 0.0111, xExt 0.0194, wExt 0.0139, sExt 0.00556, kDist 0.00362
- **acetoneChloroformVLE** — T 0.000812, yi 0.00357, g1 1.69e-05, g2 2.43e-05
- **ponchon** — T 0.0237, yWt 0.328, hLiq 0.132, hVap 5.32

## v3.4.0 scientific & architecture verification

- **Zero-error direct engines:** Replaced 12 static Steam/Water grids (`steam`, `steamP`, `super`, `compressed`, `wet`, and 7 legacy hidden windows) with exact analytical **IAPWS-IF97** (Regions 1–4 + B23, including Region 3 saturation from 350 to 370 °C). Replaced 7 static VLE grids (`vle`, `xy`, `hexaneVLE`, `ethanolVLE`, `methanolVLE`, `acetoneVLE`, `acetoneChloroformVLE`) with direct Antoine/IF97 + Raoult/NRTL/Margules bubble-point solvers.
- **Official standard benchmarks (`tests/benchmarks.test.js`):**
  - **IAPWS-IF97** Tables 5, 15, 33, 35 verified to `1e-7` relative tolerance (`1e-6` Region 3), plus Region 1/2 → Region 3 seam continuity (`349.9` vs `350.1 °C`) and phase-boundary continuity across `100–15000 kPa`.
  - **IAPWS-2008 viscosity (R12-08):** `(298.15 K, 998 kg/m³) → 889.735100 μPa·s`, `(873.15 K, 600 kg/m³) → 77.430195 μPa·s`, `(373.15 K, 958.35 kg/m³) → ~281.75 μPa·s`.
  - **Gibbs–Duhem consistency:** Trapezoidal integral of `ln(γ₁/γ₂)` over `x₁ ∈ [0.005, 0.995]` within `< 0.015` across Margules, Van Laar, Wilson (`ethanol–water`), and `acetone–chloroform`.
  - **Reference dataset audit:** **131/131** critical entries satisfy `|Pc·Vc/(R·Tc) − Zc| < 1e-3`; **82/82** Poling ideal-gas `Cp` polynomials valid and matched to NIST 298.15 K anchors (`< 0.5%`); **82/82** Antoine bounds valid and all 8 primary liquids match CoolProp normal boiling points within `0.3 °C` (note: cryogenic gases `Deuterium`, `Helium`, `Hydrogen`, and `CycloPropane`/`Propyne`/`SulfurHexafluoride` have known Antoine-vs-NBP catalog differences documented from upstream Poling/Chemicals data).
- **Numerical engine:** Added Fritsch–Carlson monotone cubic Hermite (**`PCHIP`**) and **Tensor-PCHIP** 2D interpolation (`js/engine.js`, opt-in via `{ mode: 'pchip' }` / `lookupPchip`).
- **Payload reduction:** Initial data dropped from **`11.53 MB` → `81.7 KB`** (`core.js` `77.3 KB` + `manifest.js` `4.4 KB`); initial page load (`HTML + CSS + JS + Core`) dropped to **`389.5 KB`** (`-96.7%`); total chunked data dropped to **`3.84 MB`** (`-66.7%`); standalone `ChemTables-v3.html` dropped from **`12.40 MB` → `4.72 MB`** (`-61.9%`).
- **AI-ready discovery:** Auto-generated `llms.txt`, `api/catalog.min.json`, and zero-DOM headless engine API (`search`, `validate`, `compute`, `inverseQuery`).
