"""Auto-generate api/catalog.min.json, api/ref/*.json, and llms.txt from the single live ChemTables catalog."""
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VERSION = "3.4.0"
BASE_URL = "https://ramtin-mirabedini.github.io/ChemTables/"


def extract_catalog():
    js = r"""
    const fs = require('fs');
    const c = require('./js/engine.js');
    c.loadAllChunks();
    const cat = new Function(
      'grids', 'library', 'v3',
      ['catalog.js', 'release.js'].map(x => fs.readFileSync('js/' + x, 'utf8')).join('\n')
      + '\nreturn { tables, fields, subjects, sources }'
    )(globalThis.grids, globalThis.library, globalThis.v3);
    const sig = (v, n = 6) => (typeof v === 'number' && Number.isFinite(v) ? (v === 0 ? 0 : Number(v.toPrecision(n))) : v);
    const fieldTuple = (k) => {
      const f = cat.fields[k] || [k, k, '–'];
      return [k, f[1], f[2]];
    };
    const sourceStr = (t) => (t.refs || []).map((r) => cat.sources[r]?.[0]).filter(Boolean).join('; ');
    const subjects = cat.subjects.map(([title]) => title);
    const tools = [];
    const categoricalRefs = [];
    for (const t of Object.values(cat.tables)) {
      if (t.hidden) continue;
      const g = globalThis.grids[t.id];
      const m = globalThis.gridManifest?.[t.id];
      const inputs = Object.entries(g.axes).map(([k, ax]) => {
        const f = cat.fields[k] || [k, k, '–'];
        if (g.categories) return [k, g.categories.length];
        return [k, f[1], f[2], ax[0], ax.at(-1)];
      });
      const out = g.cols.map(fieldTuple);
      tools.push({
        id: t.id,
        t: t.title,
        g: t.group,
        m: g.evaluate ? 'd' : g.categories ? 'c' : 'g',
        ch: m?.chunk || (g.evaluate ? null : 'core'),
        in: inputs,
        out,
        r: t.refs || [],
      });
      if (g.categories) {
        const rows = {};
        for (let i = 0; i < g.categories.length; i++) {
          rows[g.categories[i]] = g.rows[i].map((v) => sig(v, 7));
        }
        categoricalRefs.push({
          id: t.id,
          title: t.title,
          source: sourceStr(t),
          cols: out,
          rows,
        });
      }
    }

    const sample1D = (id, key, pts, n = 6) => {
      const g = globalThis.grids[id];
      const rows = pts.map((val) => {
        const res = c.lookup(id, { [key]: val }).values;
        return [val, ...g.cols.map((k) => sig(res[k], n))];
      });
      return {
        cols: [fieldTuple(key), ...g.cols.map(fieldTuple)],
        rows,
      };
    };

    const steamT = [0.01, 5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150, 160, 175, 200, 225, 250, 275, 300, 325, 350, 360, 370];
    const steamP = [1, 5, 10, 20, 50, 75, 100, 101.325, 150, 200, 300, 400, 500, 750, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000];
    const waterT = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99];
    const airT = [-50, -25, 0, 10, 20, 25, 30, 40, 50, 60, 80, 100, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500];
    const r134aT = [-50, -45, -40, -35, -30, -25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95];
    const vleX = Array.from({ length: 21 }, (_, i) => i * 5);

    const vleSystems = {};
    for (const id of ['ethanolVLE', 'methanolVLE', 'acetoneVLE', 'acetoneChloroformVLE']) {
      const t = cat.tables[id];
      const rows = vleX.map((xi) => {
        const res = c.lookup(id, { xi }).values;
        return [xi, sig(res.T, 5), sig(res.yi, 5), sig(res.g1, 5), sig(res.g2, 5)];
      });
      vleSystems[id] = {
        title: t.title,
        url: '?t=' + id,
        source: sourceStr(t),
        cols: [['xi', 'x1', 'mol%'], ['T', 'T', '°C'], ['yi', 'y1', 'mol%'], ['g1', 'γ1', '–'], ['g2', 'γ2', '–']],
        rows,
      };
    }

    const numericRefs = [
      {
        id: 'steam-sat',
        title: 'Saturated Water & Steam (IAPWS-IF97)',
        source: 'IAPWS-IF97 (Wagner et al., 2000)',
        url: '?t=steam',
        rowCount: steamT.length + steamP.length,
        data: {
          by_T: sample1D('steam', 'T', steamT, 6),
          by_P: sample1D('steamP', 'P', steamP, 6),
        },
      },
      {
        id: 'water-liquid',
        title: cat.tables.water.title,
        source: sourceStr(cat.tables.water),
        url: '?t=water',
        rowCount: waterT.length,
        data: sample1D('water', 'T', waterT, 6),
      },
      {
        id: 'air',
        title: cat.tables.air.title,
        source: sourceStr(cat.tables.air),
        url: '?t=air',
        rowCount: airT.length,
        data: sample1D('air', 'T', airT, 6),
      },
      {
        id: 'r134a-sat',
        title: cat.tables.r134a.title,
        source: sourceStr(cat.tables.r134a),
        url: '?t=r134a',
        rowCount: r134aT.length,
        data: sample1D('r134a', 'T', r134aT, 6),
      },
      {
        id: 'vle-binaries',
        title: 'Binary Vapor–Liquid Equilibrium (101.325 kPa)',
        source: 'ChemSep NRTL; Poling/NIST Antoine & Margules',
        url: '?t=ethanolVLE',
        rowCount: vleX.length * 4,
        data: { systems: vleSystems },
      },
    ];

    const refs = {};
    for (const [k, v] of Object.entries(cat.sources)) refs[k] = v[0];
    console.log(JSON.stringify({ subjects, refs, tools, categoricalRefs, numericRefs }));
    """
    out = subprocess.check_output(["node", "-e", js], cwd=ROOT, text=True, encoding="utf-8")
    return json.loads(out)


def fmt_kb(nbytes: int) -> str:
    return f"{nbytes / 1024:.1f} KB"


def main():
    data = extract_catalog()
    subjects = data["subjects"]
    tools = data["tools"]
    used_refs = {rk for t in tools for rk in t["r"]}
    refs = {k: v for k, v in data["refs"].items() if k in used_refs}
    tools.sort(key=lambda x: (x["g"], x["id"]))

    api_dir = ROOT / "api"
    api_dir.mkdir(parents=True, exist_ok=True)
    catalog_obj = {
        "version": VERSION,
        "base_url": BASE_URL,
        "tool_count": len(tools),
        "schema": {
            "m": "d=direct, g=grid, c=category",
            "in": "[key,sym,unit,min,max] or [key,count]",
            "out": "[key,sym,unit]",
            "url": "base_url + '?t=' + id",
        },
        "subjects": subjects,
        "refs": refs,
        "tools": tools,
    }
    cat_path = api_dir / "catalog.min.json"
    cat_text = json.dumps(catalog_obj, ensure_ascii=False, separators=(",", ":"))
    cat_path.write_text(cat_text, encoding="utf-8")

    # Build static zero-account per-dataset reference JSON exports for web chatbots
    ref_dir = api_dir / "ref"
    ref_dir.mkdir(parents=True, exist_ok=True)
    for old_file in ref_dir.glob("*.json"):
        old_file.unlink()

    ref_entries = []
    size_by_id = {}

    for item in data["categoricalRefs"]:
        rid = item["id"]
        payload = {
            "id": rid,
            "title": item["title"],
            "kind": "categorical",
            "url": f"{BASE_URL}?t={rid}",
            "source": item["source"],
            "cols": item["cols"],
            "rows": item["rows"],
        }
        text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        out_path = ref_dir / f"{rid}.json"
        out_path.write_text(text, encoding="utf-8")
        nbytes = len(text.encode("utf-8"))
        size_by_id[rid] = nbytes
        ref_entries.append({
            "id": rid,
            "file": f"{rid}.json",
            "title": item["title"],
            "kind": "categorical",
            "rows": len(item["rows"]),
            "bytes": nbytes,
        })

    for item in data["numericRefs"]:
        rid = item["id"]
        payload = {
            "id": rid,
            "title": item["title"],
            "kind": "numeric",
            "url": f"{BASE_URL}{item['url']}",
            "source": item["source"],
            **item["data"],
        }
        if rid == "vle-binaries":
            for sys_obj in payload["systems"].values():
                sys_obj["url"] = f"{BASE_URL}{sys_obj['url']}"
        text = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        out_path = ref_dir / f"{rid}.json"
        out_path.write_text(text, encoding="utf-8")
        nbytes = len(text.encode("utf-8"))
        size_by_id[rid] = nbytes
        ref_entries.append({
            "id": rid,
            "file": f"{rid}.json",
            "title": item["title"],
            "kind": "numeric",
            "rows": item["rowCount"],
            "bytes": nbytes,
        })

    ref_entries.sort(key=lambda x: x["id"])
    ref_index = {
        "version": VERSION,
        "base_url": f"{BASE_URL}api/ref/",
        "count": len(ref_entries),
        "files": ref_entries,
    }
    ref_index_text = json.dumps(ref_index, ensure_ascii=False, separators=(",", ":"))
    (ref_dir / "index.json").write_text(ref_index_text, encoding="utf-8")

    # Build subject summary table for llms.txt
    subj_lines = []
    for i, title in enumerate(subjects):
        st = [t["id"] for t in tools if t["g"] == i]
        sample = ", ".join(f"`{x}`" for x in st[:5])
        subj_lines.append(f"| {title} | {len(st)} | {sample} |")

    featured_refs = [
        ("steam-sat", "Saturated water & steam by `T` and `P` (IAPWS-IF97)"),
        ("critical", "Critical properties for 131 species"),
        ("antoine", "Antoine vapor-pressure constants for 82 species"),
        ("poling", "Ideal-gas `Cp/R` polynomials for 82 species"),
        ("water-liquid", "Liquid water thermophysical properties (1–99 °C)"),
        ("air", "Dry air properties (−50 to 500 °C)"),
        ("r134a-sat", "Saturated R134a properties (−50 to 95 °C)"),
        ("vle-binaries", "Binary VLE & activity coefficients (4 systems, 101.325 kPa)"),
        ("rohsenow", "Rohsenow pool-boiling `Csf` & `n` constants"),
        ("packing", "Random & structured tower packing factors"),
    ]
    ref_lines = [
        f"- [api/ref/{rid}.json]({BASE_URL}api/ref/{rid}.json) ({fmt_kb(size_by_id[rid])}): {desc}."
        for rid, desc in featured_refs
    ]
    max_ref_kb = max(e["bytes"] for e in ref_entries) / 1024
    min_ref_kb = min(e["bytes"] for e in ref_entries) / 1024
    total_ref_kb = sum(e["bytes"] for e in ref_entries) / 1024

    llms_text = "\n".join(
        [
            "# ChemTables",
            "",
            f"> Offline-first open-source chemical engineering reference PWA (`v{VERSION}`) unifying {len(tools)} verified tables, equations of state, correlations, inverse lookups, batch Excel/CSV, and charts across {len(subjects)} core subjects.",
            "",
            f"- Live Web App: {BASE_URL}",
            "- Repository: https://github.com/ramtin-mirabedini/ChemTables",
            "- License: MIT",
            "- Primary Standards: IAPWS-IF97 (Regions 1–4 + B23), IAPWS-2008 viscosity, IAPWS R1-76 surface tension, CoolProp 8.1.0, NIST Chemistry WebBook, ISO 5167-4, ChemSep NRTL, Sander (2023) Henry constants, Poling/DIPPR, Smith–Van Ness, Incropera & DeWitt, Perry's, Fogler, Seborg.",
            "",
            "## Machine-Readable Discovery (Ultra-Low Token)",
            "",
            "Instead of scraping HTML or loading large data chunks, inspect the compact index first:",
            "",
            f"- [api/catalog.min.json]({BASE_URL}api/catalog.min.json): Compact JSON schema for all {len(tools)} tools (IDs, inputs, SI units, valid bounds, outputs, source citations, chunk names, permalink templates).",
            f"- [data/manifest.js]({BASE_URL}data/manifest.js): Maps lazy-loaded numeric grid IDs to subject chunks (`g0`–`g6`).",
            f"- [data/core.js]({BASE_URL}data/core.js): Categorical reference catalogs (131 critical points, 82 Antoine/Poling Cp sets, ChemSep NRTL, pipe schedules, packings) plus small cross-referenced tables.",
            f"- [docs/VALIDATION.md]({BASE_URL}docs/VALIDATION.md): Verification benchmarks and off-grid interpolation checks.",
            "",
            "## Direct Static JSON Reference Tables (Web Chatbots · Zero-Account)",
            "",
            f"Web-only chatbots can fetch a single compact static JSON file directly (`{min_ref_kb:.1f}–{max_ref_kb:.1f} KB` each) instead of reading the app or multi-MB chunks:",
            "",
            f"- [api/ref/index.json]({BASE_URL}api/ref/index.json): Directory of all {len(ref_entries)} static reference JSON tables ({total_ref_kb:.1f} KB total).",
            *ref_lines,
            "",
            "## Headless Node Engine (Zero DOM, Near-Zero Tokens)",
            "",
            "If running locally inside the repository, invoke `js/engine.js` directly instead of reading raw data files:",
            "",
            "```js",
            "const chem = require('./js/engine.js')",
            "",
            "// 1. Search tools across all 8 subjects",
            "chem.search('steam', { limit: 5 })",
            "",
            "// 2. Exact IAPWS-IF97 evaluation (supports unitMap & 'pchip' mode)",
            "chem.compute('waterSteam', { T: 250, P: 3000 })",
            "chem.compute('waterSteam', { T: 482, P: 30 }, { unitMap: { T: '°F', P: 'bar' } })",
            "",
            "// 3. Inverse lookup (e.g., T from h at P = 502.5 kPa)",
            "chem.inverseQuery('super', 'T', 'h', 3090.36, { P: 502.5 })",
            "```",
            "",
            "Note: `steam` and `r134a` also accept pressure-axis variants `steamP` and `r134aP` (`?t=steam&p=1`).",
            "",
            "## Subject Coverage",
            "",
            "| Subject | Tools | Key Tool IDs |",
            "| --- | ---: | --- |",
            *subj_lines,
            "",
        ]
    )
    llms_path = ROOT / "llms.txt"
    llms_path.write_text(llms_text, encoding="utf-8")

    print(f"api/catalog.min.json: {len(tools)} tools, {fmt_kb(len(cat_text.encode('utf-8')))}")
    print(f"api/ref/: {len(ref_entries)} datasets + index.json, max {max_ref_kb:.1f} KB, total {total_ref_kb:.1f} KB")
    print(f"llms.txt: {len(llms_text.encode('utf-8')) / 1024:.2f} KB")


if __name__ == "__main__":
    main()
