"""Static page definitions and shared layout rendering for FunktionLab."""
from dataclasses import dataclass
from pathlib import Path
import html
import json
import re
from native_tools import integrate_native_tools

ROOT = Path(__file__).resolve().parent
SITE = ROOT / "src/site"
ORIGIN = "https://funktionlab.se"

@dataclass(frozen=True)
class Page:
    id: str
    path: str
    title: str
    description: str
    template: str = ""
    meta: dict | None = None

    @property
    def output(self):
        return self.path.strip("/") + "/index.html" if self.path != "/" else "index.html"

SERVICES = (
    Page("hem", "/", "FunktionLab | Fler affärer. Enklare arbetsvardag.", "FunktionLab hjälper mindre och medelstora företag med affärsmatchning, effektivisering och interaktiva webblösningar.", "home"),
    Page("affarsmatch", "/affarsmatchning/", "Hitta nya kunder | B2B-prospektering och affärsmatchning | FunktionLab", "Datadriven B2B-prospektering och leadsgenerering för mindre företag. Affärsmatch identifierar affärssignaler och tar fram kvalificerade kundförslag för er kundanskaffning.", "affarsmatchning"),
    Page("effektiviseringsanalys", "/effektivisering/", "Effektivisera arbetet | Automatisering för företag | FunktionLab", "Identifiera tidskrävande arbetsuppgifter och möjligheter till förenkling och automatisering. Börja med en kostnadsfri självanalys.", "effektivisering"),
    Page("foretag", "/interaktiva-webblosningar/", "Utveckla er webbplats | Interaktiva webbplatser och kundverktyg | FunktionLab", "Behovsanpassade interaktiva webbplatser, offertassistenter, kalkylatorer och interna digitala verktyg för försäljning, planering, uppföljning och beslutsstöd. Utveckling av kompletta webbplatser och integration av funktioner i befintliga.", "interaktiva-webblosningar"),
    Page("verktyg", "/kostnadsfria-verktyg/", "Kostnadsfria digitala arbetsverktyg | FunktionLab", "Räkna, jämför och analysera med digitala arbetsverktyg utan kostnad och utan konto. Hitta verktyg för ekonomi, energi och arbetsuppgifter.", "kostnadsfria-verktyg"),
    Page("forslag", "/kontakt/", "Kontakta FunktionLab | Skicka en förfrågan", "Berätta vad ert företag behöver hjälp med. Kontakta FunktionLab för affärsmatchning, effektivisering eller interaktiva webblösningar.", "kontakt"),
    Page("om", "/om/", "Om FunktionLab | Digitalt serviceföretag", "Läs om FunktionLab, grundaren Mirza Zahirovic och ambitionen att göra digital teknik tillgänglig för mindre och medelstora företag.", "om"),
    Page("resurser", "/resurser-for-foretagare/", "Resurser för företagare | FunktionLab", "Hitta företagsstöd, rådgivning, finansiering och användbara externa resurser för mindre och medelstora företag. Utforska möjligheter till samverkan med FunktionLab.", "resurser-for-foretagare"),
    Page("information", "/informationshantering/", "Informationshantering | FunktionLab", "Så hanterar FunktionLab uppgifter vid användning av kostnadsfria verktyg, kontakt med företaget och besök på webbplatsen.", "informationshantering"),
)
TOOL_SLUGS = {
    "savings":"hitta-energibesparingar", "period":"jamfor-energianvandning",
    "anomaly":"hitta-avvikelser-i-data", "chart":"skapa-diagram",
    "peak":"hitta-effekttoppar", "scenario":"scenarioanalys", "invest":"jamfor-investeringar",
    "workflow":"rita-arbetsflode", "aterbruk":"aterbruka-eller-kopa-nytt",
    "forandringar":"jamfor-texter", "energy":"valj-energiatgarder", "offert":"offertjamforelse",
}
TOOL_ORDER = list(TOOL_SLUGS)
def load_tools():
    result = []
    for key in TOOL_ORDER:
        folder = ROOT / "verktyg" / key
        meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
        if meta["id"] != key or not all(meta.get(k) for k in ("name", "description", "category", "icon")):
            raise ValueError(f"Ogiltigt verktyg: {key}")
        result.append(Page(key, "/kostnadsfria-verktyg/" + TOOL_SLUGS[key] + "/", meta["name"] + " | FunktionLab", meta["description"], meta=meta))
    if {p.parent.name for p in (ROOT/"verktyg").glob("*/meta.json")} != set(TOOL_SLUGS):
        raise ValueError("Verktygsregistret och modulerna stämmer inte överens")
    return tuple(result)

TOOLS = load_tools()
PAGES = SERVICES + TOOLS
BY_ID = {page.id: page for page in PAGES}
ALIASES = {
    "signal-intelligence": "affarsmatch", "catalog-view":"verktyg", "kategori":"verktyg",
    "request-section":"forslag", "about-section":"om", "kontering":"verktyg",
    "lab-tools":"verktyg", "fl-business-demo":"foretag",
}
LEGACY_HASHES = {p.id:p.path for p in PAGES}
LEGACY_HASHES.update({k:BY_ID[v].path for k,v in ALIASES.items()})
LEGACY_HASHES["lab-tools"] += "#lab-tools"
LEGACY_HASHES["fl-business-demo"] += "#fl-business-demo"
LEGACY_HASHES["find-or-request"] = "/kostnadsfria-verktyg/#lab-tools"
LABELS = {
    "hem":"Startsida", "affarsmatch":"Hitta nya kunder", "effektiviseringsanalys":"Effektivisera arbetet",
    "foretag":"Utveckla er webbplats", "verktyg":"Kostnadsfria verktyg",
    "forslag":"Kontakt", "om":"Om FunktionLab", "resurser":"Resurser för företagare", "information":"Informationshantering",
}
# Page-specific scripts, ordered by layout placement. Shared styles retain the approved cascade.
SCRIPT_PAGES = {
    "002-block.js":{"hem"}, "004-block.js":{"chart"}, "005-block.js":set(TOOL_SLUGS),
    "006-fl-inquiry-dialog-js.js":{"hem","affarsmatch","effektiviseringsanalys","foretag"},
    "010-block.js":{"forslag"}, "011-block.js":{"verktyg"}, "012-block.js":{"affarsmatch"},
    "013-block.js":set(TOOL_SLUGS), "014-fl-eff-inline-js.js":{"effektiviseringsanalys"},
    "015-fl-web-demo-scroll-js.js":{"foretag"}, "016-fl-industry-selector-js.js":{"hem"},
}
CONTACT_PAGES = SCRIPT_PAGES["006-fl-inquiry-dialog-js.js"]
MOTION_PAGES = {"hem", "affarsmatch", "effektiviseringsanalys", "verktyg", "foretag", "forslag"}
XLSX_PAGES = {"savings", "period", "anomaly", "chart", "peak", "invest", "offert"}

def esc(value):
    return html.escape(str(value), quote=True)

def read(path):
    return path.read_text(encoding="utf-8")

def catalog_cards():
    icons = json.loads(read(SITE / "tool-icons.json"))
    cat_order = ["Ekonomi & beslut","Miljö & hållbarhet","Inköp","Produktivitet","Energi & fastighet"]
    def cat(p):
        return "Ekonomi & beslut" if p.meta["category"] == "Ekonomi" else p.meta["category"]
    def rank(p):
        return cat_order.index(cat(p)) if cat(p) in cat_order else len(cat_order)
    cards = []
    for page in sorted(TOOLS, key=rank):
        m = page.meta
        search = " ".join(str(m.get(k,"")) for k in ("name","category","description","keywords"))
        icon = icons.get(page.id,'<path d="M4 4h16v16H4zM8 12h8M12 8v8"/>')
        status = f'<span class="tag">{esc(m["status"])}</span>' if m.get("status") else ""
        cards.append(f'<article class="tool-card fl-photo-card" data-tool-category="{esc(cat(page))}" data-tool-search="{esc(search)}">'
                     f'<figure class="fl-catalog-media"><img class="fl-card-photo" alt="" loading="lazy" decoding="async" src="/assets/tool-photos/{page.id}.jpg"></figure>'
                     f'<div class="fl-catalog-content"><div class="fl-catalog-category">'
                     f'<span class="tool-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{icon}</svg></span>'
                     f'<span>{esc(cat(page))}</span></div><h3>{esc(m["name"])}</h3><p>{esc(m["description"])}</p>'
                     f'<div class="card-foot">{status}'
                     f'<a class="open-tool" data-go="{page.id}" href="{page.path}" aria-label="Öppna {esc(m["name"])}">Öppna <span aria-hidden="true">→</span></a></div></div></article>')
    return "\n".join(cards) + '\n<div class="empty" id="catalog-empty" hidden>Inga publicerade verktyg matchar urvalet ännu. Prova ett annat sökord.</div>'

def root_links(markup, page):
    """Native navigation and root-relative assets work at every directory depth."""
    def link(match):
        tag = match[0]
        go = re.search(r'\bdata-go="([^"]+)"', tag)
        if go and go[1] in BY_ID:
            tag = re.sub(r'\bhref="[^"]*"', f'href="{BY_ID[go[1]].path}"', tag, count=1)
        if 'class="nav-btn"' in tag:
            key = go[1] if go else ""
            selected = key == page.id or (page.meta is not None and key == "verktyg")
            if selected:
                tag = tag.replace('class="nav-btn"', 'class="nav-btn active"')
                tag = tag[:-1] + f' aria-current="{"location" if page.meta else "page"}">'
        return tag
    markup = re.sub(r'<a\b[^>]*>', link, markup)
    markup = re.sub(r'\b(src|href|srcset)="(assets/[^"]+)"', r'\1="/\2"', markup)
    markup = re.sub(r'href="(index\.html|demomaleri\.html|demovvs\.html)"',
                    lambda m: 'href="/' + ('' if m[1]=="index.html" else m[1]) + '"', markup)
    return markup

def tool_view(page):
    folder = ROOT / "verktyg" / page.id
    view = read(folder/"view.html")
    if page.id == "energy":
        view = view.replace("<h1>","<h2 class=\"fl-subheading\">",1).replace("</h1>","</h2>",1)
    def embed(match):
        url = match[1]
        source = read(ROOT / url.split("?")[0])
        def asset(path):
            return read(ROOT/path.split("?")[0])
        source = re.sub(r'<link\b[^>]*href="(assets/[^"]+)"[^>]*>',lambda m:'<style>'+asset(m[1])+'</style>',source)
        source = re.sub(r'<script src="(assets/[^"]+)"></script>',lambda m:'<script>'+asset(m[1]).replace('</script','<\\/script')+'</script>',source)
        source = source.replace("location.protocol==='file:'?'*':location.origin", "window.origin==='null'?'*':window.origin").replace("location.protocol==='file:'?'null':location.origin", "window.origin")
        return match[0]+' data-srcdoc="'+esc(source)+'"'
    view = re.sub(r'data-src="([^"]+)"',embed,view)
    view = re.sub(r'</section>\s*$', '<nav class="fl-end-nav" aria-label="Fortsätt navigera"><a data-go="verktyg" href="/kostnadsfria-verktyg/">← Till alla kostnadsfria verktyg</a><a data-go="hem" href="/">Till startsidan →</a></nav></section>',view,count=1)
    view = view.replace('class="tool-view fl-unified-tool"', 'class="tool-view fl-unified-tool visible"',1)
    return view

def mark_heading(content):
    # Existing h2 styling also applies to the semantic page h1 (see build_public).
    if not re.search(r'<h1(?:\s|>)',content):
        content = re.sub(r'<h2(?=\s|>)',r'<h1 class="fl-page-heading"',content,count=1)
        content = content.replace("</h2>","</h1>",1)
    return content

def render(page):
    layout = read(SITE/"layout.html")
    def component(match):
        name = match[1]
        if name == "thanks-dialog" and page.id != "hem": return ""
        if name in {"contact-config", "inquiry-dialog"} and page.id not in CONTACT_PAGES: return ""
        return root_links(read(SITE/"components"/(name+".html")),page)
    layout = re.sub(r'<!-- FL_COMPONENT ([\w-]+) -->', component, layout)
    if page.meta:
        content = tool_view(page)
    else:
        content = read(SITE/"pages"/(page.template+".html"))
        if page.id == "verktyg":
            content = content.replace('<div class="tools" id="catalog-results"></div>', '<div class="tools" id="catalog-results">'+catalog_cards()+'</div>')
            content = content.replace('<span id="lab-count" role="status"></span>','<span id="lab-count" role="status">Alla verktyg visas</span>')
        else:
            content = '<div id="home-view">'+content+'</div>'
    content = mark_heading(root_links(content,page))
    layout = layout.replace("<!-- FL_PAGE -->",content)
    layout = layout.replace("<!-- FL_ROUTE_ID -->",page.id)
    metadata = f'<title>{esc(page.title)}</title>\n<meta name="description" content="{esc(page.description)}">\n<link rel="canonical" href="{ORIGIN}{page.path}">\n<link rel="icon" href="/favicon.ico" sizes="any">\n<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="FunktionLab">\n<meta property="og:title" content="{esc(page.title)}">\n<meta property="og:description" content="{esc(page.description)}">\n<meta property="og:url" content="{ORIGIN}{page.path}">'
    if page.id == "hem":
        metadata += '\n<script src="/assets/generated/legacy-navigation.js"></script>'
    layout = layout.replace("<!-- FL_META -->",metadata)
    breadcrumb = (page.meta["category"]+" / "+page.meta["name"]) if page.meta else LABELS[page.id]
    layout = re.sub(r'(<span id="fl-location">)[^<]*(</span>)',lambda m:m[1]+esc(breadcrumb)+m[2],layout)
    # Omit inactive module CSS and JS before expanding source.
    def module(match):
        kind,key=match[2],match[3]
        if key!=page.id:return ""
        filename="style.css" if kind=="STYLE" else "logic.js"
        file=ROOT/"verktyg"/key/filename
        if not file.exists() or kind=="SCRIPT" and key in {"invest","aterbruk"}:return ""
        return f'<{match[1]}>{read(file)}</{match[1]}>'
    layout = re.sub(r'<(style|script)>\s*<!-- FL_(STYLE|SCRIPT)_([\w-]+) -->\s*</\1>',module,layout)
    for kind in ("STYLE","SCRIPT"):
        marker=f"<!-- FL_NEW_{kind} -->"
        file=ROOT/"verktyg"/page.id/("style.css" if kind=="STYLE" else "logic.js")
        # Only offert was appended rather than having named slots in the original layout.
        added = f'<{"style" if kind=="STYLE" else "script"}>{read(file)}</{"style" if kind=="STYLE" else "script"}>' if page.id=="offert" and file.exists() else ""
        layout=layout.replace(marker,added)
    def include(match):
        path=ROOT/match[3]
        if path.suffix==".js" and path.name in SCRIPT_PAGES and page.id not in SCRIPT_PAGES[path.name]:
            return ""
        return match[1]+read(path)+match[4]
    layout=re.sub(r'(<(style|script)\b[^>]*>)\s*<!-- FL_INCLUDE (src/site/[\w./-]+) -->\s*(</\2>)',include,layout)
    shared=read(ROOT/"core.js")
    if page.id in MOTION_PAGES:
        motion = read(SITE/"scripts/visual-motion.js")
        # Behåll radar och övrig rörelse, men läs inte in ljusflödet på digitala heros.
        if page.id in {"hem", "affarsmatch", "effektiviseringsanalys", "foretag", "verktyg"}:
            motion = motion.partition("// One visible photograph at a time")[0]
        shared += '\n'+motion
    if page.meta: shared += '\n'+read(SITE/"scripts/tool-common.js")
    if page.id in XLSX_PAGES: shared += '\n'+read(SITE/"scripts/xlsx-reader.js")
    if page.id=="verktyg": shared += '\n'+read(SITE/"scripts/catalog.js")
    if page.id=="resurser": shared += '\n'+read(SITE/"scripts/018-fl-resources.js")
    layout=layout.replace("<!-- FL_CORE -->",shared)
    layout=layout.replace("<!-- FL_SHARED_CSS -->",read(ROOT/"style.css"))
    layout=layout.replace("<!-- FL_TOOL_PROFILE -->",read(ROOT/"assets/free-tools-profile.css") if page.meta or page.id=="verktyg" else "")
    if not page.meta:
        layout=re.sub(r'<link rel="stylesheet" href="assets/report.css"><script defer src="assets/report.js"></script><script defer src="assets/tool-reports.js"></script>','',layout)
        layout=layout.replace('<script defer src="assets/export.js"></script>','')
    # Preserve absolute URLs for resources in the shared layout (never change inline JS/CSS).
    layout=re.sub(r'(<(?:link|script|img)\b[^>]*?\b(?:src|href)=")(assets/[^"]+)"',r'\1/\2"',layout)
    if page.id=="hem":
        layout=re.sub(r'(<[^>]+\bid="fl-published-(?:hero|stat)"[^>]*>)\d+(</[^>]+>)',lambda m:m[1]+str(len(TOOLS)).zfill(2)+m[2],layout)
    if "<!-- FL_" in layout: raise ValueError(f"Oupplöst mallmarkör: {page.id}")
    return integrate_native_tools(layout, expected=1 if page.id in {"invest","aterbruk","offert"} else 0)

def legacy_script():
    return """/* Old hash-based bookmarks keep working; ordinary anchors stay on the page. */
(() => {
  const routes = """+json.dumps(LEGACY_HASHES,ensure_ascii=False,separators=(",",":"))+""";
  function redirect() {
    let key;
    try { key = decodeURIComponent(location.hash.slice(1)); } catch (_) { return; }
    if (!Object.hasOwn(routes,key)) return;
    const url = new URL(routes[key], location.origin);
    url.search = location.search;
    location.replace(url.href);
  }
  redirect();
  window.addEventListener('hashchange', redirect);
})();
"""
