import base64, os, re, pathlib

ROOT = pathlib.Path("/workspace/work/chaseohyeok-galaxy")
html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "style.css").read_text(encoding="utf-8")
js = (ROOT / "app.js").read_text(encoding="utf-8")

def data_uri(path: pathlib.Path, mime: str) -> str:
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()

assets = {
    "assets/wallpaper-night.jpg": ("image/jpeg", data_uri(ROOT / "assets/wallpaper-night.jpg", "image/jpeg")),
    "assets/photo-day.jpg": ("image/jpeg", data_uri(ROOT / "assets/photo-day.jpg", "image/jpeg")),
    "assets/profile.png": ("image/png", data_uri(ROOT / "assets/profile.png", "image/png")),
}

for k, (_, uri) in assets.items():
    css = css.replace(f'url("{k}")', f"url('{uri}')")
    html = html.replace(f'src="{k}"', f'src="{uri}"')
    js = js.replace(f"'{k}'", f"'{uri}'")
    js = js.replace(f'"{k}"', f"'{uri}'")

html = html.replace('<link rel="stylesheet" href="style.css">', f"<style>\n{css}\n</style>")
html = html.replace('<script src="app.js"></script>', f"<script>\n{js}\n</script>")
html = html.replace('<meta property="og:image" content="assets/profile.png">', "")

out = ROOT / "standalone" / "chaseohyeok-galaxy.html"
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding="utf-8")
print("written", out, round(out.stat().st_size / 1024), "KB")
