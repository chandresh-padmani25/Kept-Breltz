"""Bundle src/ + data/config.json + data/platform.json into one self-contained index.html (offline, no server)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = root / "src"
cfg = json.loads((root / "data" / "config.json").read_text(encoding="utf-8"))
cfg["platform"] = json.loads((root / "data" / "platform.json").read_text(encoding="utf-8"))
css = (src / "styles.css").read_text(encoding="utf-8")
js = "\n".join((src / f).read_text(encoding="utf-8") for f in ["engine.js", "core.js", "domain.js", "app.js", "pages.js", "platform.js"])
p = cfg["product"]
html = f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f5f5f7"><title>{p['name']} — {p['client']}</title>
<meta name="description" content="{p['tagline']}">
<style>{css}</style></head>
<body><noscript>Please enable JavaScript to use {p['name']}.</noscript>
<script>const KEPT_CONFIG={json.dumps(cfg, ensure_ascii=False)};</script>
<script>{js}</script>
</body></html>"""
for out in [root / "index.html", root / "dist" / "index.html"]:
    out.parent.mkdir(exist_ok=True)
    out.write_text(html, encoding="utf-8")
print("built", len(html), "bytes")
