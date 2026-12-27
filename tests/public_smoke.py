"""Exercise the actual dist/ artifact in Chromium, blocking external traffic."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os
import re
import sys
import io
import zipfile
from xml.sax.saxutils import escape
from playwright.sync_api import expect
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from site_pages import BY_ID, LEGACY_HASHES

def xlsx(rows, date1904=False):
    """Minimal stored XLSX fixture, without external libraries."""
    sheet = []
    for i, row in enumerate(rows,1):
        cells = []
        for j, value in enumerate(row):
            ref = f"{chr(65+j)}{i}"
            if isinstance(value, (int, float)):
                cells.append(f'<c r="{ref}"><v>{value}</v></c>')
            else:
                cells.append(f'<c r="{ref}" t="inlineStr"><is><t>{escape(value)}</t></is></c>')
        sheet.append(f'<row r="{i}">{"".join(cells)}</row>')
    data = io.BytesIO()
    with zipfile.ZipFile(data,"w",compression=zipfile.ZIP_STORED) as z:
        z.writestr("xl/worksheets/sheet1.xml",'<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+"".join(sheet)+"</sheetData></worksheet>")
        if date1904:
            z.writestr("xl/workbook.xml", '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><workbookPr date1904="1"/><sheets><sheet name="Blad1" sheetId="1"/></sheets></workbook>')
    return data.getvalue()

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
class QuietServer(ThreadingHTTPServer):
    def handle_error(self, request, client_address):
        # Navigation may cancel an in-flight local asset download. Only ignore
        # the resulting client disconnect, not HTTP failures or browser errors.
        if isinstance(sys.exc_info()[1], (BrokenPipeError, ConnectionResetError)):
            return
        super().handle_error(request, client_address)

server = QuietServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT / "dist")))
Thread(target=server.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{server.server_port}/"
VIEWS = {
    "hem": "#fl-start", "affarsmatch": "#affarsmatch-section",
    "effektiviseringsanalys": "#effektiviseringsanalys",
    "foretag": "#fl-business-demo", "om": "#about-section",
    "forslag": "#request-section", "information": "#information-section", "verktyg": "#catalog-view",
    "resurser": "#fl-resources-page",
}
# The public service page has a stable matching heading even if its container ID changes.
TOOLS = {
    "savings": ["fls-demo", "fls-run"], "period": ["flp-demo", "flp-run"],
    "anomaly": ["fla-demo", "fla-run"], "chart": ["flchart-example"],
    "peak": ["peak-demo", "peak-analyze"], "invest": ["inv-example"],
    "scenario": ["sc-example"], "workflow": ["wf-add-task", "wf-add-decision"],
    "aterbruk": ["example"], "forandringar": ["fd-example"],
    "energy": ["ea-reset", "ea-optimize"], "offert": ["sampleOffers", "run"],
}
with sync_playwright() as pw:
    executable = os.environ.get("CHROMIUM_PATH")
    browser = pw.chromium.launch(executable_path=executable, args=["--no-sandbox"])
    for width in (1440,390):
        page = browser.new_page(viewport={"width":width,"height":844})
        errors, missing = [], []
        def record_page_error(error):
            detail = f"{page.url}: {getattr(error, 'stack', None) or str(error)}"
            errors.append(detail)
            print("BROWSER ERROR:", detail, flush=True)
        page.on("pageerror", record_page_error)
        page.on("response", lambda r: missing.append(r.url) if r.url.startswith(BASE) and r.status >= 400 else None)
        page.context.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) else r.abort())
        page.add_init_script("window.__flPrintCalls = 0; window.print = () => { window.__flPrintCalls++; };")
        def go(route):
            page.goto(BASE.rstrip("/") + BY_ID[route].path, wait_until="load")
            assert page.url == BASE.rstrip("/") + BY_ID[route].path
            assert page.evaluate("document.querySelectorAll('main h1').length") == 1
        def check_privacy_link(form):
            link = form.get_by_role("link", name="Informationshantering", exact=True)
            button = form.get_by_role("button", name="Skicka förfrågan", exact=True)
            expect(link).to_have_attribute("href", "/informationshantering/")
            expect(link).to_have_attribute("target", "_blank")
            expect(button).to_be_enabled()
            link.scroll_into_view_if_needed()
            assert link.evaluate("""e => {
                const b=e.closest('form').querySelector('button[type=submit]');
                const r=e.getBoundingClientRect(), s=b.getBoundingClientRect();
                const group=e.closest(".fl-inquiry-submit,.fl-contact-actions");
                const gapY=Math.max(0,r.top-s.bottom,s.top-r.bottom);
                return group?.contains(b) && r.width>0 && r.height>=44 && gapY<80 &&
                    r.left>=0 && r.right<=innerWidth+1;
            }"""), ("Privacy link not near submit or clipped", width)
            name = form.locator('input[name=name]')
            name.fill("Testperson")
            with page.context.expect_page() as popup_info:
                link.click()
            popup = popup_info.value
            popup.wait_for_url(BASE.rstrip("/") + BY_ID["information"].path)
            expect(popup.locator("#information-section")).to_be_visible()
            popup.close()
            expect(name).to_have_value("Testperson")
            expect(button).to_be_enabled()
        page.goto(BASE, wait_until="load")
        # A legacy bookmark, query-string preservation and native history.
        page.goto(BASE + "?source=test#affarsmatch")
        page.wait_for_url(BASE + "affarsmatchning/?source=test")
        page.goto(BASE + "verktygslada.html#chart")
        page.wait_for_url(BASE.rstrip("/") + BY_ID["chart"].path)
        go("verktyg")
        expect(page.locator("#catalog-results article")).to_have_count(12)
        # Check responsive card geometry and photo/label separation.
        page.locator("#catalog-results .fl-card-photo").evaluate_all(
            "(imgs) => Promise.all(imgs.map(img => { img.loading = 'eager'; return img.decode(); }))")
        assert page.locator("#catalog-results").evaluate("""el => {
            const rect = node => node.getBoundingClientRect();
            const cards = [...el.querySelectorAll(".tool-card")];
            const rows = new Map();
            for (const card of cards) {
                const r = rect(card), media = card.querySelector(".fl-catalog-media");
                const image = media.querySelector("img"), m = rect(media);
                const c = rect(card.querySelector(".fl-catalog-category"));
                const footer = rect(card.querySelector(".card-foot"));
                const button = rect(card.querySelector(".open-tool"));
                if (r.width <= 0 || !image.naturalWidth || Math.abs(m.width / m.height - 2) > .05 ||
                    c.top < m.bottom || button.height < 43 || button.right > r.right + 1 ||
                    r.left < 0 || r.right > innerWidth + 1 ||
                    card.scrollWidth > card.clientWidth + 1 ||
                    getComputedStyle(media, "::after").content !== "none") return false;
                const row = Math.round(r.top);
                if (rows.has(row)) {
                    const previous = rows.get(row);
                    if (Math.abs(previous.height - r.height) > 2 || Math.abs(previous.bottom - footer.bottom) > 2)
                        return false;
                } else rows.set(row, {height:r.height, bottom:footer.bottom});
            }
            return true;
        }"""), ("Katalog: enhetliga fotografier och kort", width)
        card_width = page.locator("#catalog-results article").first.bounding_box()["width"]
        page.locator('#filters [data-filter="Ekonomi & beslut"]').click()
        expect(page.locator('#filters [data-filter="Ekonomi & beslut"]')).to_have_attribute("aria-pressed", "true")
        expect(page.locator("#catalog-results article:visible")).to_have_count(2)
        assert abs(page.locator("#catalog-results article:visible").first.bounding_box()["width"] - card_width) < 2
        page.locator('#filters [data-filter="Alla"]').click()
        expect(page.locator("#catalog-results article:visible")).to_have_count(12)
        page.locator("#search").fill("zzzz-inget-resultat")
        expect(page.locator("#catalog-empty")).to_be_visible()
        page.locator("#search").fill("")
        expect(page.locator("#catalog-results article:visible")).to_have_count(12)
        page.locator('#catalog-results a[data-go="chart"]').click()
        page.wait_for_url(BASE.rstrip("/") + BY_ID["chart"].path)
        page.reload(wait_until="load")
        expect(page.locator("#chart-view")).to_be_visible()
        page.go_back(wait_until="load")
        page.wait_for_url(BASE.rstrip("/") + BY_ID["verktyg"].path)
        page.go_forward(wait_until="load")
        expect(page.locator("#chart-view")).to_be_visible()

        hero_metrics = {}
        for route,selector in VIEWS.items():
            go(route)
            if route=="foretag":
                page.get_by_role("heading",name="Utveckla er webbplats",exact=True).first.wait_for(state="visible")
                offers = page.locator(".fl-web-offerings")
                expect(offers).to_be_visible()
                expect(offers.get_by_role("heading",name="Våra webbtjänster",exact=True)).to_be_visible()
                expect(offers.locator(".fl-web-offering")).to_have_count(2)
                expect(offers.locator(".fl-web-offering-icon")).to_have_count(2)
                expect(offers.locator(".fl-web-offering-audience")).to_have_count(0)
                expect(page.locator(".fl-web-adaptation")).to_have_count(0)
                for title in ("Komplett interaktiv webbplats", "Interaktiva funktioner"):
                    expect(offers.get_by_role("heading", name=title, exact=True)).to_be_visible()
                expect(page.locator("#fl-web-benefits")).to_have_count(0)
                positioning=page.locator("#fl-web-positioning")
                expect(positioning.get_by_role("heading",name="Interaktiva webbplatser",exact=True)).to_be_visible()
                expect(positioning.get_by_text("Nästa steg i webbutvecklingen",exact=True)).to_be_visible()
                expect(page.locator("[data-fl-web-scroll]")).to_have_attribute("aria-controls","fl-web-positioning")
                expect(page.locator("#fl-web-demos .fl-web-example-card")).to_have_count(2)
                live = page.locator("#fl-web-live")
                expect(live).to_be_visible()
                expect(live.locator(".fl-web-live-screen")).to_have_count(2)
                expect(live.get_by_role("heading",name="Traditionell informationswebbplats",exact=True)).to_be_visible()
                expect(live.get_by_role("heading",name="Interaktiv webbplats",exact=True)).to_be_visible()
                expect(live.locator("#fl-live-static-service-0")).to_have_text("Invändig målning")
                live.locator("#fl-live-quantity").fill("50")
                assert live.locator("#fl-live-price").inner_text().replace("\xa0"," ").replace("\u202f"," ") == "12 000 kr"
                expect(live.locator("#fl-live-quantity-value")).to_have_text("50 m²")
                expect(live.locator("#fl-live-deduction-details")).to_be_hidden()
                live.locator("#fl-live-deduction-toggle").click()
                expect(live.locator("#fl-live-deduction-details")).to_be_visible()
                assert live.locator("#fl-live-price").inner_text().replace("\xa0"," ").replace("\u202f"," ") == "9 480 kr"
                live.locator("#fl-live-deduction-toggle").click()
                live.locator("#fl-live-preview").click()
                expect(live.locator("#fl-live-selection")).to_be_visible()
                expect(live.locator("#fl-live-summary")).to_contain_text("50 m²")
                live.locator("#fl-live-extra").select_option("1")
                assert live.locator("#fl-live-summary-price").inner_text().replace("\xa0"," ").replace("\u202f"," ") == "13 800 kr"
                live.locator("#fl-live-contact").click()
                expect(live.locator("#fl-live-contact-details")).to_be_visible()
                live.locator("#fl-live-industry").select_option("vvs")
                expect(live.locator("#fl-live-quantity-value")).to_have_text("2 st")
                expect(live.locator("#fl-live-static-service-0")).to_have_text("Byta blandare")
                expect(live.locator("#fl-live-service-0")).to_have_text("Byta blandare")
                expect(live.locator("#fl-live-selection")).to_be_hidden()
                assert live.locator("#fl-live-image").evaluate("async e=>{await e.decode();return e.naturalWidth>0}")
                assert live.locator("#fl-live-static-image").evaluate("async e=>{await e.decode();return e.naturalWidth>0}")
                live.locator("#fl-live-service-1").click()
                assert live.locator("#fl-live-price").inner_text().replace("\xa0"," ").replace("\u202f"," ") == "6 400 kr"
                live.locator("#fl-live-extra").select_option("1")
                assert live.locator("#fl-live-price").inner_text().replace("\xa0"," ").replace("\u202f"," ") == "8 000 kr"
                live.locator("#fl-live-industry").select_option("stad")
                expect(live.locator("#fl-live-deduction-toggle")).to_have_text("Visa pris med RUT-avdrag")
                live.locator("#fl-live-deduction-toggle").click()
                assert live.locator("#fl-live-price").inner_text().replace("\xa0"," ").replace("\u202f"," ") == "1 200 kr"
                live.locator("#fl-live-industry").select_option("konsult")
                expect(live.locator("#fl-live-deduction")).to_be_hidden()
                live.locator("#fl-live-reset").click()
                expect(live.locator("#fl-live-industry")).to_have_value("maleri")
                expect(live.locator("#fl-live-deduction-details")).to_be_hidden()
                expect(live.locator("#fl-live-selection")).to_be_hidden()
                assert live.evaluate("e => e.scrollWidth <= e.clientWidth+1 && [...e.querySelectorAll('.fl-web-live-screen')].every(c => c.scrollWidth<=c.clientWidth+1)"), ("Webbdemo: ingen overflow",width)
                assert offers.evaluate("""e => {
                    const [first,second]=e.querySelectorAll('.fl-web-offering');
                    const a=first.getBoundingClientRect(), b=second.getBoundingClientRect();
                    const buttons=[first,second].map(c=>c.querySelector('.fl-web-offering-cta').getBoundingClientRect());
                    const features=[first,second].map(c=>c.querySelector('.fl-web-offering-features').getBoundingClientRect());
                    const descriptions=[first,second].map(c=>c.querySelector('.fl-web-offering-heading + p').getBoundingClientRect());
                    const same=(x,y)=>Math.abs(x-y)<=2;
                    return e.nextElementSibling.id==='fl-web-positioning' &&
                        e.nextElementSibling.nextElementSibling.id==='fl-web-demos' &&
                        e.scrollWidth<=e.clientWidth+1 &&
                        [first,second].every(c=>c.scrollWidth<=c.clientWidth+1 &&
                            c.querySelectorAll('.fl-web-offering-features li').length===(c===first?3:2) &&
                            c.querySelectorAll('.fl-web-offering-cta').length===1) &&
                        same(a.width,b.width) && buttons.every(c=>c.height>=48) &&
                        (innerWidth>850 ? b.left>=a.right-1 && same(a.top,b.top) && same(a.height,b.height) &&
                            same(buttons[0].bottom,buttons[1].bottom) &&
                            (!CSS.supports('grid-template-rows','subgrid') ||
                                (same(descriptions[0].top,descriptions[1].top) &&
                                 same(features[0].top,features[1].top) &&
                                 same(features[0].height,features[1].height))) :
                            b.top>=a.bottom-1 && same(a.left,b.left));
                }"""), ("Enhetliga webberbjudanden med säljknappar",width)
                for option,subject,heading in (
                    ("komplett","Förfrågan: Komplett interaktiv webbplats","Förfrågan om ny webbplats"),
                    ("funktion","Förfrågan: Interaktiv funktion till befintlig webbplats","Förfrågan om en interaktiv funktion"),
                ):
                    offers.locator('button[data-web-offering="'+option+'"]').click()
                    expect(page.get_by_role("dialog")).to_be_visible()
                    expect(page.locator("#fl-contact-heading")).to_have_text(heading)
                    expect(page.locator('#fl-web-request-form input[name="subject"]')).to_have_value(subject)
                    page.get_by_role("button",name="Stäng rutan",exact=True).click()
            else:
                page.locator(selector).wait_for(state="visible")
            if route in ("affarsmatch", "effektiviseringsanalys", "foretag", "verktyg"):
                hero = page.locator(".fl-digital-service-hero")
                expect(hero).to_have_count(1)
                expect(hero.locator("svg.fl-home-wave-light, [data-fl-wave]")).to_have_count(0)
                image = hero.locator(".fl-digital-service-media img")
                expect(image).to_have_attribute("src", "/assets/images/" + {
                    "affarsmatch": "affarsmatch-digital-hero.webp",
                    "effektiviseringsanalys": "effektivisering-digital-hero.webp",
                    "foretag": "webbplatser-digital-hero.webp",
                    "verktyg": "kostnadsfria-verktyg-digital-hero.webp",
                }[route])
                image.evaluate("img => img.decode()")
                assert hero.evaluate("""el => {
                    const deck=el.querySelector('.fl-digital-service-deck');
                    const media=el.querySelector('.fl-digital-service-media');
                    const img=media.querySelector('img');
                    const a=deck.getBoundingClientRect(), b=media.getBoundingClientRect();
                    const c=img.getBoundingClientRect();
                    const near=(x,y)=>Math.abs(x-y)<=2;
                    return el.firstElementChild===deck && img.naturalWidth===1672 &&
                        img.naturalHeight===941 && Math.abs(c.width/c.height-1672/941)<0.01 &&
                        near(b.width,c.width) && near(b.height,c.height) &&
                        getComputedStyle(img).objectFit==='contain' &&
                        el.scrollWidth<=el.clientWidth+1 &&
                        (innerWidth>1050 ? b.left>=a.right-1 : b.top>=a.bottom-1);
                }"""), ("Digital tjänstehero: ordning, bildformat och layout", route, width)
                hero_metrics[route] = hero.evaluate("""el => {
                    const deck=el.querySelector('.fl-digital-service-deck');
                    const copy=deck.querySelector('.sd-signature-copy,.fl-service-copy');
                    const heading=copy.querySelector('h1,h2');
                    const body=copy.querySelector('p');
                    const media=el.querySelector('.fl-digital-service-media');
                    const r=el.getBoundingClientRect();
                    const size=e=>parseFloat(getComputedStyle(e).fontSize);
                    return {width:r.width,height:r.height,mediaWidth:media.getBoundingClientRect().width,
                        title:size(heading),body:size(body),padding:parseFloat(getComputedStyle(el).paddingTop),
                        CTA:deck.querySelector('button,a.fl-modern-cta').getBoundingClientRect().height};
                }""")
                assert 28<=hero_metrics[route]["title"]<=45
                assert 15<=hero_metrics[route]["body"]<=18
                assert hero_metrics[route]["CTA"]>=54
                if route=="verktyg":
                    ref=hero_metrics["effektiviseringsanalys"]
                    metric=hero_metrics[route]
                    for key in ("width","mediaWidth"):
                        assert abs(metric[key]-ref[key])<=2, ("Bibehållen bredd i verktygshero",key,width)
                    assert 28<=metric["title"]<=36 and 15<=metric["body"]<=16, ("Kompakt verktygshero: typografi",metric,width)
                    assert metric["padding"]<=26
                    if width>1050:
                        assert metric["title"]<ref["title"] and metric["body"]<ref["body"]
                        assert metric["height"]<=ref["height"]+24, ("Kompakt verktygshero: höjd",metric,ref)
                    assert hero.locator(".fl-service-copy em").evaluate(
                        "e => {const size=parseFloat(getComputedStyle(e).fontSize);return size>=16 && size<=19;}")
                    expect(hero.locator(".fl-service-copy em")).to_have_text("Använd direkt. Inspireras till egna lösningar.")
                    expect(hero.locator(".fl-tool-website-inspiration")).to_contain_text("Behovsanpassade versioner")
                    expect(hero.locator(".fl-modern-cta")).to_have_attribute("href","#lab-tools")
                    expect(page.locator("#catalog-results article")).to_have_count(12)
                if len(hero_metrics)==3:
                    ref=hero_metrics["effektiviseringsanalys"]
                    for service,metric in hero_metrics.items():
                        for key in ("width","mediaWidth","title","body","padding"):
                            assert abs(metric[key]-ref[key])<=2, ("Enhetlig tjänstehero",service,key,metric,ref)
                        if width>1050:
                            assert abs(metric["height"]-ref["height"])<=24, ("Enhetlig desktophero",service,metric,ref)
                visual_dir=os.environ.get("FL_TEST_PDF_DIR")
                if visual_dir:
                    dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
                    hero.screenshot(path=str(dest/f"digital-hero-{route}-{width}px.png"), animations="disabled")
                if route=="verktyg":
                    hero.locator(".fl-modern-cta").click()
                    expect(page.locator("#lab-tools")).to_be_in_viewport(timeout=5000)
            if route == "hem":
                main_hero = page.locator("#fl-start .fl-main-hero")
                photo = main_hero.locator(".fl-main-hero-photo")
                expect(photo.locator("[data-fl-wave]")).to_have_count(0)
                expect(photo.locator("svg.fl-main-hero-orbit")).to_have_count(1)
                expect(photo.locator("circle.fl-main-hero-orbit-ring")).to_have_count(1)
                assert photo.locator("circle.fl-main-hero-orbit-ring").evaluate("""e => {
                    const r=e.getBoundingClientRect();
                    return r.width>0 && Math.abs(r.width-r.height)<0.5;
                }"""), ("Ljusbanan ska vara en perfekt cirkel",width)
                image = photo.locator("img")
                expect(image).to_have_attribute("src", "/assets/images/funktionlab-huvudhero-cirkel.webp")
                image.evaluate("img => img.decode()")
                assert main_hero.evaluate("""el => {
                    const copy=el.querySelector('.fl-main-hero-copy');
                    const media=el.querySelector('.fl-main-hero-photo');
                    const img=media.querySelector('img');
                    const a=copy.getBoundingClientRect(), b=media.getBoundingClientRect();
                    const r=img.getBoundingClientRect();
                    return img.naturalWidth===1254 && img.naturalHeight===1254 &&
                        getComputedStyle(img).objectFit==='contain' &&
                        r.width>0 && r.height>0 && el.scrollWidth<=el.clientWidth+1 &&
                        (innerWidth>1100 ? b.left>=a.right-1 : a.top>=b.bottom-1);
                }"""), ("Huvudhero: originalets layout och komplett bildmotiv",width)
                visual_dir=os.environ.get("FL_TEST_PDF_DIR")
                if visual_dir:
                    dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
                    main_hero.screenshot(path=str(dest/f"huvudhero-digital-{width}px.png"), animations="disabled")
                expect(page.locator(".fl-match-flow, .am-radar")).to_have_count(0)
                for image_class, filename in (("fl-match-home-photo", "affarsmatch-startsida.webp"),
                                             ("fl-web-home-photo", "webbplatser-startsida.webp")):
                    photo = page.locator("." + image_class)
                    expect(photo).to_be_visible()
                    expect(photo.locator("svg, [data-fl-wave]")).to_have_count(0)
                    image = photo.locator("img")
                    expect(image).to_have_attribute("src", "/assets/images/" + filename)
                    image.scroll_into_view_if_needed()
                    image.evaluate("img => img.decode()")
                    assert photo.evaluate("""el => {
                        const img=el.querySelector('img');
                        const a=el.getBoundingClientRect(), b=img.getBoundingClientRect();
                        const near=(x,y)=>Math.abs(x-y)<=2;
                        return img.naturalWidth===1672 && img.naturalHeight===941 &&
                            near(a.left,b.left) && near(a.right,b.right) &&
                            near(a.top,b.top) && near(a.bottom,b.bottom) &&
                            el.scrollWidth<=el.clientWidth+1;
                    }"""), (image_class,width)
                    visual_dir=os.environ.get("FL_TEST_PDF_DIR")
                    if visual_dir:
                        dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
                        photo.screenshot(path=str(dest/f"{image_class}-{width}px.png"), animations="disabled")
            if route == "affarsmatch":
                radar = page.locator("#affarsmatch-page-hero .fl-match-radar-hero")
                expect(radar).to_be_visible()
                expect(page.locator(".fl-match-flow")).to_have_count(0)
                expect(radar.locator(".am-radar svg")).to_be_visible()
                assert radar.evaluate("""e => {
                    const intro=e.parentElement.querySelector('.fl-match-intro');
                    const title=intro.querySelector('#affarsmatch-method-title');
                    const a=intro.getBoundingClientRect(), b=e.getBoundingClientRect();
                    return title && (innerWidth>820 ? b.left>=a.right-1 : b.top>=a.bottom-1);
                }"""), ("Radarn vid Så fungerar Affärsmatch",width)
                radar.scroll_into_view_if_needed()
                expect(radar).to_have_class(re.compile(r"\bfl-radar-visible\b"), timeout=8000)
                sweep = radar.locator(".fl-radar-sweep")
                initial = sweep.get_attribute("transform")
                page.wait_for_function(
                    """initial => document.querySelector('#affarsmatch-page-hero .fl-radar-sweep')
                        .getAttribute('transform') !== initial""", arg=initial)
                assert sweep.get_attribute("transform").endswith(" 120 120)")
                assert radar.evaluate("""e => {
                    const svg=e.querySelector('svg').getBoundingClientRect();
                    const r=e.getBoundingClientRect();
                    return svg.width>0 && Math.abs(svg.width-svg.height)<2 &&
                        svg.left>=r.left-1 && svg.right<=r.right+1 &&
                        svg.top>=r.top-1 && svg.bottom<=r.bottom+1;
                }"""), ("Radarn måste rymmas i sin bildyta",width)
                page.emulate_media(reduced_motion="reduce")
                expect(radar).not_to_have_class(re.compile(r"\bfl-radar-visible\b"), timeout=8000)
                page.emulate_media(reduced_motion="no-preference")
                visual_dir=os.environ.get("FL_TEST_PDF_DIR")
                if visual_dir:
                    dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
                    radar.screenshot(path=str(dest/f"affarsmatch-radar-{width}px.png"), animations="disabled")
            if route == "hem":
                layout = page.locator("#fl-start").evaluate("""el => {
                    const cards=[...el.querySelectorAll(':scope > .fl-home-service-card')];
                    const near=(x,y)=>Math.abs(x-y)<=2;
                    const desktop=innerWidth>1050;
                    const metrics=cards.map(card=>{
                        const copy=card.querySelector('.fl-home-service-copy');
                        const photo=card.querySelector('.fl-home-service-photo');
                        const actions=card.querySelector('.fl-home-service-actions');
                        const title=copy.querySelector('h2'), body=copy.querySelector('p');
                        const [primary,secondary]=actions.children;
                        const rect=element=>{
                            const {left,right,top,bottom,width,height}=element.getBoundingClientRect();
                            return {left,right,top,bottom,width,height};
                        };
                        const c=rect(card), p=rect(photo), a=rect(copy), first=rect(primary), second=rect(secondary);
                        return {c,p,a,first,second,titleFont:getComputedStyle(title).fontSize,
                            bodyFont:getComputedStyle(body).fontSize,background:getComputedStyle(card).backgroundColor,
                            primaryColor:getComputedStyle(primary).backgroundColor,secondaryColor:getComputedStyle(secondary).backgroundColor,
                            radius:getComputedStyle(card).borderRadius,
                            clean:copy.querySelectorAll('h2').length===1 && copy.querySelectorAll('p').length===1 &&
                                actions.children.length===2 && !copy.querySelector('ul, ol') &&
                                card.scrollWidth<=card.clientWidth+1 && copy.scrollWidth<=copy.clientWidth+1 &&
                                first.height>=44 && second.height>=44 &&
                                (desktop ? near(p.right,c.right)&&near(p.top,c.top)&&near(p.bottom,c.bottom)&&p.left>=a.right-1
                                         : near(p.width,card.clientWidth)&&a.top>=p.bottom-1)
                        };
                    });
                    const ref=metrics[0];
                    return {metrics,good:metrics.length===3&&metrics.every(m=>m.clean&&
                        near(m.c.left,ref.c.left)&&near(m.c.right,ref.c.right)&&near(m.p.width,ref.p.width)&&
                        (!desktop||(near(m.c.height,ref.c.height)&&near(m.p.height,ref.p.height)&&
                            near(m.first.width,ref.first.width)&&near(m.second.width,ref.second.width)))&&
                        m.titleFont===ref.titleFont&&m.bodyFont===ref.bodyFont&&m.background===ref.background&&
                        m.primaryColor===ref.primaryColor&&m.secondaryColor===ref.secondaryColor&&m.radius===ref.radius)};
                }""")
                assert layout["good"], ("Enhetliga tjänstekort på startsidan",width,layout)
                for topic in ("Affärsmatchning","Effektivisering","Interaktiv webbplats"):
                    expect(page.locator('#fl-start > .fl-home-service-card button[data-contact-topic="'+topic+'"]')).to_be_enabled()
                # Website and industry cards: matching palette, common edges and accessible controls.
                assert page.locator("#fl-start").evaluate("""e => {
                    const match=e.querySelector('#affarsmatch-home-card');
                    const web=e.querySelector('.fl-web-home');
                    const industry=e.querySelector('#fl-industry-home');
                    const select=industry.querySelector('select');
                    const button=industry.querySelector('#fl-industry-request');
                    const a=match.getBoundingClientRect(), b=industry.getBoundingClientRect(), c=web.getBoundingClientRect();
                    const near=(x,y)=>Math.abs(x-y)<=2;
                    const m=getComputedStyle(match), w=getComputedStyle(web);
                    const copy=web.querySelector('.fl-web-home-copy');
                    return m.backgroundImage===w.backgroundImage &&
                        getComputedStyle(copy.querySelector('h2')).color===getComputedStyle(match.querySelector('h2')).color &&
                        getComputedStyle(web.querySelector('.fl-inquiry-cta')).backgroundColor===
                            getComputedStyle(match.querySelector('.fl-inquiry-cta')).backgroundColor &&
                        near(a.left,b.left) && near(a.right,b.right) &&
                        near(a.left,c.left) && near(a.right,c.right) &&
                        industry.scrollWidth<=industry.clientWidth+1 &&
                        select.getBoundingClientRect().height>=44 &&
                        button.getBoundingClientRect().height>=44;
                }"""), ("Ljust webbkortsutseende och gemensamma ytterkanter",width)
                industry_select = page.locator("#fl-industry-select")
                industry_select.select_option("maleri")
                expect(page.locator("#fl-industry-result-title")).to_have_text("Måleriföretag")
                expect(page.locator("#fl-industry-request")).to_have_attribute("data-contact-topic", "digitala lösningar för måleriföretag")
                industry_select.select_option("vvs")
                expect(page.locator("#fl-industry-result-title")).to_have_text("VVS- och ventilationsföretag")
                photo = page.locator(".fl-eff-home-photo")
                expect(photo.locator("svg")).to_have_count(0)
                image = photo.locator("img")
                expect(image).to_have_attribute("src", re.compile(r"/assets/images/effektivisering-ai-agenter\.webp$"))
                image.scroll_into_view_if_needed()
                expect(image).to_be_visible()
                page.wait_for_function("""() => {
                    const image=document.querySelector('.fl-eff-home-photo img');
                    return image && image.complete && image.naturalWidth>0;
                }""")
                expect(page.get_by_role("heading",name="Fler affärer. Enklare arbetsvardag.",exact=True)).to_be_visible()
                expect(page.locator("#fl-start .fl-free-intro, #fl-start .fl-resource-promo")).to_have_count(0)
                for key,label in (("affarsmatch","Hitta nya kunder"),("effektiviseringsanalys","Effektivisera arbetet"),("foretag","Utveckla er webbplats")):
                    expect(page.locator('#sidebar a[data-go="'+key+'"] .fl-main-label')).to_have_text(label)
            if route == "om":
                hero = page.locator("#about-section .fl-about-hero")
                expect(hero.locator("img, figure, [data-fl-wave]")).to_have_count(0)
                expect(hero.locator(".fl-about-hero-copy")).to_be_visible()
                assert hero.evaluate("""el => {
                    const copy = el.querySelector('.fl-about-hero-copy');
                    return getComputedStyle(el).display === 'block' &&
                        Math.abs(copy.getBoundingClientRect().width - el.clientWidth) < 2;
                }"""), "About hero must not reserve an empty image column"
                expect(page.locator("#about-section > .fl-about-vision")).to_have_count(0)
                founder = page.locator("#about-section > .fl-founder")
                expect(founder.get_by_text("Min övertygelse är att digital teknik ska anpassas efter företagens arbetssätt och behov, inte tvärtom.", exact=True)).to_be_visible()
                expect(page.locator("#about-section > .fl-about-contact")).to_be_visible()
                expect(page.locator("#about-section .fl-about-contact-cta")).to_have_attribute("href", "/kontakt/")
                assert founder.evaluate("""el => {
                    const signature=el.querySelector('.fl-founder-signature');
                    const principle=signature?.previousElementSibling;
                    return principle?.tagName==='P' &&
                        el.nextElementSibling?.classList.contains('fl-about-contact') &&
                        el.scrollWidth<=el.clientWidth+1;
                }"""), "Grundarpresentationen ska följas direkt av kontaktrutan"
                visual_dir=os.environ.get("FL_TEST_PDF_DIR")
                if visual_dir:
                    dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
                    founder.screenshot(path=str(dest/f"om-founder-{width}px.png"), animations="disabled")
            if route == "effektiviseringsanalys":
                expect(page.locator("#fl-eff-question-form")).to_be_visible()
                expect(page.locator("#fl-eff-automation")).to_have_count(0)
                expect(page.locator("#fl-eff-early-inquiry")).to_be_visible()
                assert page.locator("#fl-eff-app").evaluate(
                    "e => e.nextElementSibling.id === 'fl-eff-early-inquiry'")
                picture = page.locator(".fl-eff-intro-figure img")
                expect(picture).to_have_attribute("src", re.compile(
                    r"/assets/images/effektivisering-digital-hero\.webp$"))
                picture.scroll_into_view_if_needed()
                page.wait_for_function("""() => {
                    const image = document.querySelector('.fl-eff-intro-figure img');
                    return image.complete && image.naturalWidth === 1672 &&
                        image.naturalHeight === 941;
                }""")
                # The actual form must keep the original six steps and economic model.
                def self_analysis(people, areas, pattern, digital, overrides=False):
                    if page.locator('[data-eff-action="reset"]').count():
                        page.locator('[data-eff-action="reset"]').click()
                    app = page.locator("#fl-eff-app")
                    def advance():
                        app.locator("#fl-eff-question-form button[type=submit]").click()
                    def answer(name, value):
                        app.locator(f'input[name="{name}"][value="{value}"]').check()
                    answer("people", str(people))
                    advance()
                    for key, hours in areas:
                        answer("area", key)
                    advance()
                    expect(app.locator("#fl-eff-question")).to_have_text(
                        "Hur mycket manuell arbetstid lägger ni på dessa arbetsuppgifter varje vecka?")
                    expect(app.locator(".fl-eff-help")).to_contain_text("samtliga berörda medarbetare")
                    for key, hours in areas:
                        answer("time-"+key, str(hours))
                    advance()
                    answer("pattern", pattern)
                    if overrides:
                        app.locator(".fl-eff-adjust summary").click()
                        app.locator('[name="patternArea-planering"]').select_option("low")
                    advance()
                    answer("digital", digital)
                    if overrides:
                        app.locator(".fl-eff-adjust summary").click()
                        app.locator('[name="digitalArea-planering"]').select_option("low")
                    advance()
                    answer("rate", "500")
                    app.locator('[name="weeks"]').select_option("44")
                    advance()
                    expect(app.locator(".fl-eff-process")).to_have_count(len(areas))
                    flow_issues = app.locator(".fl-eff-process").evaluate_all("""flows => flows.flatMap(e => {
                        const steps=[...e.querySelectorAll('.fl-eff-process-step')];
                        const list=e.querySelector('.fl-eff-process-steps');
                        const card=e.closest('article');
                        const issues=[];
                        if(steps.length!==4 || !steps.every(s=>s.querySelector('svg')))issues.push('steps/icons');
                        const rects=steps.map(s=>s.getBoundingClientRect());
                        const vertical=rects.slice(1).every((r,i)=>r.top>=rects[i].bottom-1);
                        const horizontal=rects.slice(1).every((r,i)=>r.left>=rects[i].right-1);
                        // Use the fractional content width, not rounded clientWidth,
                        // when checking the same breakpoint as the container query.
                        const contentWidth=list.getBoundingClientRect().width;
                        const box=el=>({client:el.clientWidth,scroll:el.scrollWidth});
                        const stepWidths=steps.map(box);
                        if(e.clientWidth<=0 || e.scrollWidth>e.clientWidth+1)issues.push('flow width');
                        if(card.scrollWidth>card.clientWidth+1)issues.push('card width');
                        if(list.scrollWidth>list.clientWidth+1)issues.push('list width');
                        if(stepWidths.some(s=>s.scroll>s.client+1))issues.push('step width');
                        if(steps.some(s=>{const t=s.querySelector('div');return !t || t.scrollWidth>t.clientWidth+1;}))issues.push('text width');
                        if(!(vertical||horizontal) || !(contentWidth>=640 ? horizontal : vertical))issues.push('orientation/overlap');
                        if(contentWidth>=640 && steps.slice(0,-1).some(s=>{
                            const line=getComputedStyle(s,'::before');
                            const arrow=getComputedStyle(s,'::after');
                            return parseFloat(line.right)<0 || parseFloat(arrow.right)<2;
                        }))issues.push('horizontal connectors');
                        return issues.length?[{area:e.dataset.flowArea,issues,contentWidth,
                            horizontal,vertical,flow:box(e),card:box(card),list:box(list),steps:stepWidths}]:[];
                    })""")
                    if flow_issues:
                        visual_dir=os.environ.get("FL_TEST_PDF_DIR")
                        if visual_dir:
                            dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
                            app.locator(".fl-eff-result-areas").screenshot(path=str(dest/f"självanalys-layoutfel-{width}px.png"),animations="disabled")
                    assert not flow_issues, ("Självanalys: flöden utan överlapp eller overflow",width,flow_issues)
                    expect(page.locator("#fl-eff-early-inquiry")).to_be_hidden()
                    app.locator(".fl-eff-example summary").click()
                    app.locator("#fl-eff-example-percent").evaluate(
                        "e => {e.value=50; e.dispatchEvent(new Event('input',{bubbles:true}));}")
                    return app
                single=self_analysis(2,[("ekonomi",10)],"high","high")
                expect(single.locator('[data-flow-area="ekonomi"]')).to_have_attribute("data-flow-mode","automated")
                app=self_analysis(2,[("ekonomi",10),("dokument",5)],"mixed","high")
                expect(app.locator(".fl-eff-insight h4")).to_have_text("Börja undersöka ekonomi och fakturahantering")
                expect(app.locator('[data-flow-area="ekonomi"]')).to_have_attribute("data-flow-mode","partial")
                expect(app.locator('[data-flow-area="dokument"]')).to_have_attribute("data-flow-mode","partial")
                expect(app.locator('[data-flow-area="ekonomi"]')).to_contain_text("Konteringsförslag tas fram")
                assert "165 000 kr" in app.locator("#fl-eff-example-result").inner_text().replace("\xa0"," ").replace("\u202f"," ")
                app=self_analysis(5,[("offert",10),("planering",20)],"high","high",True)
                expect(app.locator(".fl-eff-insight h4")).to_have_text("Börja undersöka offerter och kundförfrågningar")
                expect(app.locator(".fl-eff-process").first).to_have_attribute("data-flow-area","offert")
                expect(app.locator('[data-flow-area="offert"]')).to_have_attribute("data-flow-mode","automated")
                plan=app.locator('[data-flow-area="planering"]')
                expect(plan).to_have_attribute("data-flow-mode","prepare")
                expect(plan).to_contain_text("En gemensam digital arbetslista")
                expect(plan.locator('[data-flow-step="gear"],[data-flow-step="document"]')).to_have_count(0)
                assert "110 000 kr" in app.locator("#fl-eff-example-result").inner_text().replace("\xa0"," ").replace("\u202f"," ")
                with page.expect_download() as downloaded:
                    app.locator('[data-eff-action="download"]').click()
                report=Path(downloaded.value.path()).read_text(encoding="utf-8")
                assert downloaded.value.suggested_filename=="FunktionLab-effektiviseringsanalys.txt"
                assert "110 000 kr" in report.replace("\xa0"," ").replace("\u202f"," ")
                assert "Möjligt automatiserat arbetsflöde:" in report and "En gemensam digital arbetslista" in report
                app.locator('[data-eff-action="contact"]').click()
                contact=app.locator("#fl-eff-contact-form")
                expect(contact).to_be_visible()
                contact.locator("details summary").click()
                expect(contact.locator(".fl-eff-summary")).to_contain_text("Offertunderlag sätts ihop")
                # Intercept the existing endpoint: no test submission leaves the browser.
                action=page.locator("#fl-contact-config").evaluate("e => e.content.querySelector('form').action")
                requests=[]
                def mock_self_analysis(route):
                    requests.append(route.request.post_data or "")
                    route.fulfill(status=200,headers={"Access-Control-Allow-Origin":"*"},json={"success":True})
                page.route(action,mock_self_analysis)
                try:
                    contact.locator('[name="company"]').fill("Testföretag")
                    contact.locator('[name="name"]').fill("Testperson")
                    contact.locator('[name="email"]').fill("test@example.invalid")
                    contact.locator('button[type="submit"]').click()
                    expect(contact.locator('[role="status"]')).to_contain_text("analysunderlag har skickats")
                    assert len(requests)==1 and "Offertunderlag" in requests[0]
                    assert "110 000 kr" in requests[0].replace("\xa0"," ").replace("\u202f"," ")
                finally:
                    page.unroute(action,mock_self_analysis)
                visual_dir=os.environ.get("FL_TEST_PDF_DIR")
                if visual_dir:
                    dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
                    app.locator(".fl-eff-result-areas").screenshot(path=str(dest/f"självanalys-arbetsflöden-{width}px.png"),animations="disabled")
            if route == "information":
                info = page.locator("#information-section")
                expect(info.locator(".info-card")).to_have_count(7)
                expect(info.locator(".fl-editorial-hero")).to_be_visible()
                assert info.evaluate("(e) => e.scrollWidth <= e.clientWidth + 1")
                assert info.locator(".info-card p").first.evaluate("(e) => parseFloat(getComputedStyle(e).fontSize)") <= 15
            if route == "resurser":
                panel = page.locator(".fl-resources-hero")
                assert panel.evaluate("(e) => getComputedStyle(e, '::after').backgroundImage.includes('logo-symbol.webp')")
                assert panel.evaluate("(e) => e.scrollWidth <= e.clientWidth + 1")
            if route == "resurser":
                areas = page.locator("#fl-resources-page .fl-resource-areas")
                expect(areas).to_have_count(1)
                expect(areas.locator("h2")).to_have_text("Samverkan med kompletterande kompetenser")
                expect(areas.locator(".fl-resource-area-grid > article.fl-resource-area")).to_have_count(6)
                expect(page.locator(".fl-resource-collaboration")).to_have_count(0)
                cta = areas.locator(".fl-resource-areas-contact a")
                expect(cta).to_be_visible()
                expect(cta).to_have_attribute("href", "/kontakt/")
                assert areas.evaluate("(e) => e.scrollWidth <= e.clientWidth + 1")
                assert cta.evaluate("(e) => e.getBoundingClientRect().height >= 44")
                expect(page.locator("#fl-resource-filter")).to_be_visible()
                expect(page.locator("#fl-resource-results .fl-resource-card:visible")).to_have_count(12)
                for category in ("starta", "finans", "marknad", "juridik"):
                    page.locator("#fl-resource-filter").select_option(category)
                    expect(page.locator("#fl-resource-results .fl-resource-card:visible")).to_have_count(3)
                    expect(page.locator("#fl-resource-count")).to_have_text("3 resurser")
                    assert page.locator("#fl-resource-results .fl-resource-card:visible").evaluate_all(
                        "(els) => els.every(e => e.dataset.resourceCategory === " + repr(category) + ")")
                page.locator("#fl-resource-filter").select_option("all")
                expect(page.locator("#fl-resource-results .fl-resource-card:visible")).to_have_count(12)
                expect(page.locator("#fl-resource-count")).to_have_text("12 resurser")
                assert page.locator("#fl-resources-page").evaluate("(e) => e.scrollWidth <= e.clientWidth + 1")
                expect(page.locator('#sidebar a[data-go="resurser"]')).to_have_attribute("aria-current", "page")
                assert page.locator("#sidebar .fl-resource-nav-label").text_content() == "Företagarstöd"
            if route == "forslag":
                contact = page.locator("#request-section .fl-contact-grid")
                photo = contact.locator(".fl-contact-media img")
                expect(contact.locator("[data-fl-wave], svg.fl-home-wave-light")).to_have_count(0)
                expect(photo).to_have_attribute("src", "/assets/images/kontakt-digital-hero.webp")
                photo.evaluate("img => img.decode()")
                expect(contact.locator("#fl-contact-title")).to_have_text("Kontakt")
                expect(contact.locator(".fl-contact-email")).to_contain_text("kontakt@funktionlab.se")
                expect(contact.locator("#fl-inline-form button[type=submit]")).to_be_enabled()
                assert contact.evaluate("""e => {
                    const intro=e.querySelector('.contact-intro');
                    const copy=intro.querySelector('.fl-contact-intro-deck');
                    const img=intro.querySelector('.fl-contact-media img');
                    const form=e.querySelector('.fl-form-panel');
                    const a=intro.getBoundingClientRect(), b=form.getBoundingClientRect();
                    const c=copy.getBoundingClientRect(), p=img.getBoundingClientRect();
                    const button=form.querySelector('button[type=submit]').getBoundingClientRect();
                    return intro.firstElementChild===copy && p.top >= c.bottom-1 &&
                        img.naturalWidth===1672 && img.naturalHeight===941 &&
                        Math.abs(p.width/p.height-1672/941)<.015 &&
                        getComputedStyle(img).objectFit==='contain' &&
                        e.scrollWidth<=e.clientWidth+1 && button.height>=44 &&
                        (innerWidth>1040 ? b.left>=a.right-1 : b.top>=a.bottom-1);
                }"""), ("Kontakt: text, bild och formulär i samma ljusa layout",width)
        # Verify the direct link and all three inquiry variants, including
        # opening the information page without discarding the typed form.
        go("forslag")
        check_privacy_link(page.locator("#fl-inline-form"))
        for route, trigger, form_id in (
            ("effektiviseringsanalys", "#fl-eff-early-inquiry [data-contact-trigger]", "fl-page-form"),
            ("affarsmatch", '[data-contact-topic="Affärsmatchning"]', "fl-affarsmatch-request-form"),
            ("foretag", '[data-contact-topic="Interaktiv webbplats"]', "fl-web-request-form"),
        ):
            go(route)
            page.locator(trigger).first.click()
            expect(page.get_by_role("dialog")).to_be_visible()
            check_privacy_link(page.locator("#"+form_id))
            page.get_by_role("button", name="Stäng rutan", exact=True).click()
        # Text comparison must recognise entire dates instead of day numbers.
        go("forandringar")
        page.locator("#fd-old").fill("Leverans 15 oktober.\nBudget 100 000 kr.\nGaranti 24 månader.")
        page.locator("#fd-new").fill("Leverans 30 november.\nBudget 120 000 kr.\nGaranti 12 månader.")
        expect(page.locator(".fd-value")).to_have_count(3)
        notes = page.locator(".fd-value").all_text_contents()
        assert "Datumändring: 15 oktober → 30 november" in notes[0] and "%" not in notes[0], notes
        assert "+20 %" in notes[1] and "−50 %" in notes[2], notes
        for route,buttons in TOOLS.items():
            go(route)
            section=page.locator("#"+route+"-view")
            section.wait_for(state="visible")
            # All twelve tools: the actual empty-input path must explain how to
            # recover, including the visible common example button.
            empty_paths = {
                "peak": ("peak-analyze", "peak-error", "Ladda upp en Excel- eller CSV-fil, klistra in mätdata först eller testa med exempeldata."),
                "savings": ("fls-run", "fls-error", "Ladda upp en Excel- eller CSV-fil eller testa med exempeldata."),
                "period": ("flp-run", "flp-error", "Ladda upp en Excel- eller CSV-fil eller testa med exempeldata."),
                "anomaly": ("fla-run", "fla-error", "Ladda upp en Excel- eller CSV-fil eller testa med exempeldata."),
                "chart": ("flchart-use-paste", "flchart-error", "Ladda upp en Excel- eller CSV-fil, klistra in data eller testa med exempeldata."),
                "forandringar": ("fd-clear", "fd-status", "Klistra in båda texterna, ladda upp två textfiler eller testa med exempeldata."),
                "scenario": ("sc-reset", "sc-summary", "Komplettera underlaget eller testa med exempeldata."),
                "invest": ("inv-clear", "inv-recommendation", "Komplettera investeringsalternativen eller testa med exempeldata."),
                "aterbruk": ("clear", "mode", "Fyll i uppgifter för varje alternativ eller testa med exempeldata."),
                "offert": ("clearOffers", "offerMode", "Fyll i offertuppgifter manuellt, ladda upp en Excel- eller CSV-fil eller testa med exempeldata."),
                "energy": ("ea-clear", "ea-actions", "Lägg till åtgärder från banken, skapa egna åtgärder eller testa med exempeldata."),
                "workflow": (None, "wf-status", "Lägg till arbetssteg eller testa med exempeldata."),
            }
            trigger, status_id, message = empty_paths[route]
            if route == "chart":
                section.locator("#flchart-paste").fill("")
            if route == "workflow":
                delete = section.locator(".wf-delete")
                while delete.count():
                    delete.last.click()
            else:
                section.locator("#"+trigger).click()
            status=section.locator("#"+status_id)
            expect(status).to_have_text(message)
            expect(status).to_be_visible()
            section.get_by_role("button",name="Testa med exempeldata",exact=True).first.click()
            expect(status).not_to_contain_text(message)
            # Existing tool-specific smoke checks; no external forms or exports.
            for bid in buttons:
                element=section.locator("#"+bid)
                if element.count():
                    element.evaluate("(e)=>{if(e.tagName==='FORM') e.requestSubmit(); else e.click()}")
        # Independent example from the previous calculation regression test.
        go("invest")
        section = page.locator("#invest-view")
        for field,value in {"inv-years":"10","inv-rate":"5","inv-energy-change":"0","inv-0-cost":"100000",
            "inv-0-saving":"25000","inv-0-annual":"0","inv-0-residual":"0","inv-0-life":"0","inv-0-replacement":"0"}.items():
            section.locator("#"+field).fill(value)
        row = section.locator("#inv-result-rows tr").first.inner_text().replace("\u00a0"," ").replace("\u202f"," ")
        assert "93 043" in row and "4 år" in row, row
        # Real Chromium PDF export using the same print handler and CSS as the
        # browser's print preview. Verify both signed outcomes and all-negative.
        def clean(text):
            return " ".join(text.replace("−","-").split())
        for field,value in {"inv-1-cost":"200000","inv-1-saving":"10000","inv-1-annual":"11000",
                            "inv-1-residual":"0","inv-1-life":"0","inv-1-replacement":"0"}.items():
            section.locator("#"+field).fill(value)
        chart=section.locator("#inv-flow-chart")
        expect(chart.locator(".inv-flow-svg")).to_be_visible()
        expect(chart.locator(".inv-flow-series")).to_have_count(2)
        expect(chart.locator("#inv-flow-year")).to_have_value("10")
        expect(chart.locator(".inv-flow-svg")).to_contain_text("Ack. kassaflöde (tkr)")
        expect(chart.locator(".inv-flow-details").first).to_contain_text("Första år med minst 0 kr: År 4")
        expect(chart.locator(".inv-flow-details").last).to_contain_text("Ej inom kalkylperioden")
        slider=chart.locator("#inv-flow-year")
        slider.fill("4")
        expect(chart.locator("[data-flow-year-label]")).to_have_text("År 4")
        expect(chart.locator('[data-flow-value="0"]')).to_have_text("0 kr")
        assert clean(chart.locator('[data-flow-value="1"]').inner_text())=="-204 000 kr"
        assert chart.evaluate("e => e.scrollWidth <= e.clientWidth + 2"), ("Chart overflow", width)
        slider.fill("10")
        assert clean(chart.locator('[data-flow-value="0"]').inner_text())=="150 000 kr"
        visual_dir=os.environ.get("FL_TEST_PDF_DIR")
        if visual_dir:
            dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
            chart.screenshot(path=str(dest/f"investeringsdiagram-{width}px.png"), animations="disabled")
        def print_investment_report():
            button=section.get_by_role("button", name="Skriv ut / spara som PDF", exact=True)
            expect(button).to_be_visible()
            count=page.evaluate("window.__flPrintCalls")
            button.click()
            assert page.evaluate("window.__flPrintCalls") == count + 1
        def save_pdf(pdf, filename):
            directory=os.environ.get("FL_TEST_PDF_DIR")
            if directory:
                dest=Path(directory);dest.mkdir(parents=True,exist_ok=True)
                (dest/filename).write_bytes(pdf)
        def verify_pdf(label, all_negative):
            report_rows=section.locator("#inv-result-rows tr").all()
            screen=[[clean(td.inner_text()).replace(" kr","").replace(" år","") for td in r.locator("td").all()] for r in report_rows]
            recommendation=clean(section.locator("#inv-recommendation").inner_text())
            print_investment_report()
            page.emulate_media(media="print")
            report=page.locator("#fl-native-report")
            expect(report).to_be_visible()
            expect(report.locator("table.fl-invest-table")).to_have_count(3)
            assert report.locator("table").first.evaluate("""(t) => {
                const row=t.querySelector('tbody tr');
                const cells=[...row.children].map(c=>c.getBoundingClientRect());
                return getComputedStyle(t).display==='table' && cells.every(c=>c.width>1)
                    && cells.slice(1).every((c,i)=>c.left>=cells[i].right-1);
            }""")
            for i, row in enumerate(report.locator("table").first.locator("tbody tr").all()):
                values=[clean(cell.inner_text()) for cell in row.locator("th,td").all()]
                assert values==[screen[i][0].replace(" ★",""),*screen[i][1:]], (values,screen[i])
            assert clean(report.locator(".fl-invest-recommendation-content").inner_text())==recommendation
            assert report.locator(".fl-invest-negative").count()==(2 if all_negative else 1)
            assert report.locator(".fl-invest-positive").count()==(0 if all_negative else 1)
            pdf=page.pdf(prefer_css_page_size=True,print_background=True)
            save_pdf(pdf, f"investering-{width}-{label}.pdf")
            pages=PdfReader(io.BytesIO(pdf)).pages
            texts=[clean(p.extract_text() or "") for p in pages]
            assert 1<=len(pages)<=3 and all(len(t)>60 for t in texts), (label,texts)
            full=" ".join(texts)
            assert "Investeringsanalys" in full and "Nettonuvärde" in full
            assert ("Samtliga alternativ har negativt nettonuvärde" if all_negative else "93 043") in full
            assert "-207 722" in full and "25 000" in full, full
            page.evaluate("window.dispatchEvent(new Event('afterprint'))")
            page.emulate_media(media="screen")
            print(f"PASS: PDF {label}, {width}px, {len(pages)} sidor")
        verify_pdf("blandade",False)
        section.locator("#inv-0-cost").fill("1000000")
        verify_pdf("negativa",True)
        if width == 1440:
            # A larger comparison exercises repeated headers and natural
            # table pagination (all alternatives must appear, no blank pages).
            rows=["Namn;Investering;Årlig besparing;Årlig merkostnad;Restvärde;Livslängd;Reinvestering"]
            rows += [f"Testalternativ {i:02};100000;10000;1000;0;5;5000" for i in range(1,31)]
            section.locator("details").filter(has=page.locator("#inv-paste")).locator("summary").click()
            section.locator("#inv-paste").fill("\n".join(rows))
            section.locator("#inv-import-paste").click()
            expect(section.locator("#inv-result-rows tr")).to_have_count(30)
            print_investment_report()
            pdf=page.pdf(prefer_css_page_size=True,print_background=True)
            save_pdf(pdf, "investering-1440-30-alternativ.pdf")
            texts=[clean(p.extract_text() or "") for p in PdfReader(io.BytesIO(pdf)).pages]
            assert len(texts)>1 and all(len(t)>60 for t in texts), texts
            joined=" ".join(texts)
            assert all(f"Testalternativ {i:02}" in joined for i in range(1,31))
            assert joined.count("Testalternativ 30")>=3
            page.evaluate("window.dispatchEvent(new Event('afterprint'))")
        section.locator("#inv-years").fill("0")
        assert section.locator("#inv-error").inner_text().strip()
        count=page.evaluate("window.__flPrintCalls")
        section.get_by_role("button", name="Skriv ut / spara som PDF", exact=True).click()
        expect(section.locator(".fl-export-panel [role=status]")).to_have_text("Korrigera uppgifterna innan export.")
        assert page.evaluate("window.__flPrintCalls") == count
        if width == 1440:
            # Exercise actual user-file import in the independently loaded tools.
            hourly = [["DatumTid","Energi_kWh"]] + [[f"2026-01-01 {i:02}:00",i+1] for i in range(24)]
            monthly = [["Månad","2025","2026"]] + [[i,100+i,90+i] for i in range(1,13)]
            for route, key, rows in (("savings","fls",hourly),("period","flp",monthly),
                                     ("anomaly","fla",hourly),("chart","flchart",hourly)):
                go(route)
                page.locator("#"+key+"-file").set_input_files({
                    "name":"test.xlsx", "mimeType":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    "buffer":xlsx(rows)})
                if route == "chart":
                    expect(page.locator("#flchart-x option").first).to_contain_text("DatumTid")
                    expect(page.locator("#flchart-error")).to_have_text("")
                    # Actual local spreadsheet export, no external traffic.
                    with page.expect_download() as downloaded:
                        page.locator("#flchart-excel").evaluate("(e)=>e.click()")
                    assert downloaded.value.suggested_filename.endswith(".xlsx")
                    with zipfile.ZipFile(downloaded.value.path()) as archive:
                        assert "xl/workbook.xml" in archive.namelist()
                else:
                    expect(page.locator("#"+key+"-status")).to_contain_text("test.xlsx")
            def upload(id,name,data):
                page.locator("#"+id).set_input_files({"name":name,"mimeType":"text/plain","buffer":data.encode()})
            go("forandringar")
            upload("fd-old-file","old.txt","Budget 100 kr")
            upload("fd-new-file","new.txt","Budget 200 kr")
            expect(page.locator("#fd-old")).to_have_value("Budget 100 kr")
            expect(page.locator("#fd-new")).to_have_value("Budget 200 kr")
            go("peak")
            upload("peak-file","test.csv","DatumTid;Effekt_kW\n2026-01-01 00:00;10\n2026-01-01 01:00;30")
            expect(page.locator("#peak-summary")).to_contain_text("30")
            def upload_excel(id, rows, date1904=False):
                page.locator("#"+id).set_input_files({
                    "name":"test.xlsx", "mimeType":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                    "buffer":xlsx(rows,date1904)})
            # Numeric Excel timestamps in both supported workbook date systems.
            from datetime import date
            for date1904 in (False,True):
                serial=(date(2026,1,1)-date(1904,1,1) if date1904 else date(2026,1,1)-date(1899,12,30)).days
                upload_excel("peak-file", [["DatumTid","Effekt_kW"],[serial,17],[serial+15/1440,42 if date1904 else 41]],date1904)
                expect(page.locator("#peak-summary")).to_contain_text("42 kW" if date1904 else "41 kW")
                expect(page.locator("#peak-rows")).to_contain_text("2026-01-01 00:15")
                expect(page.locator("#peak-error")).to_have_text("")
            # The same public investment parser must handle Excel grids without
            # silently changing semicolons in names or replacing a valid table on error.
            go("invest")
            section=page.locator("#invest-view")
            section.locator("details").filter(has=page.locator("#inv-paste")).locator("summary").click()
            upload_excel("inv-file",[["Namn","Investering","Årlig besparing"],["Excel A; test",100000,25000],["Excel B",200000,1000]])
            expect(section.locator("#inv-result-rows")).to_contain_text("Excel A; test")
            expect(section.locator("#inv-result-rows tr")).to_have_count(2)
            expect(section.locator("#inv-import-error")).to_have_text("")
            upload_excel("inv-file",[["Namn","Fel rubrik"],["Ogiltig",10]])
            expect(section.locator("#inv-import-error")).not_to_have_text("")
            expect(section.locator("#inv-result-rows")).to_contain_text("Excel A; test")
            go("offert")
            upload("offerCsv","offers.csv","product;volume;supplier;list;discount;freight;fees;lead;quality;payment;warranty;minimum;current\nFilter;100;A;50;0;0;0;5;4;30;12;1;1\nFilter;100;B;45;0;0;0;5;4;30;12;1;0")
            expect(page.locator("#offerCsvStatus")).to_contain_text("2 offertrader")
            page.locator("#offert-view #run").evaluate("(e)=>e.click()")
            expect(page.locator("#offert-view #result")).to_be_visible()
            upload_excel("offerCsv",[
                ["product","volume","supplier","list","discount","freight","fees","lead","quality","payment","warranty","minimum","current"],
                ["Testprodukt",100,"Leverantör X",50,0,0,0,5,4,30,12,1,1],
                ["Testprodukt",100,"Leverantör Y",45,0,0,0,5,4,30,12,1,0]])
            expect(page.locator("#offert-view #offerMode")).to_have_text("Eget importerat underlag.")
            expect(page.locator("#offert-view #offers tr").first.locator('input[data-key="supplier"]')).to_have_value("Leverantör X")
            page.locator("#offert-view #run").evaluate("(e)=>e.click()")
            expect(page.locator("#offert-view #result")).to_be_visible()
        # The two public demonstrations use local, fictitious prices; no form is sent.
        page.goto(BASE+"demomaleri.html", wait_until="load")
        assert "Admin (test)" not in page.locator("body").inner_text()
        page.get_by_role("spinbutton",name="Längd (m)",exact=True).fill("6")
        page.get_by_text("12 597 kr",exact=True).first.wait_for(state="visible")
        page.goto(BASE+"demovvs.html", wait_until="load")
        page.get_by_role("button",name="Öka antal",exact=True).click()
        page.get_by_text("7 850 kr",exact=True).first.wait_for(state="visible")
        # Affärsmatch: the new delivery example, industry selector and native FAQ.
        go("affarsmatch")
        expect(page).to_have_title("Hitta nya kunder | B2B-prospektering och affärsmatchning | FunktionLab")
        promise = page.locator("#affarsmatch-intro-hero .fl-match-action-row")
        expect(promise.get_by_role("heading",name="Arbetet utförs åt er.",exact=True)).to_be_visible()
        expect(promise.get_by_text("Ni behöver inte lära er ytterligare ett system.",exact=True)).to_be_visible()
        expect(promise.get_by_role("button",name="Skicka förfrågan",exact=True)).to_be_enabled()
        assert promise.evaluate("""el => {
            const heading=el.querySelector('#fl-match-service-promise');
            const copy=el.querySelector('.fl-match-service-copy');
            const button=el.querySelector('.sd-request-cta');
            const r=el.getBoundingClientRect(), c=copy.getBoundingClientRect(), b=button.getBoundingClientRect();
            const style=getComputedStyle(el);
            return style.backgroundImage==='none' && parseFloat(style.borderLeftWidth)===0 &&
                parseFloat(getComputedStyle(heading).fontSize)>=17 &&
                parseFloat(getComputedStyle(heading).fontSize)<=19 &&
                el.scrollWidth<=el.clientWidth+1 &&
                c.width>0 && b.width>0 &&
                b.left>=r.left && b.right<=r.right+1 &&
                (innerWidth>730 ? (b.left>=c.right-1 || b.top>=c.bottom-1) : b.top>=c.bottom-1);
        }"""), ("Affärsmatch: tjänstelöftet eller kontaktknappen ryms inte", width)
        visual_dir=os.environ.get("FL_TEST_PDF_DIR")
        if visual_dir:
            dest=Path(visual_dir);dest.mkdir(parents=True,exist_ok=True)
            promise.screenshot(path=str(dest/f"affarsmatch-tjansteloftet-{width}px.png"), animations="disabled")
        expect(page.locator(".fl-match-service-details, .fl-am-signals")).to_have_count(0)
        expect(page.get_by_role("heading",name="Så fungerar Affärsmatch",exact=True)).to_be_visible()
        assert page.locator("#affarsmatch-intro-hero").evaluate(
            "(e) => e.nextElementSibling?.id === 'affarsmatch-page-hero'"
        ), "Metoden ska följa direkt efter tjänstepresentationen"
        expect(page.locator("#affarsmatch-demo .sd-result")).to_have_count(3)
        expect(page.locator(".fl-am-example #affarsmatch-demo")).to_have_count(1)
        expect(page.locator(".fl-am-demo-flow #sd-output #affarsmatch-leveransexempel")).not_to_be_visible()
        expect(page.locator("#sd-workspace")).not_to_be_visible()
        expect(page.get_by_role("button",name="Visa ett exempel på kundsökning",exact=True)).to_be_visible()
        expect(page.locator("#sd-skip")).to_have_count(0)
        expect(page.get_by_role("heading",name="Så hittar vi nya kunder åt er",exact=True)).to_be_visible()
        expect(page.locator(".fl-am-example-intro")).to_contain_text("fiktivt exempel")
        expect(page.locator(".fl-am-demo-stage-input")).to_contain_text("Energikonsult")
        expect(page.locator(".fl-am-demo-stage-delivery")).to_contain_text("Relevanta kundförslag")
        assert page.locator(".fl-am-demo-description").evaluate("""e => {
            const a=e.querySelector('.fl-am-demo-stage-input').getBoundingClientRect();
            const b=e.querySelector('.fl-am-demo-stage-delivery').getBoundingClientRect();
            return e.scrollWidth<=e.clientWidth+1 && Math.abs(a.width-b.width)<2 &&
                (innerWidth>760 ? b.left>a.right && Math.abs(a.height-b.height)<2 : b.top>a.bottom);
        }"""), ("Affärsmatch: tydligt erbjudande och kundförslag",width)
        expect(page.locator("#sd-output-status")).to_contain_text("När sökningen är klar")
        page.get_by_role("button",name="Visa ett exempel på kundsökning",exact=True).click()
        expect(page.locator("#affarsmatch-leveransexempel")).not_to_be_visible()
        page.get_by_text("Exempelsökningen är klar",exact=True).wait_for(state="visible",timeout=45000)
        expect(page.locator("#affarsmatch-leveransexempel")).to_be_visible()
        expect(page.locator("#sd-output-status")).to_contain_text("Nordhamn Fastigheter AB")
        expect(page.locator("#sd-workspace")).to_be_visible()
        expect(page.locator(".fl-am-report-fields > div")).to_have_count(3)
        expect(page.locator(".fl-am-report-email")).to_contain_text("energikartläggning och driftoptimering")
        expect(page.locator(".fl-am-report-company")).to_contain_text("Nordhamn Fastigheter AB")
        expect(page.locator(".fl-am-report-contact-info strong")).to_have_text("Kontaktperson")
        expect(page.locator(".fl-am-report-contact-info")).to_contain_text("fornamn.efternamn@nordhamn.example")
        expect(page.locator(".fl-am-report-email-message p").first).to_have_text("Hej!")
        expect(page.locator(".fl-am-report-email-subject")).to_contain_text("Stöd med ert energiarbete")
        assert page.locator(".fl-am-report-body, .fl-am-report-analysis, .fl-am-report-outreach, .fl-am-report-email").evaluate_all(
            "(els) => els.every(e => e.scrollWidth <= e.clientWidth + 1)"
        ), ("Affärsmatch report overflow", width)
        expect(page.locator(".fl-am-questions details")).to_have_count(6)
        page.locator("#fl-am-industry-image").scroll_into_view_if_needed()
        for value, name, filename in (
            ("tech", "Teknikkonsulter", "bransch-energi.webp"),
            ("recruit", "Rekryteringsföretag", "affarsmatch-rekrytering.webp"),
            ("it", "IT-företag", "affarsmatch-it.webp"),
            ("service", "Serviceföretag", "affarsmatch-service.webp"),
            ("property", "Fastighetsrelaterade företag", "bransch-fastighet.webp"),
        ):
            page.locator("#fl-am-industry-select").select_option(value)
            expect(page.locator("#fl-am-industry-name")).to_have_text(name)
            expect(page.locator("#fl-am-industry-image")).to_have_attribute("src", "/assets/images/" + filename)
            page.wait_for_function(
                "() => { const img = document.getElementById('fl-am-industry-image'); return img.complete && img.naturalWidth > 0; }",
                timeout=8000,
            )
            # A successfully decoded image may still have a collapsed layout box.
            image = page.locator("#fl-am-industry-image")
            expect(image).to_be_visible()
            assert image.evaluate("""(img) => {
                const picture = img.getBoundingClientRect();
                const frame = img.parentElement.getBoundingClientRect();
                return picture.width > 100 && picture.height > 60
                    && frame.height >= picture.height - 1
                    && picture.top >= frame.top - 1
                    && picture.bottom <= frame.bottom + 1;
            }"""), ("Affärsmatch industry image collapsed or clipped", width, value)
            if width <= 900:
                assert image.evaluate("(img) => getComputedStyle(img).position") == "static"
            assert page.locator(".fl-am-industry-panel").evaluate("(e) => e.scrollWidth <= e.clientWidth + 1")
            if width > 1100:
                assert page.locator(".fl-am-industry-panel").evaluate("""e => {
                    const image=e.querySelector('.fl-am-industry-media').getBoundingClientRect();
                    const text=e.querySelector('.fl-am-industry-result').getBoundingClientRect();
                    return text.left>=image.right-1 && image.height>=150;
                }"""), ("Kompakt branschkortsbild bredvid texten",width,value)
        for question in page.locator(".fl-am-questions details").all():
            question.locator("summary").click()
            expect(question.locator("p")).to_be_visible()
            question.locator("summary").click()
            expect(question.locator("p")).not_to_be_visible()
        assert page.locator(".fl-am-section").evaluate_all(
            "(sections) => sections.every(e => e.scrollWidth <= e.clientWidth + 1)"
        ), ("Affärsmatch section overflow", width)
        if width == 1440:
            page.get_by_role("button",name="Sök på nytt ↻",exact=True).click()
            expect(page.locator("#affarsmatch-leveransexempel")).not_to_be_visible()
            page.get_by_text("Exempelsökningen är klar",exact=True).wait_for(state="visible",timeout=45000)
            expect(page.locator("#affarsmatch-demo .sd-result:visible")).to_have_count(3)
            expect(page.locator("#sd-status")).to_have_text("3 fiktiva kundförslag")
            expect(page.locator("#affarsmatch-leveransexempel")).to_be_visible()
            expect(page.locator(".fl-am-report-caption")).to_have_text("Kundförslag 1 av 3 · Fiktivt exempel")
            expect(page.locator("#sd-output-status")).to_contain_text("Nordhamn Fastigheter AB")
            assert page.locator("#sd-progress-bar").evaluate("(e) => e.value === e.max && e.max === 8")
            page.get_by_role("link", name="Visa hela kundförslaget").click()
            expect(page.locator("#affarsmatch-leveransexempel .fl-am-report-header")).to_be_in_viewport(timeout=5000)
            expect(page.locator("#sd-skip")).to_have_count(0)
            go("foretag")
            page.get_by_role("button",name="Skicka förfrågan",exact=True).first.click()
            page.get_by_role("dialog").wait_for(state="visible")
            expect(page.locator("#fl-web-request-form input[name=company]")).to_be_visible()
            page.get_by_role("button",name="Stäng rutan",exact=True).click()
        assert not errors, (width, errors)
        assert not missing, (width, missing)
        print(f"PASS: 8 service pages, 12 example flows and 2 demos, viewport {width}px")
        page.close()
    browser.close()
server.shutdown()
