# ChemTables v3 review matrix

The eight subjects contain **167 visible entries** (plus 15 consolidated v2 window/order grids retained for backward compatibility, 182 registered grids total).

## Heat transfer · 45

- **Included** — conduction shape factors (buried pipe/sphere, concentric & eccentric cylinders/spheres, parallel pipes, surface disk, flush strip, pipe-in-square, buried disk, corner/edge notes), radiation view factors (aligned/perpendicular rectangles, coaxial disks, parallel cylinders, sphere-to-disk, area-to-disk, finite coaxial cylinders), 28 radiative surface entries, semi-infinite error functions, extended Heisler eigenvalues/center/profile solutions ($0.2 \le \text{Fo} \le 50$), extended Gröber energy fractions ($10^{-2} \le \text{Bi}^2\text{Fo} \le 10^3$, $10^{-2} \le \text{Bi} \le 10^2$), straight/pin/annular fins, Planck blackbody fractions, seven $\varepsilon\text{-NTU}$ and five LMTD correction arrangements.
- **Convection, boiling, condensation & materials** — rectangular laminar ducts, Dittus–Boelter, Gnielinski, Sieder–Tate, Hilpert 5-regime cylinder crossflow, Churchill–Bernstein cylinder, Whitaker sphere, Zhukauskas tube banks, vertical/horizontal/sphere natural convection, horizontal heated plates & enclosures, Nusselt film condensation (vertical plate & horizontal tube banks), water pool boiling & Zuber CHF (with surface selector), 18 TEMA/plate fouling factors, 18 overall $U$ services, 15 Rohsenow boiling constants, surface tension, temperature-dependent metal $k(T)$ and $c_p(T)$ (Cu, Al, steel, SS304, brass, Ni), 129 building materials, and thermal fluids (water, air, CO₂, NH₃, H₂, He, steam, sodium, thermal oil, 50% glycol, 50% glycerol).
- **Open** — pure glycerin, motor oils, mercury, triangular/annular laminar duct polynomials, and dropwise condensation.

## Thermodynamics · 21 (28 including hidden windows)

- **Included** — unified `Water & Steam (Unified)` spanning $5\text{–}600^\circ\text{C}$ and $0.05\text{–}30\;\text{MPa}$ (direct IAPWS-IF97 evaluation), saturated & wet steam, superheated steam & compressed water, Lee–Kesler tables with $\omega$ combiner, Peng–Robinson & SRK cubic EOS with $\omega$ calculator, Pitzer–Abbott second virial EOS, chemical reaction equilibrium $\ln K(T)$ for 6 standard industrial reactions, 131 critical properties, 82 Antoine sets, 82 ideal-gas $C_p$ polynomials, 25 standard formation entries, saturated R134a, R717, R290, R22, R410A, and superheated R134a.
- **Open** — full superheated tables for R717/R290/R22, arbitrary near-critical water above 21 MPa (300–400 °C), and user-entered reaction stoichiometry.

## Fluid mechanics · 20

- **Included** — laminar & turbulent Moody chart, full-range Morrison sphere/cylinder/disk drag (including drag crisis), Archimedes terminal settling velocity (spheres & non-spherical $\psi=0.8, 0.6$), ISO 5167 orifice, classical Venturi, ASME flow nozzle & compressible gas expansion factor $Y$, vapor head & NPSH helper, compressible isentropic, normal shock, Fanno & Rayleigh flow, Schedule 40/80 pipes, BWG tubing, roughness catalog, 22 fittings/valves/entrances, and pure liquid/gas viscosities.
- **Open** — multi-branch pump curve fitting and two-phase Lockhart–Martinelli pressure drop.

## Mass transfer · 27

- **Included** — Eckert GPDC packed-tower flooding & $\Delta P$ curves (with $G'_{\text{flood}}$ calculator), any-pair binary gas diffusivity (Chapman–Enskog & Fuller across 19 gases), multi-solvent Wilke–Chang diffusivity, 61 Lennard–Jones parameters, collision integral $\Omega_D$, 131 normal boiling volumes, Schmidt number, water-vapor diffusivity, extended transient mass diffusion/profiles/energy ($0.2 \le \text{Fo}_m \le 50$), Ranz–Marshall, flat plate, Wakao packed bed, turbulent tube & Gilliland–Sherwood wetted-wall column, Kremser absorption & stripping (plus inverse stage count), 22 random & structured packings, IAPWS Henry constants (8 gases) and polar/reactive gas Henry solubility (NH₃, SO₂, HCl, Cl₂).
- **Open** — rigorous electrolyte dissociation equilibria for NH₃/SO₂/Cl₂ and Maxwell–Stefan multicomponent diffusion.

## Material and energy balances · 17 (20 including hidden drying pressures)

- **Included** — unified `Drying & High-T Moist Air` ($5\text{–}150^\circ\text{C}$, arbitrary total pressure $50\text{–}300\;\text{kPa}$), psychrometric chart at 1 atm, 8 ideal-gas tables (with exact $\Delta s^\circ \to P_r, v_r$ evaluation on off-grid interpolation), sensible $\text{N}_2/\text{O}_2$ enthalpy, 113 phase-change records, Felder Table B.11 integral heats of solution ($\text{H}_2\text{SO}_4, \text{NaOH}, \text{HCl}$), 30 standard heats of combustion (HHV/LHV), 26 US/SI unit conversions (plus engine unit conversion across 9 physical quantities), and universal gas constants.
- **Open** — psychometric overlay of arbitrary user pressures above $150^\circ\text{C}$ and heats of mixing for organic pairs.

## Unit operations · 21

- **Included** — DePriester light-hydrocarbon $K$-values (McWilliams C1–C7), Souders–Brown / Fair tray flooding ($C_{sb,20}$ & $\sigma$ correction), O’Connell overall tray efficiency (distillation & absorption), Fenske–Underwood–Gilliland shortcut distillation (with feed quality $q$), Gilliland correlation, Margules/Van Laar/Wilson activity coefficient comparison (5 pairs), NRTL parameters & nonideal VLE (EtOH–H₂O, MeOH–H₂O, Acetone–H₂O), Acetone–Chloroform negative-azeotrope VLE, ideal benzene–toluene & hexane–heptane VLE, Ethanol–Water Ponchon–Savarit ($H\text{-}x\text{-}y$), ternary LLE tie lines (Water–Acetic Acid–Isopropyl Ether and Water–Acetone–MIBK), aqueous salt solubility (8 salts, $0\text{–}100^\circ\text{C}$), Ergun packed-bed pressure drop (viscous-fraction bug fixed), Langmuir & Freundlich isotherms.
- **Open** — rigorous stage-by-stage MESH solver and multi-stage ternary extraction cascade builder.

## Reaction engineering · 11 (16 including hidden reaction orders)

- **Included** — unified `Variable-Volume CSTR & PFR` ($n = 0, 0.5, 1, 2, 3$ and $\varepsilon_A \in [-0.8, 2]$), first-order conversion, Levenspiel volume ratios, tanks in series, closed-boundary axial dispersion, RTD age distribution $E(\theta)$ (tanks-in-series & open dispersion), Weisz–Hicks non-isothermal spherical pellet effectiveness ($\beta \in [-0.2, 0.25], \gamma \le 20$), isothermal pellet effectiveness ($n = 0, 1, 2$ slab & sphere), Weisz–Prater & Mears transport criteria, and reversible equilibrium conversion $X_e(T)$ via van ’t Hoff.
- **Open** — multiplicity branch tracking for $\beta\gamma > 6$ and nonisothermal PFR/CSTR energy-balance stability diagrams.

## Process control · 5

- **Included** — 22 Laplace transform pairs, FOPDT PID tuning rules (Cohen–Coon, SIMC/IMC, ITAE, Ziegler–Nichols open-loop), closed-loop Ziegler–Nichols PID, canonical second-order step metrics, and Bode frequency response (amplitude ratio & phase lag for 1st-order, 2nd-order, and dead-time elements).
- **Open** — root-locus plotting and cascade/feedforward controller tuning.
