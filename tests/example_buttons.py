from pathlib import Path
from playwright.sync_api import sync_playwright
import re,json
root=Path(__file__).resolve().parents[1]
html=re.sub(r'<script\b[^>]*\bsrc=[^>]*>\s*</script>','',(root/'index.html').read_text(),flags=re.I)
tools=['savings','period','anomaly','chart','peak','invest','scenario','workflow','aterbruk','forandringar','energy','offert']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox'])
 for width in [390,1440]:
  page=b.new_page(viewport={'width':width,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.route('**/*',lambda r:r.abort());page.set_content(html,wait_until='domcontentloaded',timeout=20000)
  for tool in tools:
   page.evaluate('(x)=>{location.hash=x;window.dispatchEvent(new HashChangeEvent("hashchange"))}',tool);section=page.locator('#'+tool+'-view');button=section.get_by_role('button',name='Testa med exempeldata',exact=True);assert button.count()==1 and button.is_visible();button.click(timeout=5000);assert not errors,errors
   print(json.dumps({'width':width,'tool':tool,'visible_button_clicked':True,'page_errors':errors},ensure_ascii=False),flush=True)
  page.close()
 b.close()
