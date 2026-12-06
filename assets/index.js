
document.querySelectorAll('.leo-pose').forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true')}));
(function(){var data=[["Leo", "Försäljning", "Analys av befintliga offerter|Analys av förlorade offerter|Underlag för uppföljning av obesvarade offerter|Analys av försäljning per kund", "Prioriterat uppföljningsunderlag utifrån företagets egna offertdata"], ["Nora", "Inköp", "Offertjämförelse|Inköpsanalys|Prisjämförelse|Leverantörsanalys", "Jämförelse och beslutsunderlag med möjliga besparingar"], ["Hugo", "Ekonomi och lönsamhet", "Lönsamhetsanalys|Projektanalys|Budgetuppföljning|Fakturakontroll", "Ekonomiska avvikelser och förbättringsförslag"], ["Vera", "Verksamhetskontroll", "Avtalsgranskning|Dokumentgranskning mot kravlista|Certifikatkontroll|Åtagandeanalys", "Avtalsvillkor, viktiga datum och saknade uppgifter"]];var d=document.getElementById('profile'),body=document.getElementById('profilebody'),last,shade;function close(){if(typeof d.close==='function'&&d.open)d.close();else d.removeAttribute('open');d.classList.remove('fallback-open');if(shade){shade.remove();shade=null;}if(last)last.focus();}d.querySelector('.close').removeAttribute('onclick');d.querySelector('.close').addEventListener('click',close);d.addEventListener('click',function(e){if(e.target===d)close();});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.hasAttribute('open'))close();});document.querySelectorAll('.detail').forEach(function(b){b.addEventListener('click',function(){last=b;var i=Number(b.dataset.index),p=data[i];if(!p)return;body.innerHTML='<small>DIGITAL ASSISTENT</small><h2>'+p[0]+'</h2><p><strong>'+p[1]+'</strong></p><h4>Arbetsuppgifter under utveckling</h4><ul>'+p[2].split('|').map(function(x){return '<li class="fl-task"><span>'+x+'</span><small>Pris fastställs före lansering</small></li>';}).join('')+'</ul><div class="profile-output"><strong>Exempel på leverans</strong><p>'+p[3]+'</p></div><p>Prova med exempeldata utan konto när demonstrationen är tillgänglig. Vid lansering krävs företagskonto och aktivt månadsabonnemang per arbetsuppgift för egna underlag. Tjänsterna är ännu inte öppna för köp.</p>'+(i===1?'<a class="cta" href="nora.html">Prova analysdemon ↗</a>':'');if(typeof d.showModal==='function')d.showModal();else{shade=document.createElement('div');shade.style.cssText='position:fixed;inset:0;background:#081b32aa;z-index:99';document.body.appendChild(shade);shade.onclick=close;d.classList.add('fallback-open');d.setAttribute('open','');}d.querySelector('.close').focus();});});})();

 document.querySelectorAll('.offer-choice').forEach(function(btn){btn.addEventListener('click',function(){var stage=btn.closest('.offer-stage');stage.querySelectorAll('.offer-choice').forEach(function(b){b.setAttribute('aria-pressed',String(b===btn));});stage.querySelector('.offer-feedback').textContent='Valt: '+btn.textContent;});});


/* SleepFirst-style active section and reading position for FunktionLab */
(function(){
  var nav=document.getElementById('fl-section-nav');
  if(!nav)return;
  var items=[
    {id:'prova-direkt',name:'Prova direkt'},
    {id:'verksamhet',name:'Kundnytta'},
    {id:'team',name:'Assistenter'},
    {id:'utveckling',name:'Så fungerar det'},
    {id:'assistenter',name:'Kundverktyg'},
    {id:'offertdemo',name:'Demonstrationer'},
    {id:'kontakt',name:'Kontakt'},
    {id:'verktygslada',name:'Fria verktyg'}
  ];
  var links=Array.prototype.slice.call(nav.querySelectorAll('[data-section]'));
  var number=nav.querySelector('#fl-section-number');
  var name=nav.querySelector('#fl-section-name');
  var fill=nav.querySelector('#fl-section-progress-fill');
  var header=document.querySelector('body>header');
  function setHeaderHeight(){
    if(header)document.documentElement.style.setProperty('--fl-header-height',header.offsetHeight+'px');
  }
  function activate(id){
    var index=items.findIndex(function(item){return item.id===id;});
    if(index<0)return;
    number.textContent=String(index+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');
    name.textContent=items[index].name;
    fill.style.width=((index+1)/items.length*100)+'%';
    links.forEach(function(link){
      var active=link.getAttribute('data-section')===id;
      link.classList.toggle('is-active',active);
      if(active)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    var activeLink=links[index];
    if(activeLink){
      var list=activeLink.parentElement;
      var left=activeLink.offsetLeft-(list.clientWidth/2)+(activeLink.clientWidth/2);
      list.scrollTo({left:Math.max(0,left),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  }
  var sections=items.map(function(item){
    return document.getElementById(item.id);
  }).filter(Boolean);
  if(!sections.length)return;
  var ticking=false;
  function updateActive(){
    ticking=false;
    var threshold=(header?header.offsetHeight:78)+(nav.offsetHeight||58)+45;
    var current=sections[0];
    sections.forEach(function(section){if(section.getBoundingClientRect().top<=threshold)current=section;});
    activate(current.id);
    document.body.classList.toggle('fl-nav-scrolling',window.scrollY>80);
  }
  function onScroll(){if(!ticking){window.requestAnimationFrame(updateActive);ticking=true;}}
  links.forEach(function(link){
    link.addEventListener('click',function(){
      var id=link.getAttribute('data-section');
      activate(id);
    });
  });
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',function(){setHeaderHeight();updateActive();});
  setHeaderHeight();
  updateActive();
})();
