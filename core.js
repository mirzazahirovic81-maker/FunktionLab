const flToolPhotos = {
  "invest": "assets/tool-photos/invest.jpg",
  "scenario": "assets/tool-photos/scenario.jpg",
  "offert": "assets/tool-photos/offert.jpg",
  "anomaly": "assets/tool-photos/anomaly.jpg",
  "chart": "assets/tool-photos/chart.jpg",
  "workflow": "assets/tool-photos/workflow.jpg",
  "forandringar": "assets/tool-photos/forandringar.jpg",
  "savings": "assets/tool-photos/savings.jpg",
  "period": "assets/tool-photos/period.jpg",
  "peak": "assets/tool-photos/peak.jpg",
  "energy": "assets/tool-photos/energy.jpg",
  "aterbruk": "assets/tool-photos/aterbruk.jpg"
};


const tools=[{"id":"savings","name":"Hitta energibesparingar","category":"Energi & fastighet","description":"Ladda upp energivärden från Excel eller CSV och se var det kan finnas energi att spara.","icon":"activity","keywords":"energibesparing energi kwh baslast dygnsprofil veckoprofil drifttid natt helg avvikelser kostnad excel csv  äldreboende vårdboende skola förskola bostad kontor nattförbrukning helgförbrukning drifttider baslast energislöseri analysera mätvärden"},{"id":"period","name":"Jämför energianvändning","category":"Energi & fastighet","description":"Jämför energianvändningen mellan olika år. Se vilka månader användningen har ökat eller minskat.","icon":"chart","keywords":"jämför två dataperioder energianvändning referensår år månad excel csv stapeldiagram procent förändring pdf png  jämföra år förbrukning förändring månadskostnad energistatistik trend"},{"id":"anomaly","name":"Hitta avvikelser i data","category":"Produktivitet","description":"Hitta ovanliga värden i Excel eller CSV och se exakt var de finns.","icon":"activity","keywords":"avvikelse avvikande data excel rad cell statistik gränsvärde analys csv  hitta fel upptäcka orimliga värden extremvärde outlier datakvalitet kontrollera datamängd hitta avvikelser i min data"},{"id":"chart","name":"Skapa diagram av data","category":"Produktivitet","description":"Gör ett diagram av era uppgifter och spara en bild som kan användas i presentationer.","icon":"chart","keywords":"diagram graf visualisering excel xlsx csv statistik data stapeldiagram linjediagram cirkeldiagram presentation png svg  presentera siffror skapa grafer datavisualisering beslutsunderlag statistik visualisera min data"},{"id":"peak","name":"Hitta effekttoppar","category":"Energi & fastighet","description":"Se när elanvändningen har sina högsta effekttoppar och vad de kan kosta.","icon":"activity","keywords":"toppeffekt effekttopp maxeffekt effektuttag el energi kW kWh kvart timme mätdata csv excel lastprofil  effekttaxa effektavgift elnätsavgift belastning högsta effekt dyra toppar hitta toppeffekter"},{"id":"scenario","name":"Vad händer om…?","category":"Ekonomi & beslut","description":"Se hur kostnader och resultat kan förändras om ni ändrar ett inköp, kapaciteten eller en investering.","icon":"sliders-horizontal","keywords":"scenario inköp pris volym rabatt kapacitet arbetstid investering återbetalning känslighet beslut ingenjör inköpschef  vad händer om kalkyl simulera alternativ förändrad kostnad påverkan beslut"},{"id":"invest","name":"Jämför investeringar","category":"Ekonomi","description":"Jämför vad investeringar kostar, hur lönsamma de kan bli och hur lång tid det tar att få tillbaka pengarna.","icon":"compare","keywords":"investering investeringsunderlag lönsamhet kalkyl ränta nuvärde NPV återbetalningstid livscykelkostnad LCC jämföra alternativ excel csv beslutsunderlag  jämföra offerter köpa eller hyra lönsam investering återbetalning beslutsstöd"},{"id":"workflow","name":"Rita upp ett arbetsflöde","category":"Produktivitet","description":"Rita upp arbetets olika steg, beslut och ansvariga. Spara bilden när ni är klara.","icon":"git-branch","keywords":"arbetsflöde arbetsprocess processkarta flödesschema beslut ja nej roller png jpg svg export visualisera  processbeskrivning rutin kartlägga arbetsflöden ansvariga organisationsprocess visualisera arbetsflöde"},{"id":"aterbruk","name":"Återbruka eller köpa nytt?","category":"Miljö & hållbarhet","description":"Jämför kostnader och klimatpåverkan över tid när ni reparerar, återbrukar eller köper nytt.","icon":"recycle","keywords":"laga reparera återanvända klimatpåverkan miljö utsläpp nyköp livscykel återbruksval","status":"Demo"},{"id":"forandringar","name":"Vad har förändrats?","category":"Produktivitet","description":"Jämför två texter och hitta ändrade ord, datum och belopp.","icon":"compare","keywords":"jämför text versioner dokument skillnader ändringar diff belopp datum krav granska"},{"id":"energy","name":"Välj energiåtgärder","category":"Energi & fastighet","description":"Jämför kostnad, besparing och lönsamhet för olika energiåtgärder, var för sig eller tillsammans.","icon":"activity","keywords":"energiåtgärder åtgärdslabbet totalmetodiken belok internränta energikartläggning energibesparing investering åtgärdspaket avkastningskrav budget överlapp fastighet energi"},{"id":"offert","name":"Offertjämförelse","category":"Inköp","description":"Jämför priser, leveranstider och villkor i era offerter.","icon":"compare"}];
// Håll båda räknarna på startsidan synkroniserade med den faktiska verktygslistan.
for (const id of ['fl-published-hero', 'fl-published-stat']) {
  const counter = document.getElementById(id);
  if (counter) counter.textContent = String(tools.length).padStart(2, '0');
}
// Synkronisera meny och räknare med det automatiskt genererade verktygsregistret.
const menuOrder=['Ekonomi & beslut','Miljö & hållbarhet','Inköp','Produktivitet','Energi & fastighet'];
const menuRank=category=>menuOrder.includes(category)?menuOrder.indexOf(category):menuOrder.length-1.5;
const toolMenuRank=t=>menuRank(t.category==='Ekonomi'?'Ekonomi & beslut':(t.category||'Övrigt'));
function flBuildNavigation(){
  const sidebar=document.getElementById('sidebar');
  if(!sidebar)return;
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
// Visa startsidans nedåtpil bara medan heron är synlig.
const heroScrollButton=document.querySelector('#fl-start [data-hero-scroll]');
const startHero=document.querySelector('#fl-start .fl-main-hero');
if(heroScrollButton&&startHero&&typeof IntersectionObserver==='function'){
  const heroObserver=new IntersectionObserver(([entry])=>{
    heroScrollButton.hidden=!entry.isIntersecting;
  });
  heroObserver.observe(startHero);
}

// Animera bara radarn i fokus. Huvudheron har företräde på startsidan.
(()=>{
  const figures=[...document.querySelectorAll('.fl-home-radar-signature,.fl-match-radar-hero')];
  if(!figures.length||typeof IntersectionObserver!=='function')return;
  const hero=document.querySelector('#fl-start .fl-main-hero');
  const visible=new Map();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const radars=figures.map(figure=>({figure,sweep:figure.querySelector('.fl-radar-sweep'),angle:0,last:null,active:false}));
  let heroDominant=!!hero,frame=null;
  // SVG coordinates, not CSS transform-origin: identical pivot in WebKit and Blink.
  const tick=time=>{
    frame=null;
    for(const radar of radars){
      if(!radar.active||!radar.sweep)continue;
      if(radar.last!==null)radar.angle=(radar.angle+(time-radar.last)*360/8000)%360;
      radar.last=time;
      radar.sweep.setAttribute('transform','rotate('+radar.angle+' 120 120)');
    }
    if(radars.some(r=>r.active&&r.sweep))frame=requestAnimationFrame(tick);
  };
  const update=()=>{
    for(const radar of radars){
      const onHome=radar.figure.classList.contains('fl-home-radar-signature');
      const active=!document.hidden&&!reduced.matches&&visible.get(radar.figure)===true&&!(onHome&&heroDominant);
      radar.figure.classList.toggle('fl-radar-visible',active);
      if(radar.active!==active)radar.last=null;
      radar.active=active;
    }
    if(radars.some(r=>r.active&&r.sweep)){
      if(frame===null)frame=requestAnimationFrame(tick);
    }else if(frame!==null){
      cancelAnimationFrame(frame);
      frame=null;
    }
  };
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===hero){
        heroDominant=entry.isIntersecting&&entry.intersectionRatio>=.5;
      }else{
        visible.set(entry.target,entry.isIntersecting&&entry.intersectionRatio>=.75);
      }
    }
    update();
  },{threshold:[0,.5,.75,1]});
  if(hero)observer.observe(hero);
  figures.forEach(figure=>observer.observe(figure));
  document.addEventListener('visibilitychange',update);
  if(reduced.addEventListener)reduced.addEventListener('change',update);
  else if(reduced.addListener)reduced.addListener(update);
})();


// One visible photograph at a time, to avoid competing motion while reading.
(()=>{
  const photos=[...document.querySelectorAll('[data-fl-wave]')];
  if(!photos.length||typeof IntersectionObserver!=='function')return;
  const ratios=new Map();
  // Every overlay uses the exact visible image box, including mobile crops.
  // Change the SVG viewBox instead of extending the SVG outside the photo.
  const fit=photo=>{
    const img=photo.querySelector('img'),svg=photo.querySelector('.fl-home-wave-light');
    if(!img||!svg||!img.complete||!img.naturalWidth||!img.naturalHeight)return false;
    const r=img.getBoundingClientRect(),p=photo.getBoundingClientRect();
    if(!r.width||!r.height)return false;
    const css=getComputedStyle(img);
    const nw=img.naturalWidth,nh=img.naturalHeight;
    let sx=r.width/nw,sy=r.height/nh;
    if(css.objectFit!=='fill'){
      let scale=css.objectFit==='contain'||css.objectFit==='scale-down'?Math.min(sx,sy):Math.max(sx,sy);
      if(css.objectFit==='none')scale=1;
      if(css.objectFit==='scale-down')scale=Math.min(1,scale);
      sx=sy=scale;
    }
    const pos=css.objectPosition.split(/\s+/);
    const offset=(v,space)=>v?.endsWith('%')?parseFloat(v)*space/100:v?.endsWith('px')?parseFloat(v):v==='left'||v==='top'?0:v==='right'||v==='bottom'?space:space/2;
    const x=offset(pos[0],r.width-nw*sx),y=offset(pos[1],r.height-nh*sy);
    svg.setAttribute('viewBox',[-x/sx,-y/sy,r.width/sx,r.height/sy].join(' '));
    svg.setAttribute('preserveAspectRatio','none');
    Object.assign(svg.style,{left:(r.left-p.left-photo.clientLeft)+'px',top:(r.top-p.top-photo.clientTop)+'px',width:r.width+'px',height:r.height+'px',right:'auto',bottom:'auto'});
    return true;
  };
  const sync=()=>{
    const candidates=photos.filter(photo=>(ratios.get(photo)||0)>=.75&&photo.getClientRects().length);
    const center=window.innerHeight/2;
    const distance=photo=>{const r=photo.getBoundingClientRect();return Math.abs(r.top+r.height/2-center)};
    candidates.sort((a,b)=>distance(a)-distance(b));
    const active=document.hidden?null:candidates.find(fit);
    photos.forEach(photo=>photo.classList.toggle('fl-home-wave-visible',photo===active));
  };
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)ratios.set(entry.target,entry.isIntersecting?entry.intersectionRatio:0);
    sync();
  },{threshold:[0,.75,.9,1]});
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(sync):null;
  photos.forEach(photo=>{
    observer.observe(photo);
    const img=photo.querySelector('img');
    if(img){
      resize?.observe(img);
      resize?.observe(photo);
      img.addEventListener('load',sync);
      img.addEventListener('error',sync);
    }
  });
  window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
})();

// P1: Navigation och sökning utan föråldrade kalkylatorer eller favoritlagring.
const labIcons={"savings":"<path d=\"M13 2 4 14h7l-1 8 10-12h-7z\"/>","period":"<path d=\"M3 3v18h18M7 16v-5m5 5V6m5 10V9\"/>","anomaly":"<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"m15 15 6 6M10 7v4m0 2h.01\"/>","chart":"<path d=\"M3 3v18h18M6 15l5-6 4 3 6-7\"/><circle cx=\"11\" cy=\"9\" r=\"1\"/>","peak":"<path d=\"M2 19h20M3 15l5-5 4 4 5-11 4 12\"/>","invest":"<path d=\"M12 3v18M4 7h16M6 7l-4 8h8zm12 0-4 8h8zM8 21h8\"/>","scenario":"<path d=\"M4 6h16M4 12h16M4 18h16\"/><circle cx=\"8\" cy=\"6\" r=\"2\" fill=\"white\"/><circle cx=\"15\" cy=\"12\" r=\"2\" fill=\"white\"/><circle cx=\"10\" cy=\"18\" r=\"2\" fill=\"white\"/>","workflow":"<rect x=\"8\" y=\"2\" width=\"8\" height=\"5\" rx=\"1\"/><rect x=\"2\" y=\"17\" width=\"8\" height=\"5\" rx=\"1\"/><rect x=\"14\" y=\"17\" width=\"8\" height=\"5\" rx=\"1\"/><path d=\"M12 7v5H6v5m6-5h6v5\"/>","aterbruk":"<path d=\"M20 7a9 9 0 0 0-15-2L2 8m0-5v5h5m-3 9a9 9 0 0 0 15 2l3-3m0 5v-5h-5\"/>","forandringar":"<path d=\"M3 7h17l-4-4m4 14H3l4 4M20 7l-4 4M3 17l4-4\"/>","energy":"<path d=\"M9 18h6m-5 4h4M8 15a7 7 0 1 1 8 0l-1 3H9zM12 2v1\"/>"};
const labIcon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${labIcons[id] || '<path d="M4 4h16v16H4zM8 12h8M12 8v8"/>'}</svg>`;
const flIcon=name=>`<svg class="fl-line-icon" aria-hidden="true"><use href="#fl-icon-${name}"/></svg>`;
const $=id=>document.getElementById(id);
let activeFilter='Alla';
const routes=new Set(['effektiviseringsanalys','affarsmatch','hem','verktyg','om','information','forslag','foretag','kategori',...tools.map(t=>t.id)]);
function render(){
  document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('selected',b.dataset.filter===activeFilter));
  const q=($('search')?.value||'').toLocaleLowerCase('sv-SE').trim();
  const found=tools.filter(t=>(activeFilter==='Alla'||t.category===activeFilter||(activeFilter==='Ekonomi & beslut'&&t.category==='Ekonomi'))&&[t.name,t.category,t.description,t.keywords].join(' ').toLocaleLowerCase('sv-SE').includes(q)).sort((a,b)=>toolMenuRank(a)-toolMenuRank(b));
  $('lab-count').textContent=found.length===tools.length?'Alla verktyg visas':found.length+' verktyg hittades';
  $('catalog-results').innerHTML=found.map(t=>`<article class="tool-card fl-photo-card"><div class="lab-card-top">${`<img class="fl-card-photo" alt="" src="${flToolPhotos[t.id]}">`}<div class="tool-icon">${labIcon(t.id)}</div><span>${t.category}</span></div><h3>${t.name}</h3><p>${t.description}</p><div class="card-foot"><span class="tag">${t.status==="Demo"?"Demo":""}</span><a class="open-tool" ${t.url?`href="${t.url}"`:`data-go="${t.id}" href="#${t.id}"`}>Öppna ↗</a></div></article>`).join('')||'<div class="empty">Inga publicerade verktyg matchar urvalet ännu. Prova ett annat sökord.</div>';
}
function closeMenu(){
  $('sidebar')?.classList.remove('open');$('overlay')?.classList.remove('on');
  $('menu')?.setAttribute('aria-expanded','false');
  const toggle=$('mobile-nav-toggle');if(toggle)toggle.checked=false;
}
function navigateView(view){
  try{history.pushState(null,'','#'+view)}catch(e){/* Local file previews may disallow history changes. */}
  show(view);
}
/* Mobil: bilder i den öppnade vyn ska laddas även när de ligger längre
   ned på sidan. Övriga, dolda vyer och desktop behåller lazy loading. */
function flLoadActiveMobileImages(view,home){
  if(typeof window.matchMedia==='function'&&!window.matchMedia('(max-width:850px)').matches)return;
  const root=home
    ?Array.from($('home-view').children).find(el=>el.style.display!=='none')
    :$('catalog-view').classList.contains('visible')?$('catalog-view'):$(view+'-view');
  if(!root)return;
  root.querySelectorAll('img[loading="lazy"]').forEach(img=>img.setAttribute('loading','eager'));
}
function show(view){
  if(!routes.has(view))view='hem';
  const target=tools.find(t=>t.id===view);if(target?.url){location.href=target.url;return;}
  const home=['hem','forslag','om','information','foretag','affarsmatch','effektiviseringsanalys'].includes(view);
  $('home-view').style.display=home?'block':'none';
  for(const el of $('home-view').children)el.style.display=(view==='affarsmatch'?el.id==='affarsmatch-section':view==='effektiviseringsanalys'?el.id==='effektiviseringsanalys':view==='hem'?el.id==='fl-start':view==='om'?el.id==='about-section':view==='information'?el.id==='information-section':view==='forslag'?el.id==='request-section':view==='foretag'?el.id==='fl-business-demo':false)?'':'none';
  $('catalog-view').classList.toggle('visible',['verktyg','kategori'].includes(view));
  tools.forEach(t=>$(t.id+'-view')?.classList.toggle('visible',view===t.id));
  if(view==='verktyg'){activeFilter='Alla';$('search').value='';render()}
  if(view==='kategori')render();
  flLoadActiveMobileImages(view,home);
  document.querySelectorAll('.nav-btn').forEach(b=>{
    const inCatalog=b.dataset.go==='verktyg'&&(view==='kategori'||!!target);
    const active=b.dataset.go===view||inCatalog||(view==='kategori'&&b.dataset.cat===activeFilter);
    b.classList.toggle('active',active);
    if(active)b.setAttribute('aria-current',inCatalog?'location':'page');else b.removeAttribute('aria-current');
  });
  const current=tools.find(t=>t.id===view);const crumb=document.getElementById('fl-location');if(crumb)crumb.textContent=current?current.category+' / '+current.name:view==='effektiviseringsanalys'?'Effektivisering':view==='affarsmatch'?'Affärsmatchning':view==='foretag'?'Interaktiva webblösningar':view==='forslag'?'Kontakt':view==='hem'?'Startsida':view==='om'?'Om FunktionLab':view==='information'?'Informationshantering':'Kostnadsfria verktyg';
  closeMenu();
  if(view==='forslag'||view==='om'||view==='foretag'){
    window.scrollTo(0,0);
  }else window.scrollTo(0,0);
}
function routeHash(){
  if(['#lab-tools','#fl-business-demo'].includes(location.hash)){const id=location.hash.slice(1);show(id==='lab-tools'?'verktyg':'foretag');requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}));return;}
  let route;try{route=decodeURIComponent(location.hash.slice(1))}catch(e){route='hem'}
  if(route==='signal-intelligence'){
    route='affarsmatch';
    try{history.replaceState(null,'','#affarsmatch')}catch(e){}
  }
  route=({'catalog-view':'verktyg','request-section':'forslag','about-section':'om'})[route]||route;
  show(routes.has(route)?route:route==='kontering'?'verktyg':'hem');
}
document.addEventListener('click',e=>{
  const scrollFromHero=e.target.closest('[data-hero-scroll]');
  if(scrollFromHero){
    e.preventDefault();
    const card=$(scrollFromHero.getAttribute('aria-controls')||'affarsmatch-home-card');
    if(card){
      card.focus({preventScroll:true});
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      card.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'});
    }
    return;
  }
  const scrollToAnalysis=e.target.closest('[data-eff-scroll]');
  if(scrollToAnalysis){
    e.preventDefault();
    const analysis=$('fl-eff-app');
    if(analysis){
      analysis.focus({preventScroll:true});
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      analysis.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'});
    }
    return;
  }
  const go=e.target.closest('[data-go]');
  if(go&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();const view=go.dataset.go;navigateView(view);return}
  const cat=e.target.closest('[data-cat]');
  if(cat){e.preventDefault();activeFilter=cat.dataset.cat;$('search').value='';navigateView('kategori');return}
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




/* Enhance existing file inputs without replacing their analysis handlers. */
(()=>{for(const id of ['fls-file','flp-file','fla-file','flchart-file','peak-file','fd-old-file','fd-new-file']){const input=document.getElementById(id);if(!input)continue;const label=document.querySelector('label[for="'+id+'"]');if(!label)continue;label.classList.remove('fls-upload','flp-upload','fla-filelabel','flchart-upload','inv-btn','primary');label.classList.add('fl-quality-drop');label.tabIndex=0;const title=id==='fd-old-file'?'Läs in tidigare version':id==='fd-new-file'?'Läs in ny version':'Välj fil eller dra den hit';const formats=id.startsWith('fd-')?'TXT (UTF-8)':id==='peak-file'?'CSV · TXT':'Excel (.xlsx) · CSV · TXT';label.innerHTML='<strong>'+title+'</strong><small>'+formats+' · Högst 1 fil · 8 MB</small><span class="fl-upload-action" aria-hidden="true">Välj fil</span>';input.hidden=true;const status=document.createElement('span');status.className='fl-quality-file-status';status.setAttribute('role','status');label.after(status);label.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();input.click()}});for(const type of ['dragenter','dragover'])label.addEventListener(type,e=>{e.preventDefault();label.classList.add('is-dragging')});label.addEventListener('dragleave',()=>label.classList.remove('is-dragging'));label.addEventListener('drop',e=>{e.preventDefault();label.classList.remove('is-dragging');if(e.dataTransfer.files.length!==1){status.textContent='Välj en fil i taget.';return}input.files=e.dataTransfer.files;input.dispatchEvent(new Event('change',{bubbles:true}))});input.addEventListener('change',e=>{const f=input.files[0];if(!f)return;const allowed=id.startsWith('fd-')?/\.txt$/i:id==='peak-file'?/\.(csv|txt)$/i:/\.(xlsx|csv|txt)$/i;if(!allowed.test(f.name)||f.size>8*1024*1024||!f.size){e.stopImmediatePropagation();input.value='';status.textContent='Filen måste ha rätt format, innehålla data och vara högst 8 MB.';return}status.textContent='Vald fil: '+f.name;if(id.startsWith('fd-')){const target=document.getElementById(id.replace('-file',''));f.text().then(text=>{if(text.includes('\u0000')||text.includes('\ufffd'))throw Error();target.value=text;target.dispatchEvent(new Event('input',{bubbles:true}));status.textContent='Inläst: '+f.name}).catch(()=>status.textContent='Kunde inte läsa filen som UTF-8-text.')}},true)}})();

// Shared example entry; reuse each tool's existing example handler.
document.addEventListener('click',e=>{const b=e.target.closest('.fl-example-button');if(!b)return;const section=b.closest('.tool-view'),id=b.dataset.flExample;const root=section.querySelector('.fl-native-workspace')?.shadowRoot||section;const target=root.querySelector('#'+id);if(!target)return;target.click();if(id==='sampleOffers')root.querySelector('#run')?.click();if(id==='example')root.querySelector('#form')?.requestSubmit();});
