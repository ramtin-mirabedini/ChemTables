"""Auto-generate api/catalog.min.json and llms.txt from the single live ChemTables catalog."""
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
    const subjects = cat.subjects.map(([title]) => title);
    const tools = [];
    for (const t of Object.values(cat.tables)) {
      if (t.hidden) continue;
      const g = globalThis.grids[t.id];
      const m = globalThis.gridManifest?.[t.id];
      const inputs = Object.entries(g.axes).map(([k, ax]) => {
        const f = cat.fields[k] || [k, k, '–'];
        if (g.categories) return [k, g.categories.length];
        return [k, f[1], f[2], ax[0], ax.at(-1)];
      });
      const out = g.cols.map((k) => {
        const f = cat.fields[k] || [k, k, '–'];
        return [k, f[1], f[2]];
      });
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
    }
    const refs = {};
    for (const [k, v] of Object.entries(cat.sources)) refs[k] = v[0];
    console.log(JSON.stringify({ subjects, refs, tools }));
    """
    out = subprocess.check_output(["node", "-e", js], cwd=ROOT, text=True, encoding="utf-8")
    return json.loads(out)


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

    # Build subject summary table for llms.txt
    subj_lines = []
    for i, title in enumerate(subjects):
        st = [t["id"] for t in tools if t["g"] == i]
        sample = ", ".join(f"`{x}`" for x in st[:5])
        subj_lines.append(f"| {title} | {len(st)} | {sample} |")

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

    print(f"api/catalog.min.json: {len(tools)} tools, {len(cat_text.encode('utf-8')) / 1024:.1f} KB")
    print(f"llms.txt: {len(llms_text.encode('utf-8')) / 1024:.2f} KB")


if __name__ == "__main__":
    main()
