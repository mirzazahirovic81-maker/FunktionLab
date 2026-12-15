from playwright.sync_api import sync_playwright
from pathlib import Path
import re
h=re.sub(r'<script\b[^>]*\bsrc=[^>]*>\s*</script>','',Path('index.html').read_text(),flags=re.I)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);page=b.new_page();page.set_content(h,wait_until='domcontentloaded');page.add_script_tag(path='assets/export.js')
 for id in ['savings','period','anomaly','chart','peak','invest','scenario','workflow','aterbruk','forandringar','energy','offert']:
  page.evaluate('(x)=>{location.hash=x;window.dispatchEvent(new HashChangeEvent("hashchange"))}',id);s=page.locator('#'+id+'-view');s.get_by_role('button',name='Testa med exempeldata',exact=True).click(); print(id, page.evaluate('''id=>{let s=document.getElementById(id+'-view'),r=s.querySelector('.fl-native-workspace')?.shadowRoot||s;return [...r.querySelectorAll('#fls-trend,#peak-bars,#inv-bars,.sc-output,#bars,#ea-printReport,#fla-results')].map(n=>n.outerHTML.slice(0,1000))}''',id));
  for f in ['PDF','Excel','JPEG']:
   btn=s.get_by_role('button',name='Ladda ner '+f,exact=True)
   if btn.count():
    try:
     with page.expect_download(timeout=3000) as d:btn.click()
     d.value.save_as('/tmp/export-'+id+'-'+f+'.'+d.value.suggested_filename.split('.')[-1]);print(f,'OK')
    except Exception as e: print(f,'FAIL',s.locator('.fl-export-panel [role=status]').inner_text())
 b.close()
