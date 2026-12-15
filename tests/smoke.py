from pathlib import Path
from playwright.sync_api import sync_playwright
import re, json
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text()
html=re.sub(r'<script\b[^>]*\bsrc=[^>]*>\s*</script>', '',html,flags=re.I)
checks={'savings':['fls-demo','fls-run'],'period':['flp-demo','flp-run'],'anomaly':['fla-demo','fla-run'],'chart':['flchart-example'],'peak':['peak-demo','peak-analyze'],'invest':['inv-example'],'scenario':['sc-example'],'workflow':['wf-add-task','wf-add-decision'],'aterbruk':['example','form'],'forandringar':['fd-example'],'energy':['ea-reset','ea-optimize'],'offert':['sampleOffers','run']}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None,args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844}); errors=[];page.on('pageerror',lambda e:errors.append(e.stack));page.route('**/*',lambda r:r.abort());page.set_content(html,wait_until='domcontentloaded',timeout=20000)
 print('initial errors',errors,flush=True); assert not errors
 for tool,buttons in checks.items():
  errors.clear(); page.evaluate('(x)=>{location.hash=x;window.dispatchEvent(new HashChangeEvent("hashchange"))}',tool);page.wait_for_timeout(100)
  section=page.locator('#'+tool+'-view'); result={'tool':tool,'visible':section.is_visible(),'buttons':{}}
  for id in buttons:
   loc=section.locator('#'+id)
   try: loc.evaluate('(e)=>e.tagName==="FORM"?e.requestSubmit():e.click()',timeout=500);result['buttons'][id]='clicked'
   except Exception as e: result['buttons'][id]='missing or failed'
  result['errors']=errors.copy();result['text']=section.evaluate('(e)=>e.innerText+Array.from(e.querySelectorAll(".fl-native-workspace")).map(x=>x.shadowRoot.querySelector("body").innerText).join("")')[-350:];print(json.dumps(result,ensure_ascii=False),flush=True); assert result['visible'] and not result['errors'] and all(v=='clicked' for v in result['buttons'].values())
 # Independent expected values, using the active shadow DOM investment tool.
 page.evaluate("location.hash='invest'"); page.wait_for_timeout(150)
 sec=page.locator('#invest-view')
 for id,value in {'inv-years':'10','inv-rate':'5','inv-energy-change':'0','inv-0-cost':'100000','inv-0-saving':'25000','inv-0-annual':'0','inv-0-residual':'0','inv-0-life':'0','inv-0-replacement':'0'}.items():
  sec.locator('#'+id).fill(value)
 row=sec.locator('#inv-result-rows tr').first.inner_text(); print('investment independent:',row,flush=True)
 assert '93 043' in row.replace('\u00a0',' ').replace('\u202f',' ')
 assert '4 år' in row
 sec.locator('#inv-years').fill('0'); assert sec.locator('#inv-error').inner_text().strip()
 print('investment invalid period: PASS',flush=True)
 b.close()
