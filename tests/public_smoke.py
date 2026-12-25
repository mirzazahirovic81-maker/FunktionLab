"""Exercise the actual dist/ artifact in Chromium, blocking external traffic."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os
import sys
import io
import zipfile
from xml.sax.saxutils import escape
from playwright.sync_api import expect

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from site_pages import BY_ID, LEGACY_HASHES

def xlsx(rows):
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
    return data.getvalue()

class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(ROOT / "dist")))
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
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("response", lambda r: missing.append(r.url) if r.url.startswith(BASE) and r.status >= 400 else None)
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(BASE) else r.abort())
        def go(route):
            page.goto(BASE.rstrip("/") + BY_ID[route].path, wait_until="load")
            assert page.url == BASE.rstrip("/") + BY_ID[route].path
            assert page.evaluate("document.querySelectorAll('main h1').length") == 1
        page.goto(BASE, wait_until="load")
        # A legacy bookmark, query-string preservation and native history.
        page.goto(BASE + "?source=test#affarsmatch")
        page.wait_for_url(BASE + "affarsmatchning/?source=test")
        page.goto(BASE + "verktygslada.html#chart")
        page.wait_for_url(BASE.rstrip("/") + BY_ID["chart"].path)
        go("verktyg")
        expect(page.locator("#catalog-results article")).to_have_count(12)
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

        for route,selector in VIEWS.items():
            go(route)
            if route=="foretag":
                page.get_by_role("heading",name="Interaktiva webblösningar",exact=True).first.wait_for(state="visible")
            else:
                page.locator(selector).wait_for(state="visible")
            if route == "om":
                hero = page.locator("#about-section .fl-about-hero")
                expect(hero.locator("img, figure, [data-fl-wave]")).to_have_count(0)
                expect(hero.locator(".fl-about-hero-copy")).to_be_visible()
                assert hero.evaluate("""el => {
                    const copy = el.querySelector('.fl-about-hero-copy');
                    return getComputedStyle(el).display === 'block' &&
                        Math.abs(copy.getBoundingClientRect().width - el.clientWidth) < 2;
                }"""), "About hero must not reserve an empty image column"
            if route == "effektiviseringsanalys":
                # Keep the existing wizard and contact block independent of the editorial section.
                expect(page.locator("#fl-eff-question-form")).to_be_visible()
                panel = page.locator("#fl-eff-automation")
                expect(panel).to_be_visible()
                assert panel.evaluate("""(e) =>
                    e.previousElementSibling.id === 'fl-eff-app' &&
                    e.nextElementSibling.id === 'fl-eff-early-inquiry' &&
                    e.scrollWidth <= e.clientWidth + 1""")
                picture = panel.locator("img")
                picture.scroll_into_view_if_needed()
                page.wait_for_function("""() => {
                    const image = document.querySelector('#fl-eff-automation img');
                    return image.complete && image.naturalWidth === 1671 && image.naturalHeight === 941;
                }""")
                assert picture.evaluate("""(e) => {
                    const r=e.getBoundingClientRect();
                    return r.width > 0 && Math.abs(r.width/r.height - 1671/941) < .02;
                }""")
                assert panel.evaluate("""(e) => {
                    const text = e.querySelector('.fl-eff-automation-copy').getBoundingClientRect();
                    const photo = e.querySelector('.fl-eff-automation-figure').getBoundingClientRect();
                    return innerWidth > 850 ? photo.left > text.right : photo.top >= text.bottom;
                }""")
            if route == "information":
                info = page.locator("#information-section")
                expect(info.locator(".info-card")).to_have_count(7)
                expect(info.locator(".fl-editorial-hero")).to_be_visible()
                assert info.evaluate("(e) => e.scrollWidth <= e.clientWidth + 1")
                assert info.locator(".info-card p").first.evaluate("(e) => parseFloat(getComputedStyle(e).fontSize)") <= 15
            if route in ("om", "resurser"):
                panel = page.locator(".fl-about-vision" if route == "om" else ".fl-resources-hero")
                assert panel.evaluate("(e) => getComputedStyle(e, '::after').backgroundImage.includes('logo-symbol.webp')")
                assert panel.evaluate("(e) => e.scrollWidth <= e.clientWidth + 1")
            if route == "resurser":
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
                photo = page.locator("[data-fl-wave]")
                expect(photo).to_have_count(1)
                photo.scroll_into_view_if_needed()
                page.wait_for_function("""() => {
                    const el = document.querySelector('[data-fl-wave]');
                    const svg = el.querySelector('.fl-home-wave-light');
                    const img = el.querySelector('img');
                    const pulse = svg.querySelector('.fl-home-wave-pulse');
                    const ir = img.getBoundingClientRect();
                    const sr = svg.getBoundingClientRect();
                    return img.complete && img.naturalWidth > 0
                        && el.classList.contains('fl-home-wave-visible')
                        && getComputedStyle(svg).opacity === '1'
                        && getComputedStyle(pulse).animationPlayState === 'running'
                        && ir.width > 0 && ir.height > 0
                        && Math.abs(ir.width - sr.width) < 2
                        && Math.abs(ir.height - sr.height) < 2
                        && Math.abs(ir.left - sr.left) < 2
                        && Math.abs(ir.top - sr.top) < 2;
                }""", timeout=8000)
        for route,buttons in TOOLS.items():
            go(route)
            section=page.locator("#"+route+"-view")
            section.wait_for(state="visible")
            # Visible example workflow is common to all twelve tools.
            section.get_by_role("button",name="Testa med exempeldata",exact=True).first.click()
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
        section.locator("#inv-years").fill("0")
        assert section.locator("#inv-error").inner_text().strip()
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
            go("offert")
            upload("offerCsv","offers.csv","product;volume;supplier;list;discount;freight;fees;lead;quality;payment;warranty;minimum;current\nFilter;100;A;50;0;0;0;5;4;30;12;1;1\nFilter;100;B;45;0;0;0;5;4;30;12;1;0")
            expect(page.locator("#offerCsvStatus")).to_contain_text("2 offertrader")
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
        expect(page).to_have_title("B2B-prospektering och affärsmatchning | FunktionLab")
        expect(page.locator(".fl-am-signal")).to_have_count(4)
        expect(page.locator("#affarsmatch-demo .sd-result")).to_have_count(3)
        expect(page.locator(".fl-am-example #affarsmatch-demo")).to_have_count(1)
        expect(page.locator(".fl-am-example #affarsmatch-leveransexempel")).to_be_visible()
        expect(page.locator("#sd-workspace")).not_to_be_visible()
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
        assert page.locator(".fl-am-signal-grid").evaluate("(e) => getComputedStyle(e).display") == "grid"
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
        for question in page.locator(".fl-am-questions details").all():
            question.locator("summary").click()
            expect(question.locator("p")).to_be_visible()
            question.locator("summary").click()
            expect(question.locator("p")).not_to_be_visible()
        assert page.locator(".fl-am-section").evaluate_all(
            "(sections) => sections.every(e => e.scrollWidth <= e.clientWidth + 1)"
        ), ("Affärsmatch section overflow", width)
        if width == 1440:
            page.get_by_role("button",name="▶ Visa sökprocessen",exact=True).first.click()
            page.get_by_text("Demonstrationen är klar",exact=True).first.wait_for(state="visible",timeout=30000)
            expect(page.locator("#affarsmatch-demo .sd-result:visible")).to_have_count(3)
            expect(page.locator("#sd-status")).to_have_text("3 fiktiva kundförslag")
            assert page.locator("#sd-progress-bar").evaluate("(e) => e.value === e.max && e.max === 8")
            page.get_by_role("link", name="Visa hela kundförslaget").click()
            expect(page.locator("#affarsmatch-leveransexempel .fl-am-report-header")).to_be_in_viewport(timeout=5000)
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
