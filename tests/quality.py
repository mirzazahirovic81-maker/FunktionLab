"""Static acceptance checks for the exact published artifact."""
from collections import Counter
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
from xml.etree import ElementTree
import argparse
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
sys.path.insert(0, str(ROOT))
from build_public import DEMO_PAGES, REDIRECTS
from site_pages import PAGES, BY_ID, TOOLS, ORIGIN, render, LEGACY_HASHES

args = argparse.ArgumentParser()
args.add_argument("--skip-node", action="store_true", help="Only static checks; CI must run without this flag.")
options = args.parse_args()

class Document(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.refs = []
        self.ids = Counter()
        self.headings = 0
        self.meta = {}
        self.canonicals = []
        self.touch_icons = []
        self.active = []
        self.feed(path.read_text(encoding="utf-8"))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids[a["id"]] += 1
        self.headings += tag == "h1"
        for key in ("src", "href"):
            if a.get(key):
                self.refs.append(a[key])
        if tag == "link" and a.get("rel") == "canonical":
            self.canonicals.append(a["href"])
        if tag == "link" and a.get("rel") == "apple-touch-icon":
            self.touch_icons.append((a.get("href"), a.get("sizes")))
        if tag == "meta" and a.get("name"):
            self.meta[a["name"]] = a.get("content")
        if tag == "a" and "nav-btn" in a.get("class","").split() and a.get("aria-current"):
            self.active.append(a.get("href"))
    handle_startendtag = handle_starttag

def target_for(path, ref):
    u = urlsplit(ref)
    if u.scheme or ref.startswith("//"):
        return None
    if not u.path:
        return path
    target = DIST / unquote(u.path).lstrip("/") if u.path.startswith("/") else path.parent / unquote(u.path)
    return target / "index.html" if target.is_dir() else target

documents = {f: Document(f) for f in DIST.rglob("*.html")}
assert (DIST / ".nojekyll").is_file()
assert (DIST / "favicon.ico").read_bytes()[:4] == b"\x00\x00\x01\x00"
# The PNG must be published at the root for iOS fallback and linked by every native page.
touch_icon = (DIST / "apple-touch-icon.png").read_bytes()
assert touch_icon == (ROOT / "assets/apple-touch-icon.png").read_bytes()
assert touch_icon[:8] == b"\x89PNG\r\n\x1a\n"
assert touch_icon[12:16] == b"IHDR"
assert int.from_bytes(touch_icon[16:20], "big") == int.from_bytes(touch_icon[20:24], "big") == 180
for forbidden in ("Backend", "src", "tests", "test-gemensam", "verktygslada-template.html"):
    assert not (DIST / forbidden).exists()
for pattern in ("fl-soffa-*","*.py",".DS_Store"):
    assert not list(DIST.rglob(pattern)), pattern

for path, doc in documents.items():
    for ref in doc.refs:
        target = target_for(path, ref)
        if target is not None:
            assert target.is_file(), (path.relative_to(DIST), ref)
for p in DEMO_PAGES:
    assert (DIST / p).read_bytes() == (ROOT / p).read_bytes(), p
for name, anchor in REDIRECTS.items():
    content = (DIST / name).read_text(encoding="utf-8")
    assert "noindex,follow" in content and "url="+BY_ID[anchor[1:]].path in content, name

# Empty input guidance must survive the public build in all twelve isolated tools.
empty_guidance = {
    "peak": "Ladda upp en Excel- eller CSV-fil, klistra in mätdata först eller testa med exempeldata.",
    "savings": "Ladda upp en Excel- eller CSV-fil eller testa med exempeldata.",
    "period": "Ladda upp en Excel- eller CSV-fil eller testa med exempeldata.",
    "anomaly": "Ladda upp en Excel- eller CSV-fil eller testa med exempeldata.",
    "chart": "Ladda upp en Excel- eller CSV-fil, klistra in data eller testa med exempeldata.",
    "forandringar": "Klistra in båda texterna, ladda upp två textfiler eller testa med exempeldata.",
    "scenario": "Komplettera underlaget eller testa med exempeldata.",
    "invest": "Komplettera investeringsalternativen eller testa med exempeldata.",
    "aterbruk": "Fyll i uppgifter för varje alternativ eller testa med exempeldata.",
    "offert": "Fyll i offertuppgifter manuellt, ladda upp en Excel- eller CSV-fil eller testa med exempeldata.",
    "energy": "Lägg till åtgärder från banken, skapa egna åtgärder eller testa med exempeldata.",
    "workflow": "Lägg till arbetssteg eller testa med exempeldata.",
}
assert set(empty_guidance) == {tool.id for tool in TOOLS}

titles, descriptions = set(), set()
pattern = re.compile(r"<script\b([^>]*)>(.*?)</script\s*>", re.I | re.S)
for page in PAGES:
    path = DIST/page.output
    doc = documents[path]
    public = path.read_text(encoding="utf-8")
    source = render(page)
    assert doc.canonicals == [ORIGIN+page.path], page.id
    assert doc.touch_icons == [("/apple-touch-icon.png", "180x180")], page.id
    assert doc.headings == 1, (page.id,doc.headings)
    assert doc.meta["description"] == page.description
    assert "<title>" in public and "FL_INCLUDE" not in public
    titles.add(page.title)
    descriptions.add(doc.meta["description"])
    expected = [m[2] for m in pattern.finditer(source) if m[2].strip() and not re.search(r"\bsrc\s*=", m[1], re.I)]
    actual = []
    for m in pattern.finditer(public):
        hit = re.search(r'src="/(assets/generated/js/[^"]+)"', m[1])
        if hit:
            actual.append((DIST/hit[1]).read_text(encoding="utf-8"))
        elif m[2].strip() and not re.search(r"\bsrc\s*=", m[1], re.I):
            actual.append(m[2])
    assert expected == actual, ("JS order/content changed",page.id)
    if page.id in empty_guidance:
        assert empty_guidance[page.id] in unescape(public) + "\n".join(actual), page.id
    if page.id in {"peak","invest","offert","savings","period","anomaly","chart"}:
        assert "window.flPeriodReadXlsx=readXlsx" in "\n".join(actual), page.id
        assert "Ladda upp en Excel- eller CSV-fil" in unescape(public) + "\n".join(actual), page.id

    # Visual motion must be included on every page with a wave overlay.
    has_wave = bool(re.search(r'\bdata-fl-wave="[^"]+"', public))
    has_wave_runtime = any("One visible photograph at a time" in script for script in actual)
    assert has_wave == has_wave_runtime, ("Wave overlay/runtime mismatch", page.id)
    if page.id == "om":
        assert "fl-about-art" not in public and not has_wave, page.id
        assert not any("om-funktionlab-digital-verktygslada-signatur" in ref for ref in doc.refs)

    for tool in TOOLS:
        assert doc.ids[tool.id+"-view"] == int(page.id==tool.id), (page.id,tool.id)
    if page.meta:
        assert doc.active == ["/kostnadsfria-verktyg/"], (page.id,doc.active)
    elif page.id != "information":
        assert doc.active == [page.path], (page.id,doc.active)
    for forbidden in ("flSofaImages", "soffkonfigurator", "fl-config"):
        assert forbidden not in public, (page.id,forbidden)
    for ref in doc.refs:
        if ref.startswith("#") and len(ref)>1:
            # A few public links support runtime-dependent fragments; all actual navigation must be native.
            assert ref[1:] not in BY_ID or doc.ids[ref[1:]], (page.id,ref)
# The information link must be included in the published contact page and
# in all cloned dialogue variants, not just in the source templates.
privacy_link = 'class="fl-form-privacy-link" href="/informationshantering/" target="_blank" rel="noopener"'
for key, count in (("forslag",1),("hem",3),("affarsmatch",3),("effektiviseringsanalys",3),("foretag",3)):
    markup = (DIST/BY_ID[key].output).read_text(encoding="utf-8")
    assert markup.count(privacy_link) == count, (key, "information links")
assert (DIST/BY_ID["information"].output).is_file()
# Contact: digital illustration, text first and unchanged native form.
contact_markup = (DIST/BY_ID["forslag"].output).read_text(encoding="utf-8")
contact_image = "/assets/images/kontakt-digital-hero.webp"
assert contact_markup.index('class="fl-contact-intro-deck"') < contact_markup.index('class="fl-contact-media"') < contact_markup.index('id="fl-inline-form"')
assert 'data-fl-wave=' not in contact_markup and 'kontakt-signaturbild-ljus.jpg' not in contact_markup
assert (DIST/contact_image.lstrip("/")).read_bytes() == (ROOT/contact_image.lstrip("/")).read_bytes()
for p in PAGES:
    assert (contact_image in documents[DIST/p.output].refs) == (p.id == "forslag")
assert 'action="https://api.web3forms.com/submit"' in contact_markup
assert 'name="name"' in contact_markup and 'name="email"' in contact_markup and 'name="message"' in contact_markup
assert 'id="fl-inline-status"' in contact_markup
invest_doc = documents[DIST/BY_ID["invest"].output]
invest_scripts = "".join((DIST/ref.lstrip("/")).read_text(encoding="utf-8") for ref in invest_doc.refs if ref.startswith("/assets/generated/js/"))
invest_styles = "".join((DIST/ref.lstrip("/")).read_text(encoding="utf-8") for ref in invest_doc.refs if ref.startswith("/assets/generated/css/"))
assert "investmentReport(R)" in invest_scripts and "fl-invest-negative" in invest_scripts
assert "#fl-native-report .fl-invest-table" in invest_styles and "display:table-cell!important" in invest_styles
assert len(PAGES)==21 and len(titles)==len(descriptions)==len(PAGES)
assert (DIST/"index.html").stat().st_size < 50_000
# Resource directory: native route, external links, clear categories, local-only filter.
resources_page = DIST/BY_ID["resurser"].output
resources_doc = documents[resources_page]
resources_markup = resources_page.read_text(encoding="utf-8")
assert resources_markup.count('class="fl-resource-card"') == 12
assert set(re.findall(r'data-resource-category="([^"]+)"', resources_markup)) == {"starta","finans","marknad","juridik"}
resource_links = re.findall(r'class="fl-resource-card"[^>]+href="(https://[^"]+)" target="_blank" rel="noopener noreferrer"', resources_markup)
assert len(resource_links) == len(set(resource_links)) == 12
assert resources_doc.active == ["/resurser-for-foretagare/"]
# The collaboration message shares the existing light competence section.
assert resources_markup.count('class="fl-resource-areas"') == 1
assert 'class="fl-resource-collaboration"' not in resources_markup
areas_markup = resources_markup.split('class="fl-resource-areas"', 1)[1].split("</section>", 1)[0]
assert areas_markup.count('class="fl-resource-area"') == 6
assert areas_markup.count("<h2") == 1
assert 'Samverkan med kompletterande kompetenser</h2>' in areas_markup
assert 'class="fl-resource-areas-contact"' in areas_markup
assert 'data-go="forslag" href="/kontakt/">Kontakta FunktionLab' in areas_markup
for page in PAGES:
    doc = documents[DIST/page.output]
    assert "/resurser-for-foretagare/" in doc.refs
    markup = (DIST/page.output).read_text(encoding="utf-8")
    assert 'Företagarstöd</div>' in markup
    scripts = "".join((DIST/ref.lstrip("/")).read_text(encoding="utf-8") for ref in doc.refs if ref.startswith("/assets/generated/js/"))
    assert ("Filter only the public resource directory" in scripts) == (page.id == "resurser")
home_markup = (DIST/BY_ID["hem"].output).read_text(encoding="utf-8")
# Huvudbilden är en unik startsidesresurs utan det tidigare ljusöverlägget.
main_hero_image = "/assets/images/funktionlab-huvudhero-cirkel.webp"
assert main_hero_image in documents[DIST/BY_ID["hem"].output].refs
assert (DIST/main_hero_image.lstrip("/")).read_bytes() == (ROOT/main_hero_image.lstrip("/")).read_bytes()
assert re.search(r'<figure class="fl-main-hero-photo">\s*<img src="' + re.escape(main_hero_image) + r'"[^>]*>\s*<svg class="fl-main-hero-orbit"', home_markup)
assert 'class="fl-main-hero-orbit-ring" cx="700" cy="535" r="310"' in home_markup
assert 'preserveAspectRatio="xMidYMid meet"' in home_markup
assert 'data-fl-wave="hero"' not in home_markup
for p in PAGES:
    assert (main_hero_image in documents[DIST/p.output].refs) == (p.output == BY_ID["hem"].output)
assert 'class="fl-resource-promo"' not in home_markup
assert 'class="fl-free-intro fl-home-showcase"' not in home_markup
tools_markup = (DIST/BY_ID["verktyg"].output).read_text(encoding="utf-8")
assert 'class="fl-resource-promo"' not in tools_markup
assert "Utforska resurserna" not in tools_markup
assert (DIST/BY_ID["resurser"].output).is_file()
for page_id, next_id, label in (
    ("affarsmatch", "effektiviseringsanalys", "Effektivisera arbetet"),
    ("effektiviseringsanalys", "foretag", "Interaktiva webbplatser"),
):
    page_markup = (DIST/BY_ID[page_id].output).read_text(encoding="utf-8")
    end_nav = re.search(r'<nav class="fl-end-nav"[^>]*>(.*?)</nav>', page_markup, re.S)
    assert end_nav, page_id
    assert 'href="'+BY_ID["hem"].path+'"' in end_nav[1]
    assert 'href="'+BY_ID[next_id].path+'">'+label+' →</a>' in end_nav[1], page_id
assert "<h1>Fler affärer. Enklare arbetsvardag.</h1>" in home_markup
assert "Digitala lösningar för små och medelstora företag." in home_markup
assert "Hitta nya kunder och affärsmöjligheter." in home_markup
assert "Spara tid och förenkla arbetsvardagen." in home_markup
web_markup = (DIST/BY_ID["foretag"].output).read_text(encoding="utf-8")
assert web_markup.count('class="fl-web-offerings"') == 1
assert 'aria-labelledby="fl-web-offerings-title"' in web_markup
assert "Våra webbtjänster" in web_markup
assert web_markup.count('class="fl-web-offering"') == 2
assert web_markup.count('class="fl-web-offering-icon"') == 2
assert 'class="fl-web-offering-audience"' not in web_markup
assert "Vi bygger en ny webbplats anpassad till ert företag och era kunders behov." in web_markup
assert "Utveckla er befintliga webbplats utan att bygga om den från grunden." in web_markup
assert "Integreras på er webbplats eller öppnas via en separat länk." in web_markup
assert '<div class="fl-web-adaptation">' not in web_markup
assert "Anpassas till ert företag" not in web_markup
assert '<h3 id="fl-web-complete-title">Komplett interaktiv webbplats</h3>' in web_markup
assert '<h3 id="fl-web-function-title">Interaktiva funktioner</h3>' in web_markup
assert web_markup.count('class="fl-web-offering-features"') == 2
web_features = re.findall(r'<ul class="fl-web-offering-features">(.*?)</ul>', web_markup, re.S)
assert [part.count("<li>") for part in web_features] == [3, 2]
for point in (
    "Presentera era tjänster modernt och interaktivt",
    "Responsiv design för dator och mobil",
    "Funktioner för prisberäkning, kundförfrågningar m.m.",
):
    assert point in web_features[0]
for point in ("Offertassistenter, priskalkylatorer och bokningsfunktioner.",
              "Anpassas efter era tjänster, priser och webbplatsens utseende."):
    assert point in web_features[1]
assert web_markup.count('class="fl-web-primary fl-web-offering-cta"') == 2
assert 'data-web-offering="komplett"' in web_markup and 'data-web-offering="funktion"' in web_markup
assert "kompletta interaktiva webbplatser" in home_markup.casefold()
assert "vi utvecklar kompletta interaktiva webbplatser som engagerar besökarna och väcker intresse för era tjänster." in home_markup.casefold()
assert 'id="fl-web-benefits"' not in web_markup
assert "Från information till interaktion" not in web_markup
assert "Webbplatserna utvecklas med grundläggande sökmotoroptimering" not in web_markup
assert "Inspireras gärna av de kostnadsfria verktygen" not in web_markup
assert web_markup.index('class="fl-web-offerings"') < web_markup.index('id="fl-web-positioning"') < web_markup.index('id="fl-web-demos"')
assert '<h2 id="fl-web-positioning-title">Interaktiva webbplatser</h2>' in web_markup
assert '<p>Nästa steg i webbutvecklingen</p>' in web_markup
assert 'data-fl-web-scroll aria-controls="fl-web-positioning"' in web_markup
assert web_markup.count('class="fl-web-example-card"') == 2
assert web_markup.count('id="fl-web-live"') == 1
assert web_markup.index('id="fl-web-live"') < web_markup.index('class="fl-web-examples-intro"')
for demo_id in ("industry","static-image","image","quantity","service-0","service-1","extra","preview","selection","contact","contact-details","reset","deduction","deduction-toggle","deduction-details","price-label","price-before","labour","other-costs","deduction-label","deduction-amount","deduction-note","summary-price-label"):
    assert web_markup.count('id="fl-live-'+demo_id+'"') == 1
assert "Så kan ni presentera era tjänster interaktivt" in web_markup
assert "Traditionell informationswebbplats" in web_markup
assert "Välj bransch och jämför hur samma tjänster kan presenteras på en traditionell informativ respektive en interaktiv webbplats." in web_markup
assert "Prova interaktiva funktioner i sin helhet" in web_markup
assert "Fiktiva webbplatser och exempelpriser. Inga uppgifter skickas." in web_markup
for removed in ("fl-live-quote", "fl-live-receipt", "fl-live-send", "fl-live-step-1"):
    assert 'id="'+removed+'"' not in web_markup
for filename in ("demo-maleri-hero.webp","demo-vvs-hero.webp","bransch-stad.jpg","bransch-ekonomi.jpg"):
    assert (DIST/"assets/images"/filename).is_file()
for key, label in (("affarsmatch","Hitta nya kunder"),("effektiviseringsanalys","Effektivisera arbetet"),("foretag","Utveckla er webbplats")):
    page_markup = (DIST/BY_ID[key].output).read_text(encoding="utf-8")
    assert re.search(r'<h1\b[^>]*>'+label+r'</h1>', page_markup)
    assert '<span class="fl-main-label">'+label+'</span>' in home_markup
    assert '>'+label+'</a>' in home_markup
match_markup = (DIST/BY_ID["affarsmatch"].output).read_text(encoding="utf-8")
# The two new photographs are homepage-only; the existing subpage media is retained.
assert 'class="fl-match-flow"' not in home_markup
for image_class, filename in (("fl-match-home-photo", "affarsmatch-startsida.webp"),
                              ("fl-web-home-photo", "webbplatser-startsida.webp")):
    image_ref = "/assets/images/" + filename
    assert re.search(r'<div class="' + image_class + r' fl-home-service-photo"><img src="' + re.escape(image_ref) + r'"[^>]*></div>', home_markup)
    assert (DIST/image_ref.lstrip("/")).read_bytes() == (ROOT/image_ref.lstrip("/")).read_bytes()
    for p in PAGES:
        assert (image_ref in documents[DIST/p.output].refs) == (p.output == BY_ID["hem"].output)
assert 'class="am-radar"' not in home_markup
assert 'class="fl-match-flow"' not in match_markup
assert match_markup.count('class="fl-match-radar-hero"') == 1
assert match_markup.count('class="am-radar"') == 1
assert match_markup.count('class="fl-radar-sweep"') == 1
# Effektiviseringssidan behåller sin egen herobild och självanalysen, utan AI-kort.
eff_page = DIST/BY_ID["effektiviseringsanalys"].output
eff_markup = eff_page.read_text(encoding="utf-8")
assert eff_markup.index('id="fl-eff-app"') < eff_markup.index('id="fl-eff-early-inquiry"')
assert 'id="fl-eff-automation"' not in eff_markup
assert "AI-agenter och automatiserade arbetsflöden" not in eff_markup
eff_image = "/assets/images/effektivisering-digital-hero.webp"
assert eff_image in documents[eff_page].refs
home_image = "/assets/images/effektivisering-ai-agenter.webp"
assert eff_image not in documents[DIST/BY_ID["hem"].output].refs
assert home_image in documents[DIST/BY_ID["hem"].output].refs
assert re.search(r'<div class="fl-eff-home-photo fl-home-service-photo"><img src="/assets/images/effektivisering-ai-agenter.webp"[^>]*></div>', home_markup)
assert (DIST/home_image.lstrip("/")).read_bytes() == (ROOT/home_image.lstrip("/")).read_bytes()
# Startsidan använder en gemensam komponent och samma två handlingar per tjänst.
assert len(re.findall(r'<article[^>]*class="[^"]*\bfl-home-service-card\b[^"]*"[^>]*>', home_markup)) == 3
assert home_markup.count('class="fl-home-service-actions"') == 3
assert re.search(r'data-contact-topic="Effektivisering">Skicka förfrågan</button>', home_markup)
for p in PAGES:
    assert (home_image in documents[DIST/p.output].refs) == (p.output == BY_ID["hem"].output)
# Digitala tjänsteheros: varje bild är unik för sin undersida.
digital_heroes = (
    ("affarsmatch", "affarsmatch-digital-hero.webp"),
    ("effektiviseringsanalys", "effektivisering-digital-hero.webp"),
    ("foretag", "webbplatser-digital-hero.webp"),
    ("verktyg", "kostnadsfria-verktyg-digital-hero.webp"),
)
for key, filename in digital_heroes:
    image_ref = "/assets/images/" + filename
    markup = (DIST/BY_ID[key].output).read_text(encoding="utf-8")
    assert markup.count("fl-digital-service-hero") == 1
    assert markup.count("fl-digital-service-media") == 1
    assert markup.index("fl-digital-service-deck") < markup.index("fl-digital-service-media")
    assert image_ref in documents[DIST/BY_ID[key].output].refs
    assert (DIST/image_ref.lstrip("/")).read_bytes() == (ROOT/image_ref.lstrip("/")).read_bytes()
    for p in PAGES:
        assert (image_ref in documents[DIST/p.output].refs) == (p.output == BY_ID[key].output)
    assert 'data-fl-wave="inner-' not in markup
catalog_markup = (DIST/BY_ID["verktyg"].output).read_text(encoding="utf-8")
for preserved in (
    "Använd direkt. Inspireras till egna lösningar.",
    "Använd digitala arbetsverktyg utan kostnad och utan konto. Fler verktyg utvecklas utifrån era behov.",
    "Hittar ni en funktion som skulle passa er verksamhet?",
    "Behovsanpassade versioner kan utvecklas för ert interna arbete eller integreras på er webbplats till nytta för era kunder.",
    'href="#lab-tools">Utforska arbetsverktygen',
):
    assert preserved in catalog_markup, preserved
# All 12 tool cards share a photo, a separate category, and their native link.
assert catalog_markup.count('class="fl-catalog-media"') == len(TOOLS)
assert catalog_markup.count('class="fl-catalog-content"') == len(TOOLS)
assert catalog_markup.count('class="fl-catalog-category"') == len(TOOLS)
assert 'class="lab-card-top"' not in catalog_markup
assert catalog_markup.count('class="tag">') == sum(bool(t.meta.get("status")) for t in TOOLS)
catalog_text = unescape(catalog_markup)
for tool in TOOLS:
    photo = f"assets/tool-photos/{tool.id}.jpg"
    assert f'/{photo}' in documents[DIST/BY_ID["verktyg"].output].refs
    assert (DIST/photo).read_bytes() == (ROOT/photo).read_bytes()
    assert tool.meta["name"] in catalog_text and tool.meta["description"] in catalog_text
    assert f'data-go="{tool.id}" href="{tool.path}" aria-label=' in catalog_markup
# Targeted editorial and presentation regression checks.
privacy_markup = (DIST/BY_ID["information"].output).read_text(encoding="utf-8")
assert "Externa tjänster och överföringar</h2>" not in privacy_markup
assert "Web3Forms kan även lagra" not in privacy_markup
assert "Klagomål om personuppgiftshantering" not in privacy_markup
assert "eller vill utöva era rättigheter" not in privacy_markup
assert 'rätt att lämna klagomål till <a href="https://www.imy.se/"' in privacy_markup
assert 'kontakt@funktionlab.se</a> om ni har frågor.</p>' in privacy_markup
assert privacy_markup.count('class="info-card"') == 7
match_markup = (DIST/BY_ID["affarsmatch"].output).read_text(encoding="utf-8")
assert match_markup.count('id="fl-match-service-promise"') == 1
assert "Arbetet utförs <span>åt er.</span>" in match_markup
assert "Ni behöver inte lära er ytterligare ett system." in match_markup
assert 'class="fl-match-service-details"' not in match_markup
assert 'id="fl-am-signals-title"' not in match_markup
assert re.search(r'</header>\s*<article id="affarsmatch-page-hero"', match_markup)
assert match_markup.index('id="fl-match-service-promise"') < match_markup.index('id="affarsmatch-method-title"') < match_markup.index('id="affarsmatch-leveransexempel"')
assert "fornamn.efternamn@nordhamn.example" in match_markup and "Karin Ek" not in match_markup
assert "Hej Karin!" not in match_markup and "karin.ek@nordhamn.example" not in match_markup
assert match_markup.index('class="fl-am-demo-flow"') < match_markup.index('id="affarsmatch-demo"') < match_markup.index('id="sd-output"') < match_markup.index('id="affarsmatch-leveransexempel"')
assert 'id="sd-skip"' not in match_markup and 'Visa kundförslaget direkt' not in match_markup
assert 'Visa ett exempel på kundsökning</button>' in match_markup
assert match_markup.count('data-sd-start') == 1
assert "Så hittar vi nya kunder åt er" in match_markup
assert "Följ ett fiktivt exempel" in match_markup
assert 'class="fl-am-demo-stage fl-am-demo-stage-input"' in match_markup
assert 'class="fl-am-demo-stage fl-am-demo-stage-delivery"' in match_markup
assert "Ert erbjudande i exemplet" in match_markup and "Det ni får av Affärsmatch" in match_markup
assert 'Se en simulerad sökning som leder fram till kundförslaget nedan.' not in match_markup
assert 'Fiktivt kundförslag' in match_markup
for key, selector in (("resurser", ".fl-resources-hero::after"),):
    markup = (DIST/BY_ID[key].output).read_text(encoding="utf-8")
    sheets = re.findall(r'<link rel="stylesheet" href="(/assets/generated/css/[^"]+)">', markup)
    css = "\n".join((DIST/path.lstrip("/")).read_text(encoding="utf-8") for path in sheets)
    assert any("logo-symbol.webp" in m for m in re.findall(re.escape(selector)+r"\s*\{([^}]*)", css))
about_markup = (DIST/BY_ID["om"].output).read_text(encoding="utf-8")
assert 'class="fl-about-vision"' not in about_markup
assert "Jag har tio års erfarenhet från mediebranschen inom marknadsföring, grafisk teknik och entreprenörskap samt tio års erfarenhet från fastighetsbranschen" in about_markup
assert about_markup.count("Min övertygelse är att digital teknik ska anpassas efter företagens arbetssätt och behov, inte tvärtom.") == 1
assert about_markup.index('class="fl-editorial-lead fl-founder"') < about_markup.index("Min övertygelse är att digital teknik ska anpassas efter företagens arbetssätt och behov, inte tvärtom.") < about_markup.index('class="fl-founder-signature"') < about_markup.index('class="fl-about-contact"')
assert (DIST/"assets/images/logo-symbol.webp").is_file()
catalog = documents[DIST/BY_ID["verktyg"].output]
assert all(t.path in catalog.refs for t in TOOLS)
assert "flPeriodReadXlsx" not in "".join((DIST/ref.lstrip("/")).read_text(encoding="utf-8") for ref in documents[DIST/"index.html"].refs if ref.startswith("/assets/generated/js/"))
xml = ElementTree.parse(DIST/"sitemap.xml")
assert {x.text for x in xml.findall(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc")} == {ORIGIN+p.path for p in PAGES}
assert "Sitemap: "+ORIGIN+"/sitemap.xml" in (DIST/"robots.txt").read_text()
assert all(path.split("#")[0] in {p.path for p in PAGES} for path in LEGACY_HASHES.values())
for file in DIST.rglob("*.css"):
    for match in re.finditer(r"url\(([^)]*)\)", file.read_text(encoding="utf-8"), re.I):
        ref = match[1].strip().strip('"\'')
        if not ref or ref.startswith(("#", "data:", "http:", "https:", "//", "blob:")):
            continue
        target = target_for(file, ref)
        assert target is not None and target.exists(), (str(file), ref)

if options.skip_node:
    print("OBS: Node-kontrollen är inte körd. GitHub Actions måste köra den.")
else:
    for script in sorted(DIST.rglob("*.js")):
        subprocess.run(["node", "--check", str(script)], check=True)
    print("PASS: JavaScript syntax.")
print(f"PASS: {len(PAGES)} native pages, 12 isolated tools, {len(DEMO_PAGES)} unchanged demos, SEO, links, resources and script order.")
