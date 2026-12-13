

const tools=[{"id":"savings","name":"Hitta energibesparingar","category":"Energi & fastighet","description":"Analysera baslast, dygns- och veckoprofiler, drifttider, avvikelser och möjliga energibesparingar från Excel eller CSV.","icon":"activity","keywords":"energibesparing energi kwh baslast dygnsprofil veckoprofil drifttid natt helg avvikelser kostnad excel csv  äldreboende vårdboende skola förskola bostad kontor nattförbrukning helgförbrukning drifttider baslast energislöseri analysera mätvärden"},{"id":"period","name":"Jämför energianvändning","category":"Energi & fastighet","description":"Jämför årets energianvändning med föregående år eller ett valfritt referensår. Ladda upp Excel/CSV och se diagram, månadsvisa differenser och helårsskillnad i kWh och procent.","icon":"chart","keywords":"jämför två dataperioder energianvändning referensår år månad excel csv stapeldiagram procent förändring pdf png  jämföra år förbrukning förändring månadskostnad energistatistik trend"},{"id":"anomaly","name":"Hitta avvikelser i data","category":"Produktivitet","description":"Hitta ovanliga värden och se exakt rad, cell och orsak i Excel eller CSV.","icon":"activity","keywords":"avvikelse avvikande data excel rad cell statistik gränsvärde analys csv  hitta fel upptäcka orimliga värden extremvärde outlier datakvalitet kontrollera datamängd hitta avvikelser i min data"},{"id":"chart","name":"Skapa diagram av data","category":"Produktivitet","description":"Gör din data begriplig med automatiska insikter, snygga diagram och presentationsklara bilder.","icon":"chart","keywords":"diagram graf visualisering excel xlsx csv statistik data stapeldiagram linjediagram cirkeldiagram presentation png svg  presentera siffror skapa grafer datavisualisering beslutsunderlag statistik visualisera min data"},{"id":"peak","name":"Hitta effekttoppar","category":"Energi & fastighet","description":"Ladda upp tidsserier och hitta effekttoppar, tidpunkter och möjliga kostnader.","icon":"activity","keywords":"toppeffekt effekttopp maxeffekt effektuttag el energi kW kWh kvart timme mätdata csv excel lastprofil  effekttaxa effektavgift elnätsavgift belastning högsta effekt dyra toppar hitta toppeffekter"},{"id":"invest","name":"Jämför investeringar","category":"Ekonomi","description":"Jämför flera investeringar med nettonuvärde, återbetalningstid, LCC och känslighetsanalys.","icon":"compare","keywords":"investering investeringsunderlag lönsamhet kalkyl ränta nuvärde NPV återbetalningstid livscykelkostnad LCC jämföra alternativ excel csv beslutsunderlag  jämföra offerter köpa eller hyra lönsam investering återbetalning beslutsstöd"},{"id":"scenario","name":"Vad händer om…?","category":"Ekonomi & beslut","description":"Jämför nuläge och scenario för inköp, kapacitet eller investering. Se effekt, antaganden och beslutsunderlag direkt.","icon":"sliders-horizontal","keywords":"scenario inköp pris volym rabatt kapacitet arbetstid investering återbetalning känslighet beslut ingenjör inköpschef  vad händer om kalkyl simulera alternativ förändrad kostnad påverkan beslut"},{"id":"workflow","name":"Rita upp ett arbetsflöde","category":"Produktivitet","description":"Skapa moderna processkartor och flödesscheman direkt medan du redigerar. Lägg till steg, beslut och ansvariga och exportera som PNG, JPG eller SVG.","icon":"git-branch","keywords":"arbetsflöde arbetsprocess processkarta flödesschema beslut ja nej roller png jpg svg export visualisera  processbeskrivning rutin kartlägga arbetsflöden ansvariga organisationsprocess visualisera arbetsflöde"},{"id":"aterbruk","name":"Återbruka eller köpa nytt?","category":"Miljö & hållbarhet","description":"Jämför reparation, återbruk och nyinköp över hela livscykeln med liveuppdaterade kostnader och klimatdata.","icon":"recycle","keywords":"laga reparera återanvända klimatpåverkan miljö utsläpp nyköp livscykel återbruksval"},{"id":"forandringar","name":"Vad har förändrats?","category":"Produktivitet","description":"Klistra in två långa texter. Se ändrade ord, datum och belopp, granska skillnader och kopiera en rapport.","icon":"compare","keywords":"jämför text versioner dokument skillnader ändringar diff belopp datum krav granska"},{"id":"energy","name":"Välj energiåtgärder","category":"Energi & fastighet","description":"Jämför lönsamheten för energiåtgärder var för sig och som paket. Testa budget, besparing, internränta och avkastningskrav.","icon":"activity","keywords":"energiåtgärder åtgärdslabbet totalmetodiken belok internränta energikartläggning energibesparing investering åtgärdspaket avkastningskrav budget överlapp fastighet energi"},{"id":"offert","name":"Offertjämförelse","category":"Inköp","description":"Jämför leverantörernas priser, leveranstider och villkor med egna eller fiktiva offerter.","icon":"compare"}];
// Håll båda räknarna på startsidan synkroniserade med den faktiska verktygslistan.
for (const id of ['fl-published-hero', 'fl-published-stat']) {
  const counter = document.getElementById(id);
  if (counter) counter.textContent = String(tools.length).padStart(2, '0');
}
// Skapa meny och räknare direkt från det automatiskt genererade verktygsregistret.
const menuOrder=['Ekonomi & beslut','Miljö & hållbarhet','Inköp','Produktivitet','Energi & fastighet'];
const menuRank=category=>menuOrder.includes(category)?menuOrder.indexOf(category):menuOrder.length-1.5;
const toolMenuRank=t=>menuRank(t.category==='Ekonomi'?'Ekonomi & beslut':(t.category||'Övrigt'));
function flBuildNavigation(){
  const sidebar=document.getElementById('sidebar');
  if(!sidebar)return;
  const nav=sidebar.querySelector('nav.tool-nav');
  if(nav){
    nav.replaceChildren();
    const groups=new Map();
    for(const t of tools){
      const category=t.category==='Ekonomi'?'Ekonomi & beslut':(t.category||'Övrigt');
      if(!groups.has(category))groups.set(category,[]);
      groups.get(category).push(t);
    }

    for(const [category,items] of [...groups].sort((a,b)=>menuRank(a[0])-menuRank(b[0]))){
      const group=document.createElement('div');
      group.className='fl-tool-group';
      const heading=document.createElement('div');
      heading.className='fl-tool-group-title';
      const name=document.createElement('span');name.textContent=category;
      const count=document.createElement('span');count.className='fl-tool-group-count';count.textContent=String(items.length);
      heading.append(name,count);
      const links=document.createElement('div');links.className='fl-tool-group-items';
      for(const t of items){
        const a=document.createElement('a');
        a.className='nav-btn';if(t.url){a.href=t.url;}else{a.dataset.go=t.id;a.href='#'+t.id;}
        const icon=document.createElement('span');icon.className='nav-tool-icon';icon.setAttribute('aria-hidden','true');
        const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','fl-line-icon');
        const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#fl-icon-'+t.icon);
        svg.appendChild(use);icon.appendChild(svg);
        const label=document.createElement('span');label.className='nav-tool-text';label.textContent=t.name;
        const arrow=document.createElement('span');arrow.className='nav-tool-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='›';
        a.append(icon,label,arrow);links.appendChild(a);
      }
      group.append(heading,links);nav.appendChild(group);
    }
  }
  const all=sidebar.querySelector('[data-go="verktyg"] .count');
  if(all)all.textContent=String(tools.length);
  for(const cat of sidebar.querySelectorAll('[data-cat]')){
    const badge=cat.querySelector('.count');
    if(badge)badge.textContent=String(tools.filter(t=>(t.category===cat.dataset.cat||(cat.dataset.cat==='Ekonomi & beslut'&&t.category==='Ekonomi'))).length);
  }
  for(const id of ['fl-published-hero','fl-published-stat']){
    const el=document.getElementById(id);
    if(el)el.textContent=String(tools.length).padStart(2,'0');
  }
}
flBuildNavigation();
// P1: Navigation och sökning utan föråldrade kalkylatorer eller favoritlagring.
const labIcons={"savings": "<path d=\"M13 2 4 14h7l-1 8 10-12h-7z\"/>", "period": "<path d=\"M3 3v18h18M7 16v-5m5 5V6m5 10V9\"/>", "anomaly": "<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"m15 15 6 6M10 7v4m0 2h.01\"/>", "chart": "<path d=\"M3 3v18h18M6 15l5-6 4 3 6-7\"/><circle cx=\"11\" cy=\"9\" r=\"1\"/>", "peak": "<path d=\"M2 19h20M3 15l5-5 4 4 5-11 4 12\"/>", "invest": "<path d=\"M12 3v18M4 7h16M6 7l-4 8h8zm12 0-4 8h8zM8 21h8\"/>", "scenario": "<path d=\"M4 6h16M4 12h16M4 18h16\"/><circle cx=\"8\" cy=\"6\" r=\"2\" fill=\"white\"/><circle cx=\"15\" cy=\"12\" r=\"2\" fill=\"white\"/><circle cx=\"10\" cy=\"18\" r=\"2\" fill=\"white\"/>", "workflow": "<rect x=\"8\" y=\"2\" width=\"8\" height=\"5\" rx=\"1\"/><rect x=\"2\" y=\"17\" width=\"8\" height=\"5\" rx=\"1\"/><rect x=\"14\" y=\"17\" width=\"8\" height=\"5\" rx=\"1\"/><path d=\"M12 7v5H6v5m6-5h6v5\"/>", "aterbruk": "<path d=\"M20 7a9 9 0 0 0-15-2L2 8m0-5v5h5m-3 9a9 9 0 0 0 15 2l3-3m0 5v-5h-5\"/>", "forandringar": "<path d=\"M3 7h17l-4-4m4 14H3l4 4M20 7l-4 4M3 17l4-4\"/>", "energy": "<path d=\"M9 18h6m-5 4h4M8 15a7 7 0 1 1 8 0l-1 3H9zM12 2v1\"/>"};
const labIcon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${labIcons[id] || '<path d="M4 4h16v16H4zM8 12h8M12 8v8"/>'}</svg>`;
const flIcon=name=>`<svg class="fl-line-icon" aria-hidden="true"><use href="#fl-icon-${name}"/></svg>`;
const $=id=>document.getElementById(id);
let activeFilter='Alla';
const routes=new Set(['hem','verktyg','om','forslag','foretag','kategori',...tools.map(t=>t.id)]);
function render(){
  document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('selected',b.dataset.filter===activeFilter));
  const q=($('search')?.value||'').toLocaleLowerCase('sv-SE').trim();
  const found=tools.filter(t=>(activeFilter==='Alla'||t.category===activeFilter||(activeFilter==='Ekonomi & beslut'&&t.category==='Ekonomi'))&&[t.name,t.category,t.description,t.keywords].join(' ').toLocaleLowerCase('sv-SE').includes(q)).sort((a,b)=>toolMenuRank(a)-toolMenuRank(b));
  $('lab-count').textContent=found.length+' av '+tools.length+' verktyg';
  $('catalog-results').innerHTML=found.map(t=>`<article class="tool-card"><div class="lab-card-top"><div class="tool-icon">${labIcon(t.id)}</div><span>${t.category}</span></div><h3>${t.name}</h3><p>${t.description}</p><div class="card-foot"><span class="tag">${t.status||"Gratis"}</span><a class="open-tool" ${t.url?`href="${t.url}"`:`data-go="${t.id}" href="#${t.id}"`}>Öppna ↗</a></div></article>`).join('')||'<div class="empty">Inga publicerade verktyg matchar urvalet ännu. Prova ett annat sökord.</div>';
}
function closeMenu(){
  $('sidebar')?.classList.remove('open');$('overlay')?.classList.remove('on');
  $('menu')?.setAttribute('aria-expanded','false');
  const toggle=$('mobile-nav-toggle');if(toggle)toggle.checked=false;
}
function show(view){
  if(view==='om'){location.href='om.html';return;}
  if(!routes.has(view)||view==='hem')view='verktyg';
  const target=tools.find(t=>t.id===view);if(target?.url){location.href=target.url;return;}
  const home=['hem','forslag','om','foretag'].includes(view);
  $('home-view').style.display=home?'block':'none';
  for(const el of $('home-view').children)el.style.display=(view==='forslag'?el.id==='request-section':view==='foretag'?(el.classList.contains('fl-modern-hero')||el.id==='fl-business-demo'):false)?'':'none';
  $('catalog-view').classList.toggle('visible',['verktyg','kategori'].includes(view));
  tools.forEach(t=>$(t.id+'-view')?.classList.toggle('visible',view===t.id));
  if(view==='verktyg'){activeFilter='Alla';$('search').value='';render()}
  if(view==='kategori')render();
  document.querySelectorAll('.nav-btn').forEach(b=>{const active=b.dataset.go===view||(view==='kategori'&&b.dataset.cat===activeFilter);b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  const current=tools.find(t=>t.id===view);const crumb=document.getElementById('fl-location');if(crumb)crumb.textContent=current?current.category+' / '+current.name:view==='foretag'?'Kundverktyg':view==='forslag'?'Kontakt':'Arbetsverktyg';
  const frame=document.querySelector('#'+view+'-view .fl-workframe');if(frame){if(!frame.getAttribute('src'))frame.src=frame.dataset.src;else if(frame.contentWindow)frame.contentWindow.postMessage('fl-task-measure',location.origin);}
  closeMenu();
  if(view==='forslag'||view==='om'||view==='foretag'){
    window.scrollTo(0,0);
  }else window.scrollTo(0,0);
}
function routeHash(){
  if(['#lab-tools','#fl-business-demo'].includes(location.hash)){const id=location.hash.slice(1);show(id==='lab-tools'?'verktyg':'foretag');requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}));return;}
  let route;try{route=decodeURIComponent(location.hash.slice(1))}catch(e){route='hem'}
  route=({'catalog-view':'verktyg','request-section':'forslag','about-section':'om'})[route]||route;
  show(routes.has(route)?route:'verktyg');
}
document.addEventListener('click',e=>{
  const go=e.target.closest('[data-go]');
  if(go&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();const view=go.dataset.go;history.pushState(null,'','#'+view);show(view);return}
  const cat=e.target.closest('[data-cat]');
  if(cat){e.preventDefault();activeFilter=cat.dataset.cat;$('search').value='';history.pushState(null,'','#kategori');show('kategori');return}
  const filter=e.target.closest('[data-filter]');
  if(filter){activeFilter=filter.dataset.filter;render()}
});
$('search')?.addEventListener('input',render);
$('menu')?.addEventListener('click',()=>{
  const opened=$('sidebar').classList.toggle('open');$('overlay')?.classList.toggle('on',opened);
  $('menu').setAttribute('aria-expanded',String(opened));
});
$('overlay')?.addEventListener('click',closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('sidebar')?.classList.contains('open')){closeMenu();$('menu')?.focus();}});
if($('year'))$('year').textContent=new Date().getFullYear();
window.addEventListener('hashchange',routeHash);
window.addEventListener('popstate',routeHash);
routeHash();

/* FunktionLab: gemensam lokal Excel-export, utan logotyp eller reklam. */
(function(){
function xml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))}
function crc32(bytes){let c=-1;for(let b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return(c^-1)>>>0}
function zipStore(files){const enc=new TextEncoder(),chunks=[],central=[];let pos=0;const u16=n=>[n&255,(n>>>8)&255],u32=n=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255];for(const [name,data] of files){const nm=enc.encode(name),bytes=enc.encode(data),crc=crc32(bytes),head=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(bytes.length),...u32(bytes.length),...u16(nm.length),...u16(0),...nm]);chunks.push(head,bytes);central.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(bytes.length),...u32(bytes.length),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(pos),...nm]));pos+=head.length+bytes.length}const cdSize=central.reduce((s,x)=>s+x.length,0),end=new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cdSize),...u32(pos),...u16(0)]);return new Blob([...chunks,...central,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function worksheet(rows){let out='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="16"/><cols><col min="1" max="1" width="31" customWidth="1"/><col min="2" max="2" width="34" customWidth="1"/><col min="3" max="6" width="40" customWidth="1"/></cols><sheetData>';for(let i=0;i<rows.length;i++){out+='<row r="'+(i+1)+'">';for(let j=0;j<rows[i].length;j++){const val=rows[i][j];if(val===null||val===undefined||val==='')continue;let n=j+1,col='';while(n){n--;col=String.fromCharCode(65+n%26)+col;n=Math.floor(n/26)}const ref=col+(i+1);if(typeof val==='number'&&Number.isFinite(val))out+='<c r="'+ref+'"><v>'+val+'</v></c>';else out+='<c r="'+ref+'" t="inlineStr"><is><t>'+xml(val)+'</t></is></c>'}out+='</row>'}return out+'</sheetData></worksheet>'}

window.flExportWorkbook=function(tabs,name){const files=[['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+tabs.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>'],['_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+tabs.map((t,i)=>'<sheet name="'+xml(t[0])+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'],['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+tabs.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>'],...tabs.map((t,i)=>['xl/worksheets/sheet'+(i+1)+'.xml',worksheet(t[1])])];const blob=zipStore(files),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name+'.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500)};
})();

document.addEventListener('click',function(event){const b=event.target.closest('.fl-common-excel');if(!b)return;const scope=b.closest('.tool-view'),table=scope?.querySelector(b.dataset.exportTable);if(!table||!table.getClientRects().length||table.closest('[hidden],.flp-hidden')){alert('Gör analysen först så att det finns ett resultat att exportera.');return}const rows=[...table.querySelectorAll('tr')].map(tr=>[...tr.querySelectorAll('th,td')].map(td=>td.textContent.trim())).filter(r=>r.length);if(rows.length<2){alert('Gör analysen först så att det finns ett resultat att exportera.');return}window.flExportWorkbook([['Resultat',rows]],b.dataset.exportName||'analys')});


// Keep complete task documents isolated from the toolbox's legacy IDs and CSS.
window.addEventListener('message',event=>{if(event.origin!==location.origin||!event.data||event.data.type!=='fl-task-height')return;const frame=[...document.querySelectorAll('.fl-workframe')].find(f=>f.contentWindow===event.source);if(frame&&Number.isFinite(event.data.height)&&event.data.height>0&&event.data.height<100000)frame.style.height=Math.max(300,event.data.height)+'px';});document.querySelectorAll('.fl-workframe').forEach(frame=>frame.addEventListener('load',()=>frame.contentWindow.postMessage('fl-task-measure',location.origin)));
