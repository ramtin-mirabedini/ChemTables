# ChemTables

**English** | [فارسی (Persian)](README.fa.md)

**Live Web App (Installable PWA):** https://ramtin-mirabedini.github.io/ChemTables/

An offline-ready **Progressive Web App (PWA)** and chemical engineering reference for coursework and design checks. Look up, interpolate, invert, and plot physical properties, thermodynamic equations of state, heat/mass transfer correlations, unit operations, reactor models, and process control charts with traceable textbook sources.

**167 visible tools across eight subjects (182 registered grids) · 78 visible direct equation tools (86 engine models including legacy aliases) · Exact IAPWS-IF97 water & steam engine · 25+ curated reference tables · Light & Dark mode · Installable PWA**

![ChemTables Light Mode](docs/preview-light.png)

![ChemTables Dark Mode](docs/preview-dark.png)

## Features

- **Eight core ChE subjects:** Thermodynamics, Heat Transfer, Fluid Mechanics, Mass Transfer, Material & Energy Balances, Unit Operations, Reaction Engineering, and Process Control.
- **Exact + Interpolated Lookups:** Direct analytical/numerical evaluation alongside 1D/2D linear and logarithmic-axis grid interpolation (with full row & weight transparency).
- **Inverse Lookup:** Solve for a missing input variable from any target output with automatic bracketed multi-root detection.
- **Batch CSV / Excel Lookup:** Upload a **`.xlsx` / `.csv` / `.tsv`** workbook—or paste directly from Excel—to evaluate up to **10,000 rows** at once across any of the 167 tools with auto-column mapping, unit conversion, and native **`.xlsx` / `.csv`** download.
- **Interactive Charts & Export:** Plot single curves, property comparisons, or parameter families; export report-ready **SVG / PNG** charts (with embedded color legends, fixed conditions & operating points) or download **CSV** tables.
- **Shareable State Links & Custom Data:** Copy a deep link to any table and input state, or paste your own CSV/Excel grid under *Use my own table*.
- **Installable Offline App (PWA):** Works offline on desktop, Android, and iOS via `manifest.webmanifest` and `service-worker.js`, or open the standalone single-file `ChemTables-v3.html`.

## Reproduce a calculation

| Table | Inputs | Expected display |
| --- | --- | --- |
| Saturated Water & Steam | 100 °C | 101.418 kPa, 419.166 and 2675.57 kJ/kg for liquid and vapor enthalpy |
| Water & Steam (Unified) | 250 °C and 3000 kPa | 2856.55 kJ/kg (IAPWS-IF97 Regions 1–4 across 50 kPa–30 MPa) |
| Superheated Steam | 312.5 °C and 502.5 kPa | 3090.34 kJ/kg from four equally weighted states |
| Psychrometric Chart | 25 °C and 50% RH | 0.00992574 kg water per kg dry air |
| Heisler Charts | Fo = 1 and Bi = 1 | Plane wall center temperature ratio 0.533859 |
| DePriester K-Values | 0 °C and 101.325 kPa | n-Butane K ≈ 1.0, Propane K ≈ 4.7, n-Pentane K ≈ 0.24 |
| Weisz–Hicks Pellet | φ = 1, β = 0.25 | Non-isothermal exothermic effectiveness η₂₀ ≈ 2.014 |

## Deploy on GitHub Pages

This repository includes `.github/workflows/deploy.yml`:
1. Push the contents of `ChemTables/` to a GitHub repository (`main` branch).
2. Under **Settings → Pages**, set **Source** to **GitHub Actions**.
3. The workflow runs `node --test tests/*.test.js` and publishes the live HTTPS site (automatically enabling offline PWA installation).

## Project layout

| Folder | Contents |
| --- | --- |
| `js/` | Page logic, lookup engine, equations and table catalog |
| `data/` | Generated number grids |
| `css/` | Styles |
| `assets/` | Icons, font, drawings and licenses |
| `docs/` | Coverage, references, validation and screenshots |
| `tests/` | Numerical and browser tests |
| `tools/` | Scripts that generate the grids, icons and single-file build |

`index.html`, `manifest.webmanifest` and `service-worker.js` stay at the top level because GitHub Pages and offline mode need them there.

## Development & Verification

- Run Node numerical tests: `node --test tests/*.test.js`
- Run Playwright end-to-end browser tests (desktop `1440×1000` & mobile `390×844` across all built-in entries): `python tests/browser.py`
- Rebuild v3 grids, icons, and standalone package:
  ```sh
  python tools/build_v3.py
  python tools/make_icons.py
  python tools/package.py
  ```

## Feedback & Contributing

Notice a discrepancy against a textbook edition or want to suggest a missing table? Please open an issue using the included templates under **Issues** (*Bug Report* or *Table Request*), attaching the snapshot from **Report issue / feedback** in the sidebar.

## Licenses, Intended Use & Provenance

- **Intended Use:** ChemTables is built for chemical engineering education, coursework, lab reports, and preliminary engineering checks. For critical safety or detailed plant design, verify against primary standards, printed reference editions, or licensed process simulators.
- Code is released under the [MIT License](LICENSE).
- See [the changelog](CHANGELOG.md), [coverage matrix](docs/COVERAGE.md), [references and scope](docs/REFERENCES.md), and [off-grid validation](docs/VALIDATION.md).
- Third-party font and upstream dataset licenses are included under `assets/licenses/` ([Inter SIL OFL](assets/licenses/Inter-OFL.txt), [CoolProp](assets/licenses/CoolProp-LICENSE.txt), [Chemicals](assets/licenses/chemicals-LICENSE.txt), [Fluids](assets/licenses/fluids-LICENSE.txt), [ht](assets/licenses/ht-LICENSE.txt), [Thermo](assets/licenses/thermo-LICENSE.txt), [ChemSep](assets/licenses/ChemSep-LICENSE.txt)).
