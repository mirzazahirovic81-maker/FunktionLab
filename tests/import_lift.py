from pathlib import Path
from playwright.sync_api import sync_playwright
import re
root=Path(__file__).resolve().parents[1]
html=re.sub(r'<script\b[^>]*\bsrc=[^>]*>\s*</script>','',(root/'index.html').read_text(),flags=re.I)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});page.route('**/*',lambda r:r.abort());page.set_content(html,wait_until='domcontentloaded');assert page.locator('.fl-quality-guide').count()==12
 def go(x):
  page.evaluate('(x)=>{location.hash=x;window.dispatchEvent(new HashChangeEvent("hashchange"))}',x);page.wait_for_timeout(150)
 def upload(id,name,data):page.locator('#'+id).set_input_files({'name':name,'mimeType':'text/plain','buffer':data.encode()})
 go('forandringar');upload('fd-old-file','old.txt','Budget 100 kr');upload('fd-new-file','new.txt','Budget 200 kr');page.wait_for_timeout(800);assert page.locator('#fd-old').input_value()=='Budget 100 kr';assert page.locator('#fd-new').input_value()=='Budget 200 kr';print('TXT import PASS')
 go('peak');upload('peak-file','test.csv','DatumTid;Effekt_kW\n2026-01-01 00:00;10\n2026-01-01 01:00;30');page.wait_for_timeout(500);assert '30' in page.locator('#peak-summary').inner_text();print('Peak CSV PASS')
 go('offert');upload('offerCsv','offers.csv','product;volume;supplier;list;discount;freight;fees;lead;quality;payment;warranty;minimum;current\nFilter;100;A;50;0;0;0;5;4;30;12;1;1\nFilter;100;B;45;0;0;0;5;4;30;12;1;0');page.wait_for_timeout(500);assert '2 offertrader' in page.locator('#offerCsvStatus').inner_text();page.locator('#offert-view #run').evaluate('(e)=>e.click()');assert page.locator('#offert-view #result').is_visible();print('Offer CSV PASS');b.close()
