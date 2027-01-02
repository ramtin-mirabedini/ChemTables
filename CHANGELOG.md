# Changelog

All notable changes to **ChemTables** are documented in this file.

## [3.4.0] - 2027-01-02

### Added
- **Official `IAPWS-2008` Water Viscosity:** Implemented full 21-coefficient `if97Viscosity(T, ρ)` verified to `1e-7` relative precision against IAPWS R12-08 benchmarks (`889.735100 μPa·s` at `298.15 K, 998 kg/m³`; `77.430195 μPa·s` at `873.15 K, 600 kg/m³`).
- **Monotone Cubic Interpolation (`PCHIP` / `Tensor-PCHIP`):** Added Fritsch–Carlson 1D `pchip1D` and 2D `pchip2D` interpolation in `js/engine.js` with logarithmic axis support and zero overshoot (`lookupPchip` / `lookup(id, inputs, { mode: 'pchip' })`).
- **Direct Analytical Steam & VLE Engines:** Replaced 12 static Steam/Water grids (including Region 3 saturation `350–370 °C`) with direct `IAPWS-IF97` evaluation and replaced 7 static VLE grids with direct Antoine/IF97 + Raoult/NRTL/Margules bubble-point solvers — zero grid interpolation error.
- **Lazy Subject-Chunk Loading:** Split remaining 53 numeric grids into `data/chunks/g0.js`–`g6.js` with `data/core.js` (`77.3 KB`) and `data/manifest.js` (`4.4 KB`). Initial page load dropped from **`~11.8 MB` → `389.5 KB`** (`-96.7%`), total data to **`3.84 MB`** (`-66.7%`), and standalone `ChemTables-v3.html` from **`12.40 MB` → `4.72 MB`** (`-61.9%`). Service worker bumped to `chemtables-v3.7`.
- **Golden Benchmarks & Reproducible Pipeline:** Added `tests/benchmarks.test.js` (IAPWS-IF97 Tables 5/15/33/35, IAPWS-2008 viscosity, seam/phase continuity, Gibbs–Duhem consistency, 131 Critical / 82 Antoine / 82 Poling Cp audits), `tools/requirements-data.txt`, `tools/split_chunks.py`, and `tools/build_grids.py`.
- **AI-Ready Foundation:** Added zero-DOM headless engine API (`search`, `validate`, `compute`, `inverseQuery`) in `js/engine.js`, auto-generator `tools/build_ai_index.py`, root `llms.txt`, and minified `api/catalog.min.json`.

### Changed & Fixed
- **Pool Boiling (`boiling`):** Switched to direct `IAPWS-IF97` saturation states, `IAPWS-2008` liquid viscosity, and `IAPWS R1-76` surface tension (`< 1%` vs CoolProp across `101.325–5000 kPa`).
- **Film Condensation (`condensation`):** Added adjustable liquid Prandtl number (`Prl`) supplement for the turbulent Labuntsov branch (`Reδ > 1800`).
- **Horizontal Plates & Enclosures (`naturalHoriz`):** Updated `horizDown` to Incropera 7th/8th ed. Eq. 9.32 (`0.52 Ra^0.2` for `10⁴ ≤ Ra ≤ 10⁹`) and added vertical enclosure aspect-ratio (`H/L`, `1–40`) selector.
- **Cylinder Drag (`dragShapes`) & Venturi (`flowMeters`):** Upgraded smooth cylinder drag to Sucker & Brauer (1975) (`Re ≤ 2×10⁵`) and enforced exact ISO 5167-4 Venturi validity (`2×10⁵ ≤ Re ≤ 10⁶`, `0.4 ≤ β ≤ 0.75`).
- **NPSH Liquid Density (`npsh`):** Replaced linear density approximations with `IAPWS-IF97` for water and Yamada–Gunn / Rackett anchored to CoolProp for organics.
- **Eckert GPDC (`gpdc`):** Replaced flat pressure-drop multipliers with exact percent-of-flooding-velocity curves (`Y₈₀%`, `Y₇₀%`, `Y₆₀%`) and added Kister–Gill / Strigle `ΔP_flood = 0.12 Fp^0.7` readout.
- **Polar Henry Solubility (`henryPolar`):** Updated to Sander (2023 v5.0.0) physical molecular constants, clearly distinguishing `HCl` physical `Hcp` (`1500 mol/(kg·bar)`) from effective dissociated `H*`.
- **Acetone–Chloroform & Ponchon–Savarit:** Reconciled Poling/NIST Antoine constants and 3-suffix Margules/Wilson parameters to the exact `64.43 °C / 34.5 mol%` azeotrope; upgraded `ponchon` to CoolProp steam `hf/hg`, Poling vapor `Cp`, DIPPR/Perry's liquid ethanol `Cp(T)`, NIST `ΔHvap`, and 1% mass-fraction spacing.
- **Shape Factors (`shapeExtra`):** Documented single-sided flush-strip convention `S/L = π / ln(4L/w)`.

## [3.3.1] - 2027-01-01

### Fixed
- **Fair Tray Flooding (`fairFlood`):** Replaced the approximate polynomial fit with the published **Lygeros & Magoulas (1986)** analytical correlation for Fair (1961) flooding curves ($C_{sb,20} = 0.0105 + 8.127\times 10^{-4} T_s^{0.755} \exp(-1.463 F_{LV}^{0.842})$, $T_s$ in mm, $\sigma = 20\text{ mN/m}$).
- **Eckert GPDC Packed-Column Flooding (`gpdc`):** Replaced the rough curve fit with the published **Kessler & Wankat (1988)** quadratic fit ($\log_{10} Y_{\text{flood}} = -1.6678 - 1.085\log_{10} F_{LV} - 0.29655(\log_{10} F_{LV})^2$) and documented exact SI unit conventions.
- **Activity Coefficient Reconciliation (`activityModels`):** Aligned Ethanol–Water, Methanol–Water, and Acetone–Water parameters to the exact infinite-dilution limits of the site’s ChemSep NRTL VLE tables at 101.325 kPa, fixed Van Laar to evaluate negative-deviation pairs (`A12 * A21 > 0`, e.g., Acetone–Chloroform) instead of falling back to Margules, and added live ChemSep NRTL comparison readouts.
- **Rohsenow Pool Boiling `Csf` (`rohsenow`, `boiling`):** Updated ground & polished stainless steel to `0.0080` (Incropera & DeWitt Table 10.1 / Çengel & Ghajar Table 10-3; noting `0.0060` in earlier handbooks), mechanically polished to `0.0132`, chemically etched to `0.0133`, and separated brass/nickel (`0.0060`) in the pool boiling surface selector.

### Added & Improved
- **8-Subject Landing Home View:** Opening ChemTables without a deep-link query now displays a cohesive 8-subject overview grid with banner artwork strips, tool counts, preview lists, and quick-start shortcuts (`Water & Steam`, `Saturated Steam`, `Moody Chart`, `Humid Air`, `ε-NTU`). Clicking the `ChemTables` brand header returns cleanly to the home view.
- **Regression & E2E Tests:** Added unit regression tests covering all four scientific corrections in `tests/v3.test.js` and updated `tests/browser.py` to test the home view, subject navigation, quick-start pills, and `?t=steam` deep links.
- **Offline Cache:** Bumped service worker cache to `chemtables-v3.6`.

## [3.3.0] - 2026-12-27

Merged pull requests `#1`–`#7` contributed by Mohammad Homanloo (`@Homanloo`):

### Added & Improved
- **Batch Header Units & Temperature Difference Fix (`#1`):** Automatically parses units from CSV/Excel column headers (`T (K)`, `P [bar]`, `T [degF]`), adds offset-free `Δ°C`/`ΔK`/`Δ°F` conversion for pool boiling excess temperature, updates template CSV generation to honor the active form unit, and escapes column headers in previews.
- **Subject Banner Artwork & Dedicated Subject Pages (`#5`, `#6`):** Added custom offline WebP banner illustrations for all 8 engineering subjects (`package.py` single-file build updated) and dedicated overview pages listing all tools with descriptions when clicking a subject name in the sidebar.
- **Sidebar & Mobile UI Polish (`#4`):** Single-scroll sidebar with sticky filter & open subject header, uncropped unit selectors, 16 px mobile inputs (preventing iOS zoom), 40 px tap targets, mobile Install button moved inside the drawer menu, and sticky input columns with column scroll-snap on wide mobile tables.
- **Organized Repository Structure (`#7`):** Moved source scripts to `js/`, generated data to `data/`, styles to `css/`, markdown docs to `docs/`, and third-party licenses to `assets/licenses/`, keeping `index.html`, `manifest.webmanifest`, and `service-worker.js` (`chemtables-v3.5`) at root for GitHub Pages and offline PWA compatibility.

### Fixed
- **Scientific Corrections Across Five Tools (`#2`):** Updated `boiling` saturated liquid $Pr$ above 99 °C to CoolProp values, kept geometric `minor` pipe entrance/exit $K_L$ independent of Darcy friction factor, corrected Mears criterion to $\eta\phi^2/Bi_m$, marked dense/liquid Virial states ($V_r < 2$ or liquid) with dashes and guidance, fixed disk drag continuity at $Re = 1.5$ and cylinder drag valid range ($Re \ge 1$), consolidated platinum `Csf`, and updated IAPWS-IF97 & Fogler/GPDC links.
- **Clearer Charts (`#3`):** Switched °C temperature axes from log to linear, added automatic phase-change breaks (e.g., water boiling curves), filtered comparison mode to matching units (separating `dB` and degrees in Bode), increased direct-equation plotting to 300 samples, added vertical axis titles, enabled log scale on `henryPolar`, and added an 8th palette color.

## [3.2.0] - 2026-12-27

### Added
- **Batch CSV / Excel Lookup (`.xlsx`, `.csv`, `.tsv`, Excel Copy–Paste):** Added a zero-dependency batch calculation workflow across all **167 visible tools** (numeric grids, direct equation models, and categorical datasets) with:
  - Native client-side `.xlsx` reader (`Store` and `Deflate` compression) and `.xlsx` workbook writer.
  - Automatic delimiter detection (`\t`, `,`, `;`), RFC-4180 quote handling, and Persian/Arabic numeral normalization (`۰–۹`, `٫`).
  - Automatic column header matching, per-axis input unit conversion, template CSV generation, preview table, and per-row error reporting (up to 10,000 rows per run).
  - One-click **Download Excel (.xlsx)**, **Download CSV**, and **Copy TSV** exports.
- **Batch Test Suite (`tests/batch.test.js`):** Added automated batch tests spanning all 167 visible tools, mixed error rows, unit conversions, and `.xlsx` binary round-trip verification.

## [3.1.0] - 2026-12-27

### Fixed & Improved
- **Exact IAPWS-IF97 Water & Steam Engine (`waterSteam`):** Replaced the near-saturation quadratic bridge and pressure-routing fallback with full analytical **IAPWS-IF97** evaluation (Regions 1, 2, 3, 4 saturation line, and B23 boundary across 50 kPa–30 MPa and 5–600 °C). Eliminated supercritical out-of-domain errors (`500 °C, 25 MPa`) and improved near-critical enthalpy and specific heat accuracy (`350 °C / 20 MPa`, `370 °C / 21 MPa`). Verified across 4,677 states with zero missing values.
- **Chemical Reaction Equilibrium Constants (`rxnEq`):** Corrected all six $\Delta G^\circ_{298}$, $\Delta H^\circ_{298}$, and $\Delta(C_p/R)$ polynomials (`NH₃`, `WGS`, `SO₂`, `MeOH`, `SMR`, `EtOH` dehydration) to Smith–Van Ness Appendix C tables (`K_WGS(1000 K) = 1.4612`).
- **High-Pressure Boiling Liquid $c_p$ & Bode Phase:** Connected `waterBoiling` above `99 °C` to exact IAPWS-IF97 Region 1 saturated liquid $c_p$, and updated `bode` second-order phase to `Math.atan2` for exact continuity at $\omega\tau = 1$.
- **Report-Ready Chart Exports (`SVG` & `PNG`):** Embedded multi-curve color legends (with operating-point values), fixed conditions, and active cursor coordinates directly inside exported SVG and PNG files.

### Documentation & Testing
- **Permanent 167-Tool Scientific Audit (`tests/audit167.test.js`):** Added automated CI checks covering all 167 visible tools, thermodynamic grid identities ($v\rho = 1$, $h_g - h_f = h_{fg}$, $h - u = Pv$), official IAPWS-IF97 verification tables, all 6 equilibrium reactions, and multi-discipline checkpoints.
- Added Persian documentation ([`README.fa.md`](README.fa.md)), clarified intended educational/preliminary scope, and updated direct-equation count (`78` visible tools, `86` engine models including legacy aliases).

## [3.0.0] - 2026-12-27

### Added
- Initial public release of **ChemTables v3**, an offline installable Progressive Web App (PWA) unifying **167 chemical engineering tools** across 8 core subjects, inverse lookups, interactive charts, custom table import, Light/Dark themes, and GitHub Pages CI deployment.
