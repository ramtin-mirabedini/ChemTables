"""Split grids.js + grids_v3.js into data/core.js, data/manifest.js, and data/chunks/g0..g6.js.

Discards:
- 4 overwritten duplicates (heisler, energy, massCenter, massEnergy from old grids.js)
- 12 Steam/Water grids replaced by direct IAPWS-IF97 in js/v3.js
- 7 VLE grids replaced by direct Antoine/NRTL/Margules/Raoult in js/v3.js
"""
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
CHUNKS = DATA / "chunks"

# Direct analytical models now defined in js/v3.js (zero static JSON needed)
DIRECT_STEAM = {
    "steam",
    "steamP",
    "super",
    "compressed",
    "wet",
    "lowSteam",
    "midSteam",
    "highSteam",
    "powerSteam",
    "coldWater",
    "warmWater",
    "hotWater",
}
DIRECT_VLE = {
    "vle",
    "xy",
    "ethanolVLE",
    "methanolVLE",
    "acetoneVLE",
    "hexaneVLE",
    "acetoneChloroformVLE",
}
DROP_KEYS = DIRECT_STEAM | DIRECT_VLE

# Small cross-referenced tables & categorical datasets kept in data/core.js
CORE_SMALL = {"water", "solvents", "liquids"}


def load_js_object(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    start = text.index("{")
    end = text.rindex("}") + 1
    return json.loads(text[start:end])


def get_table_groups() -> dict:
    js = r"""
    const fs = require('fs');
    const path = require('path');
    require('./js/engine.js');
    const cat = new Function(
      'grids', 'library', 'v3',
      ['catalog.js', 'release.js'].map(x => fs.readFileSync(path.join('js', x), 'utf8')).join('\n')
      + '\nreturn { tables }'
    )(globalThis.grids, globalThis.library, globalThis.v3);
    const groups = {};
    for (const [id, t] of Object.entries(cat.tables)) groups[id] = t.group;
    console.log(JSON.stringify(groups));
    """
    out = subprocess.check_output(["node", "-e", js], cwd=ROOT, text=True, encoding="utf-8")
    return json.loads(out)


def main():
    base = load_js_object(DATA / "grids.js")
    v3 = load_js_object(DATA / "grids_v3.js")
    groups = get_table_groups()

    # Merge grids_v3 on top of grids (automatically discards 4 overwritten duplicates)
    merged = {**base, **v3}
    kept = {k: v for k, v in merged.items() if k not in DROP_KEYS}

    core = {}
    chunks = {}
    manifest = {}

    for k, v in kept.items():
        if v.get("categories") or k in CORE_SMALL:
            core[k] = v
            continue
        base_id = k[:-1] if k.endswith("P") and k not in groups and k[:-1] in groups else k
        grp = groups[base_id]
        cname = f"g{grp}"
        chunks.setdefault(cname, {})[k] = v
        manifest[k] = {"chunk": cname, "plot": v["cols"][0], "cols": v["cols"]}

    CHUNKS.mkdir(parents=True, exist_ok=True)
    for old in CHUNKS.glob("g*.js"):
        old.unlink()

    core_text = "globalThis.grids=" + json.dumps(core, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (DATA / "core.js").write_text(core_text, encoding="utf-8")

    manifest_text = (
        "globalThis.gridManifest=" + json.dumps(manifest, ensure_ascii=False, separators=(",", ":")) + ";\n"
    )
    (DATA / "manifest.js").write_text(manifest_text, encoding="utf-8")

    total_chunks = 0
    print(f"core.js: {len(core)} grids, {len(core_text.encode('utf-8')) / 1024:.1f} KB")
    print(f"manifest.js: {len(manifest)} entries, {len(manifest_text.encode('utf-8')) / 1024:.1f} KB")
    for cname in sorted(chunks):
        text = "Object.assign(globalThis.grids," + json.dumps(chunks[cname], ensure_ascii=False, separators=(",", ":")) + ");\n"
        (CHUNKS / f"{cname}.js").write_text(text, encoding="utf-8")
        kb = len(text.encode("utf-8")) / 1024
        total_chunks += kb
        print(f"chunks/{cname}.js: {len(chunks[cname])} grids, {kb:.1f} KB ({', '.join(chunks[cname].keys())})")

    core_kb = len(core_text.encode("utf-8")) / 1024
    man_kb = len(manifest_text.encode("utf-8")) / 1024
    print(f"TOTAL data: {core_kb + man_kb + total_chunks:.1f} KB (dropped {len(DROP_KEYS)} direct + 4 overwritten duplicates)")


if __name__ == "__main__":
    main()
