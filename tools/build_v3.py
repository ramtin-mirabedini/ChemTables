"""Generate expanded v3 grids and validated BVP/VLE datasets into grids_v3.js."""
import json
import math
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.integrate import quad, solve_ivp
from scipy.optimize import brentq
from scipy.special import erf, j0, j1, jn_zeros

ROOT = Path(__file__).resolve().parents[1]
grids_v3 = {}
models_v3 = {}


def steps(lo, hi, step):
    return [round(lo + i * step, 8) for i in range(round((hi - lo) / step) + 1)]


def logs(start_exp, end_exp, per_decade=20, extra=()):
    pts = {round(10 ** (i / per_decade), 7) for i in range(start_exp * per_decade, end_exp * per_decade + 1)}
    pts.update(extra)
    return sorted(pts)


def add_grid(key, axes, fn, log_axes=()):
    names = list(axes)
    ax_lists = [list(v) for v in axes.values()]
    rows = []
    cols = None
    for x in ax_lists[0]:
        for y in (ax_lists[1] if len(ax_lists) > 1 else [None]):
            res = fn(x, y) if y is not None else fn(x)
            if cols is None:
                cols = list(res.keys())
            assert list(res.keys()) == cols
            vals = [float(format(v, ".10g")) for v in res.values()]
            assert all(math.isfinite(v) for v in vals), (key, x, y, vals)
            rows.append(vals)
    g = {"axes": dict(zip(names, ax_lists)), "cols": cols, "rows": rows}
    if log_axes:
        g["logAxes"] = list(log_axes)
    grids_v3[key] = g
    models_v3[key] = fn


# 1. Expanded Heisler / Grober / Mass transient grids
@lru_cache(None)
def modes(bi, count=55):
    p, si, co = math.pi, math.sin, math.cos
    wall, cylinder, sphere = [], [], []
    zeros = jn_zeros(0, count)
    for i in range(count):
        r = brentq(lambda x: x * si(x) - bi * co(x), i * p, (i + 0.5) * p)
        wall.append((r, 4 * si(r) / (2 * r + si(2 * r))))
        r = brentq(lambda x: x * j1(x) - bi * j0(x), zeros[i - 1] if i else 0.0, zeros[i])
        cylinder.append((r, 2 * j1(r) / (r * (j0(r) ** 2 + j1(r) ** 2))))
        r = brentq(lambda x: (1 - bi) * si(x) - x * co(x), i * p + 1e-9, (i + 1) * p)
        sphere.append((r, 4 * (si(r) - r * co(r)) / (2 * r - si(2 * r))))
    return dict(wall=wall, cylinder=cylinder, sphere=sphere)


def centers(fo, bi):
    cnt = 55 if bi <= 10 else 20
    return {
        shape: max(0.0, min(1.0, sum(a * math.exp(-r * r * fo) for r, a in terms)))
        for shape, terms in modes(bi, cnt).items()
    }


def energy_grober(bfo, bi):
    fo = bfo / (bi * bi)
    if fo < 1e-4:
        # Short-time asymptotic semi-infinite limit for slab/cylinder/sphere to avoid needing 500+ eigenmodes
        z = bi * math.sqrt(fo)
        wall_q = (math.exp(bfo) * math.erfc(z) - 1 + 2 * z / math.sqrt(math.pi)) / bi if z < 20 else (
            2 * math.sqrt(fo / math.pi) - fo
        )
        # For cylinder/sphere at very small Fo, surface area / volume = 2/R or 3/R
        cyl_q = 2 * wall_q - bi * fo * 0.5
        sph_q = 3 * wall_q - 3 * (bi * fo * 0.5)
        return dict(
            wall=max(0.0, min(1.0, wall_q)),
            cylinder=max(0.0, min(1.0, cyl_q)),
            sphere=max(0.0, min(1.0, sph_q)),
        )
    cnt = 150 if fo < 0.005 else (70 if fo < 0.05 else 30)
    means = dict(
        wall=lambda z: math.sin(z) / z,
        cylinder=lambda z: 2 * j1(z) / z,
        sphere=lambda z: 3 * (math.sin(z) - z * math.cos(z)) / z ** 3,
    )
    out = {}
    for shape, terms in modes(bi, cnt).items():
        val = 1.0 - sum(a * means[shape](z) * math.exp(-z * z * fo) for z, a in terms)
        out[shape] = max(0.0, min(1.0, val))
    return out


fo_axis = sorted({*steps(0.2, 3.0, 0.05), *steps(3.2, 10.0, 0.2), *range(11, 51)})
bi_axis = logs(-2, 2, 20, extra=(0.5, 1.0, 2.0, 5.0))
add_grid("heisler", {"Fo": fo_axis, "Bi": bi_axis}, centers, log_axes=("Bi",))

bfo_axis = logs(-2, 3, 16, extra=(1.0,))
bi_grober = logs(-2, 2, 16, extra=(0.5, 1.0, 2.0, 5.0))
add_grid("energy", {"BFo": bfo_axis, "Bi": bi_grober}, energy_grober, log_axes=("BFo", "Bi"))

res_axis = logs(-2, 2, 20, extra=(0.5, 1.0, 2.0, 5.0))
add_grid("massCenter", {"Fom": fo_axis, "res": res_axis}, lambda fo, m: centers(fo, 1.0 / m), log_axes=("res",))
add_grid(
    "massEnergy",
    {"Fom": fo_axis, "res": res_axis},
    lambda fo, m: energy_grober(fo / (m * m), 1.0 / m),
    log_axes=("res",),
)


# 2. Weisz-Hicks Non-Isothermal Spherical Pellet Effectiveness (similarity IVP shooting, single-valued regime)
def weisz_hicks_curve(beta, gamma):
    def integrand(y):
        den = 1.0 + beta * (1.0 - y)
        return y * math.exp(gamma * beta * (1.0 - y) / den)

    asym_I, _ = quad(integrand, 0.0, 1.0)
    asym_coeff = 3.0 * math.sqrt(2.0 * asym_I)

    yc_vals = np.unique(
        np.concatenate(
            [
                np.geomspace(1e-8, 0.05, 45),
                np.linspace(0.055, 0.95, 70),
                1.0 - np.geomspace(1e-5, 0.05, 35)[::-1],
            ]
        )
    )
    phis, etas = [], []
    for yc in yc_vals:
        def ode(z, y):
            yv = max(float(y[0]), 0.0)
            den = 1.0 + beta * (1.0 - yv)
            f = yv * math.exp(min(40.0, max(-40.0, gamma * beta * (1.0 - yv) / max(den, 1e-4))))
            return [y[1], f / 3.0 if z < 1e-8 else f - 2.0 * y[1] / z]

        def ev(z, y):
            return y[0] - 1.0

        ev.terminal = True
        ev.direction = 1
        sol = solve_ivp(ode, [0.0, 40.0], [float(yc), 0.0], method="RK45", events=ev, rtol=1e-7, atol=1e-10)
        if sol.t_events[0].size:
            phi_val = float(sol.t_events[0][0])
            dy_val = float(sol.y_events[0][0][1])
            phis.append(phi_val)
            etas.append(3.0 * dy_val / phi_val)

    # Confirm strictly decreasing phi with yc (single-valuedness)
    assert all(phis[i] > phis[i + 1] for i in range(len(phis) - 1)), (beta, gamma, "non-monotonic!")
    phis_asc = np.array(phis[::-1])
    etas_asc = np.array(etas[::-1])
    return phis_asc, etas_asc, asym_coeff


phi_axis = logs(-1, 1, 20, extra=(1.0,))
beta_axis = steps(-0.2, 0.25, 0.025)
wh_table = {}
for b in beta_axis:
    for gamma in (10.0, 15.0, 20.0):
        p_arr, e_arr, asym_c = weisz_hicks_curve(b, gamma)
        for phi in phi_axis:
            if phi <= p_arr[-1]:
                val = float(np.exp(np.interp(np.log(phi), np.log(p_arr), np.log(e_arr))))
            else:
                val = asym_c / phi
            wh_table[(phi, b, gamma)] = val

# Sanity check beta=0 vs exact spherical isothermal & exothermic peak > 1.5
for phi in phi_axis:
    exact = 3.0 * (phi / math.tanh(phi) - 1.0) / (phi ** 2)
    assert abs(wh_table[(phi, 0.0, 20.0)] - exact) < 1e-3, (phi, wh_table[(phi, 0.0, 20.0)], exact)
assert max(wh_table[(phi, 0.25, 20.0)] for phi in phi_axis) > 1.5

add_grid(
    "weiszHicks",
    {"thiele": phi_axis, "betaPellet": beta_axis},
    lambda phi, b: {
        "eta10": wh_table[(phi, b, 10.0)],
        "eta15": wh_table[(phi, b, 15.0)],
        "eta20": wh_table[(phi, b, 20.0)],
    },
    log_axes=("thiele",),
)

# 3. Temperature-Dependent Metals (Incropera Table A.1, 200-1000 K)
# T: [200, 300, 400, 600, 800, 1000]
temps_m = [200, 300, 400, 600, 800, 1000]
k_data = {
    "kCu": [413, 401, 393, 379, 366, 352],
    "kAl": [237, 237, 240, 231, 218, 202],
    "kSteel": [68.8, 63.9, 58.7, 48.8, 39.2, 31.3],
    "kSS304": [12.6, 14.9, 16.6, 19.8, 22.6, 25.4],
    "kBrass": [95, 110, 137, 149, 147, 144],
    "kNi": [107, 90.7, 80.2, 65.6, 67.6, 71.8],
}
cp_data = {
    "cpCu": [0.356, 0.385, 0.397, 0.417, 0.433, 0.451],
    "cpAl": [0.798, 0.903, 0.949, 1.033, 1.146, 1.240],
    "cpSteel": [0.381, 0.434, 0.487, 0.559, 0.685, 1.169],
    "cpSS304": [0.402, 0.477, 0.515, 0.557, 0.582, 0.611],
    "cpBrass": [0.355, 0.380, 0.395, 0.425, 0.455, 0.485],
    "cpNi": [0.383, 0.444, 0.485, 0.592, 0.530, 0.562],
}
t_metals = list(range(200, 1001, 25))


def interp_dict(table, t):
    return {col: float(np.interp(t, temps_m, vals)) for col, vals in table.items()}


add_grid("metalsK", {"kelvin": t_metals}, lambda t: interp_dict(k_data, t))
add_grid("metalsCp", {"kelvin": t_metals}, lambda t: interp_dict(cp_data, t))

# 4. Integral Heat of Solution at 25 C (Felder & Rousseau Table B.11, kJ/mol solute)
r_pts = [3, 4, 5, 10, 20, 30, 40, 50, 100, 200, 500, 1000, 5000, 10000]
hs_h2so4 = [-48.95, -54.06, -58.03, -67.03, -71.50, -72.59, -73.01, -73.35, -73.97, -75.00, -76.73, -78.58, -84.43, -87.07]
hs_naoh = [-28.87, -34.43, -37.74, -42.51, -42.84, -42.72, -42.59, -42.51, -42.34, -42.34, -42.38, -42.47, -42.68, -42.84]
hs_hcl = [-56.82, -61.21, -64.06, -69.49, -71.78, -72.59, -73.01, -73.26, -73.85, -74.20, -74.52, -74.68, -74.90, -75.02]
r_dense = sorted({*r_pts, *[round(10 ** (i / 24), 5) for i in range(12, 97) if 10 ** (i / 24) >= 3.0]})
# Log-space interpolation of Felder Table B.11 knots
log_r = np.log10(r_pts)
add_grid(
    "heatSolution",
    {"rSol": r_dense},
    lambda r: {
        "h2so4": float(np.interp(math.log10(r), log_r, hs_h2so4)),
        "naoh": float(np.interp(math.log10(r), log_r, hs_naoh)),
        "hcl": float(np.interp(math.log10(r), log_r, hs_hcl)),
    },
    log_axes=("rSol",),
)

# 5. Aqueous Salt Solubility (g anhydrous salt / 100 g H2O, 0-100 C, Perry's / Geankoplis)
t_sol = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
sol_data = {
    "solNaCl": [35.7, 35.8, 35.9, 36.1, 36.4, 36.7, 37.0, 37.5, 38.0, 38.5, 39.2],
    "solKCl": [28.0, 31.2, 34.2, 37.2, 40.1, 42.9, 45.8, 48.5, 51.3, 53.9, 56.3],
    "solKNO3": [13.9, 21.2, 31.6, 45.3, 61.3, 83.5, 106.0, 137.0, 167.0, 203.0, 245.0],
    "solNa2SO4": [4.9, 9.1, 19.5, 40.8, 48.8, 46.7, 45.3, 44.4, 43.7, 43.1, 42.5],
    "solMgSO4": [22.0, 28.2, 33.7, 38.9, 44.5, 49.6, 54.6, 58.0, 55.8, 52.9, 50.4],
    "solCuSO4": [14.3, 17.4, 20.7, 24.3, 28.5, 33.3, 40.0, 47.0, 55.0, 64.5, 75.4],
    "solNa2CO3": [7.0, 12.5, 21.5, 39.7, 49.0, 47.5, 46.4, 45.8, 45.2, 45.1, 45.0],
    "solSucrose": [179.2, 190.5, 203.9, 219.5, 238.1, 260.4, 287.3, 320.5, 362.1, 415.7, 487.2],
}
add_grid(
    "solubility",
    {"T": list(range(0, 101, 5))},
    lambda t: {k: float(np.interp(t, t_sol, v)) for k, v in sol_data.items()},
)

# 6. Ternary LLE Tie Lines (Treybal / Geankoplis)
# Water - Acetic Acid - Isopropyl Ether at 20 C (wt% acid in water-rich raffinate -> compositions)
ether_knots = [
    # xA_raf, xW_raf, xE_raf, yA_ext, yW_ext, yE_ext
    (0.00, 98.80, 1.20, 0.00, 0.60, 99.40),
    (0.69, 98.11, 1.20, 0.18, 0.50, 99.32),
    (1.41, 97.09, 1.50, 0.37, 0.70, 98.93),
    (2.89, 95.51, 1.60, 0.79, 0.80, 98.41),
    (6.42, 91.68, 1.90, 1.93, 1.00, 97.07),
    (13.30, 84.40, 2.30, 4.82, 1.90, 93.28),
    (25.50, 71.10, 3.40, 11.40, 3.90, 84.70),
    (36.70, 58.90, 4.40, 21.60, 6.90, 71.50),
    (44.30, 45.10, 10.60, 31.10, 10.80, 58.10),
    (46.40, 37.10, 16.50, 36.20, 15.10, 48.70),
]
x_eth = [r[0] for r in ether_knots]
add_grid(
    "lleEther",
    {"xRaf": steps(0.0, 46.0, 1.0)},
    lambda x: {
        "wRaf": float(np.interp(x, x_eth, [r[1] for r in ether_knots])),
        "sRaf": float(np.interp(x, x_eth, [r[2] for r in ether_knots])),
        "xExt": (yA := float(np.interp(x, x_eth, [r[3] for r in ether_knots]))),
        "wExt": float(np.interp(x, x_eth, [r[4] for r in ether_knots])),
        "sExt": float(np.interp(x, x_eth, [r[5] for r in ether_knots])),
        "kDist": yA / x if x > 0 else float(ether_knots[1][3] / ether_knots[1][0]),
    },
)

# Water - Acetone - MIBK at 25 C (wt% acetone in water-rich raffinate -> compositions)
mibk_knots = [
    (0.00, 98.45, 1.55, 0.00, 2.12, 97.88),
    (2.50, 95.80, 1.70, 4.50, 2.30, 93.20),
    (5.50, 92.60, 1.90, 10.20, 2.60, 87.20),
    (10.00, 87.60, 2.40, 18.40, 3.30, 78.30),
    (15.00, 81.80, 3.20, 26.80, 4.30, 68.90),
    (20.00, 75.50, 4.50, 34.40, 5.80, 59.80),
    (25.00, 68.20, 6.80, 40.90, 8.20, 50.90),
    (30.00, 59.50, 10.50, 44.50, 12.20, 43.30),
]
x_mibk = [r[0] for r in mibk_knots]
add_grid(
    "lleMibk",
    {"xRaf": steps(0.0, 30.0, 1.0)},
    lambda x: {
        "wRaf": float(np.interp(x, x_mibk, [r[1] for r in mibk_knots])),
        "sRaf": float(np.interp(x, x_mibk, [r[2] for r in mibk_knots])),
        "xExt": (yA := float(np.interp(x, x_mibk, [r[3] for r in mibk_knots]))),
        "wExt": float(np.interp(x, x_mibk, [r[4] for r in mibk_knots])),
        "sExt": float(np.interp(x, x_mibk, [r[5] for r in mibk_knots])),
        "kDist": yA / x if x > 0 else float(mibk_knots[1][3] / mibk_knots[1][0]),
    },
)

# 7. Acetone-Chloroform VLE is now evaluated directly in js/v3.js (zero static JSON).

# 8. Ponchon-Savarit Ethanol (1) - Water (2) Enthalpy-Concentration (H-x-y) at 101.325 kPa
# Pull ethanolVLE and steam saturation hf/hg directly from the live JS engine (IF97 + ChemSep NRTL + Poling Antoine)
import subprocess

_ponchon_src = json.loads(
    subprocess.check_output(
        [
            "node",
            "-e",
            "const c=require('./js/engine.js');"
            "const ev=globalThis.grids.ethanolVLE; const st=globalThis.grids.steam;"
            "console.log(JSON.stringify({"
            "ev:{xi:ev.axes.xi, rows:ev.rows},"
            "st:{T:st.axes.T, hf:st.rows.map(r=>r[3]), hg:st.rows.map(r=>r[8])},"
            "pol:globalThis.grids.poling"
            "}));",
        ],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
    )
)
e_x_mol = np.array(_ponchon_src["ev"]["xi"]) / 100.0
e_t_c = np.array([r[0] for r in _ponchon_src["ev"]["rows"]])
e_y_mol = np.array([r[1] for r in _ponchon_src["ev"]["rows"]]) / 100.0
M1, M2 = 46.06844, 18.01528
e_x_wt = (e_x_mol * M1) / (e_x_mol * M1 + (1.0 - e_x_mol) * M2)
e_y_wt = (e_y_mol * M1) / (e_y_mol * M1 + (1.0 - e_y_mol) * M2)

steam_t = np.array(_ponchon_src["st"]["T"])
steam_hf = np.array(_ponchon_src["st"]["hf"])
steam_hg = np.array(_ponchon_src["st"]["hg"])
poling_g = _ponchon_src["pol"]
pol_w = poling_g["rows"][poling_g["categories"].index("Water")][:5]
pol_e = poling_g["rows"][poling_g["categories"].index("Ethanol")][:5]
R_GAS = 8.31446261815324


def ig_dh_kj_kg(coeffs, mw, t_ref_c, t_c):
    t0, t1 = t_ref_c + 273.15, t_c + 273.15
    a0, a1, a2, a3, a4 = coeffs
    integ = (
        a0 * (t1 - t0)
        + a1 * (t1 ** 2 - t0 ** 2) / 2.0
        + a2 * (t1 ** 3 - t0 ** 3) / 3.0
        + a3 * (t1 ** 4 - t0 ** 4) / 4.0
        + a4 * (t1 ** 5 - t0 ** 5) / 5.0
    )
    return (R_GAS * integ) / mw  # kJ/kg


def h_etoh_liq_kj_kg(t_c):
    # DIPPR / Perry's 8th Ed. Table 2-153 liquid ethanol Cp [J/(kmol*K)] = 102640 - 139.63*T - 0.030341*T^2 + 0.0020386*T^3
    t0, t1 = 273.15, t_c + 273.15
    integ = (
        102640.0 * (t1 - t0)
        - 139.63 * (t1 ** 2 - t0 ** 2) / 2.0
        - 0.030341 * (t1 ** 3 - t0 ** 3) / 3.0
        + 0.0020386 * (t1 ** 4 - t0 ** 4) / 4.0
    )
    return integ / (M1 * 1000.0)  # kJ/kg relative to 0 C liquid


# Pure ethanol normal boiling point enthalpy anchor (NIST WebBook: dHvap = 38.56 kJ/mol at 78.35 C)
T_ETOH_NBP = 78.35
H_ETOH_V_NBP = h_etoh_liq_kj_kg(T_ETOH_NBP) + 38560.0 / M1
H_WATER_V_NBP = float(np.interp(99.9743, steam_t, steam_hg))


def ponchon_state(wt_pct):
    w = wt_pct / 100.0
    t_b = float(np.interp(w, e_x_wt, e_t_c))
    yw_pct = 100.0 * float(np.interp(w, e_x_wt, e_y_wt))
    y = yw_pct / 100.0
    # Reference state: pure liquids at 0 C (h = 0 kJ/kg); ideal mixing enthalpy near boiling (real H^E < ±10 kJ/kg at 78-100 C)
    h_l_w = float(np.interp(t_b, steam_t, steam_hf))
    h_l_e = h_etoh_liq_kj_kg(t_b)
    hL = w * h_l_e + (1.0 - w) * h_l_w
    # Saturated vapor enthalpy at equilibrium temperature using Poling ideal-gas Cp sensible shift from NBP
    h_v_w = H_WATER_V_NBP + ig_dh_kj_kg(pol_w, M2, 99.9743, t_b)
    h_v_e = H_ETOH_V_NBP + ig_dh_kj_kg(pol_e, M1, T_ETOH_NBP, t_b)
    HV = y * h_v_e + (1.0 - y) * h_v_w
    return dict(T=t_b, yWt=yw_pct, hLiq=hL, hVap=HV)


add_grid("ponchon", {"xWt": list(range(0, 101, 1))}, ponchon_state)

# Merge regenerated grids directly into the subject chunks (data/chunks/g*.js)
CHUNK_MAP = {
    "g1": ["heisler", "energy", "metalsK", "metalsCp"],
    "g3": ["massCenter", "massEnergy"],
    "g4": ["heatSolution"],
    "g5": ["solubility", "lleEther", "lleMibk", "ponchon"],
    "g6": ["weiszHicks"],
}
for cname, keys in CHUNK_MAP.items():
    p = ROOT / "data" / "chunks" / f"{cname}.js"
    txt = p.read_text(encoding="utf-8")
    obj = json.loads(txt[txt.index("{"):txt.rindex("}") + 1])
    for k in keys:
        obj[k] = grids_v3[k]
    out = "Object.assign(globalThis.grids," + json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + ");\n"
    p.write_text(out, encoding="utf-8")
    print(f"Updated chunks/{cname}.js: {len(out.encode('utf-8')) / 1024:.1f} KB")
print("Weisz-Hicks sample (phi=1, beta=0.25, gamma=20):", wh_table[(1.0, 0.25, 20.0)])
