(() => {
  'use strict';
  const root = document.getElementById('fl-eff-app');
  if (!root) return;
  // Varje område har ett eget bedömningsspråk och konkreta förslag till mätning.
  const areas = [
    {
      id:'admin',label:'Administration och registrering',short:'administration och registrering',
      patternText:{
        high:'Undersök om återkommande registreringar kan fyllas i och kontrolleras på samma sätt.',
        mixed:'Skilj uppgifter som alltid görs på samma sätt från ärenden som behöver specialhantering.',
        low:'Om ärendena är väldigt olika kan en checklista hjälpa mer än en helt automatisk lösning.',
        unknown:'Ta reda på vilka administrativa uppgifter som görs på samma sätt varje gång.'
      },
      digitalText:{
        high:'Befintliga register och filer kan hjälpa, om rätt personer har tillgång till dem och uppgifterna stämmer.',
        mixed:'Samla uppgifter från datorn och från papper för att se var ni skriver in samma information flera gånger.',
        low:'Börja med att samla muntliga uppgifter och pappersblanketter i ett gemensamt formulär.',
        unknown:'Lista var uppgifterna finns idag: i register, blanketter eller olika program.'
      },
      pilot:'Prova att automatiskt fylla i uppgifter i en mall eller föra över dem mellan två program.',
      split:'Välj en vanlig typ av ärende. Prova att fylla i och kontrollera uppgifter automatiskt, med manuell kontroll av undantag.',
      bridge:'Skapa en mall på datorn med de uppgifter som alltid behövs. Behåll en rutin för undantag.',
      paper:'Byt ut en ofta använd pappersblankett mot ett formulär på datorn.',
      review:'Prova en checklista som föreslår nästa steg men låter medarbetaren fatta beslutet.',
      map:'Följ ett vanligt ärende och notera var samma uppgifter skrivs in på nytt.',
      source:'Lista var uppgifterna sparas, vem som får läsa dem och vad som behöver kontrolleras.',
      metric:'Mät tid per registrering och antal rättelser och dubbelregistreringar.'
    },
    {
      id:'ekonomi',label:'Ekonomi och fakturahantering',short:'ekonomi och fakturahantering',
      patternText:{
        high:'Om liknande fakturor hanteras på samma sätt kan vissa kontroller förberedas automatiskt.',
        mixed:'Låt vanliga fakturor följa samma rutin och granska avvikande fakturor separat.',
        low:'Vid olika beslut om bokföring och godkännande behövs stöd som alltid låter ansvarig kontrollera uppgifterna.',
        unknown:'Ta reda på hur fakturor och kvitton tas emot, kontrolleras, bokförs och godkänns.'
      },
      digitalText:{
        high:'Digitala fakturor kan läsas automatiskt om uppgifterna är korrekta och tillgängliga.',
        mixed:'Samla fakturor och kvitton från olika håll på ett gemensamt, kontrollerat sätt.',
        low:'Börja med att få pappersfakturor och kvitton i ett läsbart digitalt format.',
        unknown:'Undersök fakturornas format och vilka uppgifter ekonomiprogrammet kan ta emot.'
      },
      pilot:'Testa att läsa en vanlig typ av faktura automatiskt och föreslå bokföringskonto för granskning.',
      split:'Skilj vanliga fakturor från kreditnotor, oklara projektkoder och andra undantag.',
      bridge:'Ta emot fakturor och kvitton på ett gemensamt sätt och kontrollera att de går att läsa.',
      paper:'Prova att läsa in ett urval fakturor och kvitton. Kontrollera belopp, datum och leverantör.',
      review:'Ge ansvarig förslag på bokföringskonto och vad som ska kontrolleras. Kräv godkännande före bokföring.',
      map:'Följ en faktura från mottagning till godkännande och notera var samma kontroller görs flera gånger.',
      source:'Ta reda på vilka filer ekonomiprogrammet kan skicka och ta emot. Behåll befintliga godkännanden och behörigheter.',
      metric:'Mät tid per faktura och hur ofta förslagen behöver rättas.'
    },
    {
      id:'offert',label:'Offerter och kundförfrågningar',short:'offerter och kundförfrågningar',
      patternText:{
        high:'Om många kunder frågar efter liknande saker kan en gemensam offertassistent samla in rätt uppgifter.',
        mixed:'Skilj återkommande arbetsmoment och mängder från villkor som skiljer sig mellan kunder.',
        low:'Behåll personlig prissättning och förhandling när uppdragen varierar mycket.',
        unknown:'Jämför några tidigare offerter för att se vilka arbetssteg som återkommer.'
      },
      digitalText:{
        high:'Digitala prislistor, kunduppgifter och offertmallar kan användas för att ta fram ett gemensamt underlag.',
        mixed:'Samla samma uppgifter oavsett om kunden ringer, mejlar eller använder ett formulär.',
        low:'Skriv ner kundens behov och mått på samma sätt varje gång innan priser räknas fram automatiskt.',
        unknown:'Ta reda på var priser, mått och kundkrav sparas och vem som uppdaterar dem.'
      },
      pilot:'Prova en offertassistent för ett vanligt uppdrag som samlar kundens val och tar fram ett underlag att granska.',
      split:'Automatisera till exempel mängdberäkningen, men låt ansvarig bestämma specialpriser.',
      bridge:'Använd samma enkla frågeformulär för uppgifter om uppdraget, oavsett hur kunden kontaktar er.',
      paper:'Gör en vanlig offertförfrågan digital och kontrollera att nödvändiga mått och priser finns med.',
      review:'Låt offertassistenten samla uppgifter och föreslå vad som ska räknas med. Säljaren avgör pris och villkor.',
      map:'Följ en förfrågan fram till offerten. Notera vilka saknade uppgifter som kräver extra kundkontakt.',
      source:'Kontrollera att prislistor, offertmallar och produkt- eller kundregister är aktuella.',
      metric:'Mät tid till komplett offertunderlag och hur många gånger ni behöver fråga kunden på nytt.'
    },
    {
      id:'dokument',label:'Dokument och rapportering',short:'dokument och rapportering',
      patternText:{
        high:'Rapporter med samma upplägg och återkommande uppgifter kan ofta passa för en enkel rapportmall.',
        mixed:'Fyll i återkommande tabeller och rubriker automatiskt. Låt ansvarig skriva bedömningar och slutsatser.',
        low:'Vid olika slags rapporter är en tydlig struktur och faktakontroll en bättre startpunkt än automatiska slutsatser.',
        unknown:'Jämför några vanliga dokument och se vilka arbetssteg som faktiskt upprepas.'
      },
      digitalText:{
        high:'Om uppgifterna finns i filer kan de kanske återanvändas utan att kopieras mellan dokument.',
        mixed:'Bestäm vilka filer och anteckningar som får användas i rapporten och hur de ska samlas in.',
        low:'Samla uppgifter från papper i en fil som visar var varje uppgift kommer ifrån.',
        unknown:'Ta reda på var rapportens uppgifter hämtas och hur ni kan kontrollera vilken version som använts.'
      },
      pilot:'Testa att fylla i en rapportmall med återkommande uppgifter automatiskt. Visa källorna och låt ansvarig granska resultatet.',
      split:'Fyll i fasta tabeller och uppgifter automatiskt, men låt dokumentansvarig göra bedömningar.',
      bridge:'Skapa en gemensam mall där nödvändiga värden och datum alltid fylls i.',
      paper:'Gör en återkommande rapportbilaga digital och kontrollera uppgifterna mot originalet.',
      review:'Använd en checklista som hittar saknade avsnitt, fel version och uppgifter som inte stämmer överens.',
      map:'Jämför några versioner av samma rapport och leta efter uppgifter ni sammanställer på nytt varje gång.',
      source:'Lista rapportmallar, de filer uppgifterna kommer från och vem som ansvarar för varje uppgift.',
      metric:'Mät tid per rapport och antal fel eller saknade uppgifter vid granskning.'
    },
    {
      id:'kund',label:'Kundservice och kommunikation',short:'kundservice och kommunikation',
      patternText:{
        high:'Återkommande kundfrågor kan passa för färdiga svar som ni kan använda igen.',
        mixed:'Samla vanliga frågor i en enkel rutin. Låt personliga ärenden hanteras separat.',
        low:'Känsliga eller olika kundärenden kräver omdöme. Börja med att göra rätt information lätt att hitta.',
        unknown:'Ta reda på vilka frågor kunderna oftast ställer.'
      },
      digitalText:{
        high:'Digitala kundärenden och uppdaterade svar kan ge bra underlag för att hjälpa kunderna.',
        mixed:'Samla uppgifter från mejl, webbformulär och telefonsamtal på ett gemensamt sätt.',
        low:'Skriv ner muntliga besked och kontrollera att de är korrekta innan ni använder dem som gemensamma svar.',
        unknown:'Ta reda på var svar, kontaktuppgifter och tidigare kundärenden finns.'
      },
      pilot:'Testa ett verktyg som föreslår svar på vanliga frågor från godkända uppgifter och låter en person ta över vid behov.',
      split:'Välj en vanlig fråga som kan besvaras med samma uppgifter. Hantera undantag manuellt.',
      bridge:'Samla svar, öppettider, villkor och vem som tar över svårare frågor i en lista som ni kan uppdatera.',
      paper:'Skriv ner vanliga muntliga frågor och faktagranskade svar i en sökbar lista.',
      review:'Låt verktyget föreslå information och nästa steg. Medarbetaren granskar innan något skickas.',
      map:'Gå igenom ett urval inkommande frågor och skilj vanliga frågor från sådana som kräver personligt omdöme.',
      source:'Bestäm vem som ansvarar för att kunderna får rätt och aktuella besked i varje kontaktväg.',
      metric:'Mät tid per ärende, hur ofta svaren är korrekta och hur ofta en medarbetare måste ta över.'
    },
    {
      id:'planering',label:'Planering och samordning',short:'planering och samordning',
      patternText:{
        high:'Om planering och uppföljning återkommer regelbundet kan automatiska påminnelser hjälpa.',
        mixed:'Skilj det som kan förberedas i förväg från beslut som beror på hur situationen ser ut.',
        low:'När prioriteringar ändras ofta behövs en tydlig överblick. Låt ansvarig fördela resurserna.',
        unknown:'Ta reda på hur ofta planeringen upprepas och vilka ändringar som kräver ett beslut.'
      },
      digitalText:{
        high:'Digitala kalendrar och arbetslistor kan ge underlag för påminnelser om rätt personer har tillgång.',
        mixed:'Samla besked från olika program och muntliga avstämningar i en gemensam plan.',
        low:'Börja med att föra över pappersscheman och muntliga besked till en gemensam lista på datorn.',
        unknown:'Ta reda på var planeringen uppdateras och vem som ansvarar för den.'
      },
      pilot:'Prova en översikt som visar försenade uppgifter och påminner den ansvariga.',
      split:'Automatisera påminnelser och regelbundna avstämningar. Låt ansvarig lösa konflikter och ändra prioriteringar.',
      bridge:'Skapa en gemensam arbetslista med ansvarig, tidpunkt, läge och rutin för uppdatering.',
      paper:'Flytta ett ofta använt schema till en gemensam lista där alla kan se vilka uppgifter som är klara.',
      review:'Testa ett verktyg som visar krockar, saknade besked och möjliga tider för ansvarig att bedöma.',
      map:'Följ en planeringsrunda och leta efter avstämningar som inte tillför något.',
      source:'Lista kalendrar, uppgiftslistor och var muntliga besked samlas. Bestäm vem som uppdaterar dem.',
      metric:'Mät tid för planeringen och antal missade eller sena uppföljningar.'
    },
    {
      id:'analys',label:'Dataanalys och uppföljning',short:'dataanalys och uppföljning',
      patternText:{
        high:'Om ni tar fram samma siffror regelbundet kan insamling och jämförelser kanske göras automatiskt.',
        mixed:'Låt återkommande mått beräknas på samma sätt. Granska oväntade resultat manuellt.',
        low:'När frågorna varierar behövs ett flexibelt underlag där ansvarig kan dra slutsatser.',
        unknown:'Ta reda på vilka siffror, perioder och jämförelser ni använder regelbundet.'
      },
      digitalText:{
        high:'Befintliga filer och digitala mätvärden kan återanvändas om uppgifter, datum och kvalitet stämmer.',
        mixed:'Samla siffror från filer, manuella listor och program med samma mått och tidsperioder.',
        low:'Skriv ner manuella mätvärden i en gemensam mall som visar var varje värde kommer ifrån.',
        unknown:'Ta reda på var siffrorna hämtas, vad de betyder och hur de kontrolleras.'
      },
      pilot:'Välj en siffra ni följer upp ofta. Testa automatisk insamling, beräkning och diagram mot ett kontrollerat resultat.',
      split:'Automatisera en återkommande beräkning. Låt ansvarig utreda avvikelser och bedöma resultat.',
      bridge:'Samla värden i en gemensam mall med måttenhet, tidsperiod och källa.',
      paper:'Registrera ett återkommande mått på datorn och kontrollera siffrorna mot originalet.',
      review:'Visa avvikande värden och var uppgifterna kommer från, så att ansvarig kan bedöma dem före åtgärd.',
      map:'Följ en siffra från insamling till färdig uppföljning och notera vilka steg som görs för hand.',
      source:'Lista var uppgifterna hämtas, vad som kan exporteras, vad måttet betyder och hur det kontrolleras.',
      metric:'Mät tid per uppföljning och skillnaden mot det kontrollerade resultatet.'
    },
    {
      id:'annat',label:'Andra återkommande arbetsuppgifter',short:'det övriga valda arbetsområdet',
      patternText:{
        high:'Välj en konkret annan arbetsuppgift som görs ungefär likadant varje gång.',
        mixed:'Skilj de delar som upprepas från de delar som ändras från gång till gång.',
        low:'Beskriv olika situationer i det varierande arbetet innan ni väljer en automatisk lösning.',
        unknown:'Ta reda på vilka andra arbetsuppgifter som har gemensamma steg.'
      },
      digitalText:{
        high:'Koppla befintliga digitala uppgifter till en tydlig arbetsuppgift och det resultat ni behöver.',
        mixed:'Beskriv vilka uppgifter som finns på datorn och vilka som samlas in för hand.',
        low:'Om arbetet sker på papper bör ni först få uppgifterna i ett användbart digitalt format.',
        unknown:'Ta reda på vilka uppgifter som behövs, hur de samlas in och om de går att läsa digitalt.'
      },
      pilot:'Välj en återkommande uppgift med tydliga uppgifter och resultat. Testa en liten digital funktion mot verkliga exempel.',
      split:'Automatisera den del som följer tydligast regler. Behåll manuell kontroll av undantag.',
      bridge:'Skapa en enkel mall för alla uppgifter som behövs för att göra arbetet.',
      paper:'Gör en konkret manuell uppgift digital och kontrollera att inga viktiga uppgifter försvinner.',
      review:'Prova en digital checklista eller ett beslutsstöd där en person granskar resultatet.',
      map:'Beskriv en vanlig uppgift från start till färdigt resultat. Markera vilka steg som upprepas.',
      source:'Lista vilka uppgifter som behövs, vilket resultat som ska tas fram, var informationen finns och vem som ansvarar.',
      metric:'Mät tid per tillfälle och antal fel eller gånger arbetet behöver göras om.'
    }
  ];
  const patterns = [
    ['high','I stort sett samma steg varje gång'],['mixed','Vissa steg är lika, andra varierar'],['low','Arbetet varierar mycket från gång till gång'],['unknown','Vet inte']
  ];
  const digital = [
    ['high','Det mesta finns redan på datorn'],['mixed','En del finns på datorn, annat på papper eller muntligt'],['low','Det mesta finns på papper eller muntligt'],['unknown','Vet inte']
  ];
  const timeOptions = [['1','ca 1 tim'],['5','ca 5 tim'],['10','ca 10 tim'],['20','ca 20 tim'],['40','ca 40 tim'],['custom','Annat antal'],['unknown','Vet inte']];
  const peopleOptions = [['1','1 person'],['2','2 personer'],['5','ca 5 personer'],['10','ca 10 personer'],['20','ca 20 personer'],['custom','Ange annat antal'],['unknown','Vet inte']];
  // Besökarens hypotetiska scenario påverkar aldrig den kvalitativa bedömningen.
  const referenceHours = 40;
  const titles = ['Antal personer','Arbetsuppgifter','Tid','Arbetssätt','Uppgifter','Räkneexempel'];
  const initial = () => ({step:0,people:'',customPeople:'',areas:[],times:{},custom:{},timeConfirmed:false,pattern:'',patternAreas:{},digital:'',digitalAreas:{},rate:'unknown',customRate:'',weeks:44,examplePercent:50,exampleTouched:false});
  let state = initial(), lastResult = null;
  const fmt = (n,dec=1) => new Intl.NumberFormat('sv-SE',{maximumFractionDigits:dec}).format(n);
  const exact = n => String(n).replace('.',',');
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
  // Kvalitativ klassificering; inga procentsatser eller besparingar härleds ur svaren.
  function assessArea(a){
    const base=readTime(a.id),pattern=areaAnswer('pattern',a.id),digitalState=areaAnswer('digital',a.id);
    let status,action,priority=0,kind;
    const evidence=a.patternText[pattern]+' '+a.digitalText[digitalState];
    if(base===0){
      status='Ingen angiven arbetsinsats';kind='zero';
      action='Ingen pilot föreslås i detta område så länge den angivna manuella tidsåtgången är noll. '+a.map;
    }else if(pattern==='unknown'||digitalState==='unknown'){
      status='Komplettera underlaget';kind='missing';
      action=(pattern==='unknown'?a.map:'')+(pattern==='unknown'&&digitalState==='unknown'?' ':'')+(digitalState==='unknown'?a.source:'');
      if(pattern==='low')action+=' '+a.review;
      if(digitalState==='low')action+=' '+a.paper;
    }else if(pattern==='low'){
      status='Undersök digitalt stöd';kind='variant';
      action=(digitalState==='low'?a.paper+' ':digitalState==='mixed'?a.bridge+' ':'')+a.review;
    }else if(digitalState==='low'){
      status='Samla uppgifter digitalt';kind='prepare';
      action=a.paper+' '+(pattern==='mixed'?a.split:a.bridge);
    }else{
      priority=pattern==='high'&&digitalState==='high'?2:1;
      kind=priority===2?'ready':'partial';
      status=priority===2?'Värt att undersöka först':'Välj en del av arbetet';
      if(pattern==='high'&&digitalState==='high')action=a.pilot;
      else if(pattern==='high')action=a.bridge+' '+a.pilot;
      else if(digitalState==='high')action=a.split;
      else action=a.bridge+' '+a.split;
    }
    const timeEvidence=base===null?'Ni har inte angett tiden. Mät hur lång tid uppgiften brukar ta innan ni testar en lösning.':base===0?'Ingen manuell tid har angetts för området.':'';
    const reason=[timeEvidence,evidence].filter(Boolean).join(' ');
    return {...a,base,pattern,digital:digitalState,priority,kind,status,reason,action};
  }
  function overview(r){
    const a=r.candidates[0]||r.rows.find(x=>x.base!==0)||r.rows[0];
    const missing=r.rows.filter(x=>x.base===null);
    if(!a)return {title:'Välj arbetsområde',text:'Det finns inget arbetsområde att bedöma.'};
    const scope=r.people===null?'Antal berörda personer saknas.':r.people===1?'Analysen avser en person.':'Analysen avser '+fmt(r.people,0)+' personer.';
    let title,text;
    if(r.rows.every(x=>x.base===0)){
      title='Kontrollera hur mycket tid uppgifterna tar';
      text='Ni har angett noll timmar för uppgifterna. Kontrollera hur mycket tid ni lägger på '+a.short+' innan ni väljer en lösning. '+scope;
    }else if(r.candidates.length){
      title=a.base===null?'Mät först inom '+a.short:'Börja undersöka '+a.short;
      const duration=a.base===null?'Tidsåtgången behöver mätas för att kunna bedöma omfattningen.':'Ni har uppskattat '+exact(a.base)+' timmar per vecka inom det området.';
      const why=a.kind==='ready'?'Eftersom arbetet upprepas och uppgifterna redan finns digitalt är det en bra startpunkt.':'Vissa delar kan vara möjliga att förenkla. Börja med att välja en tydlig uppgift och kontrollera uppgifterna.';
      text=duration+' '+why+(r.candidates.length>1?' Därefter är '+r.candidates[1].short+' nästa område i prioriteringen.':'')+' '+scope;
    }else{
      const titles={missing:'Komplettera underlaget inom ',variant:'Avgränsa ',prepare:'Förbered underlagen för ',zero:'Kontrollera tidsuppskattningen för '};
      title=(titles[a.kind]||'Kartlägg ')+a.short;
      const duration=a.base===null?'Det saknas en uppskattad arbetsinsats.':'Den angivna arbetsinsatsen är '+exact(a.base)+' timmar per vecka.';
      const why={missing:'Mer information behövs för att kunna föreslå en lösning.',variant:'Arbetet varierar. Börja med att välja vilka steg ni kan förenkla.',prepare:'Samla först de uppgifter ni behöver i ett digitalt format.',zero:'Kontrollera hur mycket tid arbetet faktiskt tar.'};
      text=duration+' '+why[a.kind]+' '+scope;
    }
    if(missing.length&&missing.length<r.rows.length)text+=' Tidsunderlag saknas för '+missing.map(x=>x.short).join(', ')+'.';
    return {title,text,lead:a};
  }
  function calculate(){
    const scope=timeScope();
    const rows=chosen().map(assessArea).sort((a,b)=>b.priority-a.priority||(b.base??-1)-(a.base??-1));
    const candidates=rows.filter(r=>r.priority>0);
    const exampleAreas=candidates.filter(r=>r.base!==null&&r.base>0);
    const exampleBaseline=exampleAreas.reduce((sum,r)=>sum+r.base,0);
    const examplePercent=state.examplePercent;
    const exampleHours=exampleBaseline*examplePercent/100;
    const rate=timeValue(),weeks=state.weeks;
    return {...scope,rows,candidates,exampleAreas,exampleBaseline,examplePercent,exampleHours,exampleTouched:state.exampleTouched,rate,weeks,exampleYear:exampleHours*weeks,exampleValue:rate===null?null:exampleHours*weeks*rate};
  }
  // Avrundning sker vid presentationen, inte i beräkningskedjan.
  const showHours=(n,dec=1)=>n>0&&n<10**(-dec)?'under '+fmt(10**(-dec),dec):fmt(n,dec);
  const showMoney=n=>n>0&&n<1?'under 1':fmt(n>=10000?Math.round(n/1000)*1000:n>=100?Math.round(n/10)*10:Math.round(n),0);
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
      case 0:return question('Hur många arbetar med uppgifterna?','Ange hur många som arbetar med uppgifterna ni vill undersöka. Antalet används för att kontrollera tidsuppskattningen.',list('people',peopleOptions,state.people)+(state.people==='custom'?'<label class="fl-eff-custom">Antal personer <input type="number" min="1" max="100000" step="1" name="customPeople" value="'+esc(state.customPeople)+'" inputmode="numeric" required></label>':'')+'<p class="fl-eff-disclaimer">40 timmar per person och vecka används enbart som en heltidsreferens. Deltid, övertid och olika arbetstider kan påverka jämförelsen.</p>');
      case 1:return question('Vilka arbetsuppgifter tar tid?','Välj en eller flera typer av arbetsuppgifter.', '<div class="fl-eff-options">'+areas.map(a=>option('area',a.id,a.label,state.areas.includes(a.id),'checkbox')).join('')+'</div>');
      case 2:return question('Hur mycket manuell arbetstid lägger ni på dessa arbetsuppgifter varje vecka?','Summera den manuella arbetstiden för samtliga berörda medarbetare, per arbetsområde och vecka. Räkna inte samma arbetstid i flera områden.',chosen().map(a=>'<fieldset class="fl-eff-fieldset"><legend>'+esc(a.label)+'</legend>'+list('time-'+a.id,timeOptions,state.times[a.id],true)+(state.times[a.id]==='custom'?'<label class="fl-eff-custom">Timmar per vecka <input type="number" min="0" max="100000" step="any" name="custom-'+a.id+'" value="'+esc(state.custom[a.id]??'')+'" inputmode="decimal" required></label>':'')+'</fieldset>').join('')+'<div id="fl-eff-time-scope" aria-live="polite">'+scopeInfo(timeScope())+'</div>');
      case 3:return question('Gör ni uppgifterna på ungefär samma sätt varje gång?','Fundera på om ni brukar följa samma steg, använda liknande uppgifter och få samma typ av resultat.',list('pattern',patterns,state.pattern)+areaOverrides('pattern',patterns));
      case 4:return question('Finns uppgifterna ni behöver redan digitalt?','Tänk på till exempel order, dokument, fakturor och mejl. Finns uppgifterna på datorn eller framför allt på papper?',list('digital',digital,state.digital)+areaOverrides('digital',digital));
      case 5:return question('Vill ni se ett räkneexempel i kronor?','Frivilligt. Välj vad en arbetstimme kostar er, inklusive personalkostnader, och antal arbetsveckor. Ni får ett exempel på värdet av en möjlig tidsvinst, inte en säker besparing. Era val påverkar inte övriga resultat.',list('rate',[['350','350 kr/tim'],['500','500 kr/tim'],['700','700 kr/tim'],['custom','Egen timkostnad'],['unknown','Hoppa över kronor']],state.rate)+(state.rate==='custom'?'<label class="fl-eff-custom">Kr per timme <input type="number" min="0" max="100000" step="any" name="customRate" value="'+esc(state.customRate)+'" inputmode="decimal" required></label>':'')+'<div style="margin-top:18px"><label class="fl-eff-field">Arbetsveckor per år<select name="weeks" style="max-width:220px">'+[44,46,48,50,52].map(x=>'<option value="'+x+'" '+(state.weeks===x?'selected':'')+'>'+x+' veckor</option>').join('')+'</select></label></div>');
    }
  }
  function exampleText(r){
    const lines=[];
    // Ett oförändrat startläge ska inte tolkas som företagets eget antagande.
    if(!r.exampleAreas.length||!r.exampleTouched)return lines;
    lines.push('Besökarens eget hypotetiska räkneexempel (ingen bedömning av möjlig besparing):');
    lines.push('Om '+fmt(r.examplePercent,0)+' % av de '+fmt(r.exampleBaseline,2)+' angivna timmarna per vecka inom '+(r.exampleAreas.length===1?'ett intressant arbetsområde':r.exampleAreas.length+' intressanta arbetsområden')+' kunde frigöras, skulle det motsvara '+showHours(r.exampleHours,2)+' tim/vecka och '+showHours(r.exampleYear,1)+' tim/år vid '+r.weeks+' arbetsveckor.');
    if(r.rate!==null)lines.push('Vid '+fmt(r.rate,2)+' kr/tim i intern timkostnad: ca '+showMoney(r.exampleValue)+' kr i årligt tidsvärde, före eventuella kostnader.');
    lines.push('Procentsatsen är ett räkneantagande valt av besökaren, inte en prognos, målsättning eller validerad minskningsandel. Tidsvärde är inte en säker kostnadsbesparing.');
    return lines;
  }
  function exampleValues(r){
    return '<div class="fl-eff-example-values"><div><strong>'+esc(showHours(r.exampleHours,2))+'</strong><span>timmar per vecka i exemplet</span></div><div><strong>'+esc(showHours(r.exampleYear,1))+'</strong><span>timmar per år i exemplet</span></div>'+(r.rate!==null?'<div><strong>ca '+esc(showMoney(r.exampleValue))+' kr</strong><span>årligt tidsvärde i exemplet</span></div>':'')+'</div><p>Beräkning: '+esc(fmt(r.examplePercent,0))+' % × '+esc(fmt(r.exampleBaseline,2))+' tim/vecka × '+esc(fmt(r.weeks,0))+' arbetsveckor/år'+(r.rate!==null?' × '+esc(fmt(r.rate,2))+' kr/tim (intern timkostnad).':'.')+'</p>';
  }
  function exampleHtml(r){
    if(!r.exampleAreas.length)return '';
    return '<details class="fl-eff-method fl-eff-example"><summary>Utforska ett eget räkneexempel</summary><p>Välj själv hur stor del av de '+esc(fmt(r.exampleBaseline,2))+' timmar per vecka ni angett inom '+(r.exampleAreas.length===1?'ett intressant arbetsområde':r.exampleAreas.length+' intressanta arbetsområden')+' som ni vill testa att frigöra.</p><p><strong>Startläget 50 % är inte en rekommendation eller en bedömning.</strong> Reglaget är enbart till för att utforska olika hypotetiska tidsvinster.</p><div class="fl-eff-slider"><div class="fl-eff-slider-heading"><label for="fl-eff-example-percent">Antagen minskning av manuell arbetstid</label><output id="fl-eff-example-percent-value" for="fl-eff-example-percent">'+esc(fmt(r.examplePercent,0))+' %</output></div><input id="fl-eff-example-percent" name="examplePercent" type="range" min="0" max="100" step="1" value="'+r.examplePercent+'" aria-valuetext="'+r.examplePercent+' procent" aria-describedby="fl-eff-example-disclaimer"><div class="fl-eff-slider-scale" aria-hidden="true"><span>0 %</span><span>50 %</span><span>100 %</span></div></div><div id="fl-eff-example-result" aria-live="polite" aria-atomic="true">'+exampleValues(r)+'</div><p id="fl-eff-example-disclaimer">Detta är ett räkneexempel, inte en uppskattning av er faktiska potential. Eventuella kostnader har inte räknats av. Tidsvärde är inte samma sak som en faktisk kostnadsbesparing.</p></details>';
  }
  function updateExample(input){
    if(!lastResult||!lastResult.exampleAreas.length)return;
    const value=Number(input.value);
    if(!Number.isFinite(value)||value<0||value>100)return;
    state.examplePercent=Math.round(value);
    state.exampleTouched=true;
    const r=lastResult=calculate();
    input.setAttribute('aria-valuetext',r.examplePercent+' procent');
    const label=root.querySelector('#fl-eff-example-percent-value');
    const result=root.querySelector('#fl-eff-example-result');
    const preview=root.querySelector('.fl-eff-summary');
    if(label)label.textContent=fmt(r.examplePercent,0)+' %';
    if(result)result.innerHTML=exampleValues(r);
    if(preview)preview.textContent=summary(r);
  }
  function summary(r){
    const lead=overview(r);
    const lines=[
      'FUNKTIONLAB | EFFEKTIVISERINGSANALYS',
      'Första insikter utifrån företagets egna svar. Ingen verifierad besparingsprognos.',
      '',
      lead.title,lead.text,
      '',
      'OMFATTNING',
      'Berörda personer: '+(r.people===null?'Ej angivet':fmt(r.people,0)),
      'Sammanlagd angiven arbetstid: '+(r.known?fmt(r.total,2)+' tim/vecka':'Ej angiven')+' ('+r.known+' av '+r.rows.length+' områden)',
      'Områden att undersöka närmare: '+r.candidates.length+' av '+r.rows.length
    ];
    if(r.people!==null)lines.push((r.known?'Genomsnitt per person: '+fmt(r.perPerson,2)+' tim/vecka. ':'')+'Heltidsreferens: '+fmt(r.capacity,0)+' tim/vecka (40 tim/person).'+(r.exceeds?' Tidsuppskattningen överstiger referensen och har bekräftats av besökaren.':''));
    lines.push('','ARBETSMOMENT OCH FÖRUTSÄTTNINGAR');
    for(const a of r.rows){
      lines.push(a.label+' | '+a.status,
        'Angiven arbetstid: '+(a.base===null?'Ej angiven':exact(a.base)+' tim/vecka'),
        'Arbetsgång: '+lookup(patterns,a.pattern),
        'Digitala underlag: '+lookup(digital,a.digital),
        'Bedömning: '+a.reason,
        'Föreslagen undersökning: '+a.action,
        'Mätpunkt: '+a.metric);
      const flow=possibleFlow(a);
      lines.push('Möjligt automatiserat arbetsflöde: '+flow.note,
        ...flow.steps.map(([,title,detail],i)=>(i+1)+'. '+title+'. '+detail),'');
    }
    lines.push('RÄKNEFÖRUTSÄTTNINGAR',
      'Arbetsveckor: '+r.weeks+'; intern timkostnad: '+(r.rate===null?'Ej angiven':exact(r.rate)+' kr/tim')+'.');
    if(!r.exampleAreas.length)lines.push('Inget räkneexempel: tidsunderlag inom undersökningsbara arbetsområden saknas.');
    else if(!r.exampleTouched)lines.push('Inget eget antagande om minskad arbetstid har valts.');
    lines.push(...exampleText(r));
    lines.push('','AVGRÄNSNING','Fördjupad kartläggning och verifiering av faktisk arbetsinsats, system och kvalitetskrav behövs före beslut om en digital lösning.');
    return lines.join('\n');
  }
  const shortPattern={high:'Återkommande arbetsgång',mixed:'Delvis återkommande',low:'Individuell arbetsgång',unknown:'Arbetsgång okänd'};
  const shortDigital={high:'Digitala underlag',mixed:'Blandade underlag',low:'Främst analoga underlag',unknown:'Underlag okända'};
  // Illustrative examples only. This content is not used by the assessment or calculation.
  // Each step is [icon, heading, explanation]; all examples keep people in control.
  const flowExamples={
    admin:{
      digital:['inbox','Digital registrering kommer in','Uppgifter från ett formulär eller ett mejl.'],
      mixed:['inbox','Uppgifter kommer från flera håll','Mejl, register och anteckningar.'],
      analog:['file','Blanketter och muntliga uppgifter','Samla de registreringar som ska göras.'],
      unknown:['search','Hitta registreringsuppgifterna','Undersök vilka register och blanketter som används.'],
      structure:['list','Bestäm vilka fält som behövs','Skilj standardärenden från undantag.'],
      prepare:['edit','Gemensamt digitalt formulär','Medarbetaren för in och kontrollerar uppgifterna.'],
      automatic:['gear','Fält fylls i automatiskt','Kända uppgifter hämtas ur ett register.'],
      partial:['gear','Standardfält återanvänds','Ofullständiga ärenden markeras för kontroll.'],
      result:['document','Registreringsförslag tas fram','Färdiga fält och eventuella saknade värden visas.'],
      support:['list','Digital ärendeöversikt','Visa saknade uppgifter och ett förslag på nästa steg.'],
      review:['person','Ansvarig kontrollerar','Rätta vid behov och godkänn registreringen.']
    },
    ekonomi:{
      digital:['inbox','Faktura kommer in','Via e-post eller som e-faktura.'],
      mixed:['inbox','Fakturor och kvitton kommer in','Från e-post, ekonomiprogram och papper.'],
      analog:['file','Pappersfakturor och kvitton','Samla periodens ekonomiska underlag.'],
      unknown:['search','Hitta fakturaunderlagen','Undersök mottagningssätt, format och behörigheter.'],
      structure:['list','Skilj olika fakturatyper åt','Definiera vilka uppgifter och kontroller som behövs.'],
      prepare:['edit','Underlagen blir digitala','Läs in eller registrera fakturorna och verifiera uppgifterna.'],
      automatic:['gear','Fakturauppgifter läses av automatiskt','Leverantör, belopp, datum och referens identifieras.'],
      partial:['gear','Vanliga fakturor läses av','Osäkra värden och avvikande fakturor markeras.'],
      result:['document','Konteringsförslag tas fram','Förslag utifrån kontoplan och kända konteringsregler.'],
      support:['list','Kontrollista för fakturor','Visa fakturauppgifter, saknade referenser och möjliga avvikelser.'],
      review:['person','Ansvarig granskar och godkänner','Kontrollera konto, moms och belopp före bokföring.']
    },
    offert:{
      digital:['inbox','Kundförfrågan kommer in','Kundens val, mängder och önskemål finns digitalt.'],
      mixed:['inbox','Förfrågningar kommer från flera håll','Webbformulär, mejl och telefonsamtal.'],
      analog:['file','Kundens behov tas emot','Samtal, mått på papper och egna anteckningar.'],
      unknown:['search','Hitta offertunderlagen','Undersök var kundkrav, priser och mått sparas.'],
      structure:['list','Avgränsa ett vanligt uppdrag','Bestäm vilka mått, tillval och villkor som behövs.'],
      prepare:['edit','En gemensam digital förfrågan','Medarbetaren samlar mått, kundval och priser.'],
      automatic:['gear','Pris beräknas automatiskt','Mängder och tillval räknas enligt aktuella prislistor.'],
      partial:['gear','Standarddelar beräknas','Specialpriser och avvikande krav lämnas till säljaren.'],
      result:['document','Offertunderlag sätts ihop','Omfattning och beräknade priser fylls i offertmallen.'],
      support:['list','Offertchecklista och prisstöd','Visa vad som saknas och ge säljaren en samlad prisbild.'],
      review:['person','Säljaren granskar offerten','Kontrollera omfattning, priser och villkor före utskick.']
    },
    dokument:{
      digital:['file','Rapportunderlag finns i filer','Exempelvis veckans verksamhetsdata.'],
      mixed:['inbox','Rapportuppgifter samlas in','Från filer, anteckningar och manuella listor.'],
      analog:['file','Anteckningar och pappersbilagor','Samla uppgifter för en återkommande rapport.'],
      unknown:['search','Hitta rapportens källor','Undersök vilka filer, versioner och mått som används.'],
      structure:['list','Enas om rapportens innehåll','Skilj fasta tabeller från egna bedömningar.'],
      prepare:['edit','Underlag samlas i en mall','Medarbetaren för in värden, datum och källor.'],
      automatic:['gear','Rapportdata bearbetas automatiskt','Fasta nyckeltal beräknas från kontrollerade källor.'],
      partial:['gear','Återkommande tabeller fylls i','Standardvärden beräknas; avvikelser markeras.'],
      result:['document','Rapportutkast sammanställs','Tabeller och källhänvisningar placeras i en rapportmall.'],
      support:['list','Digital rapportstruktur','Visa saknade avsnitt och vilka källor som behöver kontrolleras.'],
      review:['person','Ansvarig faktagranskar','Gör bedömningar, kontrollera källor och godkänn rapporten.']
    },
    kund:{
      digital:['inbox','Kundfråga kommer in','En fråga via mejl eller webbformulär.'],
      mixed:['inbox','Kundärenden från olika kanaler','Mejl, samtal och webbformulär.'],
      analog:['file','Frågor och muntliga besked','Samla vanliga ärenden från kundkontakterna.'],
      unknown:['search','Hitta gemensamma kunduppgifter','Undersök var svar, villkor och tidigare ärenden finns.'],
      structure:['list','Skilj olika typer av frågor åt','Avgränsa standardsvar och frågor som kräver omdöme.'],
      prepare:['edit','En digital kunskapslista','Medarbetaren skriver in och faktagranskar svaren.'],
      automatic:['gear','Rätt ärendeunderlag hämtas','Vanliga frågor kopplas till godkänd information.'],
      partial:['gear','Vanliga frågor sorteras','Känsliga och oklara ärenden lämnas till medarbetaren.'],
      result:['document','Svarsförslag tas fram','Ett utkast baserat på godkänd information, källan visas.'],
      support:['list','Sökbart kundstöd','Visa relevanta besked och vem som ansvarar för ärendet.'],
      review:['person','Medarbetaren granskar svaret','Kontrollera att det passar kunden innan det skickas.']
    },
    planering:{
      digital:['inbox','Arbetsuppgifter och tider finns digitalt','En arbetslista eller gemensam kalender.'],
      mixed:['inbox','Planeringsbesked samlas in','Kalendrar, mejl och muntliga avstämningar.'],
      analog:['file','Pappersscheman och muntliga besked','Samla uppdrag, resurser och önskade tider.'],
      unknown:['search','Hitta planeringsunderlaget','Undersök var tider, ansvar och ändringar dokumenteras.'],
      structure:['list','Sortera behov och beroenden','Bestäm vilka uppgifter varje planering behöver innehålla.'],
      prepare:['edit','En gemensam digital arbetslista','Medarbetaren för in uppdrag, ansvarig, tid och status.'],
      automatic:['gear','Tider och uppgifter kontrolleras','Regler kontrollerar förfallna ärenden och tidskrockar.'],
      partial:['gear','Fasta avstämningar förbereds','Återkommande uppgifter markeras; konflikter lämnas öppna.'],
      result:['document','Planeringsöversikt tas fram','Visa försenade uppgifter och förslag på påminnelser.'],
      support:['list','Digital överblick över uppdragen','Visa tillgänglighet, krockar och vad som behöver följas upp.'],
      review:['person','Ansvarig beslutar om planeringen','Fördela resurser och godkänn eventuella ändringar.']
    },
    analys:{
      digital:['file','Mätvärden och verksamhetsdata finns i filer','Data från register eller regelbundna exporter.'],
      mixed:['inbox','Värden från flera datakällor','Filer, system och manuella listor.'],
      analog:['file','Manuella mätningar och listor','Samla de värden ni vill kunna följa upp.'],
      unknown:['search','Hitta uppföljningens källor','Undersök vilka mått, perioder och enheter som används.'],
      structure:['list','Definiera ett återkommande mått','Enas om måttenhet, tidsperiod och jämförelse.'],
      prepare:['edit','En gemensam digital datamall','Medarbetaren registrerar värden och kontrollerar källorna.'],
      automatic:['gear','Nyckeltal beräknas automatiskt','Kontrollerade värden jämförs med rätt period.'],
      partial:['gear','Fasta jämförelser beräknas','Oväntade värden markeras för utredning.'],
      result:['document','Diagram och avvikelser visas','Sammanställ resultatet med spårbara datakällor.'],
      support:['list','Digitalt analysunderlag','Samla jämförbara värden och markera vad som behöver kontrolleras.'],
      review:['person','Ansvarig bedömer resultatet','Kontrollera avvikelser och besluta om eventuella åtgärder.']
    },
    annat:{
      digital:['inbox','Digitalt underlag kommer in','Uppgifter för en återkommande uppgift finns tillgängliga.'],
      mixed:['inbox','Underlag från flera håll','Digitala uppgifter, papper och muntliga besked.'],
      analog:['file','Manuella underlag samlas in','Ta fram ett vanligt exempel på uppgiften.'],
      unknown:['search','Hitta uppgiftens underlag','Undersök vad som krävs för ett färdigt resultat.'],
      structure:['list','Beskriv en konkret arbetsuppgift','Skilj upprepade moment från individuella beslut.'],
      prepare:['edit','En enkel digital mall','Medarbetaren för in och kontrollerar nödvändiga uppgifter.'],
      automatic:['gear','Ett upprepat moment utförs','Funktionen följer överenskomna regler.'],
      partial:['gear','Standardmoment förbereds','Specialfall och saknade uppgifter lämnas till ansvarig.'],
      result:['document','Ett underlag tas fram','Resultatet sammanställs enligt en överenskommen mall.'],
      support:['list','Digital checklista','Visa nästa steg och vad som behöver kompletteras.'],
      review:['person','Ansvarig kontrollerar resultatet','Bedöm underlaget innan nästa åtgärd.']
    }
  };
  const flowIcons={
    inbox:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
    file:'<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zM13 3v7h7M8 14h8m-8 3h6"/>',
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    list:'<path d="m4 6 2 2 3-4m3 3h8M4 13l2 2 3-4m3 3h8m-8 6h8"/>',
    edit:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 8h10M7 12h10M7 16h6"/>',
    gear:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/><circle cx="12" cy="12" r="8"/>',
    document:'<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zM13 3v7h7m-12 5 2 2 4-4"/>',
    person:'<circle cx="10" cy="7" r="3"/><path d="M4 20v-3a6 6 0 0 1 11-3m1 3 2 2 4-5"/>'
  };
  // Reuse the qualitative result and the exact per-area answers; never change priority.
  function possibleFlow(a){
    const sample=flowExamples[a.id];
    const input=sample[{high:'digital',mixed:'mixed',low:'analog',unknown:'unknown'}[a.digital]];
    const validate=['person','Ansvarig kontrollerar underlaget','Kontrollera att uppgifter och rutiner stämmer innan en lösning provas.'];
    const decide=['person','Ansvarig väljer nästa steg','Bedöm om och vilken digital funktion som är motiverad.'];
    if(a.kind==='zero'){
      return {mode:'map',note:'Ingen manuell tid angiven. Kontrollera behovet innan något utvecklas.',steps:[input,sample.structure,['list','Kartlägg den manuella insatsen','Mät hur ofta momentet görs och hur lång tid det tar.'],decide]};
    }
    if(a.kind==='missing'){
      return {mode:'map',note:'Första steg: komplettera de uppgifter som saknas innan en lösning väljs.',steps:[input,sample.structure,a.digital==='low'||a.digital==='mixed'?sample.prepare:['search','Kontrollera underlagens kvalitet',a.digital==='unknown'?'Ta reda på om uppgifterna är digitala, tillgängliga och användbara.':'Kontrollera att rätt digitala uppgifter är tillgängliga och korrekta.'],decide]};
    }
    if(a.digital==='low'){
      return {mode:'prepare',note:a.pattern==='low'?'Första steg: strukturera det varierande arbetet och digitalisera underlagen.':'Första steg: digitalisera och kvalitetssäkra underlagen.',steps:[input,sample.structure,sample.prepare,validate]};
    }
    if(a.pattern==='low'){
      return {mode:'support',note:'Första steg: skapa digitalt stöd. Ansvarig behåller de individuella besluten.',steps:[input,a.digital==='mixed'?sample.prepare:sample.structure,sample.support,sample.review]};
    }
    if(a.digital==='mixed'){
      return {mode:'partial',note:a.pattern==='mixed'?'Samla underlagen digitalt först. Automatisera sedan endast de återkommande delarna.':'Samla underlagen digitalt först, så att den återkommande rutinen kan förenklas.',steps:[input,sample.prepare,sample.result,sample.review]};
    }
    if(a.pattern==='mixed'){
      return {mode:'partial',note:'Exempel för återkommande arbetsmoment. Undantag hanteras manuellt.',steps:[input,sample.partial,sample.result,sample.review]};
    }
    return {mode:'automated',note:'Exempel på en återkommande uppgift med digitala underlag.',steps:[input,sample.automatic,sample.result,sample.review]};
  }
  function workflowHtml(a){
    const flow=possibleFlow(a);
    const id='fl-eff-process-'+a.id;
    return '<section class="fl-eff-process" data-flow-area="'+esc(a.id)+'" data-flow-mode="'+esc(flow.mode)+'" aria-labelledby="'+id+'">'+
      '<h6 id="'+id+'">Möjligt automatiserat arbetsflöde</h6><p class="fl-eff-process-note">'+esc(flow.note)+'</p>'+
      '<ol class="fl-eff-process-steps">'+flow.steps.map(([icon,title,detail])=>
        '<li class="fl-eff-process-step" data-flow-step="'+icon+'"><span class="fl-eff-process-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+flowIcons[icon]+'</svg></span><div><strong>'+esc(title)+'</strong><span>'+esc(detail)+'</span></div></li>'
      ).join('')+'</ol></section>';
  }
  function itemHtml(a,r,i){
    const time=a.base===null?'Tid ej angiven':exact(a.base)+' tim/v';
    const share=a.base===null||r.total<=0?null:Math.max(0,Math.min(100,a.base/r.total*100));
    const chart=share===null?'':'<div class="fl-eff-time-track" role="img" aria-label="'+esc(fmt(share,1))+' procent av sammanlagd angiven arbetstid"><i style="width:'+share+'%"></i></div>';
    return '<article class="fl-eff-result-item fl-eff-result-'+esc(a.kind)+'">'+
      '<header><div class="fl-eff-result-heading"><span class="fl-eff-item-status '+(a.priority>0?'ready':'pending')+'">'+esc(a.status)+'</span><h5>'+esc(a.label)+'</h5></div><div class="fl-eff-item-time">'+esc(time)+chart+'</div></header>'+
      '<div class="fl-eff-result-context"><span>'+esc(shortPattern[a.pattern])+'</span><span>'+esc(shortDigital[a.digital])+'</span></div>'+
      '<p class="fl-eff-area-reason">'+esc(a.reason)+'</p>'+
      '<div class="fl-eff-action-block"><strong>Att undersöka</strong><p>'+esc(a.action)+'</p></div>'+
      workflowHtml(a)+
      '<div class="fl-eff-measure"><strong>Så kan ni mäta nyttan</strong><p>'+esc(a.metric)+'</p></div></article>';
  }
  function resultHtml(r){
    const lead=overview(r);
    const scopeCaption=(r.people!==null?fmt(r.people,0)+' '+(r.people===1?'person omfattas. ':'personer omfattas. ')+(r.known?'Ca '+fmt(r.perPerson,2)+' tim/person och vecka i genomsnitt. ':''):'Antal personer saknas. ')+r.known+' av '+r.rows.length+' områden har tidsunderlag.';
    const scopeAlert=r.exceeds?'<div class="fl-eff-scope-warning"><strong>Kontrollera omfattningen före beslut</strong><p>Ni har bekräftat den angivna tiden, som överstiger heltidsreferensen på '+esc(fmt(r.capacity,0))+' timmar per vecka. Verifiera den innan underlaget används.</p></div>':r.near?'<p class="fl-eff-note">Angiven tid utgör en stor del av gruppens heltidsreferens. Undvik att räkna samma arbetsmoment flera gånger.</p>':'';
    const example=exampleHtml(r)||'<div class="fl-eff-example-empty"><h4>Räkneexempel</h4><p>Ange hur många timmar ni använder för arbetet för att kunna se ett räkneexempel.</p></div>';
    const time=r.known?esc(showHours(r.total,2))+' <span class="fl-eff-unit">tim/v</span>':'Ej angiven';
    const method='<details class="fl-eff-method"><summary>Så har bedömningen gjorts</summary><p>Resultatet bygger på era svar om arbetsgång, digitala underlag och tidsåtgång. Återkommande arbete med digitala underlag prioriteras för vidare undersökning; varierande arbete och bristfälliga underlag kräver andra förberedelser. Vid lika kvalitativ prioritet sorteras områden efter angiven tid. Noll angiven tid prioriteras inte. Uppskattningarna fastställer inte genomförbarhet eller besparing.</p><p>Valda räkneförutsättningar: '+esc(r.weeks)+' arbetsveckor per år och '+(r.rate===null?'ingen angiven timkostnad':esc(exact(r.rate))+' kr/tim')+'. Verifiera verkliga arbetsmoment och kvalitetskrav innan en lösning tas fram.</p></details>';
    return '<div class="fl-eff-result">'+
      '<div class="fl-eff-report-heading"><div><span class="fl-eff-report-kicker">ER ANALYS</span><h3 id="fl-eff-question" class="fl-eff-question" tabindex="-1">Era första förslag på effektivisering</h3><p class="fl-eff-help">Förslagen utgår från era svar. Hur mycket tid och pengar ni kan spara behöver undersökas närmare.</p></div><button type="button" class="fl-eff-button fl-eff-download" data-eff-action="download">Spara underlag (.txt) ↓</button></div>'+
      '<div class="fl-eff-report-overview"><div class="fl-eff-insight"><span class="fl-eff-insight-label">Börja här</span><h4>'+esc(lead.title)+'</h4><p>'+esc(lead.text)+'</p></div>'+
      '<div class="fl-eff-metrics"><div class="fl-eff-metric"><span>Angiven manuell arbetstid</span><strong>'+time+'</strong><small>Sammanlagt för valda områden</small></div><div class="fl-eff-metric"><span>Områden att undersöka närmare</span><strong>'+r.candidates.length+' <span class="fl-eff-unit">av '+r.rows.length+'</span></strong><small>Utifrån arbetsgång och underlag</small></div></div></div>'+
      '<p class="fl-eff-scope-caption">'+esc(scopeCaption)+'</p>'+scopeAlert+
      '<section class="fl-eff-result-areas"><div class="fl-eff-area-section-head"><h4>Förslag för era arbetsuppgifter</h4><p>Se vad ni kan undersöka och hur ni kan följa upp nyttan.'+(r.total>0?' Staplarna visar andelar av den angivna arbetstiden, inte möjliga besparingar.':'')+'</p></div><div class="fl-eff-result-list">'+r.rows.map((a,i)=>itemHtml(a,r,i)).join('')+'</div></section>'+
      example+method+
      '<div class="fl-eff-contact"><h3>Vill ni ha hjälp att förenkla arbetet?</h3><p>Skicka era svar om ni vill ha hjälp att bedöma vad som kan förenklas. Prisförslaget anpassas efter arbetets omfattning.</p><button class="fl-eff-button primary" type="button" data-eff-action="contact">Skicka förfrågan</button><div id="fl-eff-contact-form-wrap" hidden></div></div>'+
      '<div class="fl-eff-actions fl-eff-result-actions"><button type="button" class="fl-eff-button" data-eff-action="back">← Ändra svar</button><button type="button" class="fl-eff-button fl-eff-reset" data-eff-action="reset">Starta om analysen</button></div></div>';
  }
  function journey(){
    return '<aside class="fl-eff-journey" aria-label="Analysens frågor"><div class="fl-eff-journey-heading"><strong>Era frågor</strong></div><ol>'+
      titles.map((title,i)=>{
        const inner='<span class="fl-eff-step-number">'+(i<state.step?'✓':i+1)+'</span><span>'+esc(title)+'</span>';
        return '<li class="'+(i===state.step?'active':i<state.step?'done':'upcoming')+'" '+(i===state.step?'aria-current="step"':'')+'>'+(i<state.step?'<button type="button" data-eff-action="goto" data-step="'+i+'">'+inner+'</button>':'<div>'+inner+'</div>')+'</li>';
      }).join('')+'</ol></aside>';
  }
  function render(focus=false){
    const isResult=state.step>=titles.length;
    const earlyInquiry=document.getElementById('fl-eff-early-inquiry');
    if(earlyInquiry)earlyInquiry.hidden=isResult;
    const analysisHeading='<header class="fl-eff-analysis-heading"><h3 id="fl-eff-analysis-title">Kostnadsfri självanalys</h3>'+(!isResult?'<p>Kartlägg era arbetsuppgifter, få nya insikter och upptäck vad som kan förenklas med digitala lösningar.</p>':'')+'</header>';
    root.innerHTML=analysisHeading+(!isResult?'<div class="fl-eff-wizard">'+journey()+'<div class="fl-eff-panel fl-eff-question-panel">'+progress()+'<form id="fl-eff-question-form">'+contents()+'<p class="fl-eff-error" role="alert" hidden></p><div class="fl-eff-actions">'+(state.step?'<button type="button" class="fl-eff-button" data-eff-action="back">← Tillbaka</button>':'<span></span>')+'<button type="submit" class="fl-eff-button primary">'+(state.step===titles.length-1?'Visa resultatet':'Nästa fråga')+' →</button></div></form></div></div>':'<div class="fl-eff-panel fl-eff-report-panel">'+resultHtml(lastResult=calculate())+'</div>');
    if(focus){
      const heading=root.querySelector('#fl-eff-question');
      heading?.focus({preventScroll:true});
      const rect=root.getBoundingClientRect();
      if(rect.top<96||rect.top>innerHeight*.65)root.scrollIntoView({block:'start',behavior:'auto'});
    }
  }
  function downloadReport(){
    if(!lastResult)return;
    const file=new Blob([summary(lastResult)],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(file),link=document.createElement('a');
    link.href=url;link.download='FunktionLab-effektiviseringsanalys.txt';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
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
    // Ett tidigare räkneantagande ska inte följa med om analysförutsättningarna ändras.
    if(name==='people'||name==='area'||name.startsWith('time-')||name==='pattern'||name==='digital'||name.startsWith('patternArea-')||name.startsWith('digitalArea-')||name==='rate'||name==='weeks'){state.exampleTouched=false;state.examplePercent=50;}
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
    if(name==='examplePercent'){updateExample(f);return;}
    if(name.startsWith('custom-')||name==='customPeople'||name==='customRate'){state.exampleTouched=false;state.examplePercent=50;}
    if(name.startsWith('custom-')){state.custom[name.slice(7)]=f.value;state.timeConfirmed=false;updateScope();}
    else if(name==='customPeople'){state.customPeople=f.value;state.timeConfirmed=false;}
    else if(name==='customRate')state.customRate=f.value;
  });
  root.addEventListener('click',e=>{
    const b=e.target.closest('[data-eff-action]');if(!b)return;
    const action=b.dataset.effAction;
    if(action==='back'){state.step=Math.max(0,state.step-1);render(true);}
    else if(action==='goto'){const step=Number(b.dataset.step);if(Number.isInteger(step)&&step>=0&&step<state.step&&step<titles.length){state.step=step;render(true);}}
    else if(action==='download'){downloadReport();}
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
    const existing=document.getElementById('fl-contact-config')?.content.querySelector('form');
    const key=existing?.querySelector('[name=access_key]')?.value;
    if(!key||!existing.action){status.textContent='Kontaktformuläret är tillfälligt otillgängligt.';return;}
    const source=new FormData(form),payload=new FormData();
    for(const k of ['name','email','company','botcheck'])payload.set(k,source.get(k)||'');
    payload.set('access_key',key);
    payload.set('subject','Självanalys från FunktionLab');
    payload.set('message','Företag: '+source.get('company')+'\n\n'+summary(lastResult)+'\n\nMeddelande: '+(source.get('comment')||''));
    send.disabled=true;status.textContent='Skickar analysunderlaget…';
    try{
      const response=await fetch(existing.action,{method:'POST',body:payload,headers:{Accept:'application/json'}});
      const json=await response.json();if(!response.ok||json.success!==true&&json.success!=='true')throw Error('Leveransen kunde inte bekräftas.');
      form.replaceChildren();const message=document.createElement('p');message.setAttribute('role','status');message.textContent='Tack! Ert analysunderlag har skickats till FunktionLab. FunktionLab återkommer via mejl.';form.append(message);
    }catch{status.textContent='Underlaget kunde inte skickas. Era svar finns kvar; försök igen.';send.disabled=false;}
  });
  render();
})();

// Independently scoped simulation. No integration, network calls or real customer data.
(() => {
  'use strict';
  const demo = document.getElementById('fl-workflow-demo');
  if (!demo) return;
  const get = name => document.getElementById('fl-workflow-' + name);
  const icons = {
    quote:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
    report:'<path d="M5 20V4m0 16h15M9 16v-4m4 4V8m4 8V5"/>'
  };
  const flow = [
    {key:'quote',title:'Försäljning',jobs:[
      {input:'Offertförfrågan',source:'Kontorsstädning via webbformulär',steps:['Samlar kundens behov','Beräknar pris och skapar offert'],output:'Offertförslag',check:'Pris och villkor granskas',detail:'Omfattning, pris och villkor',durations:[2500,3200,2300]}]},
    {key:'report',title:'Rapportering',jobs:[
      {input:'Veckans verksamhetsdata',source:'Digitalt dataunderlag',steps:['Beräknar nyckeltal','Sammanställer rapport'],output:'Veckorapport',check:'Nyckeltal och avvikelser granskas',detail:'Nyckeltal och avvikelser',durations:[2600,2900,2300]}]}
  ];
  const clamp = n => Math.max(0,Math.min(1,n));
  const acceptMs = 1200, deliverMs = 1000, handoffMs = 2000;
  const total = flow.reduce((sum,lane)=>sum+lane.jobs.length,0);
  // Schedule each job after the previous result has been shown long enough to read.
  let length = 0, nextStart = 200;
  flow.forEach(lane=>{
    lane.jobs.forEach(job=>{
      job.start = nextStart;
      job.processAt = nextStart+acceptMs;
      job.reviewAt = job.processAt+job.durations[0]+job.durations[1];
      job.deliverAt = job.reviewAt+job.durations[2];
      job.end = job.deliverAt+deliverMs;
      length = job.end;
      nextStart = job.end+handoffMs;
    });
  });
  const htmlIcon = key=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[key]+'</svg>';
  const jobHtml = (job,i) => '<div class="fl-workflow-queue-item" data-job="'+i+'" data-state="waiting"><i aria-hidden="true"></i><div><strong>'+job.input+'</strong><small>'+job.source+'</small></div><span data-queue-status>Väntar</span></div>';
  const outputHtml = (job,i) => '<div class="fl-workflow-result" data-result="'+i+'" data-state="waiting"><i aria-hidden="true">✓</i><div><strong>'+job.output+'</strong><small data-result-status>Inväntar bearbetning</small></div></div>';
  get('lanes').innerHTML = flow.map((lane,index)=>'<div class="fl-workflow-lane" data-lane="'+lane.key+'">'+
    '<div class="fl-workflow-queue"><div class="fl-workflow-lane-title"><span class="fl-workflow-icon">'+htmlIcon(lane.key)+'</span><strong>Arbetsuppgift '+(index+1)+': '+lane.title+'</strong></div>'+lane.jobs.map(jobHtml).join('')+'</div>'+
    '<div class="fl-workflow-link" data-link="input" data-state="waiting" aria-hidden="true"><i></i></div>'+
    '<div class="fl-workflow-worker" data-state="waiting"><div class="fl-workflow-worker-head"><div class="fl-workflow-ring" aria-hidden="true"><span data-ring-value>0%</span></div><div class="fl-workflow-worker-info"><strong data-active-job>Redo att ta emot</strong><small data-worker-status>Digitalt arbetsflöde</small></div><span class="fl-workflow-worker-state" data-worker-chip>Väntar</span></div>'+
    '<div class="fl-workflow-tasks">'+[0,1].map((n)=>'<div class="fl-workflow-task" data-task="'+n+'" data-state="waiting"><div><span class="fl-workflow-task-mark" aria-hidden="true"></span><span data-task-label>'+lane.jobs[0].steps[n]+'</span></div><div class="fl-workflow-task-track" aria-hidden="true"><i></i></div></div>').join('')+'</div></div>'+
    '<div class="fl-workflow-link" data-link="output" data-state="waiting" aria-hidden="true"><i></i></div>'+
    '<div class="fl-workflow-results"><div class="fl-workflow-lane-title fl-workflow-review-title"><span class="fl-workflow-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="7" r="3"/><path d="M4 20v-3a6 6 0 0 1 11-3m1 3 2 2 4-5"/></svg></span><strong>Granskning och resultat</strong></div>'+lane.jobs.map(outputHtml).join('')+'</div></div>').join('');
  const lanes = flow.map(lane=>{
    const row=demo.querySelector('[data-lane="'+lane.key+'"]');
    const find=selector=>row.querySelector(selector);
    return {...lane, row, worker:find('.fl-workflow-worker'),ring:find('.fl-workflow-ring'),ringValue:find('[data-ring-value]'),
      activeJob:find('[data-active-job]'),workerStatus:find('[data-worker-status]'),chip:find('[data-worker-chip]'),
      inputLink:find('[data-link="input"]'),outputLink:find('[data-link="output"]'),
      queue:lane.jobs.map((_,i)=>({el:find('[data-job="'+i+'"]'),status:find('[data-job="'+i+'"] [data-queue-status]')})),
      results:lane.jobs.map((_,i)=>({el:find('[data-result="'+i+'"]'),status:find('[data-result="'+i+'"] [data-result-status]')})),
      tasks:[0,1].map(i=>({el:find('[data-task="'+i+'"]'),label:find('[data-task="'+i+'"] [data-task-label]'),bar:find('[data-task="'+i+'"] .fl-workflow-task-track i')}))};
  });
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const play=get('play'),reset=get('reset'),progress=get('progress');
  let elapsed=0, playing=false, timer=null, last=0;
  function setText(el,text){if(el.textContent!==text)el.textContent=text;}
  function setState(el,state){if(el.dataset.state!==state)el.dataset.state=state;}
  function stateAt(job,t){
    if(t<job.start)return 'waiting';
    if(t<job.processAt)return 'receiving';
    if(t<job.reviewAt)return 'processing';
    if(t<job.deliverAt)return 'review';
    if(t<job.end)return 'delivering';
    return 'done';
  }
  function stopTimer(){if(timer!==null)clearInterval(timer);timer=null;}
  function render(){
    let completed=0, activeTitle='';
    lanes.forEach(lane=>{
      const phases=lane.jobs.map(job=>stateAt(job,elapsed));
      const current=phases.findIndex(state=>state!=='waiting'&&state!=='done');
      const allDone=phases.every(state=>state==='done');
      if(current>=0)activeTitle=lane.title;
      lane.jobs.forEach((job,i)=>{
        const phase=phases[i];
        if(phase==='done')completed++;
        const queue=lane.queue[i],result=lane.results[i];
        setState(queue.el,phase==='waiting'?'waiting':phase==='done'?'done':'active');
        setText(queue.status,phase==='waiting'?'Väntar':phase==='done'?'Klar':'Pågår');
        const resultState=phase==='review'?'review':phase==='delivering'?'delivering':phase==='done'?'done':'waiting';
        setState(result.el,resultState);
        setText(result.status,phase==='review'?job.check:phase==='delivering'?'Färdigställs':phase==='done'?job.detail+' · Granskat och klart':'Inväntar bearbetning');
      });
      const idx=current>=0?current:allDone?lane.jobs.length-1:phases.findIndex(state=>state==='waiting');
      const job=lane.jobs[idx],phase=phases[idx];
      setState(lane.worker,phase);
      setState(lane.inputLink,phase==='receiving'?'active':phase==='waiting'?'waiting':'done');
      setState(lane.outputLink,phase==='review'||phase==='delivering'?'active':phase==='done'?'done':'waiting');
      setText(lane.activeJob,allDone?'Underlaget är klart':phase==='waiting'?'Redo att ta emot':job.input);
      setText(lane.workerStatus,phase==='receiving'?'Tar emot underlaget':phase==='processing'?'Utför arbetsmoment automatiskt':phase==='review'?'Ansvarig granskar underlaget':phase==='delivering'?'Sammanställer granskat underlag':phase==='done'?'Arbetsflödet slutfört':'Digitalt arbetsflöde');
      setText(lane.chip,phase==='waiting'?'Väntar':phase==='receiving'?'Tar emot':phase==='processing'?'Bearbetar':phase==='review'?'Kontroll':phase==='delivering'?'Levererar':'Klart');
      let progressSum=0;
      lane.tasks.forEach((task,i)=>{
        const stepStart=job.processAt+(i===0?0:job.durations[0]);
        const value=clamp((elapsed-stepStart)/job.durations[i]);
        progressSum+=value;
        setText(task.label,job.steps[i]);
        setState(task.el,value===1?'done':phase==='processing'&&elapsed>=stepStart?'active':'waiting');
        task.bar.style.width=(value*100).toFixed(1)+'%';
      });
      const pct=Math.round(progressSum*50);
      lane.ring.style.setProperty('--fl-worker-progress',pct+'%');
      setText(lane.ringValue,pct+'%');
    });
    setText(get('count'),completed+' av '+total+' klara');
    progress.style.width=(completed/total*100)+'%';
    progress.parentElement.setAttribute('aria-valuenow',String(completed));
    demo.dataset.playing=String(playing);
    setText(get('state'),elapsed>=length?'Båda underlagen klara':playing?(activeTitle?activeTitle+' pågår':completed===1?'Försäljning klar · rapportering väntar':'Demonstrationen startar'):elapsed>0?'Demonstration pausad':'Redo att starta');
    setText(play,elapsed>=length?'Spela igen ↻':playing?'Pausa ‖':elapsed>0?'Fortsätt ▶':'Starta demonstrationen ▶');
  }
  function updateTime(){const now=performance.now();elapsed=Math.min(length,elapsed+Math.max(0,now-last));last=now;}
  function tick(){if(!playing)return;updateTime();if(elapsed>=length){playing=false;stopTimer();}render();}
  function start(){
    if(playing)return;
    if(elapsed>=length)elapsed=0;
    if(reduced.matches){elapsed=length;render();return;}
    playing=true;last=performance.now();render();timer=setInterval(tick,85);
  }
  function pause(){if(playing)updateTime();playing=false;stopTimer();render();}
  play.addEventListener('click',()=>{if(playing)pause();else start();});
  reset.addEventListener('click',()=>{playing=false;stopTimer();elapsed=0;render();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing){pause();}});
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(!entries[0].isIntersecting&&playing)pause();
    },{threshold:0.22});
    observer.observe(demo);
  }
  if(reduced.addEventListener)reduced.addEventListener('change',()=>{if(reduced.matches&&playing){stopTimer();playing=false;elapsed=length;render();}});
  render();
  demo.hidden=false;
})();
