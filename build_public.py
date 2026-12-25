"""Build a minimal deployment directory. Never upload the repository root."""
from pathlib import Path
import html as html_lib
import re
import shutil
import tempfile
import hashlib
from site_pages import PAGES, BY_ID, ORIGIN, render, legacy_script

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
ASSET = re.compile(r"(?<![\w-])assets/[a-zA-Z0-9_./-]+\.(?:css|js|webp|png|jpe?g|svg|ico|woff2?|gif|avif)(?![\w.])", re.I)

def slug(attrs, fallback):
    m = re.search(r'\bid=["\x27]([^"\x27]+)', attrs)
    return re.sub(r"[^a-z0-9-]+", "-", m[1].lower()).strip("-") if m else fallback

def make_redirect(fragment):
    target = BY_ID[fragment.lstrip("#")].path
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
            
            css = "\n".join(f"/* {slug(x[2], 'layout')} */\n{x[3]}" for x in group)
            def fix_url(match):
                url = match[1].strip().strip('"\x27')
                if url.startswith(("#", "/", "data:", "http:", "https:", "blob:")):
                    return match[0]
                return 'url("../../../' + url + '")'
            # Existing inline CSS resolves URLs against root index.html. Preserve that after moving.
            css = re.sub(r"url\(([^)]*)\)", fix_url, css, flags=re.I)
            # Promote top-level page headings without changing the existing h2 selector specificity.
            css = re.sub(r"(?<![\w.#-])h[12](?![\w-])", lambda m: {
                "h1": ":is(h1:where(:not(.fl-page-heading)),h2:where(.fl-subheading))",
                "h2": ":is(h2:where(:not(.fl-subheading)),h1:where(.fl-page-heading))",
            }[m[0]], css)
            # Hide filtered static cards even when legacy CSS assigns display:flex.
            rel = f"assets/generated/css/{hashlib.sha256(css.encode()).hexdigest()[:16]}.css"
            dest = output / rel
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(css, encoding="utf-8")
            # No source style IDs are referenced by JS; adjacent sheets preserve the cascade order.
            parts.append(f'<link rel="stylesheet" href="/{rel}">')
            last = group[-1].end()
            i += len(group)
            continue
        if kind == "script" and body.strip() and not re.search(r"\bsrc\s*=", attrs, re.I):
            typ = re.search(r'\btype=["\x27]([^"\x27]+)', attrs, re.I)
            if not typ or typ[1].lower() in ("text/javascript", "application/javascript", "module"):
                js_count += 1
                rel = f"assets/generated/js/{slug(attrs, 'feature')}-{hashlib.sha256(body.encode()).hexdigest()[:16]}.js"
                dest = output / rel
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_text(body, encoding="utf-8")
                # Do not defer: some modules depend on document.currentScript and their original position.
                parts.append(f'<script{attrs} src="/{rel}"></script>')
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
    # Generate every page from the same layout, but only its own content and modules.
    with tempfile.TemporaryDirectory(prefix="funktionlab-public-", dir=ROOT) as temp:
        out = Path(temp)
        legacy = out / "assets/generated/legacy-navigation.js"
        legacy.parent.mkdir(parents=True, exist_ok=True)
        legacy.write_text(legacy_script(),encoding="utf-8")
        for page in PAGES:
            index, css, js = externalize(render(page), out)
            dest = out / page.output
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_text(index,encoding="utf-8")
        # A normal legacy entry URL still preserves existing hash bookmarks and query strings.
        (out/"verktygslada.html").write_text(
            '<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow">'
            '<title>Kostnadsfria verktyg | FunktionLab</title></head><body>'
            '<script>location.replace((location.hash?"/":"/kostnadsfria-verktyg/")+location.search+location.hash)</script>'
            '<a href="/kostnadsfria-verktyg/">Till kostnadsfria verktyg</a></body></html>',encoding="utf-8")
        (out/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
            ''.join(f'  <url><loc>{ORIGIN}{page.path}</loc></url>\n' for page in PAGES)+'</urlset>\n',encoding="utf-8")
        (out/"robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {ORIGIN}/sitemap.xml\n",encoding="utf-8")
        shutil.copy2(ROOT/"assets/favicon.ico",out/"favicon.ico")
        shutil.copy2(ROOT/"assets/apple-touch-icon.png",out/"apple-touch-icon.png")
        (out/"404.html").write_text(
            '<!doctype html><html lang="sv"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            '<meta name="robots" content="noindex,follow"><title>Sidan hittades inte | FunktionLab</title>'
            '<link rel="icon" href="/favicon.ico"><style>body{font-family:system-ui,sans-serif;color:#14303d;background:#f3f7fa;margin:0;padding:24px}main{max-width:680px;margin:12vh auto;padding:32px;background:#fff;border-radius:20px}a{color:#17616b;font-weight:650}img{width:min(230px,100%);height:auto}</style>'
            '</head><body><main><img src="/assets/images/logo.png" alt="FunktionLab"><h1>Sidan hittades inte</h1>'
            '<p>Adressen kan ha ändrats. Välkommen tillbaka till FunktionLab.</p><p><a href="/">Till startsidan</a> · <a href="/kostnadsfria-verktyg/">Kostnadsfria verktyg</a></p></main></body></html>',encoding="utf-8")
        # Retain exact URLs and exact bytes for customer demonstrations.
        for name in DEMO_PAGES:
            shutil.copy2(ROOT / name, out / name)
        for name, anchor in REDIRECTS.items():
            (out / name).write_text(make_redirect(anchor), encoding="utf-8")
        # Resolve all literal asset references and recursively scan copied text assets.
        queue = list(out.rglob("*.html")) + list(out.glob("assets/generated/**/*.*"))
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
        print(f"Publik byggmapp: {len(PAGES)} riktiga sidor, {len(DEMO_PAGES)} oförändrade demo-/kundsidor. Publicera endast dist/.")

if __name__ == "__main__":
    build()
