"""Make a portable HTML and an English source archive next to the repository."""
import base64
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]


def read(path):
    return (root / path).read_text(encoding="utf-8")


html = read("index.html")
scripts = re.findall(r'<script defer src="([^"]+)"></script>', html)
assert scripts == [
    "data/core.js",
    "data/manifest.js",
    "js/models.js",
    "js/v3.js",
    "js/engine.js",
    "js/catalog.js",
    "js/release.js",
    "js/app.js",
    "js/chart.js",
]
chunk_scripts = [f.relative_to(root).as_posix() for f in sorted((root / "data/chunks").glob("g*.js"))]
bundle_scripts = ["data/core.js", "data/manifest.js", *chunk_scripts, *scripts[2:]]
html = re.sub(r'<script defer src="[^"]+"></script>', "", html)
html = html.replace('<link rel="manifest" href="manifest.webmanifest" />\n', "")
html = html.replace('<link rel="apple-touch-icon" href="assets/apple-touch-icon.png" />\n', "")
styles = read("css/styles.css").replace("../assets/", "assets/")
html = html.replace('<link rel="stylesheet" href="css/styles.css" />', "<style>" + styles + "</style>")
html = html.replace('href="./index.html"', 'href="./ChemTables-v3.html"')
notices = "\n".join(f.read_text(encoding="utf8") for f in sorted((root / "assets/licenses").glob("*.txt")))
end = "<!-- " + notices.replace("--", "—") + " -->\n" + "".join(
    "<script>\n" + read(p) + "\n</script>\n" for p in bundle_scripts
)
html = html.replace("</body>", end + "</body>")
mimes = {".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2"}
subject_images = [f.relative_to(root).as_posix() for f in sorted((root / "assets/subjects").glob("*.webp"))]
for asset in ["assets/mark.svg", "assets/vessel.svg", "assets/files/inter-latin-wght-normal.woff2", *subject_images]:
    src = base64.b64encode((root / asset).read_bytes()).decode("ascii")
    html = html.replace(asset, "data:" + mimes[Path(asset).suffix] + ";base64," + src)
(root.parent / "ChemTables-v3.html").write_text(html, encoding="utf-8")

with ZipFile(root.parent / "ChemTables-v3-source.zip", "w", ZIP_DEFLATED) as z:
    for folder in ["assets", "css", "data", "js", "tools", "tests", "docs", ".github"]:
        for f in (root / folder).rglob("*"):
            if f.is_file() and "__pycache__" not in f.parts:
                z.write(f, "ChemTables/" + f.relative_to(root).as_posix())
    for name in [
        "index.html",
        "manifest.webmanifest",
        "service-worker.js",
        "LICENSE",
        "README.md",
        "README.fa.md",
        "CHANGELOG.md",
        ".gitignore",
    ]:
        z.write(root / name, "ChemTables/" + name)
