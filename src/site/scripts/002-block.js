
(function(){
const backdrop=document.getElementById('fl-thanks-backdrop');
const x=document.getElementById('fl-thanks-x');
const home=document.getElementById('fl-thanks-home');
function closeThanks(){backdrop.classList.remove('fl-visible');backdrop.setAttribute('aria-hidden','true');document.body.classList.remove('fl-modal-open');history.replaceState(null,'',location.pathname+location.search+'#hem');if(typeof show==='function')show('hem');}
function syncThanks(){if(location.hash==='#tack'){if(typeof show==='function')show('hem');backdrop.classList.add('fl-visible');backdrop.setAttribute('aria-hidden','false');document.body.classList.add('fl-modal-open');x.focus();}else{backdrop.classList.remove('fl-visible');backdrop.setAttribute('aria-hidden','true');document.body.classList.remove('fl-modal-open');}}
x.addEventListener('click',closeThanks);home.addEventListener('click',closeThanks);
backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeThanks()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&backdrop.classList.contains('fl-visible'))closeThanks()});
window.addEventListener('hashchange',syncThanks);window.addEventListener('pageshow',syncThanks);syncThanks();
})();

/* Behovsstyrd upptäckt: sök publicerade funktioner innan förslag skickas. */
(function(){
 const need=document.getElementById('fl-need-search'),results=document.getElementById('fl-need-results'),clear=document.getElementById('fl-clear-need'),request=document.getElementById('fl-need-request'),problem=document.getElementById('idea-problem');
 if(!need||!results||!request||!problem)return;
 const normalize=v=>String(v||'').toLocaleLowerCase('sv-SE').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const stop=new Set(['jag','vill','kunna','hur','kan','man','ett','en','att','och','med','for','som','det','min','mitt','mina','pa','av','ut','till','rakna','berakna','hjalp','behover','behov','funktion']);
 const stems=['procent','forandr','okning','minskning','andel','energi','drift','kostnad','bespar','effekt','kwh','tim','elpris'];
 const tokens=v=>normalize(v).split(/\s+/).filter(w=>w.length>1&&!stop.has(w)).map(w=>stems.find(t=>w.startsWith(t))||w);
 function search(){
  const raw=need.value.trim();clear.hidden=!raw;results.replaceChildren();if(!raw)return;
  const terms=[...new Set(tokens(raw))];if(!terms.length){results.innerHTML='<p class="fl-need-caption">Beskriv gärna lite mer vad du vill lösa.</p>';return;}
  const matches=tools.map(t=>{const title=tokens(t.name),all=tokens([t.name,t.description,t.keywords,t.category].join(' '));const score=terms.reduce((sum,term)=>sum+(title.includes(term)?4:all.includes(term)?2:0),0);return {t,score}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  const caption=document.createElement('p');caption.className='fl-need-caption';caption.textContent=matches.length?'Befintliga funktioner som kan hjälpa dig:':'Ingen publicerad funktion matchar tydligt ditt behov.';results.append(caption);
  if(!matches.length){const empty=document.createElement('div');empty.className='fl-need-empty';empty.textContent='Du kan föreslå funktionen nedan. Din beskrivning följer med till formuläret.';results.append(empty);return;}
  matches.forEach(({t})=>{const item=document.createElement('div');item.className='fl-need-hit';const info=document.createElement('div'),title=document.createElement('strong'),desc=document.createElement('p'),link=document.createElement('a');title.textContent=t.name;desc.textContent=t.description;link.textContent='Öppna funktion ↗';link.href='#'+t.id;link.dataset.go=t.id;info.append(title,desc);item.append(info,link);results.append(item)});
 }
 document.querySelectorAll('#find-or-request .fl-example').forEach(btn=>btn.addEventListener('click',()=>{need.value=btn.dataset.example||'';search();need.focus();}));
 need.addEventListener('input',search);clear.addEventListener('click',()=>{need.value='';search();need.focus()});
 request.addEventListener('click',()=>{const q=need.value.trim();if(q&&!problem.value.trim())problem.value=q;history.replaceState(null,'','#forslag');document.getElementById('request-section').scrollIntoView({behavior:'smooth',block:'start'});if(!q)problem.focus({preventScroll:true});});
 document.querySelectorAll('a[data-go="forslag"]').forEach(a=>a.addEventListener('click',()=>{setTimeout(()=>need.focus({preventScroll:true}),450)}));
})();
