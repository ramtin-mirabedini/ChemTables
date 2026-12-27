# References and scope

The course readings below guide topic selection. Tables were generated independently from numerical models and stated equations. A syllabus documents an example of teaching practice in the cited term. It does not establish a current worldwide standard or imply university endorsement.

## Reading by subject

| Subject | Reference and evidence |
| --- | --- |
| Heat transfer | Çengel and Ghajar, [Heat and Mass Transfer, 2025 release](https://www.mheducation.com/highered/product/heat-and-mass-transfer-fundamentals-and-applications-cengel.html); Incropera & DeWitt, Fundamentals of Heat and Mass Transfer |
| Mass transfer | Treybal, Mass-Transfer Operations, 3rd ed., listed in [NIT Trichy CL307](https://www.nitt.edu/home/academics/departments/chem/programmes/btech/curriculum/sem5/cl307/). See also Cussler’s Diffusion in [MIT 10.302](https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/pages/syllabus/). |
| Thermodynamics | Smith, Van Ness, Abbott and Swihart, [Introduction to Chemical Engineering Thermodynamics, 9th ed.](https://www.mheducation.com/highered/product/Introduction-to-Chemical-Engineering-Thermodynamics-Smith.html). An earlier edition appears in [MIT 10.490](https://www.ocw.mit.edu/courses/10-490-integrated-chemical-engineering-i-fall-2006/pages/readings/). |
| Fluid mechanics | Bird, Stewart and Lightfoot, Transport Phenomena, [MIT 10.302, Fall 2004](https://ocw.mit.edu/courses/10-302-transport-processes-fall-2004/pages/syllabus/) |
| Balances | Felder, Rousseau and Bullard, Elementary Principles of Chemical Processes, 4th ed., [NMSU CHME 102](https://chme.nmsu.edu/academics/courses/chme-102.html) |
| Unit operations | McCabe, Smith and Harriott, Unit Operations of Chemical Engineering, 7th ed., [PVAMU CHEG 3043](https://www.pvamu.edu/sites/hb2504/courses/Spring%202017/cheg%203043-p03.pdf) |
| Reaction engineering | Fogler, Elements of Chemical Reaction Engineering, [Michigan reactor examples](https://public.websites.umich.edu/~elements/7e/02chap/summary.html) |
| Process control | Seborg, Edgar, Mellichamp & Doyle, Process Dynamics and Control; [Michigan Control Tutorials](https://ctms.engin.umich.edu/CTMS/) |

## Numerical provenance (v1–v3)

- [CoolProp 8.1.0](https://coolprop.org/coolprop/HighLevelAPI.html) supplies pure-fluid and dry-air states, transport properties, incompressible solutions (`INCOMP::`), and pure-component vapor pressures.
- [IAPWS-IF97](https://iapws.org/technical-guidance/release/IF97-Rev) is evaluated directly by the unified `Water & Steam` model.
- [Humid air](https://coolprop.org/fluid_properties/HumidAir.html) uses `HAPropsSI` at 101.325 kPa; `Drying & High-T Moist Air` evaluates PsychroLib ideal moist-air relations with IAPWS-95 saturation pressure at user-selected total pressures (50–300 kPa).
- [NISTIR 5078](https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir5078.pdf) provides independent checkpoints for saturated and compressed water.
- [NIST teqp](https://pages.nist.gov/teqp-docs/en/main/models/LKP.html) documents the two-reference Lee–Kesler EOS; Peng–Robinson, SRK, and Pitzer–Abbott virial models follow Smith–Van Ness Chapter 3 & 14.
- [IAPWS G7-04](https://iapws.org/technical-guidance/release/HenGuide) and [Sander (NIST WebBook)](https://webbook.nist.gov/chemistry/) supply Henry solubility constants.
- [Chemicals](https://chemicals.readthedocs.io/), [Thermo](https://thermo.readthedocs.io/thermo.nrtl.html), [Fluids](https://fluids.readthedocs.io/fluids.piping.html), and [ht](https://ht.readthedocs.io/) supply critical/thermochemical/Antoine/Cp datasets, ChemSep NRTL parameters, pipe/flow-meter correlations, and conduction/convection/radiation models.
- McWilliams (1973) supplies the analytical DePriester light-hydrocarbon $K$-values; Fair (1961) / Souders–Brown and Kessler–Wankat O'Connell fits supply tray flooding and efficiency; Eckert GPDC supplies packed-tower flooding; Treybal / Perry's supply ternary LLE tie lines and aqueous salt solubilities.
- `scipy.integrate.solve_ivp` in similarity coordinates ($z = \phi\xi$) solves the spherical Weisz–Hicks non-isothermal catalyst pellet BVP across the single-valued regime ($\beta \in [-0.2, 0.25], \gamma \le 20$).
- FOPDT PID tuning implements Cohen–Coon, Skogestad SIMC, ITAE disturbance rejection, and Ziegler–Nichols open-loop formulas from Seborg et al.

Individual tools include direct source links and model assumptions. See [coverage matrix](COVERAGE.md) and [off-grid validation](VALIDATION.md).
