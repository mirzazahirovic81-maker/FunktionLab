"""Static acceptance checks for the exact GitHub Pages artifact."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
import re
import subprocess
import shutil
import sys

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
sys.path.insert(0, str(ROOT))
from build_public import DEMO_PAGES, REDIRECTS

class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.refs = []
        self.ids = Counter()
        self.scripts = []
        self.styles = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids[a["id"]] += 1
        for key in ("src", "href"):
            if a.get(key):
                self.refs.append(a[key])
        if tag == "script":
            self.scripts.append(a)
        if tag == "style":
            self.styles.append(a)
    handle_startendtag = handle_starttag

pages = [*DIST.glob("*.html")]
assert (DIST / "index.html").is_file()
assert (DIST / ".nojekyll").is_file()
assert not (DIST / "Backend").exists()
assert not (DIST / "src").exists()
assert not (DIST / "tests").exists()
assert not (DIST / "test-gemensam").exists()
assert not (DIST / "verktygslada-template.html").exists()
assert not list(DIST.rglob("fl-soffa-*"))
assert not list(DIST.rglob("*.py"))
assert not list(DIST.rglob(".DS_Store"))
for p in pages:
    doc = Page()
    doc.feed(p.read_text(encoding="utf-8"))
    for ref in doc.refs:
        if ref.startswith(("#", "data:", "javascript:", "mailto:", "tel:", "blob:", "//")):
            continue
        u = urlsplit(ref)
        if u.scheme or not u.path:
            continue
        target = (DIST / u.path.lstrip("/")) if u.path.startswith("/") else p.parent / u.path
        assert target.exists(), (p.name, ref)
for p in DEMO_PAGES:
    assert (DIST / p).read_bytes() == (ROOT / p).read_bytes(), p
for name, anchor in REDIRECTS.items():
    text = (DIST / name).read_text(encoding="utf-8")
    assert "noindex,follow" in text and "index.html" + anchor in text, name
source = (ROOT / "index.html").read_text(encoding="utf-8")
public = (DIST / "index.html").read_text(encoding="utf-8")
assert len(public.encode()) < 350_000, "Huvudfilen har vuxit oväntat"
for forbidden in ("flSofaImages", "soffkonfigurator", "fl-config", "FL_INCLUDE"):
    assert forbidden not in source and forbidden not in public
for file in sorted((ROOT / "verktyg").glob("*/meta.json")):
    meta = json.loads(file.read_text(encoding="utf-8"))
    assert f'id="{meta["id"]}-view"' in public, meta["id"]
assert len(list((ROOT / "verktyg").glob("*/meta.json"))) == 12
# Exact executable inline script contents must survive packaging in the same order.
pattern = re.compile(r"<script\b([^>]*)>(.*?)</script\s*>", re.I | re.S)
expected = [m[2] for m in pattern.finditer(source) if m[2].strip() and not re.search(r"\bsrc\s*=", m[1], re.I)]
actual = []
for m in pattern.finditer(public):
    hit = re.search(r'src="(assets/generated/js/[^"]+)"', m[1])
    if hit:
        actual.append((DIST / hit[1]).read_text(encoding="utf-8"))
    elif m[2].strip() and not re.search(r"\bsrc\s*=", m[1], re.I):
        actual.append(m[2])
assert expected == actual, "JS order/content changed"
assert "Admin (test)" not in (DIST / "demomaleri.html").read_text(encoding="utf-8")
for file in DIST.rglob("*.css"):
    for match in re.finditer(r"url\(([^)]*)\)", file.read_text(encoding="utf-8"), re.I):
        ref = match[1].strip().strip('"\'')
        if not ref or ref.startswith(("#", "data:", "http:", "https:", "//", "blob:")):
            continue
        path = urlsplit(ref).path
        target = (DIST / path.lstrip("/")) if path.startswith("/") else file.parent / path
        assert target.exists(), (str(file), ref)
if shutil.which("node"):
    for script in (DIST / "assets/generated/js").glob("*.js"):
        subprocess.run(["node", "--check", str(script)], check=True)

print(f"PASS: {len(pages)} public pages, 12 tools, asset references, redirects, source isolation and script order.")
