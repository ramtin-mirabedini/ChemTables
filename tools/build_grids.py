"""Reproducible ChemTables data pipeline orchestrator.

Usage:
  python tools/build_grids.py --v3-only   # Rebuild v3 chunks, AI index & standalone HTML (needs numpy/scipy/node)
  python tools/build_grids.py --ai-only   # Regenerate api/catalog.min.json & llms.txt
  python tools/build_grids.py --full      # Full rebuild from CoolProp/chemicals/thermo/fluids/ht
"""
import argparse
import importlib.util
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / "tools"
FULL_PKGS = ["CoolProp", "chemicals", "thermo", "fluids", "ht", "scipy", "numpy"]


def run(script_name: str):
    path = TOOLS / script_name
    print(f"--> Running {script_name} ...")
    subprocess.run([sys.executable, str(path)], cwd=ROOT, check=True)


def main():
    parser = argparse.ArgumentParser(description="ChemTables reproducible data build pipeline")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--v3-only", action="store_true", help="Rebuild v3 grids into chunks, AI index & package")
    group.add_argument("--ai-only", action="store_true", help="Regenerate api/catalog.min.json & llms.txt")
    group.add_argument("--full", action="store_true", help="Full rebuild from pinned CoolProp/ChEDL packages")
    args = parser.parse_args()

    if args.ai_only:
        run("build_ai_index.py")
        return

    if args.full:
        missing = [p for p in FULL_PKGS if importlib.util.find_spec(p) is None]
        if missing:
            raise SystemExit(
                f"Missing required packages for --full rebuild: {', '.join(missing)}. "
                "Install tools/requirements-data.txt in a dedicated virtualenv."
            )
        run("build.py")
        run("expand.py")
        run("split_chunks.py")

    run("build_v3.py")
    run("build_ai_index.py")
    run("package.py")
    print("Pipeline complete.")


if __name__ == "__main__":
    main()
