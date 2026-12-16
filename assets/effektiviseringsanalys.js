(() => {
  'use strict';
  const root = document.getElementById('fl-eff-app');
  if (!root) return;
  const areas = [
    {id:'admin',label:'Administration och registrering',action:'Kartlägg återkommande registreringar och överföringar mellan system.'},
    {id:'ekonomi',label:'Ekonomi och fakturahantering',action:'Undersök digital tolkning, kontroll och konteringsförslag för underlag.'},
    {id:'offert',label:'Offerter och kundförfrågningar',action:'Standardisera insamling av uppgifter och framtagning av pris- eller offertunderlag.'},
    {id:'dokument',label:'Dokument och rapportering',action:'Undersök automatiserad sammanställning och dokumentkontroll från befintliga data.'},
    {id:'kund',label:'Kundservice och kommunikation',action:'Kartlägg återkommande frågor, svar och uppföljningar som kan standardiseras.'},
    {id:'planering',label:'Planering och samordning',action:'Undersök hur återkommande planering, påminnelser och statusuppföljning kan förenklas.'},
    {id:'analys',label:'Dataanalys och uppföljning',action:'Undersök automatisk insamling, jämförelse och visualisering av återkommande nyckeltal.'},
    {id:'annat',label:'Andra återkommande arbetsuppgifter',action:'Avgränsa ett återkommande arbetsmoment och mät dagens arbetsinsats.'}
  ];
  const patterns = [
    ['high','I stort sett samma steg varje gång'],['mixed','Vissa steg är återkommande, andra varierar'],['low','Arbetet varierar mycket och kräver individuell bedömning'],['unknown','Vet inte']
  ];
  const digital = [
    ['high','Informationen finns huvudsakligen i digitala system eller filer'],['mixed','Informationen finns både digitalt och analogt'],['low','Informationen finns mest på papper eller muntligt'],['unknown','Vet inte']
  ];
  const timeOptions = [['1','ca 1 tim'],['5','ca 5 tim'],['10','ca 10 tim'],['20','ca 20 tim'],['40','ca 40 tim'],['custom','Annat antal'],['unknown','Vet inte']];
  const peopleOptions = [['1','1 person'],['2','2 personer'],['5','ca 5 personer'],['10','ca 10 personer'],['20','ca 20 personer'],['custom','Ange annat antal'],['unknown','Vet inte']];
  // Oprövade planeringsscenarier, inte statistiska branschnormer eller prognoser.
  // Endast uppgifter med återkommande steg och åtminstone delvis digital information
  // kvantifieras. Annars behövs kartläggning innan ett tidsvärde är meningsfullt.
  // [försiktigt scenario, basscenario, högre scenario] som andel av uppgiven tid.
  const scenarios = {
    high:{high:[.20,.30,.40],mixed:[.10,.15,.25]},
    mixed:{high:[.10,.15,.25],mixed:[.05,.10,.15]}
  };
  const referenceHours = 40;
  const titles = ['Omfattning','Arbetsområden','Tidsåtgång','Arbetssätt','Digitala underlag','Tidsvärde'];
  const initial = () => ({step:0,people:'',customPeople:'',areas:[],times:{},custom:{},timeConfirmed:false,pattern:'',patternAreas:{},digital:'',digitalAreas:{},rate:'unknown',customRate:'',weeks:44});
  let state = initial(), lastResult = null;
  const fmt = (n,dec=1) => new Intl.NumberFormat('sv-SE',{maximumFractionDigits:dec}).format(n);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lookup = (arr,key) => arr.find(x=>x[0]===key)?.[1] || 'Ej angivet';
  const chosen = () => areas.filter(a=>state.areas.includes(a.id));
  const nonnegative = (v,max) => v!=='' && v!=null && Number.isFinite(Number(v)) && Number(v)>=0 && Number(v)<=max;
  function readPeople(){
    if(state.people==='unknown'||!state.people)return null;
    const value=state.people==='custom'?state.customPeople:state.people;
    return nonnegative(value,100000)&&Number.isInteger(Number(value))&&Number(value)>=1?Number(value):null;
  }
  function readTime(id){
    const option=state.times[id];
    if(option==='custom')return nonnegative(state.custom[id],100000) ? Number(state.custom[id]):null;
    return option && option!=='unknown' ? Number(option):null;
  }
  function timeValue(){return state.rate==='custom' ? (nonnegative(state.customRate,100000)?Number(state.customRate):null):state.rate==='unknown'?null:Number(state.rate);}
  function timeScope(){
    const items=chosen();
    const known=items.filter(a=>readTime(a.id)!==null);
    const total=known.reduce((sum,a)=>sum+readTime(a.id),0);
    const people=readPeople();
    const capacity=people===null?null:people*referenceHours;
    const perPerson=people===null?null:total/people;
    return {total,known:known.length,count:items.length,people,capacity,perPerson,exceeds:capacity!==null&&total>capacity,atCapacity:capacity!==null&&total===capacity,near:capacity!==null&&total>=capacity*.8};
  }
  function scopeInfo(q){
    if(!q.known)return '<div class="fl-eff-scope"><span>Sammanlagd angiven arbetstid</span><strong>Ingen tid angiven ännu</strong><small>Välj ungefärlig tid för varje område. Välj Vet inte där ni saknar tidsunderlag.</small></div>';
    let detail=q.known+' av '+q.count+' områden med uppskattad tid. ';
    detail+=q.people===null?'Antal personer saknas; arbetstiden kan inte jämföras med en heltid.':('Ca '+fmt(q.perPerson)+' tim/person och vecka i genomsnitt. Referens: '+fmt(q.capacity,0)+' tim/vecka vid '+fmt(q.people,0)+' '+(q.people===1?'person':'personer')+' och 40 timmar per person.');
    let warning='';
    if(q.exceeds)warning='<div class="fl-eff-scope-warning"><strong>Kontrollera tidsuppskattningen</strong><p>Den angivna tiden är högre än en normal heltidsreferens för de personer ni har angett. Kontrollera antal personer, eventuell dubbelräkning och att tiderna avser hela gruppen tillsammans. Faktisk arbetstid kan skilja sig från referensen.</p><label class="fl-eff-confirm"><input type="checkbox" name="timeConfirmed" '+(state.timeConfirmed?'checked':'')+'> <span>Jag har kontrollerat att tidsuppskattningen och antalet personer stämmer.</span></label></div>';
    else if(q.near)warning='<div class="fl-eff-scope-warning"><strong>Kontrollera att tiderna inte överlappar</strong><p>Den angivna tiden motsvarar en stor del av gruppens heltidsreferens. Räkna samma arbetsmoment endast inom ett område.</p></div>';
    return '<div class="fl-eff-scope"><span>Sammanlagd angiven arbetstid</span><strong>'+esc(fmt(q.total))+' tim/vecka</strong><small>'+esc(detail)+'</small></div>'+warning;
  }
  function updateScope(){
    const el=root.querySelector('#fl-eff-time-scope');
    if(el)el.innerHTML=scopeInfo(timeScope());
  }
  function areaAnswer(kind,id){return (chosen().length>1?state[kind+'Areas'][id]:'')||state[kind]||'unknown';}
  function assessArea(a){
    const base=readTime(a.id),pattern=areaAnswer('pattern',a.id),digitalState=areaAnswer('digital',a.id);
    const range=scenarios[pattern]?.[digitalState]||null;
    let status,reason,action=a.action;
    if(pattern==='unknown'||digitalState==='unknown'){
      status='Komplettera underlaget';reason='Arbetsgången eller tillgången till digital information är inte tillräckligt känd.';
    }else if(pattern==='low'){
      status='Kartlägg först';reason='Arbetet är varierat och kräver bedömning. Identifiera de moment som ändå kan standardiseras.';
      action='Avgränsa de återkommande delmomenten. Pröva beslutsstöd där en människa fortfarande granskar och fattar beslut.';
    }else if(digitalState==='low'){
      status='Förbered underlagen';reason='Informationen behöver först bli tillgänglig digitalt för att kunna bedöma en effektivisering.';
      action='Börja med att strukturera underlagen och identifiera vilken information som kan digitaliseras.';
    }else if(base===null){
      status='Mät arbetstiden';reason='Förutsättningarna kan vara goda, men tidsuppskattning saknas.';
    }else if(base===0){
      status='Ingen tid angiven';reason='Noll timmars angiven arbetstid ger inget tidsvärde att beräkna.';
    }else{
      status=pattern==='high'&&digitalState==='high'?'Goda förutsättningar':'Möjlig efter anpassning';
      reason=pattern==='high'&&digitalState==='high'?'En återkommande arbetsgång och digitala underlag ger bättre förutsättningar att pröva automatisering.':'Delvis varierande arbete eller blandade underlag innebär mer förarbete och manuell kontroll.';
    }
    const eligible=base!==null&&base>0&&range!==null;
    return {...a,base,pattern,digital:digitalState,range:eligible?range:null,lo:eligible?base*range[0]:null,mid:eligible?base*range[1]:null,hi:eligible?base*range[2]:null,status,reason,action};
  }
  function calculate(){
    const scope=timeScope();
    const rows=chosen().map(assessArea).sort((a,b)=>(b.mid??-1)-(a.mid??-1)||(b.base??-1)-(a.base??-1));
    const assessed=rows.filter(r=>r.mid!==null);
    const assessedBaseline=assessed.reduce((sum,r)=>sum+r.base,0);
    const lo=assessed.reduce((sum,r)=>sum+r.lo,0),mid=assessed.reduce((sum,r)=>sum+r.mid,0),hi=assessed.reduce((sum,r)=>sum+r.hi,0);
    const rate=timeValue(),weeks=state.weeks;
    return {...scope,rows,baseline:scope.total,assessed:assessed.length,assessedBaseline,lo,mid,hi,rate,weeks,yearLo:lo*weeks,yearMid:mid*weeks,yearHi:hi*weeks,valueLo:rate===null?null:lo*weeks*rate,valueMid:rate===null?null:mid*weeks*rate,valueHi:rate===null?null:hi*weeks*rate};
  }
  // Avrundning sker vid presentationen, inte i beräkningskedjan.
  const showHours=(n,dec=1)=>n>0&&n<10**(-dec)?'< '+fmt(10**(-dec),dec):fmt(n,dec);
  const showMoney=n=>n>0&&n<1?'< 1':fmt(n>=10000?Math.round(n/1000)*1000:n>=100?Math.round(n/10)*10:Math.round(n),0);
  const timeRange=(lo,hi,dec=1)=>showHours(lo,dec)===showHours(hi,dec)?showHours(lo,dec):showHours(lo,dec)+'–'+showHours(hi,dec);
  const moneyRange=(lo,hi)=>showMoney(lo)===showMoney(hi)?showMoney(lo)+' kr':showMoney(lo)+'–'+showMoney(hi)+' kr';
  const option=(name,value,label,selected,type='radio')=>'<label class="fl-eff-option"><input type="'+type+'" name="'+esc(name)+'" value="'+esc(value)+'" '+(selected?'checked':'')+'><span>'+esc(label)+'</span></label>';
  const list=(name,items,value,compact=false)=>'<div class="'+(compact?'fl-eff-compact':'fl-eff-options')+'">'+items.map(([v,label])=>option(name,v,label,value===v)).join('')+'</div>';
  function progress(){
    return '<div class="fl-eff-progress-head"><span>'+esc(titles[state.step])+'</span><span>Fråga '+(state.step+1)+' av '+titles.length+'</span></div><div class="fl-eff-progress" role="progressbar" aria-label="Analysens framsteg" aria-valuemin="0" aria-valuemax="'+titles.length+'" aria-valuenow="'+(state.step+1)+'"><i style="width:'+((state.step+1)*100/titles.length)+'%"></i></div>';
  }
  const question=(title,desc,body)=>'<h3 id="fl-eff-question" class="fl-eff-question" tabindex="-1">'+title+'</h3><p class="fl-eff-help">'+desc+'</p>'+body;
  function areaOverrides(kind,values){
    if(chosen().length<2)return '';
    const custom=state[kind+'Areas'];
    const open=Object.keys(custom).some(id=>chosen().some(a=>a.id===id));
    return '<details class="fl-eff-adjust" '+(open?'open':'')+'><summary>Olika förutsättningar? Anpassa per arbetsområde</summary><p>Välj ett eget svar för de områden som skiljer sig från det gemensamma svaret.</p><div class="fl-eff-adjust-grid">'+chosen().map(a=>'<label class="fl-eff-field">'+esc(a.label)+'<select name="'+kind+'Area-'+a.id+'"><option value="">Använd gemensamt svar</option>'+values.map(([value,label])=>'<option value="'+value+'" '+(custom[a.id]===value?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label>').join('')+'</div></details>';
  }
  function contents(){
    switch(state.step){
      case 0:return question('Hur många personer omfattas av analysen?','Ange ungefär hur många personer som tillsammans utför arbetsuppgifterna ni vill undersöka. Antalet används för att rimlighetskontrollera tidsuppskattningen.',list('people',peopleOptions,state.people)+(state.people==='custom'?'<label class="fl-eff-custom">Antal personer <input type="number" min="1" max="100000" step="1" name="customPeople" value="'+esc(state.customPeople)+'" inputmode="numeric" required></label>':'')+'<p class="fl-eff-disclaimer">40 timmar per person och vecka används enbart som en heltidsreferens. Deltid, övertid och olika arbetstider kan påverka jämförelsen.</p>');
      case 1:return question('Vilka arbetsuppgifter tar tid i er verksamhet?','Välj ett eller flera områden ni vill undersöka.', '<div class="fl-eff-options">'+areas.map(a=>option('area',a.id,a.label,state.areas.includes(a.id),'checkbox')).join('')+'</div>');
      case 2:return question('Hur mycket manuell arbetstid går åt per vecka?','Uppskatta arbetstiden för alla personer som omfattas av analysen, tillsammans. Räkna samma arbetsmoment endast inom ett område.',chosen().map(a=>'<fieldset class="fl-eff-fieldset"><legend>'+esc(a.label)+'</legend>'+list('time-'+a.id,timeOptions,state.times[a.id],true)+(state.times[a.id]==='custom'?'<label class="fl-eff-custom">Timmar per vecka <input type="number" min="0" max="100000" step="any" name="custom-'+a.id+'" value="'+esc(state.custom[a.id]??'')+'" inputmode="decimal" required></label>':'')+'</fieldset>').join('')+'<div id="fl-eff-time-scope" aria-live="polite">'+scopeInfo(timeScope())+'</div>');
      case 3:return question('Hur lika ser arbetsgången ut från gång till gång?','Tänk på vilka steg ni utför när arbetet återkommer. Följer ni samma rutiner, används liknande underlag och uppstår samma typ av resultat?',list('pattern',patterns,state.pattern)+areaOverrides('pattern',patterns));
      case 4:return question('Hur tillgängliga är era digitala underlag?','Tänk på den information ni behöver för arbetet, exempelvis order, dokument, fakturor, mejl eller data. Finns den tillgänglig digitalt?',list('digital',digital,state.digital)+areaOverrides('digital',digital));
      case 5:return question('Vill ni även uppskatta värdet av tiden?','Frivilligt. Välj ungefärlig intern timkostnad inklusive lönekostnad och andra personalkostnader. Välj de arbetsveckor som motsvarar er verksamhet.',list('rate',[['350','350 kr/tim'],['500','500 kr/tim'],['700','700 kr/tim'],['custom','Egen timkostnad'],['unknown','Hoppa över kronor']],state.rate)+(state.rate==='custom'?'<label class="fl-eff-custom">Kr per timme <input type="number" min="0" max="100000" step="any" name="customRate" value="'+esc(state.customRate)+'" inputmode="decimal" required></label>':'')+'<div style="margin-top:18px"><label class="fl-eff-field">Arbetsveckor per år<select name="weeks" style="max-width:220px">'+[44,46,48,50,52].map(x=>'<option value="'+x+'" '+(state.weeks===x?'selected':'')+'>'+x+' veckor</option>').join('')+'</select></label></div>');
    }
  }
  function summary(r){
    const lines=['UNDERLAG: EFFEKTIVISERINGSANALYS','Omfattning: '+(r.people===null?'Antal personer ej angivet':fmt(r.people,0)+' personer')];
    lines.push('Uppskattad sammanlagd arbetstid inom valda arbetsområden: '+(r.known?fmt(r.baseline)+' tim/v':'Ej angiven')+' ('+r.known+' av '+r.rows.length+' områden)');
    if(r.people!==null)lines.push((r.known?'Genomsnitt per person: '+fmt(r.perPerson)+' tim/v. ':'')+'Heltidsreferens: '+fmt(r.capacity,0)+' tim/v (40 tim/person).'+(r.exceeds?' Angiven tid överstiger referensen. Besökaren har bekräftat tidsuppskattningen.':''));
    for(const a of r.rows){
      lines.push('- '+a.label+': '+(a.base===null?'Tid ej angiven':fmt(a.base)+' tim/v')+' | '+a.status+'\n  Arbetsgång: '+lookup(patterns,a.pattern)+'\n  Digitala underlag: '+lookup(digital,a.digital)+'\n  Bedömning: '+a.reason+'\n  Förslag: '+a.action);
      if(a.range)lines.push('  Basscenario: ca '+showHours(a.mid)+' tim/v, scenariospann '+timeRange(a.lo,a.hi)+' tim/v. Antagna minskningsandelar: '+fmt(a.range[0]*100,0)+' / '+fmt(a.range[1]*100,0)+' / '+fmt(a.range[2]*100,0)+' %.');
    }
    lines.push('Kvantifierat underlag: '+r.assessed+' av '+r.rows.length+' områden, '+fmt(r.assessedBaseline)+' tim/v av angiven tid.');
    lines.push('Basscenario: '+(r.assessed?'ca '+showHours(r.mid)+' tim/v, '+showHours(r.yearMid,0)+' tim/år; spann '+timeRange(r.lo,r.hi)+' tim/v':'Ej beräknat, mer information eller bättre förutsättningar behövs.'));
    lines.push('Arbetsveckor/år: '+r.weeks,'Intern timkostnad: '+(r.rate===null?'Ej angiven':fmt(r.rate,0)+' kr/tim'),'Årligt tidsvärde i basscenariot: '+(r.assessed&&r.rate!==null?'ca '+showMoney(r.valueMid)+' kr. Scenariospann '+moneyRange(r.valueLo,r.valueHi):'Ej beräknat'));
    lines.push('Scenarierna använder antagna, oprövade planeringsandelar som inte är validerade mot företagsdata. De är inte prognoser eller verifierade besparingar. Införande, drift, licenser, granskning och kvalitetskontroll har inte värderats. Tidsvärde är inte en säker kostnadsbesparing.');
    return lines.join('\n');
  }
  function resultHtml(r){
    const metricTime=r.assessed?'ca '+showHours(r.mid)+' tim/v':'Ej beräknad';
    const metricYear=r.assessed?'ca '+showHours(r.yearMid,0)+' tim/år':'Mer underlag behövs';
    const metricValue=r.assessed&&r.rate!==null?'ca '+showMoney(r.valueMid)+' kr':'Ej beräknat';
    let qualification='Preliminära räknescenarier. Minskningen av angiven arbetstid är ett antagande utifrån arbetsgång och digitala underlag, inte mätdata eller en prognos. Faktisk tidsvinst måste verifieras med ett pilotförsök inklusive kontrolltid. Införande, drift och licenser är inte avräknade. Tidsvärdet är inte detsamma som en kostnadsbesparing.';
    let scopeText=r.known?'Uppskattad sammanlagd arbetstid inom valda arbetsområden: <b>'+esc(fmt(r.baseline))+' timmar per vecka.</b>':'Tidsunderlag saknas för valda områden.';
    const scopeCaption=(r.people!==null?fmt(r.people,0)+' '+(r.people===1?'person':'personer')+' omfattas. '+(r.known?'Angiven tid motsvarar ca '+fmt(r.perPerson)+' tim/person och vecka i genomsnitt. ':''):'Antal personer saknas. ')+r.known+' av '+r.rows.length+' områden har tidsunderlag.';
    const coverage='Basscenariot omfattar '+r.assessed+' av '+r.rows.length+' valda områden'+(r.assessed?' ('+fmt(r.assessedBaseline)+' av '+fmt(r.baseline)+' angivna timmar per vecka).':'.');
    const scopeAlert=r.exceeds?'<div class="fl-eff-scope-warning"><strong>Osäker tidsuppskattning</strong><p>Er angivna tid överstiger heltidsreferensen på '+esc(fmt(r.capacity,0))+' timmar per vecka. Ni har bekräftat uppskattningen; kontrollera den innan resultatet används.</p></div>':r.near?'<p class="fl-eff-note">Angiven tid utgör en stor del av gruppens heltidsreferens. Undvik dubbelräkning av arbetsmoment.</p>':'';
    const rangeTime=r.assessed?'Scenariospann: '+timeRange(r.lo,r.hi)+' tim/v':'Ingen kvantifierbar potential med nuvarande underlag';
    const rangeValue=r.assessed&&r.rate!==null?'Scenariospann: '+moneyRange(r.valueLo,r.valueHi):r.rate===null?'Ingen timkostnad angiven':'Tidsvinst måste först kunna uppskattas';
    const referenceExample=!r.assessed&&r.rate!==null?'<p class="fl-eff-note">Som jämförelse skulle en frigjord timme per vecka motsvara ca '+esc(showMoney(r.rate*r.weeks))+' kr i årligt tidsvärde vid valt timpris och antal veckor. Det är ett räkneexempel, ingen bedömd besparing.</p>':'';
    return '<div class="fl-eff-result"><div><h3 id="fl-eff-question" class="fl-eff-question" tabindex="-1">Er effektiviseringspotential</h3><p class="fl-eff-help">'+scopeText+'</p><p class="fl-eff-scope-caption">'+esc(scopeCaption)+'</p></div>'+scopeAlert+'<div class="fl-eff-metrics"><div class="fl-eff-metric"><span>Frigjord arbetstid · basscenario</span><strong>'+esc(metricTime)+'</strong><small>'+esc(metricYear)+'</small><small class="fl-eff-scenario-band">'+esc(rangeTime)+'</small></div><div class="fl-eff-metric"><span>Årligt tidsvärde · basscenario</span><strong>'+esc(metricValue)+'</strong><small>'+esc(r.rate!==null?(r.assessed?'Beräkning: ca '+showHours(r.mid,2)+' frigjorda timmar/vecka × '+r.weeks+' arbetsveckor/år × '+fmt(r.rate,2)+' kr/tim (intern timkostnad)':'Intern timkostnad: '+fmt(r.rate,2)+' kr/tim · '+r.weeks+' arbetsveckor per år'):'Ingen intern timkostnad angiven')+'</small><small class="fl-eff-scenario-band">'+esc(rangeValue)+'</small></div></div><p class="fl-eff-coverage">'+esc(coverage)+'</p>'+referenceExample+'<div><h4>Identifierade möjligheter och nästa steg</h4><div class="fl-eff-result-list">'+r.rows.map(a=>'<div class="fl-eff-result-item"><header><span>'+esc(a.label)+'</span><span>'+(a.mid!==null?'ca '+esc(showHours(a.mid))+' tim/v':a.base===0?'Ingen angiven tid':'Utred först')+'</span></header><div class="fl-eff-area-meta"><span class="fl-eff-area-status '+(a.mid!==null?'ready':'pending')+'">'+esc(a.status)+'</span><span>Angiven tid: '+esc(a.base===null?'saknas':fmt(a.base)+' tim/v')+'</span></div>'+(a.range?'<span class="fl-eff-bar" aria-hidden="true"><i style="width:'+a.range[2]*100+'%;background:#c7e2e8"><b style="width:'+a.range[1]/a.range[2]*100+'%"></b></i></span><small class="fl-eff-area-range">Basscenario '+fmt(a.range[1]*100,0)+' % av dagens tid · spann '+esc(timeRange(a.lo,a.hi))+' tim/v</small>':'')+'<p>'+esc(a.reason)+'</p><p><strong>Förslag:</strong> '+esc(a.action)+'</p></div>').join('')+'</div></div><details class="fl-eff-method"><summary>Så har vi bedömt möjligheterna</summary><p>'+esc(qualification)+'</p><p>Beräkning per område: angiven manuell tid × antagen minskningsandel. Årligt tidsvärde = summerad frigjord tid per vecka × antal arbetsveckor × intern timkostnad. Om arbetsgången är mycket varierad, underlagen huvudsakligen analoga eller viktiga uppgifter saknas lämnas området utan siffersatt potential.</p></details><p class="fl-eff-note">Resultatet är ett preliminärt scenario, inte en verifierad tids- eller kostnadsbesparing.</p><div class="fl-eff-contact"><h3>Vill ni undersöka möjligheterna närmare?</h3><p>Skicka analysunderlaget till FunktionLab så tittar vi närmare på era behov.</p><button class="fl-eff-button primary" type="button" data-eff-action="contact">Skicka underlag och kontakta oss ↗</button><div id="fl-eff-contact-form-wrap" hidden></div></div><div class="fl-eff-actions"><button type="button" class="fl-eff-button" data-eff-action="back">← Ändra svar</button><button type="button" class="fl-eff-button" data-eff-action="reset">Starta om analysen</button></div></div>';
  }
  function render(focus=false){
    root.innerHTML=state.step<titles.length?'<div class="fl-eff-panel">'+progress()+'<form id="fl-eff-question-form">'+contents()+'<p class="fl-eff-error" role="alert" hidden></p><div class="fl-eff-actions">'+(state.step?'<button type="button" class="fl-eff-button" data-eff-action="back">← Tillbaka</button>':'<span></span>')+'<button type="submit" class="fl-eff-button primary">'+(state.step===titles.length-1?'Visa min analys':'Nästa fråga')+' →</button></div></form></div>':'<div class="fl-eff-panel">'+resultHtml(lastResult=calculate())+'</div>';
    if(focus){
      const heading=root.querySelector('#fl-eff-question');
      heading?.focus({preventScroll:true});
      const rect=root.getBoundingClientRect(); if(rect.top<0||rect.top>innerHeight*.65)root.scrollIntoView({block:'start',behavior:'auto'});
    }
  }
  function error(message){
    const e=root.querySelector('.fl-eff-error');
    if(e){e.hidden=false;e.textContent=message;}
  }
  function validStep(){
    if(state.step===0&&(!state.people||state.people==='custom'&&readPeople()===null))return 'Ange antal personer eller välj Vet inte.';
    if(state.step===1&&!state.areas.length)return 'Välj minst ett område.';
    if(state.step===2){
      if(chosen().some(a=>!state.times[a.id]||(state.times[a.id]==='custom'&&readTime(a.id)===null)))return 'Ange en uppskattad tid eller välj Vet inte för varje område.';
      if(timeScope().exceeds&&!state.timeConfirmed)return 'Kontrollera tidsuppskattningen och bekräfta den, eller justera antal personer och tider.';
    }
    if(state.step===3&&!state.pattern&&(chosen().length<2||!chosen().every(a=>state.patternAreas[a.id])))return 'Välj ett gemensamt svar eller ange hur arbetsgången ser ut för varje område.';
    if(state.step===4&&!state.digital&&(chosen().length<2||!chosen().every(a=>state.digitalAreas[a.id])))return 'Välj ett gemensamt svar eller ange förutsättningar för varje område.';
    if(state.step===5&&state.rate==='custom'&&timeValue()===null)return 'Ange en giltig timkostnad eller välj Hoppa över kronor.';
    return '';
  }
  root.addEventListener('change',e=>{
    const f=e.target,name=f.name||'',value=f.value;
    if(name==='people'){
      const prev=state.people;state.people=value;state.timeConfirmed=false;
      if(value==='custom'||prev==='custom'){render();root.querySelector(value==='custom'?'[name="customPeople"]':'[name="people"]:checked')?.focus({preventScroll:true});}
    }else if(name==='area'){
      if(f.checked){if(!state.areas.includes(value))state.areas.push(value);}else{state.areas=state.areas.filter(x=>x!==value); delete state.times[value];delete state.custom[value];delete state.patternAreas[value];delete state.digitalAreas[value];}
      state.timeConfirmed=false;
    }else if(name.startsWith('time-')){
      const id=name.slice(5),was=state.times[id];state.times[id]=value;state.timeConfirmed=false;
      if(value==='custom'||was==='custom'){
        render();root.querySelector(value==='custom'?'[name="custom-'+id+'"]':'[name="time-'+id+'"]:checked')?.focus({preventScroll:true});
      }else updateScope();
    }else if(name==='timeConfirmed')state.timeConfirmed=f.checked;
    else if(name==='pattern'||name==='digital')state[name]=value;
    else if(name.startsWith('patternArea-')||name.startsWith('digitalArea-')){
      const [kind,id]=name.split('Area-');
      if(value)state[kind+'Areas'][id]=value;else delete state[kind+'Areas'][id];
    }else if(name==='rate'){
      const prev=state.rate;state.rate=value;
      if(value==='custom'||prev==='custom'){render();root.querySelector(value==='custom'?'[name="customRate"]':'[name="rate"]:checked')?.focus({preventScroll:true});}
    }else if(name==='weeks')state.weeks=Number(value);
    const err=root.querySelector('.fl-eff-error');if(err)err.hidden=true;
  });
  root.addEventListener('input',e=>{
    const f=e.target,name=f.name||'';
    if(name.startsWith('custom-')){state.custom[name.slice(7)]=f.value;state.timeConfirmed=false;updateScope();}
    else if(name==='customPeople'){state.customPeople=f.value;state.timeConfirmed=false;}
    else if(name==='customRate')state.customRate=f.value;
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-eff-action]');if(!b)return;
    const action=b.dataset.effAction;
    if(action==='back'){state.step=Math.max(0,state.step-1);render(true);}
    else if(action==='reset'){state=initial();lastResult=null;render(true);}
    else if(action==='contact'){
      const wrap=root.querySelector('#fl-eff-contact-form-wrap');
      const report=summary(lastResult);
      wrap.hidden=false;
      b.hidden=true;
      wrap.innerHTML='<form id="fl-eff-contact-form"><div class="fl-eff-form-grid"><label class="fl-eff-field">Företag<input name="company" autocomplete="organization" maxlength="160" required></label><label class="fl-eff-field">Namn<input name="name" autocomplete="name" maxlength="120" required></label><label class="fl-eff-field full">Mejladress<input type="email" name="email" autocomplete="email" maxlength="254" required></label><label class="fl-eff-field full">Meddelande (frivilligt)<textarea name="comment" maxlength="1200"></textarea></label></div><details><summary style="margin-top:12px;color:#176277;cursor:pointer;font-size:13px;font-weight:750">Visa analysunderlaget som skickas</summary><pre class="fl-eff-summary">'+esc(report)+'</pre></details><input aria-hidden="true" tabindex="-1" autocomplete="off" name="botcheck" style="position:absolute;left:-9999px" type="text"><p class="fl-eff-disclaimer">Analysunderlaget och kontaktuppgifterna skickas till FunktionLab via Web3Forms först när ni klickar på Skicka. Ange inga känsliga eller sekretessbelagda uppgifter. <a data-go="information" href="#information">Informationshantering</a></p><div class="fl-eff-actions"><button class="fl-eff-button" type="button" data-eff-action="cancel">Avbryt</button><button class="fl-eff-button primary" type="submit">Skicka underlag ↗</button></div><p class="fl-eff-result-status" role="status" aria-live="polite"></p></form>';
      wrap.querySelector('input[name=company]')?.focus();
    }else if(action==='cancel'){
      const wrap=root.querySelector('#fl-eff-contact-form-wrap');wrap.hidden=true;wrap.innerHTML='';
      const trigger=root.querySelector('[data-eff-action=contact]');trigger.hidden=false;trigger.focus();
    }
  });
  root.addEventListener('submit',async e=>{
    e.preventDefault();
    if(e.target.id==='fl-eff-question-form'){
      const problem=validStep();if(problem){error(problem);return;}
      state.step++;render(true);return;
    }
    if(e.target.id!=='fl-eff-contact-form')return;
    const form=e.target,send=form.querySelector('button[type=submit]'),status=form.querySelector('[role=status]');
    if(!form.reportValidity())return;
    const existing=document.querySelector('#fl-inline-form');
    const key=existing?.querySelector('[name=access_key]')?.value;
    if(!key||!existing.action){status.textContent='Kontaktformuläret är tillfälligt otillgängligt.';return;}
    const source=new FormData(form),payload=new FormData();
    for(const k of ['name','email','company','botcheck'])payload.set(k,source.get(k)||'');
    payload.set('access_key',key);
    payload.set('subject','Ny effektiviseringsanalys från FunktionLab');
    payload.set('message','Företag: '+source.get('company')+'\n\n'+summary(lastResult)+'\n\nMeddelande: '+(source.get('comment')||''));
    send.disabled=true;status.textContent='Skickar analysunderlaget…';
    try{
      const response=await fetch(existing.action,{method:'POST',body:payload,headers:{Accept:'application/json'}});
      const json=await response.json();if(!response.ok||json.success!==true&&json.success!=='true')throw Error('Leveransen kunde inte bekräftas.');
      form.replaceChildren();const message=document.createElement('p');message.setAttribute('role','status');message.textContent='Tack! Ert analysunderlag har skickats till FunktionLab. Vi återkommer via mejl.';form.append(message);
    }catch{status.textContent='Underlaget kunde inte skickas. Era svar finns kvar; försök igen.';send.disabled=false;}
  });
  render();
})();
