'use strict';
// Run the production DOM event handlers in a minimal, isolated DOM stub.
// This checks logic and exported markup, not actual browser layout or pagination.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const norm=s=>s.replace(/[\u00a0\u202f]/g,' ');
function harness(initial={}){
  const nodes=new Map();
  function node(id){
    if(!nodes.has(id))nodes.set(id,{id,value:initial[id]||'',innerHTML:'',textContent:'',hidden:false,disabled:false,
      events:{},style:{setProperty(){}},addEventListener(type,fn){this.events[type]=fn}});
    return nodes.get(id);
  }
  const document={getElementById:node,body:{append(){},classList:{add(){},remove(){}}}};
  const window={addEventListener(){},print(){}};
  return {node,window,context:vm.createContext({document,window,location:{protocol:'http:'},setTimeout:fn=>fn(),clearTimeout(){}})};
}

// Automation principle: both examples stay idle until explicitly started.
{
  const w=harness(), root=w.node('fl-workflow-demo');
  const n=id=>w.node('fl-workflow-'+id);
  const elements=new Map(), listeners={};
  let now=0,timer=null,observerCallback=null,reduced=false,mediaChange=null;
  function element(key){
    if(!elements.has(key))elements.set(key,{textContent:'',dataset:{},style:{setProperty(k,v){this[k]=v}}});
    return elements.get(key);
  }
  root.hidden=true;root.dataset={};
  root.querySelector=selector=>({querySelector:child=>element(selector+' '+child)});
  n('progress').parentElement={setAttribute(k,v){this[k]=v}};
  w.context.document.addEventListener=(type,fn)=>listeners[type]=fn;
  w.context.document.hidden=false;
  w.context.performance={now:()=>now};
  w.context.setInterval=fn=>{assert.equal(timer,null);timer=fn;return 1;};
  w.context.clearInterval=()=>{timer=null;};
  w.window.matchMedia=()=>({get matches(){return reduced;},addEventListener(type,fn){mediaChange=fn;}});
  w.window.IntersectionObserver=w.context.IntersectionObserver=class {
    constructor(fn){observerCallback=fn;}
    observe(target){assert.equal(target,root);}
  };
  const script=source('src/site/scripts/014-fl-eff-inline-js.js');
  vm.runInContext(script.slice(script.indexOf('// Independently scoped simulation.')),w.context);
  const markup=source('src/site/pages/effektivisering.html');
  assert.match(markup,/Så kan manuella arbetsuppgifter automatiseras/);
  assert.match(markup,/aria-valuemax="2"/);
  assert.equal((n('lanes').innerHTML.match(/class="fl-workflow-lane" data-lane=/g)||[]).length,2);
  assert.match(n('lanes').innerHTML,/Försäljning/);
  assert.match(n('lanes').innerHTML,/Rapportering/);
  assert.doesNotMatch(n('lanes').innerHTML,/Ekonomi|Planering/);
  assert.equal(root.hidden,false);
  assert.equal(timer,null);
  assert.equal(root.dataset.playing,'false');
  assert.equal(n('count').textContent,'0 av 2 klara');
  observerCallback([{isIntersecting:true}]);
  assert.equal(timer,null);
  const tick=t=>{now=t;assert.ok(timer);timer();};
  const sel=(lane,child)=>element('[data-lane="'+lane+'"] '+child);
  n('play').events.click();
  assert.equal(root.dataset.playing,'true');
  tick(1000);
  assert.equal(sel('quote','[data-task="0"]').dataset.state,'active');
  assert.equal(sel('quote','[data-task="1"]').dataset.state,'waiting');
  tick(2600);
  assert.equal(sel('quote','[data-task="0"]').dataset.state,'done');
  assert.equal(sel('quote','[data-task="1"]').dataset.state,'active');
  assert.equal(sel('report','[data-task="0"]').dataset.state,'active');
  tick(5500);
  assert.equal(sel('quote','[data-result="0"]').dataset.state,'review');
  assert.equal(sel('report','[data-result="0"]').dataset.state,'review');
  observerCallback([{isIntersecting:false}]);
  assert.equal(timer,null);
  observerCallback([{isIntersecting:true}]);
  assert.equal(timer,null); // no automatic resume
  n('play').events.click();
  tick(8000);
  assert.equal(n('count').textContent,'2 av 2 klara');
  assert.equal(n('progress').parentElement['aria-valuenow'],'2');
  assert.match(sel('quote','[data-result="0"] [data-result-status]').textContent,/Omfattning, pris och villkor/);
  assert.match(sel('report','[data-result="0"] [data-result-status]').textContent,/Nyckeltal och avvikelser/);
  assert.equal(timer,null);
  n('reset').events.click();
  assert.equal(n('count').textContent,'0 av 2 klara');
  assert.equal(sel('quote','[data-task="0"]').dataset.state,'waiting');
  reduced=true;mediaChange();
  assert.equal(n('count').textContent,'0 av 2 klara');
  n('play').events.click();
  assert.equal(n('count').textContent,'2 av 2 klara');
  assert.equal(timer,null);
  console.log('PASS: Automatisering med två exempel, manuell start, bearbetning i ordning, granskning, paus, omstart och reducerad rörelse.');
}

// Live web demo: industry selection, realistic staged simulation and quote calculation.
{
  const w=harness({'fl-live-industry':'maleri','fl-live-service':'0','fl-live-time':'Inom en månad','fl-live-extra':'0'});
  const n=id=>w.node('fl-live-'+id);
  for(const id of ['industry','service','quantity','time','extra','receipt','interactive','static','result-title','image','step-1','step-2','step-3','step-4','link-1','link-2','link-3']){
    const x=n(id);x.dataset={};x.attrs={};x.setAttribute=(k,v)=>x.attrs[k]=v;
    x.replaceChildren=(...children)=>x.children=children;
    x.focus=()=>{};x.scrollIntoView=()=>{};
  }
  w.node('fl-web-live').hidden=true;w.node('fl-web-live').dataset={};
  w.node('fl-business-demo').querySelectorAll=()=>[];
  w.context.document.createElement=()=>({});
  w.window.innerWidth=1440;
  let reduced=false, timerIndex=0;
  const timers=new Map();
  w.window.matchMedia=()=>({matches:reduced});
  w.context.setTimeout=fn=>{timers.set(++timerIndex,fn);return timerIndex;};
  w.context.clearTimeout=id=>timers.delete(id);
  const tick=()=>{assert.equal(timers.size,1);const [id,fn]=timers.entries().next().value;timers.delete(id);fn();};
  vm.runInContext(source('src/site/scripts/015-fl-web-demo-scroll-js.js'),w.context);
  assert.equal(w.node('fl-web-live').hidden,false);
  assert.equal(norm(n('price').textContent),'8 400 kr');
  n('quantity').value='50';n('quantity').events.input();
  assert.equal(norm(n('result-price').textContent),'12 000 kr');
  assert.equal(n('result-quantity').textContent,'50 m²');
  n('extra').value='1';n('extra').events.change();
  assert.equal(norm(n('price').textContent),'13 800 kr');
  assert.equal(n('result-extra').textContent,'Högre tak');
  n('send').events.click();assert.equal(n('send').disabled,true);
  assert.equal(n('receipt').dataset.sent,'false');assert.equal(n('step-1').dataset.state,'active');
  tick();assert.equal(n('receipt').dataset.sent,'true');
  assert.equal(n('result-label').textContent,'Testförfrågan mottagen');
  tick();assert.equal(n('quote').hidden,false);
  assert.equal(n('quote-state').textContent,'Förslag för granskning');
  assert.equal(norm(n('quote-base').textContent),'12 000 kr');
  assert.equal(norm(n('quote-extra').textContent),'1 800 kr');
  assert.equal(norm(n('quote-total').textContent),'13 800 kr');
  tick();assert.equal(n('result-label').textContent,'Exempeloffert skickad');
  assert.equal(n('customer-confirmation').hidden,false);
  assert.equal(n('quote-state').textContent,'Skickad till exempelkund');
  assert.match(n('status').textContent,/Ingen verklig/);
  assert.equal(n('send').disabled,false);assert.equal(timers.size,0);
  n('send').events.click();assert.equal(n('send').disabled,true);
  n('static').events.click();assert.equal(timers.size,0);
  assert.equal(n('form').hidden,true);
  assert.equal(n('result-quantity').textContent,'Ej specificerad');
  assert.equal(n('complete-value').textContent,'0/5');
  assert.equal(n('receipt').dataset.sent,'false');
  n('send').events.click();tick();tick();
  assert.equal(n('quote').hidden,true);
  assert.equal(n('step-4').dataset.state,'blocked');
  assert.equal(n('result-label').textContent,'Komplettering behövs');
  n('interactive').events.click();assert.equal(n('form').hidden,false);
  for(const [industry,price,qty,withExtra,parameter] of [
    ['vvs','3 600 kr','2 st','4 500 kr','Premiummaterial'],
    ['stad','2 400 kr','80 m²','2 880 kr','Extra grundlig'],
    ['konsult','9 500 kr','10 tim','10 925 kr','På plats']
  ]){
    n('industry').value=industry;n('industry').events.change();
    assert.equal(norm(n('result-price').textContent),price);
    assert.equal(n('result-quantity').textContent,qty);
    n('extra').value='1';n('extra').events.change();
    assert.equal(norm(n('result-price').textContent),withExtra);
    assert.equal(n('result-extra').textContent,parameter);
    reduced=true;n('send').events.click();
    assert.equal(n('quote').hidden,false);assert.equal(timers.size,0);
    assert.equal(norm(n('quote-total').textContent),withExtra);
    reduced=false;
  }
  n('extra').value='0';n('extra').events.change();
  n('service').value='1';n('service').events.change();
  assert.equal(norm(n('result-price').textContent),'12 000 kr');
  n('send').events.click();n('reset').events.click();
  assert.equal(timers.size,0);assert.equal(n('industry').value,'maleri');
  assert.equal(norm(n('result-price').textContent),'8 400 kr');
  assert.equal(n('complete-value').textContent,'5/5');
  assert.equal(n('quote').hidden,true);
  console.log('PASS: Webbplatsdemo, fyra branschparametrar, offert med prisrader, simulerad leverans, jämförelse, avbrott, reducerad rörelse och omstart.');
}

const fd=harness({'fd-filter':'all'});
vm.runInContext(source('verktyg/forandringar/logic.js'),fd.context);
function compare(a,b){
  fd.node('fd-old').value=a;fd.node('fd-new').value=b;
  fd.node('fd-old').events.input();
  return norm(fd.node('fd-list').innerHTML);
}
let result=compare('Projektet ska vara klart den 15 oktober.','Projektet ska vara klart den 30 november.');
assert.match(result,/Datumändring: 15 oktober → 30 november/);
assert.match(result,/<mark class="fd-del">15 oktober<\/mark>/);
assert.doesNotMatch(result,/%/);
assert.match(compare('Budget 100 000 kr','Budget 120 000 kr'),/\+20 %/);
assert.match(compare('Budget 100 000','Budget 120 000 kr'),/\+20 %/);
assert.match(compare('Garanti 24 månader','Garanti 12 månader'),/−50 %/);
assert.match(compare('Leverans 2026-10-15','Leverans 2026-11-30'),/Datumändring: 2026-10-15 → 2026-11-30/);
assert.doesNotMatch(compare('Leverans 15 oktober 2026','Leverans 30 november 2026'),/%/);
result=compare('15 oktober, budget 100 000 kr','30 november, budget 120 000 kr');
assert.match(result,/Datumändring: 15 oktober → 30 november/);
assert.match(result,/\+20 %/);
assert.match(compare('Pris 100 000,50 kr','Pris 120 000,60 kr'),/\+20 %/);
assert.match(compare('Andel 10 %','Andel 20 %'),/\+100 %/);
assert.doesNotMatch(compare('Garanti 24 månader','Garanti 12 år'),/ %/);
assert.match(compare('Budget 0 kr','Budget 100 kr'),/Värden: 0 kr → 100 kr/);
assert.doesNotMatch(compare('Budget 0 kr','Budget 100 kr'),/ %/);
console.log('PASS: fullständiga svenska och numeriska datum, belopp, garanti, decimaler och blandade datum/värden.');

const inv=harness({'inv-years':'10','inv-rate':'5','inv-energy-change':'0'});
let prints=0;inv.window.print=()=>prints++;
vm.runInContext(source('assets/report.js'),inv.context);
vm.runInContext(source('assets/investeringsanalys.js'),inv.context);
function field(i,key,value){
  inv.node('inv-options').events.input({target:{closest:()=>({dataset:{invI:String(i),invKey:key},value:String(value)})}});
}
function settings(id,value){inv.node(id).value=String(value);inv.node(id).events.input()}
for(const [i,values] of [[0,{cost:100000,saving:25000,annual:0,residual:0,life:0,replacement:0}],[1,{cost:200000,saving:10000,annual:11000,residual:0,life:0,replacement:0}]]){
  for(const [key,value] of Object.entries(values))field(i,key,value);
}
function report(){inv.node('inv-print').events.click();return norm(inv.node('fl-report').innerHTML)}
let html=report();
assert.equal(prints,1);
assert.match(norm(inv.node('inv-result-rows').innerHTML),/93 043 kr/);
assert.match(html,/93 043/);
assert.match(html,/fl-invest-negative">−207 722<\/td>/);
assert.match(html,/fl-invest-positive">93 043<\/td>/);
assert.ok(html.includes(norm(inv.node('inv-recommendation').innerHTML)));
assert.match(html,/Årligt netto \(kr\/år\)/);
assert.match(html,/Årlig besparing \(kr\/år\)/);
assert.match(html,/100 000/);
assert.match(html,/25 000/);
assert.match(html,/10 år/);
assert.match(html,/5 %/);
assert.match(html,/<img src="\/assets\/images\/logo.png"/);
assert.equal((html.match(/<table class="fl-invest-table">/g)||[]).length,3);
const graph=()=>norm(inv.node('inv-flow-chart').innerHTML);
assert.match(graph(),/Ack\. kassaflöde \(tkr\)/);
assert.match(graph(),/Kalkylår/);
assert.match(graph(),/id="inv-flow-year" type="range" min="0" max="10" step="1" value="10"/);
assert.match(graph(),/data-flow-value="0">150 000 kr/);
assert.match(graph(),/data-flow-value="1">−210 000 kr/);
assert.match(graph(),/Första år med minst 0 kr: År 4/);
assert.match(graph(),/Första år med minst 0 kr: Ej inom kalkylperioden/);
assert.equal((graph().match(/class="inv-flow-series"/g)||[]).length,2);
assert.doesNotMatch(graph(),/NaN|Infinity/);
field(0,'cost',1000000);html=report();
assert.match(html,/Samtliga alternativ har negativt nettonuvärde/);
assert.equal((html.match(/fl-invest-negative">/g)||[]).length,2);
assert.doesNotMatch(html,/fl-invest-positive">/);
assert.doesNotMatch(graph(),/NaN|Infinity/);
assert.equal((graph().match(/Första år med minst 0 kr: Ej inom kalkylperioden/g)||[]).length,2);
settings('inv-years',4);settings('inv-rate',0);settings('inv-energy-change',20);
for(const [key,value] of Object.entries({cost:1000,saving:100,annual:10,residual:100,life:2,replacement:50}))field(0,key,value);
html=report();
assert.match(html,/fl-invest-negative">−510<\/td>/); // -1000 + 4*(120-10) - 50 + 100
assert.match(html,/20 %/);
assert.match(html,/<td class="fl-invest-number ">110<\/td>/);
assert.match(html,/<td class="fl-invest-number ">50<\/td>/);
assert.match(html,/<td class="fl-invest-number ">−510<\/td>/);
assert.match(graph(),/data-flow-value="0">−510 kr/);
// Zero costs, savings and residuals exercise the non-degenerate all-zero chart scale.
for(let i=0;i<2;i++)for(const key of ['cost','saving','annual','residual','life','replacement'])field(i,key,0);
assert.doesNotMatch(graph(),/NaN|Infinity/);
assert.equal((graph().match(/Första år med minst 0 kr: År 0 \(start\)/g)||[]).length,2);
assert.match(graph(),/Ack\. kassaflöde \(kr\)/);
assert.match(graph(),/data-flow-value="0">0 kr/);
console.log('PASS: kassaflödesdiagrammets axlar, årsvärden, nollpassage, reinvestering och nollvärden.');
settings('inv-years',0);
const before=prints;inv.node('inv-print').events.click();assert.equal(prints,before);
console.log('PASS: verklig investeringsberäkning, PDF-markup, indata, rekommendation, negativa och positiva NPV, reinvestering samt ogiltiga värden.');

// Exercise the real public export panel's PDF action (not only the hidden native button).
const element=()=>({children:[],style:{},textContent:'',append(...els){this.children.push(...els)},setAttribute(){}});
const nativePrint=inv.node('inv-print');nativePrint.click=()=>nativePrint.events.click();
const shadow={querySelector:s=>s==='#inv-print'?nativePrint:null,querySelectorAll:()=>[]};
let panel;
const investSection={querySelector:s=>s==='.fl-native-workspace'?{shadowRoot:shadow}:null,insertBefore:p=>panel=p};
const publicDocument={readyState:'complete',getElementById:id=>id==='invest-view'?investSection:null,createElement:element};
vm.runInNewContext(source('assets/export.js'),{document:publicDocument});
const publicPrint=panel.children.find(b=>b.textContent==='Skriv ut / spara som PDF');
assert.ok(publicPrint,'Den publika PDF-knappen ska öppna investeringsrapporten.');
assert.equal(nativePrint.style.display,'none');
settings('inv-years',10);
let printCount=prints;publicPrint.onclick();
assert.equal(prints,printCount+1);
assert.match(norm(inv.node('fl-report').innerHTML),/fl-invest-table/);
settings('inv-years',0);printCount=prints;publicPrint.onclick();
assert.equal(prints,printCount);
assert.equal(panel.children.at(-1).textContent,'Korrigera uppgifterna innan export.');
console.log('PASS: den synliga PDF-knappen använder investeringsrapporten och blockerar ogiltiga indata.');

const link='<a class="fl-form-privacy-link" href="/informationshantering/" target="_blank" rel="noopener">Informationshantering</a>';
const contact=source('src/site/pages/kontakt.html'),templates=source('src/site/components/inquiry-dialog.html');
assert.equal(contact.split(link).length-1,1);
assert.match(contact,/<button class="fl-contact-send" type="submit">Skicka förfrågan<\/button><a class="fl-form-privacy-link"/);
assert.equal(templates.split(link).length-1,3);
for(const template of templates.matchAll(/<template id="([^"]+)">([\s\S]*?)<\/template>/g)){
  assert.match(template[2],/<div class="fl-inquiry-submit">[\s\S]*?Informationshantering<\/a><\/p>\s*<button class="fl-contact-send" type="submit">/);
}
console.log('PASS: informationslänk i kontaktformulär och samtliga tre dialogmallar; knappar kvar.');

// Excel import handlers: reuse the calculated output and preserve validation.
(async()=>{
  const peak=harness({'peak-interval':'15','peak-count':'10'});
  peak.node('peak-results').scrollIntoView=()=>{};
  vm.runInContext(source('verktyg/peak/logic.js'),peak.context);
  const input={files:[{name:'mätdata.xlsx',size:500}],value:''};
  for(const date1904 of [false,true]){
    const serial=(Date.UTC(2026,0,1)-Date.UTC(date1904?1904:1899,date1904?0:11,date1904?1:30))/86400000;
    peak.window.flPeriodReadXlsx=async()=>({date1904,rows:[['DatumTid','Effekt_kW'],[serial,'17,5'],[serial+15/1440,42]]});
    await peak.node('peak-file').onchange({target:input});
    assert.equal(peak.node('peak-error').textContent,'');
    assert.match(peak.node('peak-paste').value,/2026-01-01 00:15\t42/);
    assert.match(peak.node('peak-summary').innerHTML,/42 kW/);
    assert.equal(peak.node('peak-results').hidden,false);
  }
  peak.window.flPeriodReadXlsx=async()=>({date1904:false,rows:[['DatumTid','Effekt_kW'],[46023.123456,10],[46024,20]]});
  await peak.node('peak-file').onchange({target:input});
  assert.match(peak.node('peak-error').textContent,/hela minuter/);
  assert.equal(peak.node('peak-results').hidden,true);
  settings('inv-years',10);
  inv.window.flPeriodReadXlsx=async()=>({rows:[['Namn','Investering','Årlig besparing'],['Excel A; test',100000,25000],['Excel B',200000,1000]]});
  // A non-composed change event from a Shadow DOM can lose its target
  // as soon as synchronous dispatch finishes, before the file read resolves.
  const event={target:input};
  input.value='test.xlsx';
  const pending=inv.node('inv-file').events.change(event);
  event.target=null;
  await pending;
  assert.equal(input.value,'');
  assert.equal(inv.node('inv-import-error').textContent,'');
  assert.match(inv.node('inv-result-rows').innerHTML,/Excel A; test/);
  inv.window.flPeriodReadXlsx=async()=>({rows:[['Namn','Fel rubrik'],['Ogiltig',10]]});
  const invalidEvent={target:input};
  input.value='invalid.xlsx';
  const invalidPending=inv.node('inv-file').events.change(invalidEvent);
  invalidEvent.target=null;
  await invalidPending;
  assert.equal(input.value,'');
  assert.match(inv.node('inv-import-error').textContent,/Rubrikerna/);
  assert.match(inv.node('inv-result-rows').innerHTML,/Excel A; test/);
  console.log('PASS: Excel-import med båda datumsystemen, minutprecision och investeringsmallens validering.');
})().catch(err=>{console.error(err);process.exitCode=1;});

// Affärsmatch: simulated search, finished report and replay.
(async()=>{
  const demo=harness();
  const node=demo.node;
  const root=node('affarsmatch-demo'),report=node('affarsmatch-leveransexempel');
  const start=node('sd-play-inline'),caption=node('report-caption'),link=node('report-link');
  const fields=['Demo Energi AB','Energikonsult','Energikartläggning','Fastighetsföretag'].map((example,i)=>{
    const f=node('demo-field-'+i);f.dataset={example};f.firstElementChild={textContent:''};return f;
  });
  const cards=[0,1,2].map(i=>node('company-'+i));
  const selectAll={'[data-sd-start]':[start],'.sd-field':fields,'.sd-result':cards};
  root.querySelectorAll=s=>selectAll[s]||[];
  root.querySelector=s=>s==='.sd-transfer'?node('wire'):s==='.fl-am-demo-report-link'?link:node(s.slice(1));
  report.querySelector=s=>s==='.fl-am-report-caption'?caption:null;
  const originals=node('sd-workspace'),progress=node('sd-progress'),status=node('sd-output-status'),bar=node('sd-progress-bar');
  originals.hidden=progress.hidden=true;
  const originalGet=demo.context.document.getElementById;
  demo.context.document.getElementById=id=>{
    const n=originalGet(id);
    return n;
  };
  for(const n of [...fields,...cards,start,caption,link,root,report,originals,progress,status,bar,node('sd-scan'),node('wire'),node('sd-result-panel'),node('sd-output')]){
    n.classList={add(){},remove(){}};
    n.dataset??={};n.focus=()=>{};n.scrollIntoView=()=>{};
    n.getBoundingClientRect=()=>({top:100,bottom:400});
  }
  demo.context.window.innerHeight=844;
  demo.context.matchMedia=q=>({matches:q==='(prefers-reduced-motion: reduce)'});
  vm.runInContext(source('src/site/scripts/012-block.js'),demo.context);
  assert.equal(report.hidden,true);
  assert.match(status.textContent,/färdigt, fiktivt kundförslag/);
  assert.equal(originals.hidden,true);
  const search=start.events.click();
  assert.equal(report.hidden,true);
  assert.equal(start.disabled,true);
  await search;
  assert.equal(report.hidden,false);
  assert.equal(link.hidden,false);
  assert.equal(start.disabled,false);
  assert.equal(progress.dataset.state,'complete');
  assert.equal(bar.value,8);
  assert.equal(bar.max,8);
  assert.equal(caption.textContent,'Kundförslag 1 av 3 · Fiktivt exempel');
  assert.match(status.textContent,/Nordhamn Fastigheter AB/);
  assert.ok(cards.every(c=>!c.hidden));
  // A new search resets the report; a second click during the search is ignored.
  const replay=start.events.click();
  assert.equal(report.hidden,true);
  assert.equal(start.disabled,true);
  await start.events.click();
  await replay;
  assert.equal(report.hidden,false);
  assert.equal(start.disabled,false);
  assert.equal(progress.dataset.state,'complete');
  assert.ok(fields.every(f=>f.firstElementChild.textContent===f.dataset.example));
  await start.events.click();
  assert.equal(report.hidden,false);
  assert.equal(progress.dataset.state,'complete');
  assert.ok(cards.every(c=>!c.hidden));
  console.log('PASS: Affärsmatch fiktiv kundsökning, kundförslag och omstart.');
})().catch(err=>{console.error(err);process.exitCode=1;});
