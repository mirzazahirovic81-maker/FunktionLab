"""Build a minimal deployment directory. Never upload the repository root."""
from pathlib import Path
import html as html_lib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
DEMO_PAGES = (
    "demomaleri.html", "demovvs.html",
    "040_Maleri_priskalkylator_ljusbla.html",
    "AB_Carlens_Maleri_Offertassistent.html",
    "LH_Maleri_priskalkylator.html",
    "Premium_Maleri_Offertassistent.html",
    "SAM_Maleri_priskalkylator.html",
    "Sanda_priskalkylator.html",
    "Schoons_Maleri_priskalkylator.html",
)
# Old bookmarked URLs must not serve old content, but should still lead somewhere useful.
REDIRECTS = {
    "template.html": "#hem",
    "om.html": "#information",
    "hugo.html": "#verktyg",
    "nora.html": "#verktyg",
    "konto.html": "#verktyg",
    "inkopsanalys.html": "#verktyg",
    "investeringsanalys.html": "#invest",
    "offertjamforelse.html": "#offert",
    "inkopsanalys-verktyg.html": "#aterbruk",
    "investeringsanalys-verktyg.html": "#invest",
    "offertjamforelse-verktyg.html": "#offert",
}
BLOCK = re.compile(r"<(style|script)\b([^>]*)>(.*?)</\1\s*>", re.I | re.S)
ASSET = re.compile(r"(?<![\w/])assets/[a-zA-Z0-9_./-]+\.(?:css|js|webp|png|jpe?g|svg|ico|woff2?|gif|avif)(?![\w.])", re.I)

def slug(attrs, fallback):
    m = re.search(r'\bid=["\x27]([^"\x27]+)', attrs)
    return re.sub(r"[^a-z0-9-]+", "-", m[1].lower()).strip("-") if m else fallback

def make_redirect(fragment):
    target = "index.html" + fragment
    return (
        '<!doctype html>\n<html lang="sv"><head><meta charset="utf-8">'
        '<meta name="viewport" content="width=device-width,initial-scale=1">'
        '<meta name="robots" content="noindex,follow">'
        f'<meta http-equiv="refresh" content="0;url={html_lib.escape(target, quote=True)}">'
        '<title>FunktionLab</title></head><body>'
        f'<p>Sidan har flyttats. <a href="{html_lib.escape(target, quote=True)}">'
        'Fortsätt till FunktionLab</a>.</p></body></html>\n'
    )

def externalize(page, output):
    """Keep synchronous script order and DOM placement. Combine only adjacent inline CSS."""
    parts, last, css_count, js_count = [], 0, 0, 0
    matches = list(BLOCK.finditer(page))
    i = 0
    while i < len(matches):
        m = matches[i]
        kind, attrs, body = m[1].lower(), m[2], m[3]
        parts.append(page[last:m.start()])
        if kind == "style" and body.strip() and not re.search(r"\b(?:media|nonce|type)\s*=", attrs, re.I):
            group = [m]
            while i + len(group) < len(matches):
                nxt = matches[i + len(group)]
                gap = page[group[-1].end():nxt.start()]
                if (nxt[1].lower() != "style" or not nxt[3].strip()
                    or re.search(r"\b(?:media|nonce|type)\s*=", nxt[2], re.I)
                    or re.sub(r"<!--.*?-->", "", gap, flags=re.S).strip()):
                    break
                group.append(nxt)
            css_count += 1
            rel = f"assets/generated/css/{css_count:02d}-{slug(attrs, 'site')}.css"
            css = "\n".join(f"/* {slug(x[2], 'layout')} */\n{x[3]}" for x in group)
            def fix_url(match):
                url = match[1].strip().strip('"\x27')
                if url.startswith(("#", "/", "data:", "http:", "https:", "blob:")):
                    return match[0]
                return 'url("../../../' + url + '")'
            # Existing inline CSS resolves URLs against root index.html. Preserve that after moving.
            css = re.sub(r"url\(([^)]*)\)", fix_url, css, flags=re.I)
            dest = output / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(css, encoding="utf-8")
            # No source style IDs are referenced by JS; adjacent sheets preserve the cascade order.
            parts.append(f'<link rel="stylesheet" href="{rel}">')
            last = group[-1].end()
            i += len(group)
            continue
        if kind == "script" and body.strip() and not re.search(r"\bsrc\s*=", attrs, re.I):
            typ = re.search(r'\btype=["\x27]([^"\x27]+)', attrs, re.I)
            if not typ or typ[1].lower() in ("text/javascript", "application/javascript", "module"):
                js_count += 1
                rel = f"assets/generated/js/{js_count:02d}-{slug(attrs, 'feature')}.js"
                dest = output / rel
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_text(body, encoding="utf-8")
                # Do not defer: some modules depend on document.currentScript and their original position.
                parts.append(f'<script{attrs} src="{rel}"></script>')
                last = m.end()
                i += 1
                continue
        parts.append(m[0])
        last = m.end()
        i += 1
    parts.append(page[last:])
    return "".join(parts), css_count, js_count

def require_asset(rel, output):
    origin = ROOT / rel
    if not origin.is_file() or not origin.resolve().is_relative_to((ROOT / "assets").resolve()):
        raise FileNotFoundError(f"Saknar publik resurs: {rel}")
    target = output / rel
    if not target.exists():
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(origin, target)
    return target

def build():
    # Build from source every time; no stale generated page.
    subprocess.run([sys.executable, str(ROOT / "build.py")], check=True, cwd=ROOT)
    with tempfile.TemporaryDirectory(prefix="funktionlab-public-", dir=ROOT) as temp:
        out = Path(temp)
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        index, css, js = externalize(page, out)
        (out / "index.html").write_text(index, encoding="utf-8")
        # Retain exact URLs and exact bytes for customer demonstrations.
        for name in DEMO_PAGES + ("verktygslada.html",):
            shutil.copy2(ROOT / name, out / name)
        for name, anchor in REDIRECTS.items():
            (out / name).write_text(make_redirect(anchor), encoding="utf-8")
        # Resolve all literal asset references and recursively scan copied text assets.
        queue = list(out.glob("*.html")) + list(out.glob("assets/generated/**/*.*"))
        seen = set()
        while queue:
            file = queue.pop()
            if file in seen:
                continue
            seen.add(file)
            if file.suffix.lower() not in (".html", ".js", ".css"):
                continue
            for rel in set(ASSET.findall(file.read_text(encoding="utf-8"))):
                if rel.startswith("assets/generated/"):
                    if not (out / rel).is_file():
                        raise FileNotFoundError(rel)
                    continue
                queue.append(require_asset(rel, out))
        # Industry illustrations are constructed dynamically by the branch selector.
        for key in ("bygg", "ekonomi", "el", "energi", "fastighet", "industri", "maleri", "mark", "stad", "vvs"):
            require_asset(f"assets/images/bransch-{key}.jpg", out)
        # Custom-domain configuration is optional and is never invented.
        if (ROOT / "CNAME").is_file():
            shutil.copy2(ROOT / "CNAME", out / "CNAME")
        (out / ".nojekyll").touch()
        # Replace only the explicitly generated output, never source or Git state.
        if DIST.exists():
            if DIST.is_symlink() or not (DIST / ".nojekyll").is_file():
                raise RuntimeError("dist är inte en verifierad byggmapp; avbryter")
            shutil.rmtree(DIST)
        shutil.move(str(out), str(DIST))
        print(f"Publik byggmapp: {css} CSS-filer, {js} JS-filer, {len(DEMO_PAGES)} demo-/kundsidor.")
        print(f"index.html: {len(index.encode('utf-8')):,} byte. Publicera endast dist/.")

if __name__ == "__main__":
    build()
