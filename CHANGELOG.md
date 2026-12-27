# Changelog

All notable changes to **ChemTables** are documented in this file.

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
