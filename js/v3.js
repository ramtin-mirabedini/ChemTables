// ChemTables v3: unified models, direct equations, expanded reference datasets, and supplements.
;(function (root) {
  const defs = {},
    labels = {},
    refs = {},
    supplements = {},
    logAxes = {}
  const { log, exp, expm1, sqrt, sin, cos, atan, acos, log10, abs, PI, max, min } = Math
  const { span, geom } = root.library
  const R_GAS = 8.31446261815324

  function fields(list) {
    for (const [id, title, sym, u = '–'] of list) labels[id] = [title, sym, u]
  }
  function model(id, group, title, description, axes, defaults, cols, fn, source, note = '', more = {}) {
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
              cache.push(vals.map((v) => (v !== null && Number.isFinite(v) ? v : null)))
            }
        }
        return cache
      },
    }
    if (more.logAxes) grid.logAxes = more.logAxes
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
      description: rows.length + ' entries · Choose a ' + axis.toLowerCase() + ' or browse the complete table.',
      defaults: [0],
      plot: cols[0],
      refs: source.split(' '),
      note,
    }
  }
  function registerGrid(id, group, title, description, defaults, ref, note = '', more = {}) {
    const g = root.grids[id]
    const m = root.gridManifest?.[id]
    if (!g && !m) return
    defs[id] = {
      id,
      group,
      title,
      description,
      defaults,
      plot: g ? g.cols[0] : m.plot,
      refs: ref.split(' '),
      note,
      ...more,
    }
  }

  Object.assign(refs, {
    if97: ['IAPWS-IF97 · Water and steam', 'https://iapws.org/technical-guidance/release/IF97-Rev'],
    prSrk: ['Peng–Robinson & SRK · Smith, Van Ness, Abbott & Swihart', 'https://www.mheducation.com/highered/product/Introduction-to-Chemical-Engineering-Thermodynamics-Smith.html'],
    incropera: ['Incropera & DeWitt · Fundamentals of Heat and Mass Transfer', 'https://www.wiley.com/en-us/Fundamentals+of+Heat+and+Mass+Transfer%2C+8th+Edition-p-9781119353881'],
    tema: ['TEMA Fouling & U · Engineering ToolBox', 'https://www.engineeringtoolbox.com/heat-transfer-coefficients-exchangers-d_450.html'],
    morrison: ['Sphere & Cylinder Drag · Morrison (2013)', 'https://pages.mtu.edu/~fmorriso/DataCorrelationForSphereDrag2016.pdf'],
    iso5167: ['ISO 5167 Flow Meters · Fluids', 'https://fluids.readthedocs.io/fluids.flow_meter.html'],
    gpdcRef: ['Packed column flooding · Buffalo CE407', 'https://wwwcourses.sens.buffalo.edu/ce407/notes/ce407_notes_Lecture22.pdf'],
    sander: ['Henry’s Law Constants · Sander (2023)', 'https://webbook.nist.gov/chemistry/'],
    felderB: ['Felder, Rousseau & Bullard · Appendix B', 'https://chme.nmsu.edu/academics/courses/chme-102.html'],
    mcwilliams: ['DePriester K-Values · McWilliams (1973)', 'https://cheme.stanford.edu/'],
    fairRef: ['Fair (1961) · Lygeros & Magoulas (1986)', 'https://www.pvamu.edu/sites/hb2504/courses/Spring%202017/cheg%203043-p03.pdf'],
    oconnellRef: ['O’Connell Efficiency · Kessler & Wankat', 'https://engineering.purdue.edu/ChE/'],
    weiszRef: ['Weisz–Hicks & Transport Criteria · Fogler', 'https://websites.umich.edu/~elements/5e/'],
    seborg: ['Seborg, Edgar, Mellichamp & Doyle · Process Dynamics and Control', 'https://ctms.engin.umich.edu/CTMS/'],
  })

  // =========================================================================
  // A. THERMODYNAMICS (Group 0)
  // =========================================================================

  // 1. Unified Water & Steam via exact IAPWS-IF97 (Regions 1, 2, 3, 4 & B23)
  fields([['tsat', 'Saturation temperature', 'Tsat', '°C']])
  const IF97_R = 0.461526,
    IF97_TC = 647.096,
    IF97_PC = 22.064,
    IF97_RHOC = 322
  const R4_N = [
    0, 0.11670521452767e4, -0.72421316703206e6, -0.17073846940092e2, 0.1202082470247e5,
    -0.32325550322333e7, 0.1491510861353e2, -0.48232657361591e4, 0.40511340542057e6,
    -0.23855557567849, 0.65017534844798e3,
  ]
  const R1_I = [0,0,0,0,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,3,3,3,4,4,4,5,8,8,21,23,29,30,31,32]
  const R1_J = [-2,-1,0,1,2,3,4,5,-9,-7,-1,0,1,3,-3,0,1,3,17,-4,0,6,-5,-2,10,-8,-11,-6,-29,-31,-38,-39,-40,-41]
  const R1_N = [
    0.14632971213167, -0.84548187169114, -3.756360367204, 3.3855169168385, -0.95791963387872,
    0.15772038513228, -0.016616417199501, 0.00081214629983568, 0.00028319080123804,
    -0.00060706301565874, -0.018990068218419, -0.032529748770505, -0.021841717175414,
    -5.283835796993e-5, -0.00047184321073267, -0.00030001780793026, 4.7661393906987e-5,
    -4.4141845330846e-6, -7.2694996297594e-16, -3.1679644845054e-5, -2.8270797985312e-6,
    -8.5205128120103e-10, -2.2425281908e-6, -6.5171222895601e-7, -1.4341729937924e-13,
    -4.0516996860117e-7, -1.2734301741641e-9, -1.7424871230634e-10, -6.8762131295531e-19,
    1.4478307828521e-20, 2.6335781662795e-23, -1.1947622640071e-23, 1.8228094581404e-24,
    -9.3537087292458e-26,
  ]
  const R2_J0 = [0, 1, -5, -4, -3, -2, -1, 2, 3]
  const R2_N0 = [
    -9.6927686500217, 10.086655968018, -0.005608791128302, 0.071452738081455, -0.40710498223928,
    1.4240819171444, -4.383951131945, -0.28408632460772, 0.021268463753307,
  ]
  const R2_I = [1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,5,6,6,6,7,7,7,8,8,9,10,10,10,16,16,18,20,20,20,21,22,23,24,24,24]
  const R2_J = [0,1,2,3,6,1,2,4,7,36,0,1,3,6,35,1,2,3,7,3,16,35,0,11,25,8,36,13,4,10,14,29,50,57,20,35,48,21,53,39,26,40,58]
  const R2_N = [
    -0.0017731742473213, -0.017834862292358, -0.045996013696365, -0.057581259083432,
    -0.05032527872793, -3.3032641670203e-5, -0.00018948987516315, -0.0039392777243355,
    -0.043797295650573, -2.6674547914087e-5, 2.0481737692309e-8, 4.3870667284435e-7,
    -3.227767723857e-5, -0.0015033924542148, -0.040668253562649, -7.8847309559367e-10,
    1.2790717852285e-8, 4.8225372718507e-7, 2.2922076337661e-6, -1.6714766451061e-11,
    -0.0021171472321355, -23.895741934104, -5.905956432427e-18, -1.2621808899101e-6,
    -0.038946842435739, 1.1256211360459e-11, -8.2311340897998, 1.9809712802088e-8,
    1.0406965210174e-19, -1.0234747095929e-13, -1.0018179379511e-9, -8.0882908646985e-11,
    0.10693031879409, -0.33662250574171, 8.9185845355421e-25, 3.0629316876232e-13,
    -4.2002467698208e-6, -5.9056029685639e-26, 3.7826947613457e-6, -1.2768608934681e-15,
    7.3087610595061e-29, 5.5414715350778e-17, -9.436970724121e-7,
  ]
  const R3_N0 = 1.0658070028513
  const R3_I = [0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,2,2,3,3,3,3,3,4,4,4,4,5,5,5,6,6,6,7,8,9,9,10,10,11]
  const R3_J = [0,1,2,7,10,12,23,2,6,15,17,0,2,6,7,22,26,0,2,4,16,26,0,2,4,26,1,3,26,0,2,26,2,26,2,26,0,1,26]
  const R3_N = [
    -15.732845290239, 20.944396974307, -7.6867707878716, 2.6185947787954, -2.808078114862,
    1.2053369696517, -0.0084566812812502, -1.2654315477714, -1.1524407806681, 0.88521043984318,
    -0.64207765181607, 0.38493460186671, -0.85214708824206, 4.8972281541877, -3.0502617256965,
    0.039420536879154, 0.12558408424308, -0.2799932969871, 1.389979956946, -2.018991502357,
    -0.0082147637173963, -0.47596035734923, 0.0439840744735, -0.44476435428739, 0.90572070719733,
    0.70522450087967, 0.10770512626332, -0.32913623258954, -0.50871062041158, -0.022175400873096,
    0.094260751665092, 0.16436278447961, -0.013503372241348, -0.014834345352472,
    0.00057922953628084, 0.0032308904703711, 8.0964802996215e-5, -0.00016557679795037,
    -4.4923899061815e-5,
  ]
  function if97Psat(T) {
    const th = T + R4_N[9] / (T - R4_N[10])
    const A = th * th + R4_N[1] * th + R4_N[2]
    const B = R4_N[3] * th * th + R4_N[4] * th + R4_N[5]
    const C = R4_N[6] * th * th + R4_N[7] * th + R4_N[8]
    return ((2 * C) / (-B + sqrt(B * B - 4 * A * C))) ** 4
  }
  function if97Tsat(P) {
    const b = P ** 0.25
    const E = b * b + R4_N[3] * b + R4_N[6]
    const F = R4_N[1] * b * b + R4_N[4] * b + R4_N[7]
    const G = R4_N[2] * b * b + R4_N[5] * b + R4_N[8]
    const D = (2 * G) / (-F - sqrt(F * F - 4 * E * G))
    return (R4_N[10] + D - sqrt((R4_N[10] + D) ** 2 - 4 * (R4_N[9] + R4_N[10] * D))) / 2
  }
  function if97PB23(T) {
    return 0.34805185628969e3 - 0.11671859879975e1 * T + 0.10192970039326e-2 * T * T
  }
  function if97Region1(T, P) {
    const pr = P / 16.53,
      tr = 1386 / T,
      dp = 7.1 - pr,
      dt = tr - 1.222
    let g = 0,
      gp = 0,
      gt = 0,
      gtt = 0
    for (let k = 0; k < 34; k++) {
      const n = R1_N[k],
        i = R1_I[k],
        j = R1_J[k]
      const t = n * dp ** i * dt ** j
      g += t
      if (i) gp -= (t * i) / dp
      if (j) gt += (t * j) / dt
      if (j && j - 1) gtt += (t * j * (j - 1)) / (dt * dt)
    }
    const v = (pr * gp * IF97_R * T) / (P * 1000)
    const h = tr * gt * IF97_R * T
    return {
      v,
      rho: 1 / v,
      h,
      u: h - P * 1000 * v,
      s: IF97_R * (tr * gt - g),
      cp: -IF97_R * tr * tr * gtt,
    }
  }
  function if97Region2(T, P) {
    const pr = P,
      tr = 540 / T,
      dt = tr - 0.5
    let g0 = log(pr),
      g0t = 0,
      g0tt = 0
    for (let k = 0; k < 9; k++) {
      const n = R2_N0[k],
        j = R2_J0[k]
      const t = n * tr ** j
      g0 += t
      if (j) g0t += (t * j) / tr
      if (j && j - 1) g0tt += (t * j * (j - 1)) / (tr * tr)
    }
    let gr = 0,
      grp = 0,
      grt = 0,
      grtt = 0
    for (let k = 0; k < 43; k++) {
      const n = R2_N[k],
        i = R2_I[k],
        j = R2_J[k]
      const t = n * pr ** i * dt ** j
      gr += t
      grp += (t * i) / pr
      if (j) grt += (t * j) / dt
      if (j && j - 1) grtt += (t * j * (j - 1)) / (dt * dt)
    }
    const v = (pr * (1 / pr + grp) * IF97_R * T) / (P * 1000)
    const h = tr * (g0t + grt) * IF97_R * T
    return {
      v,
      rho: 1 / v,
      h,
      u: h - P * 1000 * v,
      s: IF97_R * (tr * (g0t + grt) - (g0 + gr)),
      cp: -IF97_R * tr * tr * (g0tt + grtt),
    }
  }
  function if97Region3Eval(rho, T) {
    const d = rho / IF97_RHOC,
      tr = IF97_TC / T
    let g = R3_N0 * log(d),
      gd = R3_N0 / d,
      gdd = -R3_N0 / (d * d),
      gt = 0,
      gtt = 0,
      gdt = 0
    for (let k = 0; k < 39; k++) {
      const n = R3_N[k],
        i = R3_I[k],
        j = R3_J[k]
      const t = n * d ** i * tr ** j
      g += t
      if (i) {
        gd += (t * i) / d
        if (i - 1) gdd += (t * i * (i - 1)) / (d * d)
        if (j) gdt += (t * i * j) / (d * tr)
      }
      if (j) {
        gt += (t * j) / tr
        if (j - 1) gtt += (t * j * (j - 1)) / (tr * tr)
      }
    }
    const P = (d * gd * IF97_R * T * rho) / 1000
    const dPdrho = (IF97_R * T * (2 * d * gd + d * d * gdd)) / 1000
    const h = IF97_R * T * (tr * gt + d * gd)
    const v = 1 / rho
    return {
      P,
      dPdrho,
      v,
      rho,
      h,
      u: IF97_R * T * tr * gt,
      s: IF97_R * (tr * gt - g),
      cp: IF97_R * (-tr * tr * gtt + (d * gd - d * tr * gdt) ** 2 / (2 * d * gd + d * d * gdd)),
    }
  }
  function if97Region3(T, P) {
    let lo, hi
    if (T >= IF97_TC || P >= IF97_PC) {
      lo = 1
      hi = 800
    } else if (P >= if97Psat(T)) {
      // Liquid branch: scan downward from deep compressed liquid while on stable branch
      hi = 760
      lo = IF97_RHOC
      let prevR = hi,
        prevP = if97Region3Eval(hi, T).P
      for (let r = hi - 2; r >= 250; r -= 2) {
        const cur = if97Region3Eval(r, T)
        if (cur.dPdrho <= 0) break
        if (cur.P <= P && prevP >= P) {
          lo = r
          hi = prevR
          break
        }
        prevR = r
        prevP = cur.P
      }
    } else {
      // Dense vapor branch: scan upward from low-density gas while on stable branch
      lo = 40
      hi = IF97_RHOC
      let prevR = lo,
        prevP = if97Region3Eval(lo, T).P
      for (let r = lo + 2; r <= 360; r += 2) {
        const cur = if97Region3Eval(r, T)
        if (cur.dPdrho <= 0) break
        if (cur.P >= P && prevP <= P) {
          lo = prevR
          hi = r
          break
        }
        prevR = r
        prevP = cur.P
      }
    }
    let rho = 0.5 * (lo + hi)
    for (let k = 0; k < 60; k++) {
      const ev = if97Region3Eval(rho, T)
      const err = ev.P - P
      if (abs(err) <= 1e-11 * P) return ev
      if (err < 0) lo = rho
      else hi = rho
      const next = ev.dPdrho > 0 ? rho - err / ev.dPdrho : 0.5 * (lo + hi)
      rho = next > lo && next < hi ? next : 0.5 * (lo + hi)
    }
    return if97Region3Eval(rho, T)
  }
  // IAPWS Formulation 2008 for the Viscosity of Ordinary Water Substance (returns Pa·s)
  const IAPWS_VISC_H = [
    [0, 0, 0.520094], [1, 0, 0.0850895], [2, 0, -1.08374], [3, 0, -0.289555],
    [0, 1, 0.222531], [1, 1, 0.999115], [2, 1, 1.88797], [3, 1, 1.26613], [5, 1, 0.120573],
    [0, 2, -0.281378], [1, 2, -0.906851], [2, 2, -0.772479], [3, 2, -0.489837], [4, 2, -0.25704],
    [0, 3, 0.161913], [1, 3, 0.257399],
    [0, 4, -0.0325372], [3, 4, 0.0698452], [4, 5, 0.00872102],
    [3, 6, -0.00435673], [5, 6, -0.000593264],
  ]
  function if97Viscosity(T_K, rho) {
    const Tbar = T_K / 647.096
    const mu0 =
      1e-6 *
      ((100 * sqrt(Tbar)) /
        (1.67752 + 2.20462 / Tbar + 0.6366564 / (Tbar * Tbar) - 0.241605 / Tbar ** 3))
    const d = rho / 322
    const invT = 1 / Tbar - 1
    const dm1 = d - 1
    let sum = 0
    for (let k = 0; k < IAPWS_VISC_H.length; k++) {
      const [i, j, hij] = IAPWS_VISC_H[k]
      sum += hij * invT ** i * dm1 ** j
    }
    return mu0 * exp(d * sum)
  }
  function waterSteamLookup(t, p) {
    const T = t + 273.15,
      P = p / 1000
    const tsat = P <= IF97_PC ? if97Tsat(P) - 273.15 : null
    if (tsat !== null && abs(t - tsat) < 0.05) return Array(7).fill(null)
    if (abs(T - IF97_TC) < 0.15 && abs(P - IF97_PC) < 0.015) return Array(7).fill(null)
    let res
    if (T <= 623.15) {
      res = tsat === null || t < tsat ? if97Region1(T, P) : if97Region2(T, P)
    } else if (P <= if97PB23(T)) {
      res = if97Region2(T, P)
    } else {
      res = if97Region3(T, P)
    }
    return [res.v, res.rho, res.h, res.u, res.s, res.cp, tsat]
  }
  function if97Region3SatBranch(T, P, isLiquid) {
    let lo, hi
    if (isLiquid) {
      // Liquid branch (rho > rho_c): scan downward from dense compressed liquid
      hi = 680
      lo = IF97_RHOC
      let prevR = hi,
        prevP = if97Region3Eval(hi, T).P
      for (let r = hi - 2; r >= 330; r -= 2) {
        const cur = if97Region3Eval(r, T)
        if (cur.dPdrho <= 0) break
        if (cur.P <= P && prevP >= P) {
          lo = r
          hi = prevR
          break
        }
        prevR = r
        prevP = cur.P
      }
    } else {
      // Vapor branch (rho < rho_c): scan upward from low-density vapor
      lo = 60
      hi = IF97_RHOC
      let prevR = lo,
        prevP = if97Region3Eval(lo, T).P
      for (let r = lo + 2; r <= 315; r += 2) {
        const cur = if97Region3Eval(r, T)
        if (cur.dPdrho <= 0) break
        if (cur.P >= P && prevP <= P) {
          lo = prevR
          hi = r
          break
        }
        prevR = r
        prevP = cur.P
      }
    }
    let rho = 0.5 * (lo + hi)
    for (let k = 0; k < 60; k++) {
      const ev = if97Region3Eval(rho, T)
      const err = ev.P - P
      if (abs(err) <= 1e-11 * P) return ev
      if (err < 0) lo = rho
      else hi = rho
      const next = ev.dPdrho > 0 ? rho - err / ev.dPdrho : 0.5 * (lo + hi)
      rho = next > lo && next < hi ? next : 0.5 * (lo + hi)
    }
    return if97Region3Eval(rho, T)
  }
  function if97Sat(T_K) {
    const P_MPa = if97Psat(T_K)
    const liq = T_K <= 623.15 ? if97Region1(T_K, P_MPa) : if97Region3SatBranch(T_K, P_MPa, true)
    const vap = T_K <= 623.15 ? if97Region2(T_K, P_MPa) : if97Region3SatBranch(T_K, P_MPa, false)
    return {
      P: P_MPa * 1000,
      vf: liq.v,
      rhof: liq.rho,
      hf: liq.h,
      uf: liq.u,
      sf: liq.s,
      vg: vap.v,
      rhog: vap.rho,
      hg: vap.h,
      ug: vap.u,
      sg: vap.s,
      hfg: vap.h - liq.h,
    }
  }
  function if97SinglePhase(tC, pKpa, withBeta = false) {
    const res = waterSteamLookup(tC, pKpa)
    if (res[0] === null) return Array(withBeta ? 7 : 6).fill(null)
    if (!withBeta) return res.slice(0, 6)
    const vm = waterSteamLookup(tC - 0.05, pKpa)[0]
    const vp = waterSteamLookup(tC + 0.05, pKpa)[0]
    const beta = vm !== null && vp !== null ? (vp - vm) / (0.1 * res[0]) : null
    return [...res.slice(0, 6), beta]
  }
  function directGrid(axes, cols, evaluate, logAxesList) {
    const names = Object.keys(axes)
    let cache
    const g = {
      axes,
      cols,
      evaluate,
      get rows() {
        if (!cache) {
          cache = []
          for (const x of axes[names[0]])
            for (const y of axes[names[1]] || [undefined]) {
              const inp = names.length === 1 ? { [names[0]]: x } : { [names[0]]: x, [names[1]]: y }
              const vals = evaluate(inp)
              cache.push(vals.map((v) => (v !== null && Number.isFinite(v) ? v : null)))
            }
        }
        return cache
      },
    }
    if (logAxesList) g.logAxes = logAxesList
    return g
  }
  // Replace all 12 static Steam/Water grids with exact analytical IAPWS-IF97 evaluation (0 KB static data)
  const satTAxis = [0.01, ...Array.from({ length: 370 }, (_, i) => i + 1)]
  const satPAxis = [
    ...Array.from(
      new Set([
        ...geom(1, 21000, 180).map((p) => Number(p.toPrecision(6))),
        101.325, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000, 8000, 10000, 15000, 20000,
      ]),
    ),
  ].sort((a, b) => a - b)
  root.grids.steam = directGrid(
    { T: satTAxis },
    ['P', 'vf', 'rhof', 'hf', 'uf', 'sf', 'vg', 'rhog', 'hg', 'ug', 'sg', 'hfg'],
    ({ T }) => {
      const s = if97Sat(T + 273.15)
      return [s.P, s.vf, s.rhof, s.hf, s.uf, s.sf, s.vg, s.rhog, s.hg, s.ug, s.sg, s.hfg]
    },
  )
  root.grids.steamP = directGrid(
    { P: satPAxis },
    ['T', 'vf', 'rhof', 'hf', 'uf', 'sf', 'vg', 'rhog', 'hg', 'ug', 'sg', 'hfg'],
    ({ P }) => {
      const T_K = if97Tsat(P / 1000)
      const s = if97Sat(T_K)
      return [T_K - 273.15, s.vf, s.rhof, s.hf, s.uf, s.sf, s.vg, s.rhog, s.hg, s.ug, s.sg, s.hfg]
    },
    ['P'],
  )
  root.grids.super = directGrid(
    { T: span(200, 600, 80), P: span(50, 1500, 58) },
    ['v', 'rho', 'h', 'u', 's', 'cp'],
    ({ T, P }) => if97SinglePhase(T, P),
  )
  root.grids.compressed = directGrid(
    { T: span(5, 180, 35), P: span(1100, 10000, 89) },
    ['v', 'rho', 'h', 'u', 's', 'cp'],
    ({ T, P }) => if97SinglePhase(T, P),
  )
  root.grids.wet = directGrid(
    { T: span(5, 350, 69), q: span(0, 100, 20) },
    ['P', 'v', 'h', 'u', 's'],
    ({ T, q }) => {
      const s = if97Sat(T + 273.15)
      const x = q / 100
      return [
        s.P,
        s.vf + x * (s.vg - s.vf),
        s.hf + x * s.hfg,
        s.uf + x * (s.ug - s.uf),
        s.sf + x * (s.sg - s.sf),
      ]
    },
  )
  for (const [id, tLo, tHi, tSteps, pLo, pHi, pSteps] of [
    ['lowSteam', 105, 200, 19, 5, 115, 22],
    ['midSteam', 265, 600, 67, 1500, 5000, 35],
    ['highSteam', 345, 700, 71, 5000, 15000, 40],
    ['powerSteam', 400, 800, 80, 15000, 30000, 30],
    ['coldWater', 5, 95, 18, 100, 1100, 20],
    ['warmWater', 5, 250, 49, 4000, 9000, 25],
    ['hotWater', 5, 300, 59, 9000, 30000, 42],
  ]) {
    root.grids[id] = directGrid(
      { T: span(tLo, tHi, tSteps), P: span(pLo, pHi, pSteps) },
      ['v', 'rho', 'h', 'u', 's', 'cp', 'beta'],
      ({ T, P }) => if97SinglePhase(T, P, true),
    )
  }

  // Replace all 7 static VLE grids with direct Antoine/IF97 + Raoult/NRTL/Margules solvers
  function antoinePsatKpa(name, tC) {
    const T_K = tC + 273.15
    if (name === 'Water') return if97Psat(T_K) * 1000
    if (name === 'Chloroform') return 10 ** (4.20772 - 1233.129 / (T_K - 40.953)) * 100
    const idx = root.grids.antoine.categories.indexOf(name)
    const [A, B, C] = root.grids.antoine.rows[idx]
    return 10 ** (A - B / (T_K + C)) / 1000
  }
  function nrtlGamma(nrtlName, x1, tC) {
    const T = tC + 273.15
    const x2 = 1 - x1
    const idx = root.grids.nrtl.categories.indexOf(nrtlName)
    const [b12, b21, a] = root.grids.nrtl.rows[idx]
    const t12 = b12 / T,
      t21 = b21 / T
    const G12 = exp(-a * t12),
      G21 = exp(-a * t21)
    const ln1 = x2 * x2 * (t21 * (G21 / (x1 + x2 * G21)) ** 2 + (t12 * G12) / (x2 + x1 * G12) ** 2)
    const ln2 = x1 * x1 * (t12 * (G12 / (x2 + x1 * G12)) ** 2 + (t21 * G21) / (x1 + x2 * G21) ** 2)
    return [exp(ln1), exp(ln2)]
  }
  function solveBubbleVLE(c1, c2, gammaFn, xiPct, P_kPa = 101.325, tLo = 30, tHi = 135) {
    const x1 = xiPct / 100,
      x2 = 1 - x1
    let lo = tLo,
      hi = tHi
    for (let i = 0; i < 60; i++) {
      const m = 0.5 * (lo + hi)
      const [g1, g2] = gammaFn(x1, m)
      const pTot = x1 * g1 * antoinePsatKpa(c1, m) + x2 * g2 * antoinePsatKpa(c2, m)
      if (pTot < P_kPa) lo = m
      else hi = m
    }
    const T = 0.5 * (lo + hi)
    const [g1, g2] = gammaFn(x1, T)
    const p1 = x1 * g1 * antoinePsatKpa(c1, T)
    const p2 = x2 * g2 * antoinePsatKpa(c2, T)
    const yi = (100 * p1) / (p1 + p2)
    return { T, yi, g1, g2, p1sat: antoinePsatKpa(c1, T), p2sat: antoinePsatKpa(c2, T) }
  }
  root.grids.vle = directGrid(
    { T: span(20, 150, 65), x: span(0, 100, 50) },
    ['bubble', 'y', 'volatility'],
    ({ T, x }) => {
      const x1 = x / 100
      const p1 = antoinePsatKpa('Benzene', T),
        p2 = antoinePsatKpa('Toluene', T)
      const pBub = x1 * p1 + (1 - x1) * p2
      return [pBub, (100 * x1 * p1) / pBub, p1 / p2]
    },
  )
  root.grids.xy = directGrid(
    { x: span(0, 100, 100) },
    ['T', 'y', 'volatility'],
    ({ x }) => {
      const r = solveBubbleVLE('Benzene', 'Toluene', () => [1, 1], x, 101.325, 60, 130)
      return [r.T, r.yi, r.p1sat / r.p2sat]
    },
  )
  root.grids.hexaneVLE = directGrid(
    { xi: span(0, 100, 100) },
    ['T', 'yi', 'g1', 'g2'],
    ({ xi }) => {
      const r = solveBubbleVLE('n-Hexane', 'n-Heptane', () => [1, 1], xi, 101.325, 50, 120)
      return [r.T, r.yi, 1, 1]
    },
  )
  for (const [id, comp1, nrtlName] of [
    ['ethanolVLE', 'Ethanol', 'Ethanol / Water'],
    ['methanolVLE', 'Methanol', 'Methanol / Water'],
    ['acetoneVLE', 'Acetone', 'Acetone / Water'],
  ]) {
    root.grids[id] = directGrid(
      { xi: span(0, 100, 100) },
      ['T', 'yi', 'g1', 'g2'],
      ({ xi }) => {
        const r = solveBubbleVLE(comp1, 'Water', (x1, t) => nrtlGamma(nrtlName, x1, t), xi, 101.325, 45, 115)
        return [r.T, r.yi, r.g1, r.g2]
      },
    )
  }
  model(
    'waterSteam',
    0,
    'Water & Steam (Unified)',
    'Single-phase liquid, vapor and supercritical water from 50 kPa to 30 MPa via IAPWS-IF97.',
    { T: span(5, 600, 119), P: geom(50, 30000, 80) },
    [250, 3000],
    'v rho h u s cp tsat',
    waterSteamLookup,
    'if97',
    'Direct IAPWS-IF97 evaluation (Regions 1, 2, 3 & 4) across 5–600 °C and 50 kPa–30 MPa. Returns dashes on the saturation line (within 0.05 °C of Tsat) and at the critical point (373.95 °C, 22.064 MPa).',
    { logAxes: ['P'] },
  )

  // 2. Peng-Robinson & SRK Cubic EOS
  fields([
    ['zPR', 'Peng–Robinson Z', 'Zᴘʀ'],
    ['phiPR', 'Peng–Robinson φ', 'φᴘʀ'],
    ['hrPR', 'PR residual enthalpy', 'Hᴿ/RT'],
    ['srPR', 'PR residual entropy', 'Sᴿ/R'],
    ['zSRK', 'SRK compressibility', 'Zꜱʀᴋ'],
    ['phiSRK', 'SRK fugacity', 'φꜱʀᴋ'],
  ])
  function solveCubicZ(c2, c1, c0, B) {
    // Solve Z^3 + c2 Z^2 + c1 Z + c0 = 0, return real roots > B
    const p = c1 - (c2 * c2) / 3
    const q = (2 * c2 ** 3) / 27 - (c1 * c2) / 3 + c0
    const disc = (q * q) / 4 + (p ** 3) / 27
    const roots = []
    if (disc >= 0) {
      const s = sqrt(disc)
      const u = Math.cbrt(-q / 2 + s),
        v = Math.cbrt(-q / 2 - s)
      roots.push(u + v - c2 / 3)
    } else {
      const r = 2 * sqrt(-p / 3)
      const th = acos(((3 * q) / (2 * p)) * sqrt(-3 / p)) / 3
      roots.push(r * cos(th) - c2 / 3, r * cos(th - (2 * PI) / 3) - c2 / 3, r * cos(th - (4 * PI) / 3) - c2 / 3)
    }
    return roots.filter((z) => z > B + 1e-9)
  }
  function evalCubicEOS(tr, pr, w) {
    // Peng-Robinson
    const kPR = 0.37464 + 1.54226 * w - 0.26992 * w * w
    const sqTr = sqrt(tr)
    const aPR = (1 + kPR * (1 - sqTr)) ** 2
    const daPR_dTr = -(kPR * (1 + kPR * (1 - sqTr))) / sqTr
    const APR = (0.45724 * pr * aPR) / (tr * tr)
    const BPR = (0.0778 * pr) / tr
    const zRootsPR = solveCubicZ(-(1 - BPR), APR - 3 * BPR * BPR - 2 * BPR, -(APR * BPR - BPR ** 2 - BPR ** 3), BPR)
    const prProps = (z) => {
      const term = (z + (1 + sqrt(2)) * BPR) / (z + (1 - sqrt(2)) * BPR)
      const lnPhi = z - 1 - log(z - BPR) - (APR / (2 * sqrt(2) * BPR)) * log(term)
      const dA_dT_factor = (tr / aPR) * daPR_dTr
      const hr = z - 1 + ((APR * (dA_dT_factor - 1)) / (2 * sqrt(2) * BPR)) * log(term)
      const sr = hr - lnPhi
      return { z, phi: exp(lnPhi), hr, sr, lnPhi }
    }
    const bestPR = zRootsPR.map(prProps).reduce((a, b) => (a.lnPhi <= b.lnPhi ? a : b))

    // Soave-Redlich-Kwong
    const kSRK = 0.48 + 1.574 * w - 0.176 * w * w
    const aSRK = (1 + kSRK * (1 - sqTr)) ** 2
    const ASRK = (0.42748 * pr * aSRK) / (tr * tr)
    const BSRK = (0.08664 * pr) / tr
    const zRootsSRK = solveCubicZ(-1, ASRK - BSRK - BSRK * BSRK, -ASRK * BSRK, BSRK)
    const srkProps = (z) => {
      const lnPhi = z - 1 - log(z - BSRK) - (ASRK / BSRK) * log(1 + BSRK / z)
      return { z, phi: exp(lnPhi), lnPhi }
    }
    const bestSRK = zRootsSRK.map(srkProps).reduce((a, b) => (a.lnPhi <= b.lnPhi ? a : b))
    return [bestPR.z, bestPR.phi, bestPR.hr, bestPR.sr, bestSRK.z, bestSRK.phi]
  }
  model(
    'cubicEOS',
    0,
    'Peng–Robinson & SRK EOS',
    'Cubic equation of state compressibility, fugacity and departure functions (ω = 0.2 default).',
    { Tr: span(0.5, 4, 70), Prd: geom(0.01, 30, 60) },
    [1.5, 1],
    'zPR phiPR hrPR srPR zSRK phiSRK',
    (tr, pr) => evalCubicEOS(tr, pr, 0.2),
    'prSrk',
    'Main table uses ω = 0.2; adjust ω below for any pure fluid. Selects the lowest-Gibbs-energy root.',
    { logAxes: ['Prd'] },
  )
  supplements.cubicEOS = (_, inputs, fmt) => ({
    label: 'Acentric factor (ω)',
    initial: 0.2,
    compute: (w) => {
      if (w < -0.4 || w > 1.0) return 'Use ω between −0.4 and 1.0.'
      const [zP, pP, hP, sP, zS, pS] = evalCubicEOS(inputs.Tr, inputs.Prd, w)
      return `PR: Z = ${fmt(zP)} · φ = ${fmt(pP)} · Hᴿ/RT = ${fmt(hP)} · Sᴿ/R = ${fmt(sP)}\nSRK: Z = ${fmt(zS)} · φ = ${fmt(pS)}`
    },
  })

  // 3. Pitzer-Abbott Second Virial Coefficient
  fields([
    ['b0', 'Simple virial term', 'B⁰'],
    ['b1', 'Acentric virial term', 'B¹'],
  ])
  const SIMPLE_FLUID_ZC = 0.2901
  const MIN_VIRIAL_REDUCED_VOLUME = 2
  // Reduced vapor pressure of the simple fluid (Lee & Kesler, 1975).
  const simpleFluidPsat = (tr) => exp(5.92714 - 6.09648 / tr - 1.28862 * log(tr) + 0.169347 * tr ** 6)
  model(
    'virial',
    0,
    'Pitzer–Abbott Virial EOS',
    'Second virial compressibility and fugacity for moderate-pressure gases.',
    { Tr: span(0.5, 4, 70), Prd: span(0.01, 2, 50) },
    [1.5, 0.5],
    'b0 b1 z0 z1 phi0 phi1',
    (tr, pr) => {
      const b0 = 0.083 - 0.422 / tr ** 1.6
      const b1 = 0.139 - 0.172 / tr ** 4.2
      const z0 = 1 + (b0 * pr) / tr
      const z1 = (b1 * pr) / tr
      const reducedVolume = (z0 * tr) / (pr * SIMPLE_FLUID_ZC)
      const isLiquid = tr < 1 && pr > simpleFluidPsat(tr)
      if (isLiquid || reducedVolume < MIN_VIRIAL_REDUCED_VOLUME) return [b0, b1, null, null, null, null]
      return [b0, b1, z0, z1, exp((b0 * pr) / tr), exp((b1 * pr) / tr)]
    },
    'prSrk',
    'Valid for low-to-moderate densities (Vᵣ ≥ 2). A dash means the fluid is liquid or too dense for this equation. Z = Z⁽⁰⁾ + ωZ⁽¹⁾, ln φ = ln φ⁽⁰⁾ + ω ln φ⁽¹⁾.',
    { compare: false },
  )
  supplements.virial = (v, _, fmt) => ({
    label: 'Acentric factor (ω)',
    initial: 0.2,
    compute: (w) =>
      v.z0 === null
        ? 'Liquid or too dense for the virial equation. Use Peng–Robinson & SRK.'
        : w < -0.4 || w > 1.0
          ? 'Use ω between −0.4 and 1.0.'
          : `Z = ${fmt(v.z0 + w * v.z1)} · φ = ${fmt(v.phi0 * v.phi1 ** w)}`,
  })

  // 4. Chemical Reaction Equilibrium ln K(T)
  fields([
    ['kNH3', '½N₂ + ³⁄₂H₂ ⇌ NH₃', 'ln K₁'],
    ['kWGS', 'CO + H₂O ⇌ CO₂ + H₂', 'ln K₂'],
    ['kSO2', 'SO₂ + ½O₂ ⇌ SO₃', 'ln K₃'],
    ['kMeOH', 'CO + 2H₂ ⇌ CH₃OH', 'ln K₄'],
    ['kSMR', 'CH₄ + H₂O ⇌ CO + 3H₂', 'ln K₅'],
    ['kEtOH', 'C₂H₅OH ⇌ C₂H₄ + H₂O', 'ln K₆'],
  ])
  // Standard ΔG°_298 (J/mol), ΔH°_298 (J/mol), and Δ(Cp/R) polynomials [dA, dB, dC, dD] from Smith-Van Ness Tables C.1 & C.4
  const rxnData = [
    [-16450, -46110, -2.9355, 2.0905e-3, 0, -0.3305e5],       // NH3 synth (per mol NH3)
    [-28618, -41166, 1.86, -0.54e-3, 0, -1.164e5],            // WGS: CO + H2O ⇌ CO2 + H2
    [-70866, -98890, 0.5415, 0.002e-3, 0, -0.8995e5],         // SO2 ox: SO2 + ½O2 ⇌ SO3
    [-24791, -90135, -7.663, 10.815e-3, -3.45e-6, -0.135e5],  // MeOH: CO + 2H2 ⇌ CH3OH(g)
    [141863, 205813, 7.951, -8.708e-3, 2.164e-6, 0.097e5],    // SMR: CH4 + H2O ⇌ CO + 3H2
    [8378, 45792, 1.376, -4.157e-3, 1.61e-6, 0.121e5],        // Ethanol dehydration
  ]
  model(
    'rxnEq',
    0,
    'Reaction Equilibrium Constants',
    'Standard equilibrium constants ln K vs temperature via van ’t Hoff + ΔCp.',
    { kelvin: span(300, 1400, 110) },
    [600],
    'kNH3 kWGS kSO2 kMeOH kSMR kEtOH',
    (T) => {
      const T0 = 298.15
      return rxnData.map(([dg0, dh0, dA, dB, dC, dD]) => {
        const iH =
          dA * (T - T0) +
          (dB / 2) * (T * T - T0 * T0) +
          (dC / 3) * (T ** 3 - T0 ** 3) -
          dD * (1 / T - 1 / T0)
        const iS =
          dA * log(T / T0) +
          dB * (T - T0) +
          (dC / 2) * (T * T - T0 * T0) -
          (dD / 2) * (1 / (T * T) - 1 / (T0 * T0))
        const dgT = (dh0 + R_GAS * iH) - T * ((dh0 - dg0) / T0 + R_GAS * iS)
        return -dgT / (R_GAS * T)
      })
    },
    'prSrk std',
    'Gas-phase standard state at 1 bar. K = exp(ln K). Uses Smith–Van Ness standard 298.15 K formation properties and ΔCp/R integration.',
    { compare: true },
  )

  // =========================================================================
  // B. HEAT TRANSFER (Group 1)
  // =========================================================================

  // 5. Nusselt Film Condensation
  fields([
    ['nTubes', 'Vertical tube rows', 'N'],
    ['reFilm', 'Film Reynolds number', 'Reδ'],
    ['nuCondV', 'Vertical plate Nu*', 'Nuᵥ*'],
    ['nuCondH', 'Horizontal N-tube Nu*', 'Nuₕ*'],
    ['tubeRatio', 'Row reduction factor', 'hɴ/h₁'],
  ])
  function condVerticalNu(re, prL) {
    // Çengel/Incropera vertical plate correlations (Labuntsov turbulent branch, Eq. 10.45)
    return re <= 30
      ? 1.47 * re ** (-1 / 3)
      : re <= 1800
        ? re / (1.08 * re ** 1.22 - 5.2)
        : re / (8750 + 58 * prL ** -0.5 * (re ** 0.75 - 253))
  }
  model(
    'condensation',
    1,
    'Nusselt Film Condensation',
    'Vertical plate (laminar–wavy–turbulent) and horizontal tube-bank condensation.',
    { reFilm: geom(10, 10000, 90), nTubes: span(1, 20, 19) },
    [200, 4],
    'nuCondV nuCondH tubeRatio',
    (re, n) => {
      const nuV = condVerticalNu(re, 2)
      const nuH1 = 1.51 * re ** (-1 / 3)
      const ratio = n ** (-0.25)
      return [nuV, nuH1 * ratio, ratio]
    },
    'incropera',
    'Nu* = h(ν²/g)¹ᐟ³/k. Vertical plate transitions at Reδ = 30 (wavy) and 1800 (turbulent; main table uses Prl = 2, adjustable below). Horizontal bank uses Nusselt N⁻¹ᐟ⁴ correction.',
    { logAxes: ['reFilm'] },
  )
  supplements.condensation = (_, inputs, fmt) => ({
    label: 'Liquid Prandtl number (Prl, turbulent branch Reδ > 1800)',
    initial: 2.0,
    compute: (prL) => {
      if (prL < 0.5 || prL > 50) return 'Use Prl between 0.5 and 50.'
      const nuV = condVerticalNu(inputs.reFilm, prL)
      const note =
        inputs.reFilm <= 1800
          ? ' (laminar/wavy regime is independent of Prl)'
          : ` (turbulent Labuntsov branch at Prl = ${fmt(prL)})`
      return `Vertical plate Nu* = ${fmt(nuV)}${note}`
    },
  })

  // 6. Water Pool Boiling & Zuber CHF
  fields([
    ['dTe', 'Excess temperature', 'ΔTe', 'Δ°C'],
    ['qNuc', 'Nucleate flux (Cu)', 'q″', 'kW/m²'],
    ['qCHF', 'Zuber critical flux', 'q″max', 'MW/m²'],
    ['pctCHF', 'Fraction of CHF', '% CHF', '%'],
  ])
  // Prandtl number of saturated liquid water every 10 °C from 90 to 270 °C (CoolProp).
  const HOT_WATER_PR_START = 90
  const HOT_WATER_PR_STEP = 10
  const HOT_WATER_PR = [
    1.964, 1.753, 1.582, 1.443, 1.329, 1.234, 1.155, 1.089, 1.033, 0.9868, 0.9484, 0.9168, 0.8911,
    0.8708, 0.8555, 0.845, 0.8391, 0.8379, 0.8419,
  ]
  function hotWaterPr(t) {
    const position = (t - HOT_WATER_PR_START) / HOT_WATER_PR_STEP
    const i = min(Math.floor(position), HOT_WATER_PR.length - 2)
    return HOT_WATER_PR[i] + (position - i) * (HOT_WATER_PR[i + 1] - HOT_WATER_PR[i])
  }
  function waterBoiling(dte, p) {
    const P_MPa = p / 1000
    const T_K = if97Tsat(P_MPa)
    const tsat = T_K - 273.15
    const liq = if97Region1(T_K, P_MPa)
    const vap = if97Region2(T_K, P_MPa)
    // Official IAPWS R1-76 surface tension of water (N/m)
    const tau = 1 - T_K / IF97_TC
    const sigma = 0.2358 * tau ** 1.256 * (1 - 0.625 * tau)
    // Saturated liquid water dynamic viscosity via official IAPWS-2008 formulation (Pa·s)
    const mu_l = if97Viscosity(T_K, liq.rho)
    const pr_l = tsat <= 99 ? root.chem.lookup('water', { T: tsat }).values.Pr : hotWaterPr(tsat)
    const cp_l = liq.cp * 1000
    const g = 9.80665
    const hfg = (vap.h - liq.h) * 1000
    const rhof = liq.rho,
      rhog = vap.rho
    const qCHF_W = 0.149 * hfg * rhog * ((sigma * g * (rhof - rhog)) / (rhog * rhog)) ** 0.25
    const qNuc = (csf, nExp) =>
      mu_l * hfg * sqrt((g * (rhof - rhog)) / sigma) * ((cp_l * dte) / (csf * hfg * pr_l ** nExp)) ** 3
    const qNuc_kW = qNuc(0.013, 1.0) / 1000
    const qCHF_MW = qCHF_W / 1e6
    return { qNuc_kW, qCHF_MW, pct: (100 * qNuc_kW) / (qCHF_MW * 1000), qNucFn: qNuc }
  }
  model(
    'boiling',
    1,
    'Pool Boiling & Zuber CHF',
    'Rohsenow nucleate pool boiling (water on polished copper) and critical heat flux.',
    { dTe: span(1, 35, 68), P: geom(10, 5000, 50) },
    [10, 101.325],
    'qNuc qCHF pctCHF',
    (dte, p) => {
      const b = waterBoiling(dte, p)
      return [b.qNuc_kW, b.qCHF_MW, b.pct]
    },
    'roh incropera',
    'Main table uses polished copper (Csf = 0.013, n = 1). Choose another surface finish below. Zuber CHF uses Ccr = 0.149 for large horizontal plates.',
    { logAxes: ['P'] },
  )
  supplements.boiling = (_, inputs, fmt) => ({
    selects: [
      {
        label: 'Heating surface (Csf)',
        initial: '0.013',
        options: [
          ['0.013', 'Polished copper or platinum (Csf = 0.013)'],
          ['0.0068', 'Scored copper (Csf = 0.0068)'],
          ['0.006', 'Brass or nickel (Csf = 0.006)'],
          ['0.008', 'Ground & polished stainless (Csf = 0.008)'],
          ['0.0132', 'Mechanically polished stainless (Csf = 0.0132)'],
          ['0.0133', 'Chemically etched stainless (Csf = 0.0133)'],
        ],
      },
    ],
    compute: (_, csfStr) => {
      const csf = Number(csfStr)
      const b = waterBoiling(inputs.dTe, inputs.P)
      const qkW = b.qNucFn(csf, 1.0) / 1000
      return `Nucleate flux q″ = ${fmt(qkW)} kW/m² (${fmt((100 * qkW) / (b.qCHF_MW * 1000))}% of Zuber CHF = ${fmt(b.qCHF_MW)} MW/m²)`
    },
  })

  // 7. Additional Radiation View Factors
  fields([
    ['sphereDiskF', 'Sphere to coaxial disk', 'F₁₂'],
    ['areaDiskF', 'Differential area to disk', 'Fᴅ₂'],
    ['annCyl21', 'Finite cylinder outer→inner', 'F₂₁'],
    ['annCyl22', 'Finite cylinder outer→self', 'F₂₂'],
  ])
  model(
    'viewExtra',
    1,
    'Sphere & Finite-Cylinder View Factors',
    'Sphere-to-disk and finite concentric cylinder radiation view factors.',
    { Xg: geom(0.1, 20, 60), Yg: geom(0.1, 20, 40) },
    [2, 2],
    'sphereDiskF areaDiskF annCyl21 annCyl22',
    (R, L) => {
      // Sphere-to-disk: R = r_disk / h. Small area to disk: R = r_disk / h.
      const sDisk = 0.5 * (1 - 1 / sqrt(1 + R * R))
      const aDisk = (R * R) / (1 + R * R)
      // Finite concentric cylinders: R = r2/r1 (>1 for cylinders, else null), L = length/r1
      if (R <= 1.001) return [sDisk, aDisk, null, null]
      const X = L,
        A = X * X + R * R - 1,
        B = X * X - R * R + 1
      const f21 =
        (1 / R -
          (1 / (PI * R)) *
            (acos(B / A) -
              (1 / (2 * X)) *
                (sqrt((A + 2) ** 2 - (2 * R) ** 2) * acos((B / (R * A))) + B * Math.asin(1 / R) - (PI * A) / 2)))
      const f22 =
        1 -
        1 / R +
        (2 / (PI * R)) * atan((2 * sqrt(R * R - 1)) / X) -
        (X / (2 * PI * R)) *
          ((sqrt(4 * R * R + X * X) / X) * Math.asin((4 * (R * R - 1) + (X * X / (R * R)) * (R * R - 2)) / (X * X + 4 * (R * R - 1))) -
            Math.asin((R * R - 2) / (R * R)) +
            (PI / 2) * (sqrt(4 * R * R + X * X) / X - 1))
      return [sDisk, aDisk, max(0, min(1, f21)), max(0, min(1, f22))]
    },
    'view',
    'For sphere/area to disk, X = r_disk / h. For finite concentric cylinders (requires X = r₂/r₁ > 1), Y = L / r₁.',
    { logAxes: ['Xg'] },
  )

  // 8. Additional Conduction Shape Factors
  fields([
    ['diskSemiS', 'Isothermal disk (S/D)', 'S/D'],
    ['rectSemiS', 'Flush strip (S/L)', 'S/L'],
    ['sqWallS', 'Pipe in square solid (S/L)', 'S/L'],
    ['buriedDiskS', 'Thin buried disk (S/D)', 'S/D'],
  ])
  model(
    'shapeExtra',
    1,
    'Extra Conduction Shape Factors',
    'Surface disk, flush strip, pipe-in-square and buried disk shape factors.',
    { Xg: geom(1.2, 20, 60) },
    [2],
    'diskSemiS rectSemiS sqWallS buriedDiskS',
    (x) => [2, PI / log(4 * x), (2 * PI) / log(1.08 * x), 4 / (1 - 1 / (2 * PI * x))],
    'conduction',
    'X = L/w (flush strip on semi-infinite surface), W/D (circular pipe in square solid), or z/D (buried disk depth/diameter). Flush strip uses single-sided S/L = π / ln(4L/w) (buried strip in an infinite medium is 2× larger). Reference constants: wall corner S = 0.54L; wall edge S = 0.15D.',
    { logAxes: ['Xg'] },
  )

  // 9. Natural Convection: Horizontal Plates & Enclosures
  fields([
    ['horizUp', 'Hot plate up / cold down', 'Nuᵤ'],
    ['horizDown', 'Hot plate down / cold up', 'Nuᵈ'],
    ['enclHoriz', 'Horizontal enclosure', 'Nuₕₑ'],
    ['enclVert', 'Vertical enclosure (H/L=10)', 'Nuᵥₑ'],
  ])
  function vertEnclNu(ra, pr, aspectHL) {
    if (ra < 1e3) return 1
    if (aspectHL < 2) return max(1, 0.18 * ((pr / (0.2 + pr)) * ra) ** 0.29)
    if (aspectHL <= 10) return max(1, 0.22 * ((pr / (0.2 + pr)) * ra) ** 0.28 * aspectHL ** -0.25)
    return max(1, 0.42 * ra ** 0.25 * pr ** 0.012 * aspectHL ** -0.3)
  }
  model(
    'naturalHoriz',
    1,
    'Horizontal Plates & Enclosures',
    'Natural convection for horizontal plates (Lc = A/P) and fluid-filled cavities.',
    { Ra: geom(1e3, 1e11, 80), Pr: geom(0.7, 1000, 30) },
    [1e6, 0.71],
    'horizUp horizDown enclHoriz enclVert',
    (ra, pr) => {
      // Incropera 7th/8th ed. Ch. 9: Horizontal plates (Lc = As/P)
      const up = ra < 1e4 ? null : ra <= 1e7 ? 0.54 * ra ** 0.25 : 0.15 * ra ** (1 / 3)
      const down = ra >= 1e4 && ra <= 1e9 ? 0.52 * ra ** 0.2 : null
      // Horizontal enclosure heated from below (Globe-Dropkin, valid 3e5..7e9)
      const enclH = ra < 1708 ? 1 : max(1, 0.069 * ra ** (1 / 3) * pr ** 0.074)
      // Vertical enclosure at aspect ratio H/L = 10 (Berkovsky–Polevikov, Eq. 9.51)
      const enclV = vertEnclNu(ra, pr, 10)
      return [up, down, enclH, enclV]
    },
    'free incropera',
    'Horizontal plates use Lc = As/P. Heated-down / cooled-up uses Incropera 7th/8th ed. Eq. 9.32 (0.52 Ra¹ᐟ⁵ for 10⁴ ≤ Ra ≤ 10⁹; older editions list 0.27 Ra¹ᐟ⁴). Enclosures use gap L; vertical H/L = 10 default (adjustable below, 1–40).',
    { logAxes: ['Ra'], compare: true },
  )
  supplements.naturalHoriz = (_, inputs, fmt) => ({
    label: 'Vertical enclosure aspect ratio (H/L, 1–40)',
    initial: 10,
    compute: (hl) => {
      if (hl < 1 || hl > 40) return 'Use H/L between 1 and 40.'
      const regime =
        hl < 2
          ? 'Berkovsky–Polevikov (1 ≤ H/L < 2)'
          : hl <= 10
            ? 'Berkovsky–Polevikov (2 ≤ H/L ≤ 10)'
            : 'MacGregor–Emery (10 < H/L ≤ 40)'
      return `Vertical enclosure Nu = ${fmt(vertEnclNu(inputs.Ra, inputs.Pr, hl))} (${regime})`
    },
  })

  // 10. Hilpert Cylinder Crossflow
  fields([
    ['nuHilpert', 'Hilpert Nusselt', 'Nu'],
    ['hilpertC', 'Correlation constant', 'C'],
    ['hilpertM', 'Reynolds exponent', 'm'],
  ])
  model(
    'hilpert',
    1,
    'Hilpert Cylinder Crossflow',
    'Piecewise cylinder crossflow correlation (Incropera Table 7.2).',
    { Re: geom(0.4, 4e5, 90), Pr: geom(0.7, 500, 30) },
    [10000, 0.71],
    'nuHilpert hilpertC hilpertM',
    (re, pr) => {
      const regimes = [
        [4, 0.989, 0.33],
        [40, 0.911, 0.385],
        [4000, 0.683, 0.466],
        [40000, 0.193, 0.618],
        [Infinity, 0.027, 0.805],
      ]
      const [, C, m] = regimes.find(([hi]) => re <= hi)
      return [C * re ** m * pr ** (1 / 3), C, m]
    },
    'forced incropera',
    'Nu = C Reᵐ Pr¹ᐟ³ evaluated at film temperature. Five Reynolds-number regimes from 0.4 to 4×10⁵.',
    { logAxes: ['Re'] },
  )

  // 11. Expanded Heat Transfer Reference Datasets + Temperature-Dependent Metals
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
      ['Water to water (shell & tube)', 850, 1700],
      ['Water to water (plate HX)', 2500, 5500],
      ['Water to light organic (gasoline/alcohol)', 350, 900],
      ['Water to heavy oil / crude', 50, 300],
      ['Water to brine', 600, 1200],
      ['Condensing steam to water', 1500, 4000],
      ['Condensing steam to light organic', 500, 1100],
      ['Condensing steam to heavy fuel oil', 60, 300],
      ['Condensing steam to viscous evaporating liquid', 300, 900],
      ['Condensing organic vapor to water', 500, 1100],
      ['Condensing ammonia to water', 800, 1400],
      ['Gas to gas (atmospheric)', 5, 35],
      ['Gas to gas (high-pressure 10–30 bar)', 50, 200],
      ['Compressed air to water', 100, 350],
      ['Finned air-cooler (water/glycol inside)', 400, 750],
      ['Finned air-cooler (light hydrocarbon)', 250, 500],
      ['Reboiler · steam to boiling aqueous solution', 1000, 2500],
      ['Reboiler · steam to boiling light hydrocarbon', 600, 1200],
    ],
    'tema',
    'Representative overall heat transfer coefficients (clean + typical fouling). Verify geometry and velocities in detailed design.',
  )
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
      ['Aluminum · highly polished', 0.10, 0.04],
      ['Aluminum · commercial sheet', 0.32, 0.10],
      ['Aluminum · anodized', 0.14, 0.84],
      ['Aluminum · white coating', 0.20, 0.91],
      ['Aluminum · black coating', 0.96, 0.88],
      ['Copper · polished', 0.18, 0.03],
      ['Copper · oxidized', 0.65, 0.78],
      ['Brass · polished', 0.25, 0.04],
      ['Brass · oxidized', 0.60, 0.60],
      ['Stainless steel 304 · polished', 0.37, 0.17],
      ['Stainless steel 304 · oxidized', 0.75, 0.79],
      ['Carbon steel · polished', 0.45, 0.08],
      ['Carbon steel · oxidized / rusted', 0.80, 0.85],
      ['Cast iron · oxidized', 0.80, 0.81],
      ['Galvanized steel · new', 0.65, 0.23],
      ['Nickel · polished', 0.36, 0.05],
      ['Blackbody / flat black paint', 0.97, 0.97],
      ['White acrylic / gloss paint', 0.26, 0.93],
      ['Red oil paint', 0.65, 0.95],
      ['Concrete', 0.60, 0.88],
      ['Brick · red building', 0.55, 0.92],
      ['Fireclay refractory brick', 0.50, 0.75],
      ['Glass · window', 0.03, 0.90],
      ['Liquid water (thick layer)', 0.95, 0.96],
      ['Ice (smooth)', 0.25, 0.97],
      ['Snow (fresh)', 0.15, 0.88],
      ['Wood (oak / pine)', 0.60, 0.90],
      ['Soil / asphalt', 0.88, 0.93],
    ],
    'solar incropera',
    'Total hemispherical emissivity near 300 K and solar absorptivity. Surface finish, oxidation and temperature strongly affect metals.',
  )
  dataset(
    'fouling',
    1,
    'TEMA & Plate Fouling Factors',
    'Fluid service',
    [
      ['rf', 'Fouling resistance', 'Rf', 'm²·K/W'],
      ['rfUS', 'Fouling resistance', 'Rf', 'ft²·°F·h/Btu'],
    ],
    [
      ['Distilled / boiler feedwater (< 50 °C)', 0.00009],
      ['Soft municipal water (< 50 °C)', 0.00018],
      ['Hard municipal / river water', 0.00035],
      ['Treated cooling tower water', 0.00018],
      ['Seawater (< 50 °C)', 0.00009],
      ['Seawater (> 50 °C)', 0.00018],
      ['Engine jacket / closed-loop glycol', 0.00018],
      ['Steam · non-oil-bearing', 0.00009],
      ['Steam · exhaust (oil-bearing)', 0.00026],
      ['Compressed air / industrial gases', 0.00035],
      ['Flue gas / combustion exhaust', 0.00176],
      ['Refrigerant liquids', 0.00018],
      ['Refrigerant vapors (oil-bearing)', 0.00035],
      ['Light hydrocarbon / gasoline / naphtha', 0.00018],
      ['Kerosene / light gas oil', 0.00035],
      ['Heavy fuel oil / residuum', 0.00088],
      ['Crude oil (dry, < 120 °C)', 0.00035],
      ['Organic solvents & alcohols', 0.00018],
    ].map(([k, si]) => [k, si, si / 0.1761101838]),
    'tema phe',
    'Standard TEMA tubular and process fouling resistances. Plate exchangers typically allow 20–30% lower fouling factors due to high shear.',
  )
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
      ['Water · copper (polished)', 0.013, 1.0],
      ['Water · copper (scored)', 0.0068, 1.0],
      ['Water · copper (emery polished)', 0.0128, 1.0],
      ['Water · stainless steel (ground & polished)', 0.008, 1.0],
      ['Water · stainless steel (chemically etched)', 0.0133, 1.0],
      ['Water · stainless steel (mechanically polished)', 0.0132, 1.0],
      ['Water · brass', 0.006, 1.0],
      ['Water · nickel', 0.006, 1.0],
      ['Water · platinum', 0.013, 1.0],
      ['Benzene · chromium', 0.010, 1.7],
      ['Ethanol · chromium', 0.0027, 1.7],
      ['n-Pentane · copper (polished)', 0.0154, 1.7],
      ['n-Pentane · chromium', 0.015, 1.7],
      ['Carbon tetrachloride · copper', 0.013, 1.7],
      ['Isopropanol · copper', 0.00225, 1.7],
    ],
    'roh incropera',
    'Nucleate pool boiling constants for q″ = μl hfg [g(ρl−ρv)/σ]¹ᐟ² [cp,l ΔTe / (Csf hfg Prlⁿ)]³. Values follow Incropera & DeWitt (Table 10.1) and Çengel & Ghajar (Table 10-3); ground & polished stainless steel uses Csf = 0.0080 (some earlier handbooks such as Marks’ list 0.0060).',
  )
  fields([
    ['kCu', 'Copper', 'kCu', 'W/(m·K)'],
    ['kAl', 'Aluminum', 'kAl', 'W/(m·K)'],
    ['kSteel', 'Carbon steel', 'kFe', 'W/(m·K)'],
    ['kSS304', 'Stainless 304', 'kSS', 'W/(m·K)'],
    ['kBrass', 'Brass (70/30)', 'kBr', 'W/(m·K)'],
    ['kNi', 'Nickel', 'kNi', 'W/(m·K)'],
    ['cpCu', 'Copper', 'cpCu', 'kJ/(kg·K)'],
    ['cpAl', 'Aluminum', 'cpAl', 'kJ/(kg·K)'],
    ['cpSteel', 'Carbon steel', 'cpFe', 'kJ/(kg·K)'],
    ['cpSS304', 'Stainless 304', 'cpSS', 'kJ/(kg·K)'],
    ['cpBrass', 'Brass (70/30)', 'cpBr', 'kJ/(kg·K)'],
    ['cpNi', 'Nickel', 'cpNi', 'kJ/(kg·K)'],
  ])
  registerGrid('metalsK', 1, 'Metal Conductivity vs T', 'Thermal conductivity of six engineering metals from 200 to 1000 K.', [300], 'incropera', 'Interpolated from Incropera & DeWitt Table A.1.', { compare: true })
  registerGrid('metalsCp', 1, 'Metal Specific Heat vs T', 'Specific heat capacity of six engineering metals from 200 to 1000 K.', [300], 'incropera', 'Interpolated from Incropera & DeWitt Table A.1.', { compare: true })

  // =========================================================================
  // C. FLUID MECHANICS (Group 2)
  // =========================================================================

  // 12. Sphere, Cylinder & Disk Drag
  fields([
    ['cdSphere', 'Sphere drag', 'CD,sph'],
    ['cdCyl', 'Cylinder (normal)', 'CD,cyl'],
    ['cdDisk', 'Thin disk (normal)', 'CD,disk'],
  ])
  // Thin circular disk normal to flow (Clift, Grace & Weber, 1978), constant above Re = 133
  function diskDrag(re) {
    const creeping = 64 / (PI * re)
    if (re <= 1.5) return creeping * (1 + 10 ** (-0.883 + 0.906 * log10(re) - 0.025 * log10(re) ** 2))
    if (re <= 133) return creeping * (1 + 0.138 * re ** 0.792)
    return 1.17
  }
  model(
    'dragShapes',
    2,
    'Sphere, Cylinder & Disk Drag',
    'Full-range drag coefficients including the turbulent drag crisis.',
    { Re: geom(0.01, 1e6, 100) },
    [1000],
    'cdSphere cdCyl cdDisk',
    (re) => {
      // Morrison (2013) sphere drag (valid Re < 1e6)
      const cdSph =
        24 / re +
        (2.6 * (re / 5)) / (1 + (re / 5) ** 1.52) +
        (0.411 * (re / 2.63e5) ** -7.94) / (1 + (re / 2.63e5) ** -8) +
        (0.25 * (re / 1e6)) / (1 + re / 1e6)
      // Sucker & Brauer (1975) smooth infinite cylinder normal to flow (1e-4 <= Re <= 2e5)
      const cdCyl =
        re > 2e5
          ? null
          : 1.18 + 6.8 / re ** 0.89 + 1.96 / sqrt(re) - (0.0004 * re) / (1 + 3.64e-7 * re * re)
      return [cdSph, cdCyl, diskDrag(re)]
    },
    'morrison drag',
    'Morrison (2013) sphere correlation (captures drag crisis near Re ≈ 3×10⁵), Sucker & Brauer (1975) smooth cylinder normal to flow (Re ≤ 2×10⁵; dashes above onset of roughness-sensitive drag crisis), and Clift–Grace–Weber (1978) thin disk.',
    { logAxes: ['Re'], compare: true },
  )

  // 13. Flow Meters: Venturi, Flow Nozzle & Gas Expansion Factor
  fields([
    ['cdVenturi', 'Classical Venturi', 'Cd,v'],
    ['cdNozzle', 'ASME Flow Nozzle', 'Cd,n'],
    ['expFactor', 'Gas expansion (P₂/P₁=0.9)', 'Y'],
  ])
  function gasExpansionY(beta, pratio, k) {
    const b4 = beta ** 4
    const num = ((k * pratio ** (2 / k)) / (k - 1)) * ((1 - pratio ** ((k - 1) / k)) / (1 - pratio)) * ((1 - b4) / (1 - b4 * pratio ** (2 / k)))
    return sqrt(num)
  }
  model(
    'flowMeters',
    2,
    'Venturi & Flow Nozzle',
    'ISO 5167 discharge coefficients and compressible gas expansion factor.',
    { Re: geom(1e4, 1e7, 60), boreRatio: span(0.2, 0.75, 22) },
    [2e5, 0.5],
    'cdVenturi cdNozzle expFactor',
    (re, beta) => {
      // ISO 5167-4 Classical Venturi (machined convergent: 2e5 <= Re <= 1e6, 0.4 <= beta <= 0.75)
      const cdV = re >= 2e5 && re <= 1e6 && beta >= 0.4 && beta <= 0.75 ? 0.995 : null
      const cdN = 0.9965 - 0.00653 * sqrt((1e6 * beta) / re)
      return [cdV, cdN, gasExpansionY(beta, 0.9, 1.4)]
    },
    'iso5167',
    'ISO 5167-4 machined-convergent Classical Venturi requires 2×10⁵ ≤ Re ≤ 10⁶ and 0.4 ≤ β ≤ 0.75 (Cd = 0.995; dashes outside standard bounds). ASME long-radius nozzle and gas expansion factor Y evaluate at P₂/P₁ = 0.9, γ = 1.4; vary P₂/P₁ below.',
    { logAxes: ['Re'] },
  )
  supplements.flowMeters = (_, inputs, fmt) => ({
    label: 'Pressure ratio (P₂/P₁)',
    initial: 0.9,
    compute: (pr) =>
      pr <= 0.53 || pr >= 1
        ? 'Use P₂/P₁ between 0.53 and 0.999 (subcritical flow).'
        : `Gas expansion factor Y (γ = 1.4) = ${fmt(gasExpansionY(inputs.boreRatio, pr, 1.4))} · (γ = 1.3) = ${fmt(gasExpansionY(inputs.boreRatio, pr, 1.3))}`,
  })

  // 14. Terminal Settling Velocity (Archimedes Number -> Re_t)
  fields([
    ['archimedes', 'Archimedes number', 'Ar'],
    ['reTermSph', 'Sphere terminal Re', 'Reₜ'],
    ['reTerm08', 'Non-spherical (ψ = 0.8)', 'Re₀.₈'],
    ['reTerm06', 'Non-spherical (ψ = 0.6)', 'Re₀.₆'],
  ])
  function solveTerminalRe(ar, psi) {
    // Haider-Levenspiel drag coefficient vs Re: solve Ar = 0.75 * CD(Re, psi) * Re^2
    const A = exp(2.3288 - 6.4581 * psi + 2.4486 * psi * psi)
    const B = 0.0964 + 0.5565 * psi
    const C = exp(4.905 - 13.8944 * psi + 18.4222 * psi * psi - 10.2599 * psi ** 3)
    const D = exp(1.4681 + 12.2584 * psi - 20.7322 * psi * psi + 15.8855 * psi ** 3)
    const cd = (re) => (24 / re) * (1 + A * re ** B) + C / (1 + D / re)
    let lo = 1e-5,
      hi = 1e7
    for (let i = 0; i < 70; i++) {
      const m = sqrt(lo * hi)
      if (0.75 * cd(m) * m * m < ar) lo = m
      else hi = m
    }
    return sqrt(lo * hi)
  }
  model(
    'settling',
    2,
    'Terminal Settling Velocity',
    'Direct Archimedes-to-Reynolds conversion for spherical and non-spherical particles.',
    { archimedes: geom(0.01, 1e10, 90) },
    [1e4],
    'reTermSph reTerm08 reTerm06',
    (ar) => [solveTerminalRe(ar, 1.0), solveTerminalRe(ar, 0.8), solveTerminalRe(ar, 0.6)],
    'morrison drag',
    'Ar = g dₚ³ ρ(ρₚ − ρ)/μ², uₜ = Reₜ μ/(ρ dₚ). Uses Haider–Levenspiel correlation across Stokes, intermediate and Newton regimes.',
    { logAxes: ['archimedes'], compare: true },
  )

  // 15. NPSH & Cavitation Vapor Head Helper (IAPWS-IF97 water + Rackett/Yamada–Gunn CoolProp fluids)
  const npshFluids = [
    ['Water', 'pw'],
    ['Ethanol', 'pe'],
    ['Methanol', 'pm'],
    ['Benzene', 'pb'],
    ['Toluene', 'pt'],
  ]
  function npshLiquidRho(i, tC) {
    const T_K = tC + 273.15
    if (i === 0) {
      const pSatMPa = if97Psat(T_K)
      return if97Region1(T_K, max(pSatMPa, 0.101325)).rho
    }
    const name = npshFluids[i][0]
    const ci = root.grids.critical.categories.indexOf(name)
    const vi = root.grids.volumes.categories.indexOf(name)
    const [tc, , , , omega, mw] = root.grids.critical.rows[ci]
    const [tb, vb] = root.grids.volumes.rows[vi]
    const zra = 0.29056 - 0.08775 * omega
    const vSat = vb * zra ** ((1 - T_K / tc) ** (2 / 7) - (1 - tb / tc) ** (2 / 7))
    return (mw / vSat) * 1000
  }
  fields(npshFluids.map(([name], i) => ['hv' + i, name + ' vapor head', 'hᵥ,' + (i + 1), 'm']))
  model(
    'npsh',
    2,
    'Vapor Head & NPSH Helper',
    'Vapor pressure head Pv/(ρg) for five liquids from 10 to 120 °C.',
    { T: span(10, 120, 55) },
    [60],
    'hv0 hv1 hv2 hv3 hv4',
    (t) => {
      const pv = root.chem.lookup('solvents', { T: t }).values
      return npshFluids.map(([, pcol], i) => {
        const rho = npshLiquidRho(i, t)
        return (pv[pcol] * 1000) / (rho * 9.80665)
      })
    },
    'if97 cp',
    'Vapor head hᵥ = Pv/(ρg). Liquid densities use IAPWS-IF97 for water and the Yamada–Gunn / Rackett equation anchored to CoolProp critical/boiling data for organic liquids. Enter suction pressure below.',
    { compare: true },
  )
  supplements.npsh = (v, inputs, fmt) => ({
    selects: [
      {
        label: 'Liquid',
        initial: '0',
        options: npshFluids.map(([name], i) => [String(i), name]),
      },
    ],
    label: 'Suction pressure (kPa abs, z=0, hf=0)',
    initial: 101.325,
    compute: (psurf, idxStr) => {
      const i = Number(idxStr)
      const rho = npshLiquidRho(i, inputs.T)
      const hs = (psurf * 1000) / (rho * 9.80665)
      const hv = v['hv' + i]
      return `ρ = ${fmt(rho)} kg/m³ · Psurf/(ρg) = ${fmt(hs)} m · Vapor head hᵥ = ${fmt(hv)} m · Base NPSHa (z=0, hf=0) = ${fmt(hs - hv)} m`
    },
  })

  // 16. Expanded Minor Losses (9 -> 22 fittings/valves/entrances)
  const REFERENCE_FRICTION_FACTOR = 0.02
  // Name, equivalent length Le/D, and a geometric KL for entries that do not depend on friction.
  const fittings = [
    ['Elbow · 90° standard', 30, null],
    ['Elbow · 90° long radius', 16, null],
    ['Elbow · 45° standard', 16, null],
    ['Return bend · 180° close', 50, null],
    ['Tee · flow through run', 20, null],
    ['Tee · flow through branch', 60, null],
    ['Globe valve · fully open', 340, null],
    ['Angle valve · fully open', 150, null],
    ['Gate valve · fully open', 8, null],
    ['Gate valve · 3/4 open', 35, null],
    ['Gate valve · 1/2 open', 160, null],
    ['Gate valve · 1/4 open', 900, null],
    ['Ball valve · fully open', 3, null],
    ['Butterfly valve · fully open', 45, null],
    ['Swing check valve', 100, null],
    ['Foot valve with strainer', 420, null],
    ['Pipe entrance · sharp-edged', null, 0.5],
    ['Pipe entrance · slightly rounded', null, 0.25],
    ['Pipe entrance · well-rounded', null, 0.04],
    ['Pipe entrance · inward projecting (Borda)', null, 0.78],
    ['Pipe exit (submerged)', null, 1.0],
    ['Sudden expansion (d/D = 0.5)', null, 0.5625],
  ]
  dataset(
    'minor',
    2,
    'Fitting & Valve Losses',
    'Fitting or valve',
    [
      ['led', 'Equivalent length', 'Le/D'],
      ['kl', 'Loss coeff (at fD=0.02)', 'KL'],
    ],
    fittings.map(([name, led, klFixed]) =>
      led !== null
        ? [name, led, led * REFERENCE_FRICTION_FACTOR]
        : [name, klFixed / REFERENCE_FRICTION_FACTOR, klFixed],
    ),
    'loss',
    'Fittings & valves use KL = fD × Le/D (table shows fD = 0.02; adjust fD below). Entrances/exits have fixed geometric KL.',
  )
  supplements.minor = (v, inputs, fmt) => {
    const [, equivalentLength] = fittings[inputs.minorID]
    if (equivalentLength === null) return null
    return {
      label: 'Darcy friction factor',
      initial: REFERENCE_FRICTION_FACTOR,
      compute: (friction) =>
        friction > 0 ? 'KL = ' + fmt(friction * equivalentLength) : 'Use a positive friction factor.',
    }
  }

  // =========================================================================
  // D. MASS TRANSFER (Group 3)
  // =========================================================================

  // 17. Eckert / GPDC Packed-Tower Flooding & Design Approach Curves
  fields([
    ['flv', 'Flow parameter', 'FLV'],
    ['yFlood', 'Flooding ordinate', 'Yflood'],
    ['y80', '80% flood velocity', 'Y₈₀%'],
    ['y70', '70% flood velocity', 'Y₇₀%'],
    ['y60', '60% flood velocity', 'Y₆₀%'],
  ])
  function eckertFloodY(flv) {
    // Kessler & Wankat (1988) fit to Eckert GPDC flooding curve (0.01 <= FLV <= 5)
    const x = log10(flv)
    return 10 ** (-1.6678 - 1.085 * x - 0.29655 * x * x)
  }
  model(
    'gpdc',
    3,
    'Eckert GPDC Flooding Chart',
    'Packed-tower flooding and percent-of-flood velocity ordinates (Y ∝ G′²) vs flow parameter.',
    { flv: geom(0.01, 5, 80) },
    [0.1],
    'yFlood y80 y70 y60',
    (flv) => {
      const yf = eckertFloodY(flv)
      return [yf, yf * 0.64, yf * 0.49, yf * 0.36]
    },
    'gpdcRef',
    'FLV = (L/G)√(ρG/ρL). Y = G′² Fp ψ μL⁰·² / [ρG (ρL − ρG) g] (SI: Fp in m⁻¹, μL in cP [mPa·s], ψ = ρw/ρL, g = 9.80665 m/s²). Flooding curve uses Kessler & Wankat (1988) fit to Eckert GPDC; approach curves satisfy Y = (f_flood)² Yflood exactly. Compute G′flood and Kister–Gill ΔP_flood below.',
    { logAxes: ['flv'], compare: true },
  )
  supplements.gpdc = (v, _, fmt) => ({
    label: 'Packing factor Fp (m⁻¹) — e.g. 170',
    initial: 170,
    compute: (fp) => {
      if (fp <= 0) return 'Enter a positive packing factor.'
      // Typical air-water test: rhoG=1.2, rhoL=1000, muL=1 cP, g=9.80665
      const gFloodAirWater = sqrt((v.yFlood * 1.2 * (1000 - 1.2) * 9.80665) / (fp * 1.0 ** 0.2))
      // Kister & Gill (1991) / Strigle (1994): ΔP_flood [in H2O/ft] = 0.12 * (Fp [ft^-1])^0.7
      const dpFloodInFt = 0.12 * (fp * 0.3048) ** 0.7
      const dpFloodPaM = dpFloodInFt * 817.15
      return `At Fp = ${fmt(fp)} m⁻¹ (air–water at 20 °C, ρG=1.2, ρL=1000, μL=1 cP): G′flood = ${fmt(gFloodAirWater)} kg/(m²·s) · u_G,flood = ${fmt(gFloodAirWater / 1.2)} m/s · Kister–Gill ΔP_flood ≈ ${fmt(dpFloodPaM)} Pa/m (${fmt(dpFloodInFt)} in H₂O/ft)`
    },
  })

  // 18. Any-Pair Binary Gas Diffusivity (Chapman-Enskog & Fuller)
  const fullerVol = {
    Air: 20.1, Nitrogen: 17.9, Oxygen: 16.6, CarbonDioxide: 26.9, CarbonMonoxide: 18.9,
    Hydrogen: 7.07, Helium: 2.88, Ammonia: 14.9, Water: 12.7, Methane: 24.42,
    Ethane: 44.88, Propane: 65.34, Ethanol: 51.77, Methanol: 31.31, Acetone: 66.22,
    Benzene: 90.96, Toluene: 111.42, SulfurDioxide: 41.1, Argon: 16.1, Neon: 5.59,
  }
  const gasPairsList = Object.keys(fullerVol).filter((k) => k === 'Air' || root.grids.lj.categories.includes(k))
  function ljLookup(name) {
    if (name === 'Air') return [3.62, 97.0, 28.965]
    return root.grids.lj.rows[root.grids.lj.categories.indexOf(name)]
  }
  function omegaDFn(t) {
    return 1.06036 / t ** 0.1561 + 0.193 / exp(0.47635 * t) + 1.03587 / exp(1.52996 * t) + 1.76474 / exp(3.89411 * t)
  }
  function calcGasPairD(tK, pAtm, gasA, gasB) {
    const [sA, eA, mA] = ljLookup(gasA),
      [sB, eB, mB] = ljLookup(gasB)
    const tr = tK / sqrt(eA * eB)
    const dCE = (1.8583e-7 * sqrt(tK ** 3 * (1 / mA + 1 / mB))) / (pAtm * ((sA + sB) / 2) ** 2 * omegaDFn(tr))
    const dFul = (1e-7 * tK ** 1.75 * sqrt(1 / mA + 1 / mB)) / (pAtm * (Math.cbrt(fullerVol[gasA]) + Math.cbrt(fullerVol[gasB])) ** 2)
    return [dCE, dFul]
  }
  fields([
    ['dCE', 'Chapman–Enskog Dᴀʙ', 'Dᴄᴇ', 'm²/s'],
    ['dFuller', 'Fuller Dᴀʙ', 'Dꜰ', 'm²/s'],
  ])
  model(
    'gasPairD',
    3,
    'Any-Pair Gas Diffusivity',
    'Binary gas diffusivity for CO₂–Air (default) or any selected gas pair.',
    { kelvin: span(250, 1000, 75), atmP: span(0.1, 5, 49) },
    [298.15, 1],
    'dCE dFuller',
    (t, p) => calcGasPairD(t, p, 'CarbonDioxide', 'Air'),
    'chapman fuller ljref',
    'Main table shows CO₂ in Air. Select any pair of gases from the 19-species library below to compute both Chapman–Enskog and Fuller diffusivities.',
    { compare: true },
  )
  supplements.gasPairD = (_, inputs, fmt) => ({
    selects: [
      { label: 'Gas A', initial: 'CarbonDioxide', options: gasPairsList.map((k) => [k, k]) },
      { label: 'Gas B', initial: 'Air', options: gasPairsList.map((k) => [k, k]) },
    ],
    compute: (_, gA, gB) => {
      if (gA === gB) return 'Select two different gases (self-diffusion shown below).'
      const [dCE, dFul] = calcGasPairD(inputs.kelvin, inputs.atmP, gA, gB)
      return `${gA}–${gB} at ${fmt(inputs.kelvin)} K, ${fmt(inputs.atmP)} atm: Chapman–Enskog = ${fmt(dCE)} m²/s · Fuller = ${fmt(dFul)} m²/s`
    },
  })

  // 19. Wetted-Wall Column Mass Transfer (Gilliland-Sherwood)
  model(
    'wettedWall',
    3,
    'Wetted-Wall Column',
    'Gilliland–Sherwood correlation for mass transfer inside a falling-film column.',
    { Re: geom(2000, 50000, 60), Sc: geom(0.5, 100, 30) },
    [10000, 0.6],
    'Sh jD',
    (r, s) => {
      const sh = 0.023 * r ** 0.83 * s ** 0.44
      return [sh, sh / (r * Math.cbrt(s))]
    },
    'sh',
    'Sh = 0.023 Re⁰·⁸³ Sc⁰·⁴⁴ using gas Reynolds number based on relative velocity. Valid for 2000 < Re < 35000 and 0.6 < Sc < 2.5 (extrapolated to higher Sc with caution).',
    { logAxes: ['Re'] },
  )

  // 20. Polar & Reactive Gases Henry Solubility in Water
  fields([
    ['khNH3', 'Ammonia (NH₃)', 'kₕ,₁', 'mol/(kg·bar)'],
    ['khSO2', 'Sulfur dioxide (SO₂)', 'kₕ,₂', 'mol/(kg·bar)'],
    ['khHCl', 'Hydrogen chloride (HCl)', 'kₕ,₃', 'mol/(kg·bar)'],
    ['khCl2', 'Chlorine (Cl₂)', 'kₕ,₄', 'mol/(kg·bar)'],
  ])
  const polarHenry = [
    [59, 4200],   // NH3 (Sander 2023 v5.0.0: 0.59 mol/(m³·Pa))
    [1.3, 2900],  // SO2 (Sander 2023 v5.0.0: 1.3e-2 mol/(m³·Pa))
    [1500, 9000], // HCl physical molecular Hcp (Sander 2023: 15 mol/(m³·Pa); effective H* = Hcp·Ka ≈ 2.0e7 mol²/(m⁶·Pa²))
    [0.095, 2100], // Cl2 (Sander 2023 v5.0.0: 9.5e-4 mol/(m³·Pa))
  ]
  model(
    'henryPolar',
    3,
    'Polar & Reactive Gas Solubility',
    'Physical Henry solubility constants in water for NH₃, SO₂, HCl and Cl₂ (Sander 2023).',
    { T: span(0, 60, 60) },
    [25],
    'khNH3 khSO2 khHCl khCl2',
    (t) => polarHenry.map(([k0, dHR]) => k0 * exp(dHR * (1 / (t + 273.15) - 1 / 298.15))),
    'sander henry',
    'Physical (un-dissociated molecular) Henry solubility Hcp in mol/(kg·bar) (= 100 × mol/(m³·Pa)) from Sander (2023, ACP 23, 10901). For HCl, the effective dissociated product is H* = Hcp·Ka ≈ 2.0×10⁷ mol²/(m⁶·Pa²) at 298.15 K. Aqueous dissociation/hydrolysis increases apparent total solubility.',
    { compare: true },
  )

  // 21. Multi-Solvent Wilke-Chang Supplement on existing 'wilke' table
  const wcSolvents = [
    ['water', 18.01528, 2.6, 'Water (φ = 2.6)'],
    ['methanol', 32.042, 1.9, 'Methanol (φ = 1.9)'],
    ['ethanol', 46.06844, 1.5, 'Ethanol (φ = 1.5)'],
    ['benzene', 78.1118, 1.0, 'Benzene (φ = 1.0)'],
    ['toluene', 92.1384, 1.0, 'Toluene (φ = 1.0)'],
  ]
  supplements.wilke = (_, inputs, fmt) => ({
    selects: [
      { label: 'Solvent', initial: 'water', options: wcSolvents.map(([id, , , lbl]) => [id, lbl]) },
      {
        label: 'Solute',
        initial: 'Ethanol',
        options: ['Ethanol', 'Methanol', 'Acetone', 'Benzene', 'Toluene'].map((s) => [s, s]),
      },
    ],
    compute: (_, solvId, solute) => {
      const t = inputs.T
      if (t < 10 || t > 60) return 'Solvent viscosity comparison covers 10–60 °C.'
      const [, mwSolv, phi] = wcSolvents.find((s) => s[0] === solvId)
      const mu = root.chem.lookup('liquids', { T: t }).values[solvId]
      const g = root.grids.volumes
      const vb = g.rows[g.categories.indexOf(solute)][1]
      const d = (7.4e-12 * sqrt(phi * mwSolv) * (t + 273.15)) / (mu * vb ** 0.6)
      return `D(${solute} in ${solvId}) = ${fmt(d)} m²/s (μ_solvent = ${fmt(mu)} mPa·s, Vb = ${fmt(vb)} cm³/mol)`
    },
  })

  // 22. Expanded Tower Packing Catalog (5 -> 22 packings)
  dataset(
    'packing',
    3,
    'Random & Structured Tower Packings',
    'Packing type',
    [
      ['specificA', 'Specific area', 'aₚ', 'm²/m³'],
      ['void', 'Porosity', 'ε'],
      ['fp', 'Packing factor', 'Fp', 'm⁻¹'],
    ],
    [
      ['Raschig ring · ceramic 0.5 in (13 mm)', 370, 0.64, 1900],
      ['Raschig ring · ceramic 1 in (25 mm)', 190, 0.74, 525],
      ['Raschig ring · ceramic 1.5 in (38 mm)', 120, 0.73, 310],
      ['Raschig ring · ceramic 2 in (50 mm)', 92, 0.74, 215],
      ['Raschig ring · metal 1 in (25 mm)', 185, 0.86, 450],
      ['Pall ring · metal 0.625 in (16 mm)', 341, 0.92, 230],
      ['Pall ring · metal 1 in (25 mm)', 205, 0.94, 183],
      ['Pall ring · metal 1.5 in (38 mm)', 130, 0.95, 130],
      ['Pall ring · metal 2 in (50 mm)', 102, 0.96, 89],
      ['Pall ring · plastic 1 in (25 mm)', 207, 0.90, 180],
      ['Pall ring · plastic 2 in (50 mm)', 102, 0.92, 85],
      ['Berl saddle · ceramic 0.5 in (13 mm)', 465, 0.62, 790],
      ['Berl saddle · ceramic 1 in (25 mm)', 250, 0.68, 360],
      ['Berl saddle · ceramic 1.5 in (38 mm)', 150, 0.71, 215],
      ['Intalox saddle · ceramic 1 in (25 mm)', 255, 0.73, 302],
      ['Intalox saddle · ceramic 1.5 in (38 mm)', 195, 0.76, 170],
      ['Intalox saddle · ceramic 2 in (50 mm)', 118, 0.79, 130],
      ['IMTP · metal #25', 226, 0.97, 135],
      ['IMTP · metal #40', 151, 0.97, 79],
      ['Mellapak 250Y · structured sheet metal', 250, 0.96, 66],
      ['Mellapak 350Y · structured sheet metal', 350, 0.95, 92],
      ['Mellapak 500Y · structured sheet metal', 500, 0.91, 131],
    ],
    'pack gpdcRef',
    'Nominal packing surface area aₚ, void fraction ε, and GPDC packing factor Fp (SI units, m⁻¹).',
  )

  // =========================================================================
  // E. MATERIAL & ENERGY BALANCES (Group 4)
  // =========================================================================

  // 23. Unified Variable-Pressure Drying & Psychrometric Air (replaces drying80/101/120)
  function waterPsat(t) {
    const tr = (t + 273.15) / 647.096,
      x = 1 - tr
    return 22064 * exp((-7.85951783 * x + 1.84408259 * x ** 1.5 - 11.7866497 * x ** 3 + 22.6807411 * x ** 3.5 - 15.9618719 * x ** 4 + 1.80122502 * x ** 7.5) / tr)
  }
  function dryingProps(t, r, pTot) {
    const ps = waterPsat(t),
      p = (ps * r) / 100,
      w = (0.621945 * p) / (pTot - p)
    if (p >= pTot || w > 3) return null
    return [w, 1.006 * t + w * (2501 + 1.86 * t), (0.287042 * (t + 273.15) * (1 + 1.607858 * w)) / pTot, p, ps]
  }
  model(
    'dryingAir',
    4,
    'Drying & High-T Moist Air',
    'Ideal moist air up to 150 °C at 101.325 kPa or any user-specified pressure.',
    { T: span(5, 150, 145), R: span(0.1, 100, 100) },
    [90, 10],
    'W ha va pv pSat',
    (t, r) => dryingProps(t, r, 101.325) || Array(5).fill(null),
    'psy henWater',
    'Main table uses P = 101.325 kPa; enter any total pressure (50–300 kPa) below. Capped at humidity ratio ω ≤ 3 kg/kg.',
  )
  supplements.dryingAir = (_, inputs, fmt) => ({
    label: 'Total pressure (kPa abs)',
    initial: 101.325,
    compute: (pTot) => {
      if (pTot < 50 || pTot > 300) return 'Enter a pressure between 50 and 300 kPa.'
      const res = dryingProps(inputs.T, inputs.R, pTot)
      if (!res) return 'Water partial pressure exceeds total pressure or ω > 3 kg/kg at this state.'
      const [w, ha, va, pv] = res
      return `At P = ${fmt(pTot)} kPa: ω = ${fmt(w)} kg/kg · h = ${fmt(ha)} kJ/kg · v = ${fmt(va)} m³/kg · pv = ${fmt(pv)} kPa`
    },
  })

  // 24. Heat of Solution (Felder Table B.11)
  fields([
    ['rSol', 'Moles H₂O / mole solute', 'r'],
    ['h2so4', 'Sulfuric acid H₂SO₄(l)', 'ΔHₛ,₁', 'kJ/mol'],
    ['naoh', 'Sodium hydroxide NaOH(s)', 'ΔHₛ,₂', 'kJ/mol'],
    ['hcl', 'Hydrogen chloride HCl(g)', 'ΔHₛ,₃', 'kJ/mol'],
  ])
  registerGrid('heatSolution', 4, 'Heats of Solution (25 °C)', 'Integral heats of solution at 25 °C from Felder & Rousseau Table B.11.', [10], 'felderB', 'Enthalpy change (kJ per mole solute) when dissolving 1 mol pure solute into r mol pure water at 25 °C.', { compare: true })

  // 25. Standard Heats of Combustion (Felder Table B.1, 25 C)
  dataset(
    'combustion',
    4,
    'Standard Heats of Combustion',
    'Fuel / compound',
    [
      ['mwComb', 'Molar mass', 'M', 'g/mol'],
      ['hhvMol', 'HHV (H₂O liquid)', '−ΔHc°(l)', 'kJ/mol'],
      ['lhvMol', 'LHV (H₂O vapor)', '−ΔHc°(g)', 'kJ/mol'],
      ['hhvKg', 'HHV specific', 'HHV', 'MJ/kg'],
    ],
    [
      ['Hydrogen H₂(g)', 2.016, 285.83, 241.82],
      ['Carbon (graphite) C(s)', 12.011, 393.51, 393.51],
      ['Carbon monoxide CO(g)', 28.010, 282.98, 282.98],
      ['Methane CH₄(g)', 16.043, 890.36, 802.34],
      ['Ethane C₂H₆(g)', 30.070, 1559.9, 1427.8],
      ['Propane C₃H₈(g)', 44.097, 2219.2, 2043.1],
      ['n-Butane C₄H₁₀(g)', 58.123, 2877.4, 2657.3],
      ['i-Butane C₄H₁₀(g)', 58.123, 2868.8, 2648.7],
      ['n-Pentane C₅H₁₂(l)', 72.150, 3509.0, 3244.9],
      ['n-Hexane C₆H₁₄(l)', 86.177, 4163.2, 3855.1],
      ['n-Heptane C₇H₁₆(l)', 100.204, 4817.0, 4464.9],
      ['n-Octane C₈H₁₈(l)', 114.231, 5470.7, 5074.6],
      ['Ethylene C₂H₄(g)', 28.054, 1411.0, 1323.0],
      ['Propylene C₃H₆(g)', 42.081, 2058.5, 1926.5],
      ['Acetylene C₂H₂(g)', 26.038, 1299.6, 1255.6],
      ['Benzene C₆H₆(l)', 78.114, 3267.6, 3135.6],
      ['Toluene C₇H₈(l)', 92.141, 3910.3, 3734.3],
      ['Methanol CH₃OH(l)', 32.042, 726.1, 638.1],
      ['Ethanol C₂H₅OH(l)', 46.069, 1366.8, 1234.8],
      ['1-Propanol C₃H₇OH(l)', 60.096, 2021.3, 1845.3],
      ['Acetone (CH₃)₂CO(l)', 58.080, 1790.0, 1658.0],
      ['Acetic acid CH₃COOH(l)', 60.052, 874.2, 786.2],
      ['Formaldehyde HCHO(g)', 30.026, 570.7, 526.7],
      ['Diethyl ether (C₂H₅)₂O(l)', 74.123, 2723.9, 2503.8],
      ['Ammonia NH₃(g) → N₂ + H₂O', 17.031, 382.6, 316.6],
      ['Hydrogen sulfide H₂S(g) → SO₂', 34.082, 562.6, 518.6],
      ['Glucose C₆H₁₂O₆(s)', 180.156, 2803.0, 2538.9],
      ['Sucrose C₁₂H₂₂O₁₁(s)', 342.297, 5643.4, 5159.3],
      ['Urea CO(NH₂)₂(s) → N₂', 60.056, 632.0, 544.0],
      ['Phenol C₆H₅OH(s)', 94.113, 3053.5, 2921.5],
    ].map(([name, mw, hhv, lhv]) => [name, mw, hhv, lhv, hhv / mw]),
    'felderB std',
    'Positive heating values (−ΔHc°) at 25 °C and 1 atm to CO₂(g) and H₂O (liquid for HHV, vapor for LHV).',
  )

  // 26. Expanded Unit Conversion Reference (12 -> 26 pairs)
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
      ['mmHg (torr) → kPa', 0.133322368, 0],
      ['in H₂O (4 °C) → kPa', 0.249082, 0],
      ['°F → °C', 5 / 9, -160 / 9],
      ['°R → K', 5 / 9, 0],
      ['lbm → kg', 0.45359237, 0],
      ['ft → m', 0.3048, 0],
      ['in → mm', 25.4, 0],
      ['ft³ → m³', 0.028316846592, 0],
      ['US gal → L', 3.785411784, 0],
      ['bbl (oil, 42 gal) → m³', 0.158987295, 0],
      ['lbm/ft³ → kg/m³', 16.01846337, 0],
      ['Btu (IT) → kJ', 1.055055853, 0],
      ['cal (th) → J', 4.184, 0],
      ['Btu/lbm → kJ/kg', 2.326, 0],
      ['Btu/(lbm·°F) → kJ/(kg·K)', 4.1868, 0],
      ['hp (mech) → kW', 0.745699872, 0],
      ['Btu/h → W', 0.29307107, 0],
      ['cP → Pa·s', 0.001, 0],
      ['lbm/(ft·s) → Pa·s', 1.488163944, 0],
      ['ft²/h → m²/s', 2.58064e-5, 0],
      ['Btu/(h·ft·°F) → W/(m·K)', 1.730734666, 0],
      ['Btu/(h·ft²·°F) → W/(m²·K)', 5.678263341, 0],
      ['ft·lbf/lbm → J/kg', 2.98906692, 0],
    ],
    'nistUnits',
    'Output = k × input + b. Reverse using (output − b) / k.',
  )

  // =========================================================================
  // F. UNIT OPERATIONS (Group 5)
  // =========================================================================

  // 27. DePriester Light Hydrocarbon K-Values (McWilliams 1973 equation)
  // ln(K) = aT1/T_R^2 + aT2/T_R + aT6 + aP1*ln(P_psia) + aP2/P_psia^2 + aP3/P_psia
  const dpCoeffs = [
    ['kC1', 'Methane (C₁)', [-292860, 0, 8.2445, -0.8951, 59.8465, 0]],
    ['kC2', 'Ethane (C₂)', [-687248.25, 0, 7.90694, -0.886, 49.02654, 0]],
    ['kC3', 'Propane (C₃)', [-970688.5625, 0, 7.15059, -0.76984, 0, 6.90224]],
    ['kiC4', 'Isobutane (iC₄)', [-1166846, 0, 7.72668, -0.92213, 0, 0]],
    ['knC4', 'n-Butane (nC₄)', [-1280557, 0, 7.94986, -0.96455, 0, 0]],
    ['knC5', 'n-Pentane (nC₅)', [-1524891, 0, 7.33129, -0.89143, 0, 0]],
    ['knC6', 'n-Hexane (nC₆)', [-1778901, 0, 6.96783, -0.84634, 0, 0]],
    ['knC7', 'n-Heptane (nC₇)', [-2013803, 0, 6.52914, -0.79543, 0, 0]],
  ]
  fields(dpCoeffs.map(([id, name]) => [id, name, 'K']))
  model(
    'depriester',
    5,
    'DePriester K-Values',
    'Light hydrocarbon vapor–liquid equilibrium K = y/x via McWilliams correlation.',
    { T: span(-70, 200, 90), P: geom(100, 6000, 50) },
    [25, 1000],
    dpCoeffs.map((c) => c[0]).join(' '),
    (tC, pKpa) => {
      const tR = (tC + 273.15) * 1.8
      const pPsia = pKpa * 0.1450377377
      return dpCoeffs.map(([, , [a1, a2, a6, p1, p2, p3]]) =>
        exp(a1 / (tR * tR) + a2 / tR + a6 + p1 * log(pPsia) + p2 / (pPsia * pPsia) + p3 / pPsia),
      )
    },
    'mcwilliams',
    'McWilliams (1973) analytical fit to the DePriester nomographs. Valid for light-hydrocarbon mixtures from −70 to 200 °C and 100 to 6000 kPa.',
    { logAxes: ['P'], compare: true },
  )

  // 28. Souders-Brown / Fair Tray Flooding Chart
  fields([
    ['traySpace', 'Tray spacing', 'Ts', 'mm'],
    ['csbSI', 'Capacity parameter (SI)', 'Csb,20', 'm/s'],
    ['csbUS', 'Capacity parameter (US)', 'Csb,20', 'ft/s'],
  ])
  function fairCsb(flv, tsMm) {
    // Lygeros & Magoulas (1986) fit to Fair (1961) flooding curves (σ = 20 mN/m, Ts in mm)
    const csb_ms = 0.0105 + 8.127e-4 * tsMm ** 0.755 * exp(-1.463 * flv ** 0.842)
    return [csb_ms, csb_ms / 0.3048]
  }
  model(
    'fairFlood',
    5,
    'Souders–Brown / Fair Flooding',
    'Sieve & valve tray capacity factor Csb,20 vs flow parameter and tray spacing.',
    { flv: geom(0.01, 1.0, 60), traySpace: span(150, 900, 30) },
    [0.1, 610],
    'csbSI csbUS',
    fairCsb,
    'fairRef',
    'Lygeros & Magoulas (1986) fit to Fair (1961): Csb,20 [m/s] = 0.0105 + 8.127×10⁻⁴ Ts⁰·⁷⁵⁵ exp(−1.463 FLV⁰·⁸⁴²) for Ts in mm and σ = 20 mN/m on net area. Correct for actual σ using (σ/20)⁰·² below.',
    { logAxes: ['flv'] },
  )
  supplements.fairFlood = (v, _, fmt) => ({
    label: 'Liquid surface tension σ (mN/m)',
    initial: 20,
    compute: (sig) => {
      if (sig <= 0) return 'Enter a positive surface tension.'
      const csb = v.csbSI * (sig / 20) ** 0.2
      // Air-water style or typical organic hydrocarbon (rhoL=750, rhoV=2.5)
      const uf = csb * sqrt((750 - 2.5) / 2.5)
      return `Corrected Csb = ${fmt(csb)} m/s · Example u_flood (ρL=750, ρV=2.5 kg/m³) = ${fmt(uf)} m/s`
    },
  })

  // 29. O'Connell Tray Efficiency Correlation
  fields([
    ['alphaMu', 'Relative volatility × viscosity', 'αμL', 'cP'],
    ['eoDist', 'Distillation tray efficiency', 'Eo,dist', '%'],
    ['eoAbs', 'Absorber efficiency (at Hμ/ρ)', 'Eo,abs', '%'],
  ])
  model(
    'oconnell',
    5,
    'O’Connell Tray Efficiency',
    'Overall column tray efficiency for distillation and gas absorption.',
    { alphaMu: geom(0.05, 10, 80) },
    [0.5],
    'eoDist eoAbs',
    (am) => {
      const eoD = min(98, max(10, 50.3 * am ** -0.226))
      const eoA = min(90, max(5, 34 * am ** -0.31))
      return [eoD, eoA]
    },
    'oconnellRef fairRef',
    'Kessler–Wankat analytical fit to O’Connell curves. For distillation input α·μL (cP); for absorbers input (H·M·μL/ρL) equivalent scaling.',
    { logAxes: ['alphaMu'], compare: true },
  )

  // 30. Fenske-Underwood-Gilliland Shortcut Distillation
  fields([
    ['alphaKey', 'Key relative volatility', 'α'],
    ['purity', 'Distillate & bottoms purity', 'xD=1−xB', '%'],
    ['nMinF', 'Fenske minimum stages', 'Nmin'],
    ['rMinU', 'Underwood Rmin (xF=0.5)', 'Rmin'],
    ['rOp', 'Operating reflux (1.3 Rmin)', 'R'],
    ['stagesFUG', 'Gilliland stages (N)', 'N'],
  ])
  function fugCalc(alpha, purPct, xF = 0.5, ratio = 1.3, qFeed = 1.0) {
    const xd = purPct / 100,
      xb = 1 - xd
    const nMin = log((xd / (1 - xd)) * ((1 - xb) / xb)) / log(alpha)
    // Solve Underwood root theta between 1 and alpha: alpha*xF/(alpha-theta) + (1-xF)/(1-theta) = 1 - qFeed
    // Wait: quadratic in theta! For q=1 (sat liquid), theta_root gives Rmin = alpha*xd/(alpha-theta) + (1-xd)/(1-theta) - 1
    const aCoef = 1 - qFeed
    const bCoef = -(alpha * xF + (1 - xF) + (1 - qFeed) * (alpha + 1))
    const cCoef = alpha * xF + alpha * (1 - xF) + (1 - qFeed) * alpha
    let theta
    if (abs(aCoef) < 1e-12) {
      // alpha*xF*(1-theta) + (1-xF)*(alpha-theta) = 0 => theta*(alpha*xF + 1 - xF) = alpha
      theta = alpha / (1 + (alpha - 1) * xF)
    } else {
      // Solve by bisection in (1, alpha) since f(1+) = -inf, f(alpha-) = +inf
      let lo = 1 + 1e-9,
        hi = alpha - 1e-9
      const f = (th) => (alpha * xF) / (alpha - th) + (1 - xF) / (1 - th) - (1 - qFeed)
      for (let i = 0; i < 60; i++) {
        const m = (lo + hi) / 2
        if (f(m) < 0) lo = m
        else hi = m
      }
      theta = (lo + hi) / 2
    }
    const rMin = max(0.01, (alpha * xd) / (alpha - theta) + (1 - xd) / (1 - theta) - 1)
    const R = ratio * rMin
    const X = (R - rMin) / (R + 1)
    const Y = -expm1(((1 + 54.4 * X) * (X - 1)) / ((11 + 117.2 * X) * sqrt(X)))
    const N = (nMin + Y) / (1 - Y)
    return [nMin, rMin, R, N]
  }
  model(
    'fenskeUnderwood',
    5,
    'Fenske–Underwood–Gilliland',
    'Complete shortcut binary distillation: Nmin, Rmin and theoretical stages.',
    { alphaKey: geom(1.1, 8, 60), purity: span(90, 99.9, 45) },
    [2.2, 98],
    'nMinF rMinU rOp stagesFUG',
    (a, p) => fugCalc(a, p, 0.5, 1.3, 1.0),
    'distill',
    'Main table assumes saturated liquid feed (q = 1, xF = 0.5) and R = 1.3 Rmin. Adjust feed thermal quality q below.',
    { logAxes: ['alphaKey'] },
  )
  supplements.fenskeUnderwood = (_, inputs, fmt) => ({
    label: 'Feed thermal quality (q: 1=sat. liq, 0=sat. vap)',
    initial: 1.0,
    compute: (q) => {
      if (q < -0.5 || q > 1.5) return 'Use q between −0.5 and 1.5.'
      const [nm, rm, r, n] = fugCalc(inputs.alphaKey, inputs.purity, 0.5, 1.3, q)
      return `At q = ${fmt(q)} (xF = 0.5, R = 1.3 Rmin): Nmin = ${fmt(nm)} · Rmin = ${fmt(rm)} · R = ${fmt(r)} · Stages N = ${fmt(n)} (⌈N⌉ = ${Math.ceil(n)})`
    },
  })

  // 31. Activity Coefficient Models (Margules, Van Laar, Wilson)
  const actPairs = {
    'Ethanol / Water (1 atm · ChemSep NRTL basis)': { mA12: 1.5947, mA21: 0.9716, vlA12: 1.5947, vlA21: 0.9716, wL12: 0.247, wL21: 0.8036, vleId: 'ethanolVLE' },
    'Methanol / Water (1 atm · ChemSep NRTL basis)': { mA12: 0.794, mA21: 0.5473, vlA12: 0.794, vlA21: 0.5473, wL12: 0.4515, wL21: 1.0013, vleId: 'methanolVLE' },
    'Acetone / Water (1 atm · ChemSep NRTL basis)': { mA12: 2.3766, mA21: 1.8877, vlA12: 2.3766, vlA21: 1.8877, wL12: 0.1789, wL21: 0.3442, vleId: 'acetoneVLE' },
    'Acetone / Chloroform (1 atm · 56–65 °C)': { mA12: -0.7984, mA21: -0.5762, vlA12: -0.7984, vlA21: -0.5762, wL12: 0.9758, wL21: 1.8229 },
    'Benzene / Ethanol (1 atm · 68–80 °C)': { mA12: 1.96, mA21: 1.48, vlA12: 1.96, vlA21: 1.48, wL12: 0.2347, wL21: 0.4893 },
  }
  fields([
    ['g1Marg', 'Margules γ₁', 'γ₁,M'],
    ['g2Marg', 'Margules γ₂', 'γ₂,M'],
    ['g1VL', 'Van Laar γ₁', 'γ₁,VL'],
    ['g2VL', 'Van Laar γ₂', 'γ₂,VL'],
    ['g1Wil', 'Wilson γ₁', 'γ₁,W'],
    ['g2Wil', 'Wilson γ₂', 'γ₂,W'],
  ])
  function evalActivity(xPct, p) {
    const x1 = xPct / 100,
      x2 = 1 - x1
    const g1M = exp(x2 * x2 * (p.mA12 + 2 * (p.mA21 - p.mA12) * x1))
    const g2M = exp(x1 * x1 * (p.mA21 + 2 * (p.mA12 - p.mA21) * x2))
    let g1VL = 1,
      g2VL = 1
    if (p.vlA12 * p.vlA21 > 0) {
      g1VL = x1 === 0 ? exp(p.vlA12) : x2 === 0 ? 1 : exp(p.vlA12 / (1 + (p.vlA12 * x1) / (p.vlA21 * x2)) ** 2)
      g2VL = x2 === 0 ? exp(p.vlA21) : x1 === 0 ? 1 : exp(p.vlA21 / (1 + (p.vlA21 * x2) / (p.vlA12 * x1)) ** 2)
    } else {
      g1VL = g1M
      g2VL = g2M
    }
    const ln1 = -log(x1 + p.wL12 * x2) + x2 * (p.wL12 / (x1 + p.wL12 * x2) - p.wL21 / (p.wL21 * x1 + x2))
    const ln2 = -log(x2 + p.wL21 * x1) - x1 * (p.wL12 / (x1 + p.wL12 * x2) - p.wL21 / (p.wL21 * x1 + x2))
    return [g1M, g2M, g1VL, g2VL, exp(ln1), exp(ln2)]
  }
  model(
    'activityModels',
    5,
    'Margules, Van Laar & Wilson',
    'Liquid-phase activity coefficients compared across three classical models.',
    { xi: span(0, 100, 100) },
    [25],
    'g1Marg g2Marg g1VL g2VL g1Wil g2Wil',
    (x) => evalActivity(x, actPairs['Ethanol / Water (1 atm · ChemSep NRTL basis)']),
    'prSrk nrtl',
    'Main table uses Ethanol–Water parameters. The three aqueous mixtures match the infinite-dilution limits (ln γ₁∞, ln γ₂∞) of the site’s ChemSep NRTL VLE tables at 101.325 kPa.',
    { compare: true },
  )
  supplements.activityModels = (_, inputs, fmt) => ({
    selects: [
      {
        label: 'Binary mixture',
        initial: 'Ethanol / Water (1 atm · ChemSep NRTL basis)',
        options: Object.keys(actPairs).map((k) => [k, k]),
      },
    ],
    compute: (_, name) => {
      const pair = actPairs[name]
      const [g1M, g2M, g1VL, g2VL, g1W, g2W] = evalActivity(inputs.xi, pair)
      let text = `Margules: γ₁ = ${fmt(g1M)}, γ₂ = ${fmt(g2M)} · Van Laar: γ₁ = ${fmt(g1VL)}, γ₂ = ${fmt(g2VL)} · Wilson: γ₁ = ${fmt(g1W)}, γ₂ = ${fmt(g2W)}`
      if (pair.vleId) {
        const nr = root.chem.lookup(pair.vleId, { xi: inputs.xi }).values
        text += ` · ChemSep NRTL: γ₁ = ${fmt(nr.g1)}, γ₂ = ${fmt(nr.g2)}`
      }
      return text
    },
  })

  // 32. Register grids_v3 Unit Operations datasets
  fields([
    ['xRaf', 'Solute in raffinate (water-rich)', 'xA', 'wt%'],
    ['wRaf', 'Water in raffinate', 'wW', 'wt%'],
    ['sRaf', 'Solvent in raffinate', 'wS', 'wt%'],
    ['xExt', 'Solute in extract (solvent-rich)', 'yA', 'wt%'],
    ['wExt', 'Water in extract', 'yW', 'wt%'],
    ['sExt', 'Solvent in extract', 'yS', 'wt%'],
    ['kDist', 'Distribution coeff (yA/xA)', 'KD'],
    ['xWt', 'Liquid ethanol mass %', 'w₁', '%'],
    ['yWt', 'Vapor ethanol mass %', 'y₁,wt', '%'],
    ['hLiq', 'Saturated liquid enthalpy', 'hL', 'kJ/kg'],
    ['hVap', 'Saturated vapor enthalpy', 'HV', 'kJ/kg'],
    ['solNaCl', 'Sodium chloride (NaCl)', 'S₁', 'g/100g'],
    ['solKCl', 'Potassium chloride (KCl)', 'S₂', 'g/100g'],
    ['solKNO3', 'Potassium nitrate (KNO₃)', 'S₃', 'g/100g'],
    ['solNa2SO4', 'Sodium sulfate (Na₂SO₄)', 'S₄', 'g/100g'],
    ['solMgSO4', 'Magnesium sulfate (MgSO₄)', 'S₅', 'g/100g'],
    ['solCuSO4', 'Copper(II) sulfate (CuSO₄)', 'S₆', 'g/100g'],
    ['solNa2CO3', 'Sodium carbonate (Na₂CO₃)', 'S₇', 'g/100g'],
    ['solSucrose', 'Sucrose (C₁₂H₂₂O₁₁)', 'S₈', 'g/100g'],
  ])
  model(
    'acetoneChloroformVLE',
    5,
    'Acetone–Chloroform VLE',
    'Maximum-boiling negative azeotrope at 101.325 kPa (Margules + Antoine).',
    { xi: span(0, 100, 100) },
    [35],
    'T yi g1 g2',
    (xi) => {
      const A12 = -0.7984,
        A21 = -0.5762
      const margGamma = (x1) => {
        const x2 = 1 - x1
        return [
          exp(x2 * x2 * (A12 + 2 * (A21 - A12) * x1)),
          exp(x1 * x1 * (A21 + 2 * (A12 - A21) * x2)),
        ]
      }
      const r = solveBubbleVLE('Acetone', 'Chloroform', margGamma, xi, 101.325, 50, 72)
      return [r.T, r.yi, r.g1, r.g2]
    },
    'prSrk',
    'Acetone (1) – Chloroform (2) exhibits negative deviation from Raoult’s law with an atmospheric azeotrope at 34.5 mol% acetone and 64.43 °C (Poling/NIST Antoine + matched 3-suffix Margules).',
  )
  registerGrid('lleEther', 5, 'LLE · Water–Acetic Acid–Ether', 'Ternary tie-line compositions at 20 °C (isopropyl ether solvent).', [13], 'felderB', 'Compositions in weight percent. Distribution coefficient KD = yA / xA.')
  registerGrid('lleMibk', 5, 'LLE · Water–Acetone–MIBK', 'Ternary tie-line compositions at 25 °C (MIBK solvent).', [10], 'felderB', 'Compositions in weight percent. Distribution coefficient KD = yA / xA.')
  registerGrid('ponchon', 5, 'Ponchon–Savarit (EtOH–H₂O)', 'Enthalpy–concentration (H–x–y) at 1 atm on a mass-percent basis.', [30], 'distill', 'Reference pure liquids at 0 °C (h = 0). Uses CoolProp steam hf/hg, Poling ideal-gas vapor Cp, DIPPR/Perry’s Table 2-153 liquid ethanol Cp(T), NIST ΔHvap(78.35 °C) = 38.56 kJ/mol, and ChemSep NRTL equilibrium converted to mass basis (ideal mixing enthalpy near boiling, where real H^E is small < ±10 kJ/kg).', { compare: false })
  registerGrid('solubility', 5, 'Aqueous Salt Solubility', 'Anhydrous salt solubility per 100 g water from 0 to 100 °C.', [25], 'felderB', 'Note Na₂SO₄ hydrate transition peak near 32.4 °C. Expressed as g anhydrous solute per 100 g H₂O.', { compare: true })

  // =========================================================================
  // G. REACTION ENGINEERING (Group 6)
  // =========================================================================

  // 33. Unified Variable-Volume CSTR & PFR (replaces order0, order05, order1, order2, order3)
  function varVolSolve(n, d, e) {
    if (n === 0) {
      const x = 100 * min(1, d)
      return [x, x]
    }
    const solveInc = (fn, val, a, b) => {
      if (val > fn(b) || val < fn(a)) return null
      for (let i = 0; i < 55; i++) {
        const m = (a + b) / 2
        if (fn(m) < val) a = m
        else b = m
      }
      return (a + b) / 2
    }
    const fn = (x) => x * ((1 + e * x) / (1 - x)) ** n
    const cstr = solveInc(fn, d, 0, 1)
    const integral = (y) => {
      if (n === 1) return (1 + e) * y + e * expm1(-y)
      if (n === 2) return (1 + e) ** 2 * expm1(y) - 2 * e * (1 + e) * y - e * e * expm1(-y)
      if (n === 3)
        return ((1 + e) ** 3 * expm1(2 * y)) / 2 - 3 * e * (1 + e) ** 2 * expm1(y) + 3 * e * e * (1 + e) * y + e ** 3 * expm1(-y)
      let sum = 0
      for (let j = 0; j <= 60; j++) {
        const v = (y * j) / 60
        sum += (j === 0 || j === 60 ? 1 : j % 2 ? 4 : 2) * sqrt(1 + e * v * (2 - v))
      }
      return (2 * sum * y) / 180
    }
    const sol = solveInc(integral, d, 0, n === 0.5 ? 1 : 50)
    const pfr = n === 0.5 ? (sol === null ? 1 : sol * (2 - sol)) : -expm1(-sol)
    return [100 * cstr, 100 * pfr]
  }
  fields([
    ['cstr1', 'CSTR (1st order)', 'Xᴄ,₁', '%'],
    ['pfr1', 'PFR (1st order)', 'Xᴘ,₁', '%'],
    ['cstr2', 'CSTR (2nd order)', 'Xᴄ,₂', '%'],
    ['pfr2', 'PFR (2nd order)', 'Xᴘ,₂', '%'],
  ])
  model(
    'varVolume',
    6,
    'Variable-Volume CSTR & PFR',
    'Isothermal CSTR and PFR conversion with volume expansion εA.',
    { Da: span(0, 8, 80), expansion: span(-0.8, 2, 28) },
    [1, 0.2],
    'cstr1 pfr1 cstr2 pfr2',
    (d, e) => [...varVolSolve(1, d, e), ...varVolSolve(2, d, e)],
    'fogler',
    'Main table compares n = 1 and n = 2. Select any reaction order (0, 0.5, 1, 2, 3) below. Da = kτ Cᴀ₀ⁿ⁻¹.',
    { compare: true },
  )
  supplements.varVolume = (_, inputs, fmt) => ({
    selects: [
      {
        label: 'Reaction order (n)',
        initial: '1',
        options: [
          ['0', 'Order 0 (zero order)'],
          ['0.5', 'Order 0.5 (half order)'],
          ['1', 'Order 1 (first order)'],
          ['2', 'Order 2 (second order)'],
          ['3', 'Order 3 (third order)'],
        ],
      },
    ],
    compute: (_, nStr) => {
      const [xc, xp] = varVolSolve(Number(nStr), inputs.Da, inputs.expansion)
      return `Order n = ${nStr}: CSTR X = ${fmt(xc)}% · PFR X = ${fmt(xp)}%`
    },
  })

  // 34. Weisz-Hicks Non-Isothermal Pellet Effectiveness (from grids_v3.js)
  fields([
    ['betaPellet', 'Thermicity parameter', 'β'],
    ['eta10', 'γ = 10 effectiveness', 'η₁₀'],
    ['eta15', 'γ = 15 effectiveness', 'η₁₅'],
    ['eta20', 'γ = 20 effectiveness', 'η₂₀'],
  ])
  registerGrid(
    'weiszHicks',
    6,
    'Weisz–Hicks Non-Isothermal Pellet',
    'Spherical catalyst effectiveness with internal heat generation/absorption.',
    [1, 0.2],
    'weiszRef',
    'β = (−ΔHrxn) De CAs / (k_eff Ts); γ = E / (R Ts). Covers single-valued regime β ∈ [−0.2, 0.25], γ ≤ 20 (larger βγ exhibits multiplicity).',
    { compare: true },
  )

  // 35. 0th, 1st & 2nd Order Isothermal Pellet Effectiveness
  fields([
    ['slab0', 'Slab · 0th order', 'η₀,slab'],
    ['slab1', 'Slab · 1st order', 'η₁,slab'],
    ['slab2', 'Slab · 2nd order', 'η₂,slab'],
    ['sph0', 'Sphere · 0th order', 'η₀,sph'],
    ['sph1', 'Sphere · 1st order', 'η₁,sph'],
    ['sph2', 'Sphere · 2nd order', 'η₂,sph'],
  ])
  model(
    'pelletOrders',
    6,
    'Pellet Orders (n = 0, 1, 2)',
    'Isothermal slab and sphere effectiveness factors across reaction orders.',
    { thiele: geom(0.05, 100, 80) },
    [2],
    'slab0 slab1 slab2 sph0 sph1 sph2',
    (phi) => {
      // Exact 0th-order slab: dead zone appears for phi > sqrt(2) -> eta = sqrt(2)/phi
      const s0 = phi <= sqrt(2) ? 1 : sqrt(2) / phi
      // Exact 0th-order sphere: dead zone for phi > sqrt(6); solve 1 - 6/phi^2 = 3*lambda^2 - 2*lambda^3, eta = 1 - lambda^3
      let sp0 = 1
      if (phi > sqrt(6)) {
        const rhs = 1 - 6 / (phi * phi)
        let lo = 0,
          hi = 1
        for (let i = 0; i < 45; i++) {
          const m = (lo + hi) / 2
          if (3 * m * m - 2 * m ** 3 < rhs) lo = m
          else hi = m
        }
        const lam = (lo + hi) / 2
        sp0 = 1 - lam ** 3
      }
      const s1 = Math.tanh(phi) / phi
      const sp1 = (3 * (phi / Math.tanh(phi) - 1)) / (phi * phi)
      // Generalized Bischoff modulus for n = 2: phi_gen = phi * sqrt((n+1)/2) = phi * sqrt(1.5)
      const pg = phi * sqrt(1.5)
      const s2 = Math.tanh(pg) / pg
      const sp2 = (3 * (pg / Math.tanh(pg) - 1)) / (pg * pg)
      return [s0, s1, s2, sp0, sp1, sp2]
    },
    'pellet weiszRef',
    'Exact analytical solutions for n = 0 and n = 1; Bischoff generalized modulus for n = 2.',
    { logAxes: ['thiele'], compare: true },
  )

  // 36. Weisz-Prater & Mears Transport Criteria
  fields([
    ['BiM', 'Mass Biot number (kc R/De)', 'Biₘ'],
    ['cWP', 'Weisz–Prater parameter', 'Cwp'],
    ['cMears', 'Mears criterion (ηφ²/Biₘ)', 'CM'],
    ['etaOverall', 'Overall effectiveness (1st order)', 'Ω'],
  ])
  model(
    'catalystCriteria',
    6,
    'Weisz–Prater & Mears Criteria',
    'Internal pore-diffusion and external film-transport diagnostic parameters.',
    { thiele: geom(0.05, 20, 60), BiM: geom(0.1, 1000, 40) },
    [1, 50],
    'cWP cMears etaOverall',
    (phi, bim) => {
      const eta = (3 * (phi / Math.tanh(phi) - 1)) / (phi * phi)
      const cwp = eta * phi * phi
      const cm = cwp / bim // rate per pellet volume at the bulk concentration × R / (kc CAb)
      const omega = eta / (1 + cwp / (3 * bim))
      return [cwp, cm, omega]
    },
    'weiszRef',
    'Internal diffusion negligible when Cwp = ηφ² ≪ 1. External film resistance negligible when Mears CM = ηφ²/Biₘ < 0.15/n (sphere of radius R).',
    { logAxes: ['thiele'] },
  )

  // 37. Reversible Equilibrium Conversion (van 't Hoff)
  fields([
    ['dHrxn', 'Reaction enthalpy', 'ΔHrxn°', 'kJ/mol'],
    ['keq', 'Equilibrium constant', 'K(T)'],
    ['xeAB', 'Equilibrium X (A ⇌ B)', 'Xe,1:1', '%'],
    ['xeA2B', 'Equilibrium X (A ⇌ 2B, 1 bar)', 'Xe,1:2', '%'],
  ])
  function eqConvCalc(tC, dhKJ, k298) {
    const T = tC + 273.15
    const K = k298 * exp((-dhKJ * 1000 / R_GAS) * (1 / T - 1 / 298.15))
    const xe11 = (100 * K) / (1 + K)
    // A <-> 2B at P = 1 bar: K = 4 X^2 / (1 - X^2) => X = sqrt(K / (4 + K))
    const xe12 = 100 * sqrt(K / (4 + K))
    return [K, xe11, xe12]
  }
  model(
    'eqConversion',
    6,
    'Equilibrium Conversion (van ’t Hoff)',
    'Temperature dependence of K(T) and reversible equilibrium conversion.',
    { T: span(25, 900, 90), dHrxn: span(-120, 120, 48) },
    [250, -50],
    'keq xeAB xeA2B',
    (t, dh) => eqConvCalc(t, dh, 10),
    'fogler prSrk',
    'Main table anchors K(298.15 K) = 10 with constant ΔHrxn°; adjust K(298.15 K) below. Pure A feed at 1 bar.',
  )
  supplements.eqConversion = (_, inputs, fmt) => ({
    label: 'Reference K at 298.15 K',
    initial: 10,
    compute: (k0) => {
      if (k0 <= 0) return 'Enter a positive equilibrium constant.'
      const [K, x1, x2] = eqConvCalc(inputs.T, inputs.dHrxn, k0)
      return `K(${fmt(inputs.T)} °C) = ${fmt(K)} · Xe (A ⇌ B) = ${fmt(x1)}% · Xe (A ⇌ 2B, 1 bar) = ${fmt(x2)}%`
    },
  })

  // 38. RTD Curves E(θ) for Tanks-in-Series & Axial Dispersion
  fields([
    ['thetaRTD', 'Dimensionless time', 'θ = t/τ'],
    ['eTank1', 'CSTR (N = 1)', 'E₁(θ)'],
    ['eTank2', 'Tanks in series (N = 2)', 'E₂(θ)'],
    ['eTank5', 'Tanks in series (N = 5)', 'E₅(θ)'],
    ['eTank10', 'Tanks in series (N = 10)', 'E₁₀(θ)'],
    ['eDisp10', 'Axial dispersion (Pe = 10)', 'Ed,10'],
    ['eDisp50', 'Axial dispersion (Pe = 50)', 'Ed,50'],
  ])
  model(
    'rtdCurves',
    6,
    'RTD Age Distribution E(θ)',
    'Dimensionless exit age distribution for Tanks-in-Series and Axial Dispersion.',
    { thetaRTD: span(0.02, 4, 99) },
    [0.8],
    'eTank1 eTank2 eTank5 eTank10 eDisp10 eDisp50',
    (th) => {
      const tankE = (n) => {
        let fact = 1
        for (let i = 2; i < n; i++) fact *= i
        return (n ** n * th ** (n - 1) * exp(-n * th)) / fact
      }
      const openDispE = (pe) => sqrt(pe / (4 * PI * th)) * exp((-pe * (1 - th) ** 2) / (4 * th))
      return [tankE(1), tankE(2), tankE(5), tankE(10), openDispE(10), openDispE(50)]
    },
    'fogler',
    'Tanks-in-series E(θ) = N(Nθ)ᴺ⁻¹ exp(−Nθ)/(N−1)!. Dispersion uses open–open boundary analytical profile.',
    { compare: true },
  )

  // =========================================================================
  // H. PROCESS CONTROL (Group 7)
  // =========================================================================

  // 39. FOPDT PID Tuning (Cohen-Coon, IMC/SIMC, ITAE, Ziegler-Nichols)
  fields([
    ['deadRatio', 'Dead-time / time constant', 'θ/τ'],
    ['kcCC', 'Cohen–Coon PID (KcK)', 'KcK,cc'],
    ['tiCC', 'Cohen–Coon (τI/τ)', 'τI/τ,cc'],
    ['tdCC', 'Cohen–Coon (τD/τ)', 'τD/τ,cc'],
    ['kcSIMC', 'SIMC PI (KcK, τc=θ)', 'KcK,s'],
    ['tiSIMC', 'SIMC (τI/τ)', 'τI/τ,s'],
    ['kcITAE', 'ITAE Load PID (KcK)', 'KcK,i'],
    ['kcZN', 'ZN Open-Loop PID (KcK)', 'KcK,zn'],
  ])
  function fopdtRules(r) {
    // Cohen-Coon PID
    const kcCC = (1 / r) * (4 / 3 + r / 4)
    const tiCC = (r * (32 + 6 * r)) / (13 + 8 * r)
    const tdCC = (4 * r) / (11 + 2 * r)
    // Skogestad SIMC PI with aggressive/standard tuning tau_c = theta: Kc*K = tau/(tau_c + theta) = 1/(2r), tau_I = min(tau, 4*(tau_c + theta)) = min(1, 8r)
    const kcSIMC = 1 / (2 * r)
    const tiSIMC = min(1, 8 * r)
    // ITAE Disturbance rejection PID (Seborg Table 12.2): Kc*K = 1.357*(theta/tau)^-0.947
    const kcITAE = 1.357 * r ** -0.947
    // Ziegler-Nichols Open-Loop PID: Kc*K = 1.2 * tau/theta
    const kcZN = 1.2 / r
    return [kcCC, tiCC, tdCC, kcSIMC, tiSIMC, kcITAE, kcZN]
  }
  model(
    'fopdtTuning',
    7,
    'FOPDT PID Tuning Rules',
    'Cohen–Coon, SIMC (IMC), ITAE and Ziegler–Nichols tuning from process θ/τ.',
    { deadRatio: geom(0.05, 2.0, 70) },
    [0.25],
    'kcCC tiCC tdCC kcSIMC tiSIMC kcITAE kcZN',
    fopdtRules,
    'seborg pid',
    'For FOPDT model G(s) = K exp(−θs)/(τs + 1). SIMC uses τc = θ. Multiply dimensionless KcK by 1/K and τI/τ, τD/τ by τ.',
    { logAxes: ['deadRatio'], compare: true },
  )
  supplements.fopdtTuning = (v, inputs, fmt) => ({
    label: 'Process steady gain K',
    initial: 1.5,
    compute: (K) => {
      if (K === 0) return 'Enter a nonzero process gain.'
      const r = inputs.deadRatio
      return `At K = ${fmt(K)} (τ = 1): Cohen–Coon Kc = ${fmt(v.kcCC / K)}, τI/τ = ${fmt(v.tiCC)}, τD/τ = ${fmt(v.tdCC)} · SIMC Kc = ${fmt(v.kcSIMC / K)}, τI/τ = ${fmt(v.tiSIMC)} · ITAE Kc = ${fmt(v.kcITAE / K)}`
    },
  })

  // 40. Bode Frequency Response
  fields([
    ['wTau', 'Dimensionless frequency', 'ωτ'],
    ['ar1', '1st-order magnitude', 'AR₁', 'dB'],
    ['ph1', '1st-order phase', 'φ₁', '°'],
    ['ar2u', '2nd-order (ζ=0.25)', 'AR₂u', 'dB'],
    ['ph2u', '2nd-order phase (ζ=0.25)', 'φ₂u', '°'],
    ['ar2d', '2nd-order (ζ=0.707)', 'AR₂d', 'dB'],
    ['phDelay', 'Dead time (θ=τ) phase', 'φθ', '°'],
  ])
  model(
    'bode',
    7,
    'Bode Frequency Response',
    'Amplitude ratio (dB) and phase lag (°) for 1st-order, 2nd-order and delay elements.',
    { wTau: geom(0.01, 100, 100) },
    [1],
    'ar1 ph1 ar2u ph2u ar2d phDelay',
    (w) => {
      const ar1 = -10 * log10(1 + w * w)
      const ph1 = (-atan(w) * 180) / PI
      const mag2 = (z) => -10 * log10((1 - w * w) ** 2 + (2 * z * w) ** 2)
      const ph2 = (z) => (-Math.atan2(2 * z * w, 1 - w * w) * 180) / PI
      return [ar1, ph1, mag2(0.25), ph2(0.25), mag2(0.70710678), (-w * 180) / PI]
    },
    'seborg control',
    'Normalized unity-gain elements: 1/(τs+1), 1/(τ²s²+2ζτs+1), and exp(−τs). Corner frequency at ωτ = 1.',
    { logAxes: ['wTau'], compare: true },
  )

  // 41. Expanded Laplace Transform Pairs (12 -> 22 pairs)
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
      ['tⁿ exp(−at)', 'n! / (s + a)ⁿ⁺¹'],
      ['1 − exp(−at)', 'a/[s(s + a)]'],
      ['(exp(−at) − exp(−bt))/(b − a)', '1/[(s + a)(s + b)]'],
      ['sin(ωt)', 'ω/(s² + ω²)'],
      ['cos(ωt)', 's/(s² + ω²)'],
      ['sinh(at)', 'a/(s² − a²)'],
      ['cosh(at)', 's/(s² − a²)'],
      ['exp(−at) sin(ωt)', 'ω/[(s + a)² + ω²]'],
      ['exp(−at) cos(ωt)', '(s + a)/[(s + a)² + ω²]'],
      ['Delayed impulse δ(t − θ)', 'exp(−θs)'],
      ['Delayed step u(t − θ)', 'exp(−θs)/s'],
      ['Delayed function f(t − θ)u(t − θ)', 'exp(−θs) F(s)'],
      ['1st-order step: 1 − exp(−t/τ)', '1/[s(τs + 1)]'],
      ['2nd-order step (ζ < 1)', '1/[s(τ²s² + 2ζτs + 1)]'],
      ['Derivative df/dt', 's F(s) − f(0⁻)'],
      ['Integral ∫₀ᵗ f(u) du', 'F(s)/s'],
    ],
    'laplace seborg',
    'Unilateral Laplace transforms for causal signals (t ≥ 0), nonnegative delay θ, and integer n ≥ 0.',
  )

  const hideTables = [
    'lowSteam',
    'midSteam',
    'highSteam',
    'powerSteam',
    'coldWater',
    'warmWater',
    'hotWater',
    'drying80',
    'drying101',
    'drying120',
    'order0',
    'order05',
    'order1',
    'order2',
    'order3',
  ]

  root.v3 = {
    defs,
    labels,
    refs,
    hideTables,
    logAxes,
    if97: { if97Psat, if97Tsat, if97Region1, if97Region2, if97Region3, if97Sat, if97SinglePhase, if97Viscosity },
  }
  root.v3Supplements = supplements
})(globalThis)
