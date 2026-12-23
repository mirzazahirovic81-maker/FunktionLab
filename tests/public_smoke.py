"""Exercise the actual dist/ artifact in Chromium, blocking external traffic."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os

ROOT = Path(__file__).resolve().parents[1]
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
        page.goto(BASE, wait_until="load")
        for route,selector in VIEWS.items():
            page.goto(BASE+"#"+route, wait_until="domcontentloaded")
            if route=="foretag":
                page.get_by_role("heading",name="Interaktiva webblösningar",exact=True).first.wait_for(state="visible")
            else:
                page.locator(selector).wait_for(state="visible")
        for route,buttons in TOOLS.items():
            page.goto(BASE+"#"+route, wait_until="domcontentloaded")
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
        page.goto(BASE+"#invest", wait_until="domcontentloaded")
        section = page.locator("#invest-view")
        for field,value in {"inv-years":"10","inv-rate":"5","inv-energy-change":"0","inv-0-cost":"100000",
            "inv-0-saving":"25000","inv-0-annual":"0","inv-0-residual":"0","inv-0-life":"0","inv-0-replacement":"0"}.items():
            section.locator("#"+field).fill(value)
        row = section.locator("#inv-result-rows tr").first.inner_text().replace("\u00a0"," ").replace("\u202f"," ")
        assert "93 043" in row and "4 år" in row, row
        # The two public demonstrations use local, fictitious prices; no form is sent.
        page.goto(BASE+"demomaleri.html", wait_until="load")
        assert "Admin (test)" not in page.locator("body").inner_text()
        page.get_by_role("spinbutton",name="Längd (m)",exact=True).fill("6")
        page.get_by_text("12 597 kr",exact=True).first.wait_for(state="visible")
        page.goto(BASE+"demovvs.html", wait_until="load")
        page.get_by_role("button",name="Öka antal",exact=True).click()
        page.get_by_text("7 850 kr",exact=True).first.wait_for(state="visible")
        if width == 1440:
            page.goto(BASE+"#affarsmatch", wait_until="domcontentloaded")
            page.get_by_role("button",name="▶ Starta interaktiv demo",exact=True).first.click()
            page.get_by_text("Demonstrationen är klar",exact=True).first.wait_for(state="visible",timeout=30000)
            page.goto(BASE+"#foretag", wait_until="domcontentloaded")
            page.get_by_role("button",name="Skicka förfrågan",exact=True).first.click()
            page.get_by_role("dialog").wait_for(state="visible")
            page.get_by_role("button",name="Stäng rutan",exact=True).click()
        assert not errors, (width, errors)
        assert not missing, (width, missing)
        print(f"PASS: 8 views, 12 example flows and 2 demos, viewport {width}px")
        page.close()
    browser.close()
server.shutdown()
