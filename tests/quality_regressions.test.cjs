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
  assert.match(markup,/Exempel på hur arbetsuppgifter kan automatiseras/);
  assert.match(markup,/Följ två fiktiva arbetsflöden, från inkommande information och automatisk bearbetning till färdiga underlag för granskning\./);
  assert.match(source('src/site/pages/interaktiva-webblosningar.html'),/göra egna val och aktivt utforska ert erbjudande redan före den första personliga kontakten\./);
  assert.match(markup,/aria-valuemax="2"/);
  assert.equal((n('lanes').innerHTML.match(/class="fl-workflow-lane" data-lane=/g)||[]).length,2);
  assert.match(n('lanes').innerHTML,/Arbetsuppgift 1: Försäljning/);
  assert.match(n('lanes').innerHTML,/Arbetsuppgift 2: Rapportering/);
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
  tick(1500);
  assert.equal(sel('quote','[data-task="0"]').dataset.state,'active');
  assert.equal(sel('quote','[data-task="1"]').dataset.state,'waiting');
  assert.equal(sel('report','.fl-workflow-worker').dataset.state,'waiting');
  assert.equal(n('state').textContent,'Försäljning pågår');
  tick(4000);
  assert.equal(sel('quote','[data-task="0"]').dataset.state,'done');
  assert.equal(sel('quote','[data-task="1"]').dataset.state,'active');
  assert.equal(sel('report','[data-task="0"]').dataset.state,'waiting');
  tick(7800);
  assert.equal(sel('quote','[data-result="0"]').dataset.state,'review');
  assert.equal(sel('report','[data-result="0"]').dataset.state,'waiting');
  tick(10400);
  assert.equal(sel('quote','[data-result="0"]').dataset.state,'done');
  assert.equal(sel('report','.fl-workflow-worker').dataset.state,'waiting');
  assert.equal(n('count').textContent,'1 av 2 klara');
  assert.match(n('state').textContent,/Försäljning klar/);
  tick(12399);
  assert.equal(sel('report','.fl-workflow-worker').dataset.state,'waiting');
  observerCallback([{isIntersecting:false}]);
  assert.equal(timer,null);
  observerCallback([{isIntersecting:true}]);
  assert.equal(timer,null); // no automatic resume
  n('play').events.click();
  tick(12400);
  assert.equal(sel('report','.fl-workflow-worker').dataset.state,'receiving');
  assert.equal(sel('quote','.fl-workflow-worker').dataset.state,'done');
  assert.equal(n('state').textContent,'Rapportering pågår');
  tick(14000);
  assert.equal(sel('report','[data-task="0"]').dataset.state,'active');
  assert.equal(sel('report','[data-task="1"]').dataset.state,'waiting');
  tick(16500);
  assert.equal(sel('report','[data-task="0"]').dataset.state,'done');
  assert.equal(sel('report','[data-task="1"]').dataset.state,'active');
  tick(19500);
  assert.equal(sel('report','[data-result="0"]').dataset.state,'review');
  tick(22400);
  assert.equal(n('count').textContent,'2 av 2 klara');
  assert.equal(n('progress').parentElement['aria-valuenow'],'2');
  assert.match(sel('quote','[data-result="0"] [data-result-status]').textContent,/Omfattning, pris och villkor/);
  assert.match(sel('report','[data-result="0"] [data-result-status]').textContent,/Nyckeltal och avvikelser/);
  assert.equal(timer,null);
  n('play').events.click();
  assert.equal(n('count').textContent,'0 av 2 klara');
  assert.equal(sel('report','.fl-workflow-worker').dataset.state,'waiting');
  n('reset').events.click();
  assert.equal(timer,null);
  assert.equal(n('count').textContent,'0 av 2 klara');
  assert.equal(sel('quote','[data-task="0"]').dataset.state,'waiting');
  reduced=true;mediaChange();
  assert.equal(n('count').textContent,'0 av 2 klara');
  n('play').events.click();
  assert.equal(n('count').textContent,'2 av 2 klara');
  assert.equal(timer,null);
  console.log('PASS: Automatisering i följd, två sekunders läspaus mellan exemplen, manuell start, granskning, paus, omstart och reducerad rörelse.');
}

// Live web demo: same services in two website presentations, with local choices and pricing only.
{
  const w=harness({'fl-live-industry':'maleri','fl-live-extra':'0'});
  const n=id=>w.node('fl-live-'+id);
  for(const id of ['service-0','service-1','quantity','extra','contact','preview','deduction-toggle']){
    const x=n(id);x.attrs={};x.setAttribute=(k,v)=>x.attrs[k]=v;
    x.replaceChildren=(...children)=>x.children=children;
  }
  w.node('fl-web-live').hidden=true;
  w.node('fl-business-demo').querySelectorAll=()=>[];
  w.context.document.createElement=()=>({});
  // The comparison has no real submission, timers or automated workflow.
  w.context.setTimeout=()=>{throw Error('The website comparison must not start a timer');};
  vm.runInContext(source('src/site/scripts/015-fl-web-demo-scroll-js.js'),w.context);
  assert.equal(w.node('fl-web-live').hidden,false);
  assert.equal(n('static-heading').textContent,n('heading').textContent);
  assert.equal(n('static-image').src,n('image').src);
  assert.equal(n('static-service-0').textContent,n('service-0').textContent);
  assert.equal(n('static-service-1').textContent,n('service-1').textContent);
  assert.equal(norm(n('price').textContent),'8 400 kr');
  assert.equal(n('selection').hidden,true);
  assert.equal(n('deduction').hidden,false);
  assert.equal(n('deduction-details').hidden,true);
  assert.equal(n('deduction-toggle').attrs['aria-pressed'],'false');
  assert.equal(n('deduction-toggle').textContent,'Visa pris med ROT-avdrag');
  n('deduction-toggle').events.click();
  assert.equal(n('deduction-details').hidden,false);
  assert.equal(norm(n('labour').textContent),'5 880 kr');
  assert.equal(norm(n('other-costs').textContent),'2 520 kr');
  assert.equal(n('deduction-label').textContent,'ROT-avdrag (30 % av arbetskostnaden)');
  assert.equal(n('deduction-note').hidden,false);
  assert.equal(norm(n('deduction-amount').textContent),'−1 764 kr');
  assert.equal(norm(n('price').textContent),'6 636 kr');
  n('deduction-toggle').events.click();
  assert.equal(norm(n('price').textContent),'8 400 kr');
  n('quantity').value='50';n('quantity').events.input();
  assert.equal(norm(n('price').textContent),'12 000 kr');
  assert.equal(n('quantity-value').textContent,'50 m²');
  n('extra').value='1';n('extra').events.change();
  assert.equal(norm(n('price').textContent),'13 800 kr');
  n('deduction-toggle').events.click();
  assert.equal(norm(n('price-before').textContent),'13 800 kr');
  assert.equal(norm(n('labour').textContent),'9 660 kr');
  assert.equal(norm(n('other-costs').textContent),'4 140 kr');
  assert.equal(norm(n('price').textContent),'10 902 kr');
  n('deduction-toggle').events.click();
  n('preview').events.click();
  assert.equal(n('selection').hidden,false);
  assert.match(n('summary').textContent,/Invändig målning.*50 m².*Högre tak/);
  n('service-1').events.click();
  assert.equal(n('service-0').attrs['aria-pressed'],'false');
  assert.equal(n('service-1').attrs['aria-pressed'],'true');
  assert.equal(n('service-description').textContent,n('static-description-1').textContent);
  assert.equal(norm(n('summary-price').textContent),'20 700 kr');
  n('quantity').value='60';n('quantity').events.input();
  n('deduction-toggle').events.click();
  assert.equal(norm(n('price-before').textContent),'24 840 kr');
  assert.equal(norm(n('labour').textContent),'17 388 kr');
  assert.equal(norm(n('other-costs').textContent),'7 452 kr');
  assert.equal(norm(n('deduction-amount').textContent),'−5 216 kr');
  assert.equal(norm(n('price').textContent),'19 624 kr');
  assert.equal(norm(n('summary-price').textContent),'19 624 kr');
  n('deduction-toggle').events.click();
  n('preview').events.click();assert.equal(n('selection').hidden,true);
  n('contact').events.click();assert.equal(n('contact-details').hidden,false);
  n('contact').events.click();assert.equal(n('contact-details').hidden,true);
  for(const [industry,price,qty,withExtra,parameter,kind,net] of [
    ['vvs','3 600 kr','2 st','4 500 kr','Premiummaterial','ROT','3 852 kr'],
    ['stad','2 400 kr','80 m²','2 880 kr','Extra grundlig','RUT','1 440 kr'],
    ['konsult','9 500 kr','10 tim','10 925 kr','På plats',null,null]
  ]){
    n('industry').value=industry;n('industry').events.change();
    assert.equal(n('static-image').src,n('image').src);
    assert.equal(n('static-brand').textContent,n('brand').textContent);
    assert.equal(n('static-service-0').textContent,n('service-0').textContent);
    assert.equal(norm(n('price').textContent),price);
    assert.equal(n('quantity-value').textContent,qty);
    assert.equal(n('selection').hidden,true);
    n('extra').value='1';n('extra').events.change();
    assert.equal(norm(n('price').textContent),withExtra);
    assert.match(n('summary').textContent,new RegExp(parameter));
    assert.equal(n('deduction').hidden,!kind);
    assert.equal(n('deduction-toggle').attrs['aria-pressed'],'false');
    assert.equal(n('deduction-details').hidden,true);
    if(kind){
      assert.equal(n('deduction-toggle').textContent,'Visa pris med '+kind+'-avdrag');
      n('deduction-toggle').events.click();
      assert.equal(norm(n('price').textContent),net);
      assert.equal(norm(n('other-costs').textContent),industry==='vvs'?'2 340 kr':'0 kr');
      assert.equal(n('deduction-label').textContent,kind+'-avdrag ('+(kind==='ROT'?30:50)+' % av arbetskostnaden)');
      assert.equal(norm(n('summary-price').textContent),net);
      assert.equal(n('summary-price-label').textContent,'Exempelpris efter '+kind);
    }
    n('preview').events.click();assert.equal(n('selection').hidden,false);
  }
  n('reset').events.click();
  assert.equal(n('industry').value,'maleri');
  assert.equal(norm(n('price').textContent),'8 400 kr');
  assert.equal(n('selection').hidden,true);
  assert.equal(n('contact-details').hidden,true);
  assert.equal(n('deduction-details').hidden,true);
  assert.equal(n('deduction-note').hidden,true);
  assert.equal(n('deduction-toggle').attrs['aria-pressed'],'false');
  console.log('PASS: Webbplatser sida vid sida, fyra branscher, lokala tjänsteval, ROT/RUT, pris, förhandsvisning och återställning.');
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

// Self-analysis: exercise the six-question form, per-area choices and result consumers.
(async()=>{
  const w=harness(),node=w.node,root=node('fl-eff-app');
  const wrap=node('#fl-eff-contact-form-wrap'),trigger=node('[data-eff-action=contact]');
  root.querySelector=selector=>{const n=node(selector);n.focus??=()=>{};return n;};
  root.getBoundingClientRect=()=>({top:120,bottom:400});
  root.scrollIntoView=()=>{};
  w.context.innerHeight=844;
  wrap.querySelector=selector=>node(selector);
  for(const n of [node('#fl-eff-question'),node('input[name=company]'),trigger])n.focus=()=>{};
  const submit=()=>root.events.submit({preventDefault(){},target:{id:'fl-eff-question-form'}});
  const change=(name,value,checked=true)=>root.events.change({target:{name,value:String(value),checked}});
  const action=(effAction,b=trigger)=>root.events.click({target:{closest:()=>Object.assign(b,{dataset:{effAction}})}});
  let exportText='',exportName='',exportClicked=false;
  w.context.Blob=class {constructor(parts,options){exportText=parts.join('');assert.equal(options.type,'text/plain;charset=utf-8');}};
  w.context.URL={createObjectURL:()=> 'blob:test',revokeObjectURL:url=>assert.equal(url,'blob:test')};
  w.context.document.createElement=tag=>tag==='a'?{
    click(){exportClicked=true;exportName=this.download;},remove(){}
  }:{setAttribute(){},textContent:''};
  w.context.FormData=class {
    constructor(form){this.values=new Map(Object.entries(form?.values||{}));}
    set(key,value){this.values.set(key,value);}
    get(key){return this.values.get(key)??null;}
  };
  const existing={action:'https://example.invalid/submit',querySelector:()=>({value:'mock-access-key'})};
  node('fl-contact-config').content={querySelector:()=>existing};
  vm.runInContext(source('src/site/scripts/014-fl-eff-inline-js.js').split('// Independently scoped simulation.')[0],w.context);

  async function run({people=2,items,pattern,digital,patternAreas={},digitalAreas={}}){
    action('reset');
    assert.match(root.innerHTML,/Fråga 1 av 6/);
    change('people',people);await submit();
    assert.match(root.innerHTML,/Fråga 2 av 6/);
    for(const [id] of items)change('area',id);
    await submit();
    assert.match(root.innerHTML,/Fråga 3 av 6/);
    assert.match(root.innerHTML,/Hur mycket manuell arbetstid lägger ni på dessa arbetsuppgifter varje vecka\?/);
    assert.match(root.innerHTML,/samtliga berörda medarbetare/);
    assert.match(root.innerHTML,/Räkna inte samma arbetstid i flera områden/);
    for(const [id,time] of items){
      if(time===0){change('time-'+id,'custom');root.events.input({target:{name:'custom-'+id,value:'0'}});}
      else change('time-'+id,time);
    }
    await submit();
    assert.match(root.innerHTML,/Fråga 4 av 6/);change('pattern',pattern);
    for(const [id,value] of Object.entries(patternAreas))change('patternArea-'+id,value);
    await submit();
    assert.match(root.innerHTML,/Fråga 5 av 6/);change('digital',digital);
    for(const [id,value] of Object.entries(digitalAreas))change('digitalArea-'+id,value);
    await submit();
    assert.match(root.innerHTML,/Fråga 6 av 6/);change('rate','500');change('weeks','44');
    await submit();
    assert.match(root.innerHTML,/Era första förslag på effektivisering/);
    assert.equal((root.innerHTML.match(/class="fl-eff-process"/g)||[]).length,items.length);
    assert.equal((root.innerHTML.match(/Möjligt automatiserat arbetsflöde/g)||[]).length,items.length);
    assert.equal((root.innerHTML.match(/Så kan ni mäta nyttan/g)||[]).length,items.length);
    assert.equal((root.innerHTML.match(/<strong>Att undersöka<\/strong>/g)||[]).length,items.length);
    return root.innerHTML;
  }
  function flow(html,id,mode){
    const block=html.match(new RegExp('<section class="fl-eff-process" data-flow-area="'+id+'" data-flow-mode="'+mode+'"[\\s\\S]*?<\\/section>'))?.[0];
    assert.ok(block,id+' '+mode+' missing');
    assert.equal((block.match(/class="fl-eff-process-step"/g)||[]).length,4);
    assert.equal((block.match(/<svg /g)||[]).length,4);
    assert.match(block,/data-flow-step="person"/);
    if(['map','prepare','support'].includes(mode))assert.doesNotMatch(block,/data-flow-step="(?:gear|document)"/);
    return block;
  }
  function checkValue(html,value,hours,annual){
    const result=norm(html);
    assert.ok(result.includes('ca '+value+' kr'));
    assert.ok(result.includes('50 % × '+hours+' tim/vecka × 44 arbetsveckor/år × 500 kr/tim'));
    assert.ok(result.includes('<strong>'+annual+'</strong><span>timmar per år i exemplet'));
    root.events.input({target:{name:'examplePercent',value:'50',setAttribute(){}}});
  }

  const first=await run({items:[['ekonomi',10],['dokument',5]],pattern:'mixed',digital:'high'});
  assert.match(first,/15 <span class="fl-eff-unit">tim\/v/);
  assert.match(first,/2 <span class="fl-eff-unit">av 2/);
  assert.match(first,/Börja undersöka ekonomi och fakturahantering/);
  assert.match(flow(first,'ekonomi','partial'),/Vanliga fakturor läses av[\s\S]*Konteringsförslag tas fram[\s\S]*Ansvarig granskar och godkänner/);
  assert.match(flow(first,'dokument','partial'),/Återkommande tabeller fylls i[\s\S]*Rapportutkast sammanställs/);
  assert.doesNotMatch(first,/data-flow-area="offert"/);
  checkValue(first,'165 000','15','330');

  // Both result consumers share the unchanged report mechanism; new flow included as readable text.
  action('download');
  assert.equal(exportClicked,true);assert.equal(exportName,'FunktionLab-effektiviseringsanalys.txt');
  assert.match(norm(exportText),/165 000 kr i årligt tidsvärde/);
  assert.match(exportText,/Möjligt automatiserat arbetsflöde:[\s\S]*Vanliga fakturor läses av/);
  assert.match(exportText,/Mätpunkt: Mät tid per faktura/);
  action('contact');
  assert.equal(wrap.hidden,false);
  assert.match(wrap.innerHTML,/Visa analysunderlaget som skickas/);
  assert.match(norm(wrap.innerHTML),/165 000 kr i årligt tidsvärde/);
  assert.match(wrap.innerHTML,/Konteringsförslag tas fram/);
  action('cancel');assert.equal(wrap.hidden,true);assert.equal(trigger.hidden,false);
  action('contact');
  const send={disabled:false},status={textContent:''};
  const form={id:'fl-eff-contact-form',values:{company:'Testföretag',name:'Testperson',email:'test@example.invalid',comment:'Test',botcheck:''},
    reportValidity:()=>true,querySelector:s=>s==='button[type=submit]'?send:status,replaceChildren(){this.cleared=true;},append(el){this.message=el.textContent;}};
  let posted=null;
  w.context.fetch=async (url,options)=>{
    assert.equal(url,existing.action);assert.equal(options.method,'POST');
    posted=options.body;return {ok:false,json:async()=>({success:false})};
  };
  await root.events.submit({preventDefault(){},target:form});
  assert.equal(send.disabled,false);assert.match(status.textContent,/Underlaget kunde inte skickas/);
  assert.equal(posted.get('access_key'),'mock-access-key');
  assert.ok(posted.get('message').includes(exportText));assert.equal(posted.get('company'),'Testföretag');
  assert.equal(form.cleared,undefined);
  w.context.fetch=async()=>({ok:true,json:async()=>({success:true})});
  await root.events.submit({preventDefault(){},target:form});
  assert.equal(form.cleared,true);assert.match(form.message,/analysunderlag har skickats/);

  const second=await run({people:5,items:[['offert',10],['planering',20]],pattern:'high',digital:'high',patternAreas:{planering:'low'},digitalAreas:{planering:'low'}});
  assert.match(second,/30 <span class="fl-eff-unit">tim\/v/);
  assert.match(second,/1 <span class="fl-eff-unit">av 2/);
  assert.match(second,/Börja undersöka offerter och kundförfrågningar/);
  assert.ok(second.indexOf('data-flow-area="offert"')<second.indexOf('data-flow-area="planering"'));
  assert.match(flow(second,'offert','automated'),/Pris beräknas automatiskt[\s\S]*Offertunderlag sätts ihop/);
  const preparation=flow(second,'planering','prepare');
  assert.match(preparation,/Pappersscheman och muntliga besked[\s\S]*En gemensam digital arbetslista/);
  assert.doesNotMatch(preparation,/påminnelser|automatiskt/);
  checkValue(second,'110 000','10','220');
  action('download');assert.match(norm(exportText),/110 000 kr i årligt tidsvärde/);

  // The actual form handlers exercise all eight categories and all known/unknown answer pairs.
  const ids=['admin','ekonomi','offert','dokument','kund','planering','analys','annat'];
  const values=['high','mixed','low','unknown'];
  const modes=[['automated','partial','prepare','map'],['partial','partial','prepare','map'],['support','support','prepare','map'],['map','map','map','map']];
  for(let p=0;p<values.length;p++)for(let d=0;d<values.length;d++){
    const html=await run({items:ids.map(id=>[id,1]),pattern:values[p],digital:values[d]});
    for(const id of ids)flow(html,id,modes[p][d]);
  }
  const zero=await run({items:[['ekonomi',0]],pattern:'high',digital:'high'});
  assert.match(flow(zero,'ekonomi','map'),/Ingen manuell tid angiven/);
  assert.doesNotMatch(zero,/id="fl-eff-example-percent"/);
  const unknown=await run({items:[['planering','unknown']],pattern:'unknown',digital:'unknown'});
  assert.match(flow(unknown,'planering','map'),/komplettera de uppgifter som saknas/);
  assert.doesNotMatch(unknown,/id="fl-eff-example-percent"/);
  console.log('PASS: Självanalysens sex frågor; 165 000 och 110 000 kr/år, prioritering, åtta områden × 16 kombinationer, noll/okänd tid, export och simulerad kontaktleverans.');
})().catch(err=>{console.error(err);process.exitCode=1;});

// Affärsmatch: simulated search, finished report and replay.
(async()=>{
  const demo=harness();
  const node=demo.node;
  const root=node('affarsmatch-demo'),report=node('affarsmatch-leveransexempel');
  const start=node('sd-play-inline'),caption=node('report-caption'),link=node('report-link');
  const examples=[...source('src/site/pages/affarsmatchning.html').matchAll(/class="sd-field" data-example="([^"]*)"/g)].map(m=>m[1]);
  assert.equal(examples.length,4);
  const fields=examples.map((example,i)=>{
    const f=node('demo-field-'+i);f.dataset={example};f.updates=[];
    let value='';
    f.firstElementChild={
      get textContent(){return value;},
      set textContent(next){value=next;f.updates.push(next);}
    };
    return f;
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
  const delays=[],stages=[];
  let reducedMotion=false,now=0,timerOverhead=0;
  demo.context.performance={now:()=>now};
  demo.context.matchMedia=q=>({matches:reducedMotion&&q==='(prefers-reduced-motion: reduce)'});
  demo.context.setTimeout=(fn,ms)=>{
    delays.push(ms);
    stages.push(node('sd-progress-label').textContent);
    now+=ms+timerOverhead;
    fn();
  };
  vm.runInContext(source('src/site/scripts/012-block.js'),demo.context);
  assert.equal(report.hidden,true);
  assert.match(status.textContent,/färdigt, fiktivt kundförslag/);
  assert.equal(originals.hidden,true);
  const search=start.events.click();
  assert.equal(report.hidden,true);
  assert.equal(start.disabled,true);
  await search;
  assert.equal(delays.reduce((sum,ms)=>sum+ms,0),10000);
  assert.equal(now,10000);
  assert.deepEqual([...new Set(stages)],['Sökprofilen fylls i','Sökprofilen är klar','Matchar erbjudandet mot affärssignaler','Tar fram kundförslag']);
  for(const field of fields){
    const chars=Array.from(field.dataset.example);
    assert.deepEqual(field.updates,['',...chars.map((_,i)=>chars.slice(0,i+1).join('')),field.dataset.example]);
  }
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
  // Timer overhead must not accumulate for every single typed character.
  timerOverhead=4;
  const replayStart=now;
  const replay=start.events.click();
  assert.equal(report.hidden,true);
  assert.equal(start.disabled,true);
  await start.events.click();
  await replay;
  assert.ok(now-replayStart>=10000&&now-replayStart<=10004);
  assert.equal(report.hidden,false);
  assert.equal(start.disabled,false);
  assert.equal(progress.dataset.state,'complete');
  assert.ok(fields.every(f=>f.firstElementChild.textContent===f.dataset.example));
  // Reduced motion still permits the complete example without artificial waiting.
  reducedMotion=true;delays.length=0;
  vm.runInContext(source('src/site/scripts/012-block.js'),demo.context);
  await start.events.click();
  assert.equal(report.hidden,false);
  assert.equal(progress.dataset.state,'complete');
  assert.ok(cards.every(c=>!c.hidden));
  assert.equal(delays.length,0);
  console.log('PASS: Affärsmatch fiktiv kundsökning, 10 s totalt, teckenvis inmatning, minskad rörelse, kundförslag och omstart.');
})().catch(err=>{console.error(err);process.exitCode=1;});
