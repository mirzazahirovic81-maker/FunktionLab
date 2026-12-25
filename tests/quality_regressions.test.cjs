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
field(0,'cost',1000000);html=report();
assert.match(html,/Samtliga alternativ har negativt nettonuvärde/);
assert.equal((html.match(/fl-invest-negative">/g)||[]).length,2);
assert.doesNotMatch(html,/fl-invest-positive">/);
settings('inv-years',4);settings('inv-rate',0);settings('inv-energy-change',20);
for(const [key,value] of Object.entries({cost:1000,saving:100,annual:10,residual:100,life:2,replacement:50}))field(0,key,value);
html=report();
assert.match(html,/fl-invest-negative">−510<\/td>/); // -1000 + 4*(120-10) - 50 + 100
assert.match(html,/20 %/);
assert.match(html,/<td class="fl-invest-number ">110<\/td>/);
assert.match(html,/<td class="fl-invest-number ">50<\/td>/);
assert.match(html,/<td class="fl-invest-number ">−510<\/td>/);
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
