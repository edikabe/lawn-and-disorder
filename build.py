"""Generate offline builds with Python 3 and no third-party packages."""
from pathlib import Path
from base64 import b64encode

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


font = b64encode((ROOT / "assets/Jersey10-Regular.ttf").read_bytes()).decode()
css = read("src/style.css").replace("FONTDATA", font)
page = read("src/page.html").replace("/* STYLE */", css)
page = page.replace("/* GAME */", "\n".join(read(f"src/{name}.js") for name in ("bonuses", "cats", "robot", "game")))
page += "<!--\n" + read("assets/OFL.txt") + "-->\n"
(ROOT / "index.html").write_text(page, encoding="utf-8")
debug = page.replace('<html lang="fr">', '<html lang="fr" data-debug>')
assert debug != page
(ROOT / "debug.html").write_text(debug, encoding="utf-8")
