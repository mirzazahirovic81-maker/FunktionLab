(() => {
  'use strict';
  const root = document.getElementById('fl-eff-app');
  if (!root) return;
  // Varje område har ett eget bedömningsspråk och konkreta förslag till mätning.
  const areas = [
    {
      id:'admin',label:'Administration och registrering',short:'administration och registrering',
      patternText:{
        high:'Likartade registreringar gör det rimligt att undersöka om fält och kontroller kan standardiseras.',
        mixed:'Skilj de återkommande registreringsstegen från ärenden som behöver särskild hantering.',
        low:'När administrativa ärenden skiljer sig mycket från varandra är vägledning mer relevant än helautomatisering.',
        unknown:'Det är ännu oklart vilka administrativa moment som följer en gemensam rutin.'
      },
      digitalText:{
        high:'Digitala register och filer kan användas som utgångspunkt, förutsatt att fält och behörigheter kan hanteras.',
        mixed:'Informationen behöver samlas från både digitala och manuella källor innan dubbelregistrering kan bedömas.',
        low:'Pappersblanketter och muntliga uppgifter gör ett enhetligt registreringsunderlag till första uppgiften.',
        unknown:'Inventera vilka register, blanketter och system som informationen faktiskt finns i.'
      },
      pilot:'Testa förifyllnad och överföring av återkommande uppgifter mellan två befintliga system eller mallar.',
      split:'Välj en typ av standardärende och avgränsa ifyllnad, dubblettkontroll och manuell avvikelsehantering.',
      bridge:'Samla de obligatoriska fälten i en digital inmatningsmall; behåll en tydlig väg för undantag.',
      paper:'Ersätt en ofta använd manuell blankett med ett strukturerat digitalt formulär.',
      review:'Pröva en checklista som vägleder handläggaren och föreslår nästa steg utan att fatta beslut åt personen.',
      map:'Följ ett vanligt ärende från inkommande uppgift till registrering och notera var informationen skrivs om.',
      source:'Lista var ärendedata lagras, vem som får läsa uppgifterna och vilka fält som måste kontrolleras.',
      metric:'Mät minuter per registrering, antal dubbelregistreringar och rättelser.'
    },
    {
      id:'ekonomi',label:'Ekonomi och fakturahantering',short:'ekonomi och fakturahantering',
      patternText:{
        high:'En likartad hantering av ekonomiska underlag ger skäl att granska vilka kontrollsteg som kan förberedas automatiskt.',
        mixed:'Fakturor med tydliga uppgifter kan följa ett standardflöde, medan avvikelser behöver särskild granskning.',
        low:'Varierande konterings- och attestbeslut talar för beslutsstöd med ekonomisk kontroll före varje bokföring.',
        unknown:'Kartlägg hur underlag faktiskt tas emot, kontrolleras, konteras och godkänns.'
      },
      digitalText:{
        high:'Digitala fakturor och ekonomidata kan underlätta maskinell avläsning om kvalitet och åtkomst verifieras.',
        mixed:'Skannade, digitala och manuella underlag behöver nå samma kontrollerade mottagningsflöde.',
        low:'Pappersbaserade verifikationer behöver först tas emot i ett användbart digitalt format.',
        unknown:'Det saknas information om fakturornas format, ekonomisystemets importmöjligheter och åtkomst.'
      },
      pilot:'Prova avläsning av en avgränsad fakturatyp, kontroll av obligatoriska uppgifter och konteringsförslag för manuell granskning.',
      split:'Separera enkla underlag från kreditnotor, oklara projektkoder och andra avvikelser.',
      bridge:'Inför ett gemensamt mottagningsformat för fakturor och kvitton med tydliga krav på läsbarhet.',
      paper:'Digitalisera ett representativt urval verifikationer och kontrollera att belopp, datum och leverantör kan läsas korrekt.',
      review:'Ge den ansvariga förslag på konto och kontrollpunkter, med dokumenterat godkännande före bokföring.',
      map:'Följ en faktura från ankomst till attest och registrera vilka moment som kräver upprepade manuella kontroller.',
      source:'Undersök vilka underlag ekonomisystemet kan exportera eller importera utan att kringgå attest eller behörighet.',
      metric:'Mät handläggningstid per underlag och andelen förslag som behöver rättas före godkännande.'
    },
    {
      id:'offert',label:'Offerter och kundförfrågningar',short:'offerter och kundförfrågningar',
      patternText:{
        high:'När liknande kundfrågor leder till samma offertsteg finns ett konkret skäl att pröva strukturerad behovsinsamling.',
        mixed:'Standardiserbara produktval och mängduppgifter kan skiljas från kundunika villkor.',
        low:'Kundanpassade förhandlingar och bedömningar gör ett komplett automatiskt offertbeslut olämpligt som första steg.',
        unknown:'Det behövs en bild av vilka delar av en offert som återkommer mellan olika kundförfrågningar.'
      },
      digitalText:{
        high:'Digitala prislistor, kunduppgifter och offertmallar ger möjlighet att undersöka ett sammanhängande underlag.',
        mixed:'Förfrågningar som kommer via formulär, telefon och mejl behöver översättas till samma uppsättning uppgifter.',
        low:'Muntliga behov och handskrivna mängder behöver dokumenteras konsekvent innan priser kan räknas fram digitalt.',
        unknown:'Kontrollera var prisregler, mått och kundens krav dokumenteras samt vem som underhåller dem.'
      },
      pilot:'Bygg en avgränsad offertassistent för ett vanligt uppdrag som samlar obligatoriska kundval och tar fram ett granskningsbart offertunderlag.',
      split:'Automatisera endast ett standardiserat delmoment, exempelvis mängdberäkning, och lämna specialpriser till ansvarig.',
      bridge:'Använd ett gemensamt frågeformulär för krav, omfattning och mängder oavsett kontaktväg.',
      paper:'Dokumentera en standardiserad offertförfrågan digitalt och kontrollera att de nödvändiga mått- och prisuppgifterna följer med.',
      review:'Låt ett offertstöd samla krav och föreslå kalkylposter; låt säljaren avgöra pris, leverans och avtalsvillkor.',
      map:'Följ en vanlig förfrågan till färdig offert och identifiera vilka kompletteringar som orsakar extra kontakt.',
      source:'Kontrollera aktualiteten i prislistor, offertmallar och eventuella produkt- eller kundregister.',
      metric:'Mät tid till komplett offertunderlag och hur många kompletteringar som krävs från kunden.'
    },
    {
      id:'dokument',label:'Dokument och rapportering',short:'dokument och rapportering',
      patternText:{
        high:'Rapporter med samma disposition och återkommande nyckeluppgifter lämpar sig för en avgränsad mallbaserad undersökning.',
        mixed:'Återkommande tabeller och rubriker kan hanteras separat från slutsatser som behöver författarens bedömning.',
        low:'Unika rapporter behöver främst stöd med struktur och faktakontroll, inte automatiskt formulerade slutsatser.',
        unknown:'Jämför ett urval dokument för att se vilka moment som faktiskt återkommer.'
      },
      digitalText:{
        high:'Digitala källfiler kan göra det möjligt att återanvända information utan att kopiera den mellan dokument.',
        mixed:'En kombination av filer och manuella anteckningar kräver en tydlig rutin för vad som får ingå i rapporten.',
        low:'Om källorna främst är analoga behöver uppgifterna först samlas i ett spårbart digitalt underlag.',
        unknown:'Identifiera var uppgifter till rapporterna hämtas och om källversionen kan följas upp.'
      },
      pilot:'Testa automatisk sammanställning av återkommande data i en befintlig rapportmall med källhänvisningar och manuell slutgranskning.',
      split:'Automatisera ifyllnad av fasta tabeller och metadata, men behåll redaktionella bedömningar hos dokumentansvarig.',
      bridge:'Definiera en gemensam källmall med obligatoriska värden och datum för manuellt inlämnad information.',
      paper:'Digitalisera en återkommande rapportbilaga och kontrollera uppgifterna mot originalet.',
      review:'Använd en dokumentchecklista för saknade avsnitt, felaktiga versioner och inkonsekventa uppgifter.',
      map:'Jämför två eller flera versioner av en vanligt förekommande rapport för att hitta upprepade sammanställningssteg.',
      source:'Förteckna dokumentmallar, källfiler och ansvarig för respektive uppgift.',
      metric:'Mät sammanställningstid per rapport samt antal fel eller saknade uppgifter vid granskning.'
    },
    {
      id:'kund',label:'Kundservice och kommunikation',short:'kundservice och kommunikation',
      patternText:{
        high:'Återkommande kundfrågor kan ge en tydlig ingång till att undersöka återanvändbara svar och vägledning.',
        mixed:'Förutsägbara frågor kan hanteras i ett gemensamt flöde medan personliga ärenden handläggs separat.',
        low:'Känsliga eller varierande kundärenden kräver individuell bedömning; sammanställning av rätt information är en bättre startpunkt.',
        unknown:'Det saknas en kategorisering av vilka frågor kunderna ofta återkommer med.'
      },
      digitalText:{
        high:'Digitala kundärenden och kunskapsunderlag kan ge spårbara källor för svar om de är aktuella.',
        mixed:'Kontaktvägar som mejl, webbformulär och telefonsamtal behöver ha en gemensam struktur för ärendeinformation.',
        low:'Muntlig information behöver nedtecknas och kvalitetssäkras innan den kan bli ett gemensamt kunskapsunderlag.',
        unknown:'Ta reda på var aktuella svar, kontaktuppgifter och ärendehistorik finns.'
      },
      pilot:'Prova ett internt svarsstöd för ett avgränsat vanligt frågeområde, baserat på godkända källor med möjlighet att lämna över till en person.',
      split:'Identifiera en enkel frågekategori som kan besvaras med fast information och låt avvikelser hanteras manuellt.',
      bridge:'Samla svar, öppettider, villkor och eskaleringsvägar i en gemensam uppdateringsbar kunskapslista.',
      paper:'Dokumentera återkommande muntliga frågor och faktagranskade svar i en sökbar digital kunskapsbas.',
      review:'Ge medarbetaren ett förslag på relevant information och nästa åtgärd utan att automatiskt skicka svaret.',
      map:'Kategorisera ett urval inkommande frågor efter ämne, upprepning och vilka som behöver personligt omdöme.',
      source:'Identifiera vilken kanal och informationsägare som ansvarar för aktuella svar till kunden.',
      metric:'Mät tid per besvarat ärende, andel korrekta svar och hur ofta mänsklig eskalering behövs.'
    },
    {
      id:'planering',label:'Planering och samordning',short:'planering och samordning',
      patternText:{
        high:'Återkommande planeringscykler och uppföljningar gör fasta påminnelser och statusflöden intressanta att undersöka.',
        mixed:'Rutiner som kan förberedas i förväg behöver skiljas från lägesberoende resursbeslut.',
        low:'När prioriteringar förändras ofta bör planeringsstödet ge överblick utan att tilldela resurser automatiskt.',
        unknown:'Kartlägg hur ofta planeringen upprepas och vilka planändringar som kräver manuella beslut.'
      },
      digitalText:{
        high:'Digitala kalendrar och arbetslistor kan ge underlag för samordnade påminnelser efter att åtkomst och ansvar kontrollerats.',
        mixed:'Status som finns i flera verktyg eller muntliga besked behöver samlas i en tillförlitlig planeringsvy.',
        low:'Pappersscheman och informella besked behöver först få en gemensam digital statusstruktur.',
        unknown:'Det är oklart vilka planeringsdata som finns, var de uppdateras och vem som ansvarar för dem.'
      },
      pilot:'Testa en samlad statusvy för en återkommande planeringsrutin som markerar förfallna aktiviteter och påminner ansvarig.',
      split:'Avgränsa regelbundna avstämningar och påminnelser; behåll omprioritering och resurskonflikter hos planeringsansvarig.',
      bridge:'Skapa en gemensam arbetslista med ansvarig, tidpunkt, status och rutin för uppdatering.',
      paper:'För över ett återkommande arbetsschema till en gemensam digital lista med tydliga statusfält.',
      review:'Pröva ett stöd som synliggör krockar, saknade besked och alternativa tider för mänsklig prioritering.',
      map:'Följ en planeringscykel från inkommen aktivitet till bekräftad status och leta efter onödiga avstämningar.',
      source:'Inventera kalendrar, uppgiftslistor och manuella statuskanaler samt vem som håller dem aktuella.',
      metric:'Mät samordningstid per planeringscykel och antal missade eller sena uppföljningar.'
    },
    {
      id:'analys',label:'Dataanalys och uppföljning',short:'dataanalys och uppföljning',
      patternText:{
        high:'När samma nyckeltal tas fram återkommande finns det skäl att undersöka automatiserad datainsamling och jämförelse.',
        mixed:'Fasta indikatorer kan beräknas på samma sätt, medan avvikande utfall behöver en analytikers tolkning.',
        low:'Utforskande analyser med olika frågeställningar behöver ett flexibelt underlag snarare än en låst automatisk slutsats.',
        unknown:'Fastställ vilka mått, perioder och jämförelser som faktiskt återkommer i uppföljningen.'
      },
      digitalText:{
        high:'Digitala datakällor kan ge ett återanvändbart analysunderlag om definitioner, tidsstämplar och datakvalitet stämmer.',
        mixed:'Filer, manuella värden och systemdata behöver först sammanföras med samma definitioner och tidsperioder.',
        low:'Manuellt insamlade nyckeltal behöver dokumenteras strukturerat med spårbar källa innan beräkningar kan automatiseras.',
        unknown:'Identifiera var mätvärden och nyckeltal hämtas, vilka definitionsskillnader som finns och hur data kontrolleras.'
      },
      pilot:'Välj ett återkommande nyckeltal och testa automatiserad hämtning, beräkning och visualisering mot ett verifierat referensutfall.',
      split:'Automatisera ett stabilt beräkningssteg, och lämna avvikelseutredning och verksamhetsbedömning till analysansvarig.',
      bridge:'Samla källvärden i en standardiserad datamall med enhet, period och källa för varje värde.',
      paper:'Skapa en strukturerad digital registrering för ett nyckeltal och jämför värdena med originalunderlaget.',
      review:'Presentera avvikelser och källvärden med spårbarhet så att ansvarig kan tolka dem innan åtgärd föreslås.',
      map:'Följ ett återkommande nyckeltal från datakälla till slutsats och markera var manuell bearbetning behövs.',
      source:'Dokumentera källsystem, exportmöjligheter, definitioner och kvalitetskontroller för ett avgränsat mått.',
      metric:'Mät analystid per uppföljning samt avvikelser mot det verifierade referensutfallet.'
    },
    {
      id:'annat',label:'Andra återkommande arbetsuppgifter',short:'det övriga valda arbetsområdet',
      patternText:{
        high:'Ett återkommande mönster inom det övriga området kan vara en startpunkt när ett konkret arbetsmoment har avgränsats.',
        mixed:'Välj de steg som upprepas och skilj dem från de delar där utförandet förändras från gång till gång.',
        low:'Det varierande övriga arbetet behöver beskrivas utifrån enskilda situationer innan ett automatiserat flöde väljs.',
        unknown:'Det saknas en avgränsning av vilka andra arbetsmoment som har gemensamma steg.'
      },
      digitalText:{
        high:'Tillgängliga digitala uppgifter behöver kopplas till ett tydligt definierat arbetsmoment och resultat.',
        mixed:'Både manuella och digitala uppgifter behöver beskrivas för att se var ett gemensamt underlag kan införas.',
        low:'För ett analogt arbetsflöde är ett första användbart digitalt underlag viktigare än själva automatiseringen.',
        unknown:'Identifiera vilka uppgifter som behövs, på vilket sätt de samlas in och om de går att läsa digitalt.'
      },
      pilot:'Välj ett namngivet återkommande moment med tydliga indata och utdata och pröva en liten digital funktion mot verkliga exempel.',
      split:'Avgränsa det övriga arbetsområdets mest regelstyrda del och behåll manuell kontroll av undantag.',
      bridge:'Skapa en enkel mall för arbetsmomentets nödvändiga indata, oberoende av hur de tidigare samlades in.',
      paper:'Dokumentera ett konkret manuellt moment digitalt och kontrollera att inga viktiga uppgifter försvinner.',
      review:'Testa en digital checklista eller ett beslutsunderlag för ett tydligt avgränsat moment med krav på mänsklig kontroll.',
      map:'Beskriv ett vanligt arbetsmoment från start till klart resultat, inklusive vilka steg som faktiskt upprepas.',
      source:'Identifiera indata, utdata, ansvarig och var de underlag som arbetet kräver finns.',
      metric:'Mät faktisk tid per tillfälle och antalet fel eller omarbetningar för det avgränsade momentet.'
    }
  ];
  const patterns = [
    ['high','I stort sett samma steg varje gång'],['mixed','Vissa steg är återkommande, andra varierar'],['low','Arbetet varierar mycket och kräver individuell bedömning'],['unknown','Vet inte']
  ];
  const digital = [
    ['high','Informationen finns huvudsakligen i digitala system eller filer'],['mixed','Informationen finns både digitalt och analogt'],['low','Informationen finns mest på papper eller muntligt'],['unknown','Vet inte']
  ];
  const timeOptions = [['1','ca 1 tim'],['5','ca 5 tim'],['10','ca 10 tim'],['20','ca 20 tim'],['40','ca 40 tim'],['custom','Annat antal'],['unknown','Vet inte']];
  const peopleOptions = [['1','1 person'],['2','2 personer'],['5','ca 5 personer'],['10','ca 10 personer'],['20','ca 20 personer'],['custom','Ange annat antal'],['unknown','Vet inte']];
  // Besökarens hypotetiska scenario påverkar aldrig den kvalitativa bedömningen.
  const referenceHours = 40;
  const titles = ['Omfattning','Arbetsområden','Tidsåtgång','Arbetssätt','Digitala underlag','Räkneexempel'];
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
      status='Undersök beslutsstöd';kind='variant';
      action=(digitalState==='low'?a.paper+' ':digitalState==='mixed'?a.bridge+' ':'')+a.review;
    }else if(digitalState==='low'){
      status='Förbered digitala underlag';kind='prepare';
      action=a.paper+' '+(pattern==='mixed'?a.split:a.bridge);
    }else{
      priority=pattern==='high'&&digitalState==='high'?2:1;
      kind=priority===2?'ready':'partial';
      status=priority===2?'Värt att undersöka först':'Avgränsa arbetsflödet';
      if(pattern==='high'&&digitalState==='high')action=a.pilot;
      else if(pattern==='high')action=a.bridge+' '+a.pilot;
      else if(digitalState==='high')action=a.split;
      else action=a.bridge+' '+a.split;
    }
    const timeEvidence=base===null?'Tidsåtgången är inte uppskattad; samla in ett representativt tidsunderlag före en pilot.':base===0?'Ingen manuell tid har angetts för området.':'';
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
      title='Välj ett arbetsmoment med faktisk tidsåtgång';
      text='De valda arbetsområdena har sammanlagt noll angivna manuella timmar. Innan en åtgärd prioriteras behöver tidsuppskattningen för '+a.short+' kontrolleras. '+scope;
    }else if(r.candidates.length){
      title=a.base===null?'Mät först inom '+a.short:'Börja undersöka '+a.short;
      const duration=a.base===null?'Tidsåtgången behöver mätas för att kunna bedöma omfattningen.':'Ni har uppskattat '+exact(a.base)+' timmar per vecka inom det området.';
      const why=a.kind==='ready'?'Kombinationen av en återkommande arbetsgång och digitala underlag ger en tydlig ingång till en avgränsad undersökning.':'Det finns delmoment att undersöka, men avgränsning och underlag behöver kvalitetssäkras.';
      text=duration+' '+why+(r.candidates.length>1?' Därefter är '+r.candidates[1].short+' nästa område i prioriteringen.':'')+' '+scope;
    }else{
      const titles={missing:'Komplettera underlaget inom ',variant:'Avgränsa ',prepare:'Förbered underlagen för ',zero:'Kontrollera tidsuppskattningen för '};
      title=(titles[a.kind]||'Kartlägg ')+a.short;
      const duration=a.base===null?'Det saknas en uppskattad arbetsinsats.':'Den angivna arbetsinsatsen är '+exact(a.base)+' timmar per vecka.';
      const why={missing:'Förutsättningarna är för osäkra för att prioritera en digital funktion ännu.',variant:'Arbetsflödet kräver individuell bedömning; börja med att avgränsa vilka steg som får förenklas.',prepare:'Tillgången till användbara digitala underlag begränsar nästa steg.',zero:'En faktisk arbetsinsats behöver bekräftas.'};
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
      case 0:return question('Hur många personer utför arbetsuppgifterna?','Ange hur många personer som tillsammans utför de arbetsuppgifter ni vill undersöka. Antalet används för att kontrollera tidsuppskattningen.',list('people',peopleOptions,state.people)+(state.people==='custom'?'<label class="fl-eff-custom">Antal personer <input type="number" min="1" max="100000" step="1" name="customPeople" value="'+esc(state.customPeople)+'" inputmode="numeric" required></label>':'')+'<p class="fl-eff-disclaimer">40 timmar per person och vecka används enbart som en heltidsreferens. Deltid, övertid och olika arbetstider kan påverka jämförelsen.</p>');
      case 1:return question('Vilka arbetsuppgifter tar tid i er verksamhet?','Välj de områden där ni vill kartlägga manuellt arbete. Ni kan undersöka flera samtidigt.', '<div class="fl-eff-options">'+areas.map(a=>option('area',a.id,a.label,state.areas.includes(a.id),'checkbox')).join('')+'</div>');
      case 2:return question('Hur mycket manuell arbetstid går åt per vecka?','Uppskatta arbetstiden för alla personer som omfattas av analysen, tillsammans. Räkna samma arbetsmoment endast inom ett område.',chosen().map(a=>'<fieldset class="fl-eff-fieldset"><legend>'+esc(a.label)+'</legend>'+list('time-'+a.id,timeOptions,state.times[a.id],true)+(state.times[a.id]==='custom'?'<label class="fl-eff-custom">Timmar per vecka <input type="number" min="0" max="100000" step="any" name="custom-'+a.id+'" value="'+esc(state.custom[a.id]??'')+'" inputmode="decimal" required></label>':'')+'</fieldset>').join('')+'<div id="fl-eff-time-scope" aria-live="polite">'+scopeInfo(timeScope())+'</div>');
      case 3:return question('Hur lika ser arbetsgången ut från gång till gång?','Tänk på vilka steg ni utför när arbetet återkommer. Följer ni samma rutiner, används liknande underlag och uppstår samma typ av resultat?',list('pattern',patterns,state.pattern)+areaOverrides('pattern',patterns));
      case 4:return question('Hur tillgängliga är era digitala underlag?','Tänk på den information ni behöver för arbetet, exempelvis order, dokument, fakturor, mejl eller data. Finns den tillgänglig digitalt?',list('digital',digital,state.digital)+areaOverrides('digital',digital));
      case 5:return question('Vill ni se ett räkneexempel i kronor?','Frivilligt. Räkneexemplet visar tidsvärdet av den hypotetiska tidsvinst ni själva väljer. Välj intern timkostnad inklusive personalkostnader och antal arbetsveckor. Detta påverkar inte bedömningen av era arbetsområden.',list('rate',[['350','350 kr/tim'],['500','500 kr/tim'],['700','700 kr/tim'],['custom','Egen timkostnad'],['unknown','Hoppa över kronor']],state.rate)+(state.rate==='custom'?'<label class="fl-eff-custom">Kr per timme <input type="number" min="0" max="100000" step="any" name="customRate" value="'+esc(state.customRate)+'" inputmode="decimal" required></label>':'')+'<div style="margin-top:18px"><label class="fl-eff-field">Arbetsveckor per år<select name="weeks" style="max-width:220px">'+[44,46,48,50,52].map(x=>'<option value="'+x+'" '+(state.weeks===x?'selected':'')+'>'+x+' veckor</option>').join('')+'</select></label></div>');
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
        'Mätpunkt: '+a.metric,'');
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
  function itemHtml(a,r,i){
    const time=a.base===null?'Tid ej angiven':exact(a.base)+' tim/v';
    const share=a.base===null||r.total<=0?null:Math.max(0,Math.min(100,a.base/r.total*100));
    const chart=share===null?'':'<div class="fl-eff-time-track" role="img" aria-label="'+esc(fmt(share,1))+' procent av sammanlagd angiven arbetstid"><i style="width:'+share+'%"></i></div>';
    return '<article class="fl-eff-result-item fl-eff-result-'+esc(a.kind)+'">'+
      '<header><div class="fl-eff-result-heading"><span class="fl-eff-item-status '+(a.priority>0?'ready':'pending')+'">'+esc(a.status)+'</span><h5>'+esc(a.label)+'</h5></div><div class="fl-eff-item-time">'+esc(time)+chart+'</div></header>'+
      '<div class="fl-eff-result-context"><span>'+esc(shortPattern[a.pattern])+'</span><span>'+esc(shortDigital[a.digital])+'</span></div>'+
      '<p class="fl-eff-area-reason">'+esc(a.reason)+'</p>'+
      '<div class="fl-eff-action-block"><strong>Att undersöka</strong><p>'+esc(a.action)+'</p></div>'+
      '<div class="fl-eff-measure"><strong>Verifiera nyttan</strong><p>'+esc(a.metric)+'</p></div></article>';
  }
  function resultHtml(r){
    const lead=overview(r);
    const scopeCaption=(r.people!==null?fmt(r.people,0)+' '+(r.people===1?'person omfattas. ':'personer omfattas. ')+(r.known?'Ca '+fmt(r.perPerson,2)+' tim/person och vecka i genomsnitt. ':''):'Antal personer saknas. ')+r.known+' av '+r.rows.length+' områden har tidsunderlag.';
    const scopeAlert=r.exceeds?'<div class="fl-eff-scope-warning"><strong>Kontrollera omfattningen före beslut</strong><p>Ni har bekräftat den angivna tiden, som överstiger heltidsreferensen på '+esc(fmt(r.capacity,0))+' timmar per vecka. Verifiera den innan underlaget används.</p></div>':r.near?'<p class="fl-eff-note">Angiven tid utgör en stor del av gruppens heltidsreferens. Undvik att räkna samma arbetsmoment flera gånger.</p>':'';
    const example=exampleHtml(r)||'<div class="fl-eff-example-empty"><h4>Räkneexempel</h4><p>Inga positiva, angivna timmar finns inom de områden som kan undersökas närmare. Ett hypotetiskt räkneexempel kan därför inte visas.</p></div>';
    const time=r.known?esc(showHours(r.total,2))+' <span class="fl-eff-unit">tim/v</span>':'Ej angiven';
    const method='<details class="fl-eff-method"><summary>Så har bedömningen gjorts</summary><p>Resultatet bygger på era svar om arbetsgång, digitala underlag och tidsåtgång. Återkommande arbete med digitala underlag prioriteras för vidare undersökning; varierande arbete och bristfälliga underlag kräver andra förberedelser. Vid lika kvalitativ prioritet sorteras områden efter angiven tid. Noll angiven tid prioriteras inte. Uppskattningarna fastställer inte genomförbarhet eller besparing.</p><p>Valda räkneförutsättningar: '+esc(r.weeks)+' arbetsveckor per år och '+(r.rate===null?'ingen angiven timkostnad':esc(exact(r.rate))+' kr/tim')+'. Verifiera verkliga arbetsmoment och kvalitetskrav innan en lösning tas fram.</p></details>';
    return '<div class="fl-eff-result">'+
      '<div class="fl-eff-report-heading"><div><span class="fl-eff-report-kicker">ER ANALYS</span><h3 id="fl-eff-question" class="fl-eff-question" tabindex="-1">Era första effektiviseringsinsikter</h3><p class="fl-eff-help">Ett individuellt underlag baserat på era svar. Inga tidsvinster eller kostnadsbesparingar har verifierats.</p></div><button type="button" class="fl-eff-button fl-eff-download" data-eff-action="download">Spara underlag (.txt) ↓</button></div>'+
      '<div class="fl-eff-report-overview"><div class="fl-eff-insight"><span class="fl-eff-insight-label">Föreslagen startpunkt</span><h4>'+esc(lead.title)+'</h4><p>'+esc(lead.text)+'</p></div>'+
      '<div class="fl-eff-metrics"><div class="fl-eff-metric"><span>Angiven manuell arbetstid</span><strong>'+time+'</strong><small>Sammanlagt för valda områden</small></div><div class="fl-eff-metric"><span>Områden att undersöka närmare</span><strong>'+r.candidates.length+' <span class="fl-eff-unit">av '+r.rows.length+'</span></strong><small>Utifrån arbetsgång och underlag</small></div></div></div>'+
      '<p class="fl-eff-scope-caption">'+esc(scopeCaption)+'</p>'+scopeAlert+
      '<section class="fl-eff-result-areas"><div class="fl-eff-area-section-head"><h4>Bedömning per arbetsområde</h4><p>Detaljerade förslag och mätpunkter, prioriterade utifrån era förutsättningar.'+(r.total>0?' Staplarna visar andelar av den angivna arbetstiden, inte möjliga besparingar.':'')+'</p></div><div class="fl-eff-result-list">'+r.rows.map((a,i)=>itemHtml(a,r,i)).join('')+'</div></section>'+
      example+method+
      '<div class="fl-eff-contact"><h3>Ta nästa steg med FunktionLab</h3><p>Skicka underlaget för en första bedömning av möjligheterna inom ert företag. Prisförslag anpassas efter uppdragets omfattning.</p><button class="fl-eff-button primary" type="button" data-eff-action="contact">Skicka förfrågan</button><div id="fl-eff-contact-form-wrap" hidden></div></div>'+
      '<div class="fl-eff-actions fl-eff-result-actions"><button type="button" class="fl-eff-button" data-eff-action="back">← Ändra svar</button><button type="button" class="fl-eff-button fl-eff-reset" data-eff-action="reset">Starta om analysen</button></div></div>';
  }
  function journey(){
    return '<aside class="fl-eff-journey" aria-label="Analysens frågor"><div class="fl-eff-journey-heading"><strong>Analyssteg</strong></div><ol>'+
      titles.map((title,i)=>{
        const inner='<span class="fl-eff-step-number">'+(i<state.step?'✓':i+1)+'</span><span>'+esc(title)+'</span>';
        return '<li class="'+(i===state.step?'active':i<state.step?'done':'upcoming')+'" '+(i===state.step?'aria-current="step"':'')+'>'+(i<state.step?'<button type="button" data-eff-action="goto" data-step="'+i+'">'+inner+'</button>':'<div>'+inner+'</div>')+'</li>';
      }).join('')+'</ol></aside>';
  }
  function render(focus=false){
    const isResult=state.step>=titles.length;
    const earlyInquiry=document.getElementById('fl-eff-early-inquiry');
    if(earlyInquiry)earlyInquiry.hidden=isResult;
    root.innerHTML=!isResult?'<div class="fl-eff-wizard">'+journey()+'<div class="fl-eff-panel fl-eff-question-panel">'+progress()+'<form id="fl-eff-question-form">'+contents()+'<p class="fl-eff-error" role="alert" hidden></p><div class="fl-eff-actions">'+(state.step?'<button type="button" class="fl-eff-button" data-eff-action="back">← Tillbaka</button>':'<span></span>')+'<button type="submit" class="fl-eff-button primary">'+(state.step===titles.length-1?'Visa era första insikter':'Nästa fråga')+' →</button></div></form></div></div>':'<div class="fl-eff-panel fl-eff-report-panel">'+resultHtml(lastResult=calculate())+'</div>';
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
    const existing=document.querySelector('#fl-inline-form');
    const key=existing?.querySelector('[name=access_key]')?.value;
    if(!key||!existing.action){status.textContent='Kontaktformuläret är tillfälligt otillgängligt.';return;}
    const source=new FormData(form),payload=new FormData();
    for(const k of ['name','email','company','botcheck'])payload.set(k,source.get(k)||'');
    payload.set('access_key',key);
    payload.set('subject','Nya effektiviseringsinsikter från FunktionLab');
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
