
(function(){
  'use strict';
  const page=document.getElementById('fl-business-demo');
  const demos=document.getElementById('fl-web-demos');
  if(!page || !demos) return;
  page.querySelectorAll('[data-fl-web-scroll]').forEach(button=>button.addEventListener('click',()=>{
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    demos.focus({preventScroll:true});
    demos.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
  }));
})();

// Live product demo. All prices and inquiries are fictional, with no network or storage.
(function(){
  'use strict';
  const root=document.getElementById('fl-web-live');
  if(!root) return;
  const get=id=>document.getElementById('fl-live-'+id);
  const industries={
    maleri:{brand:'Exempel Måleri',heading:'Måla om era rum',image:'demo-maleri-hero.webp',alt:'Målat rum',unit:'m²',label:'Yta att måla',min:10,max:100,step:5,start:35,services:[['Invändig målning',240],['Målning och förarbete',360]],extraLabel:'Takhöjd',extras:[['Normal takhöjd',0],['Högre tak',15]]},
    vvs:{brand:'Exempel VVS',heading:'Installera ny VVS-utrustning',image:'demo-vvs-hero.webp',alt:'Modernt badrum med VVS-utrustning',unit:'st',label:'Antal installationer',min:1,max:6,step:1,start:2,services:[['Byta blandare',1800],['Installera tvättställ',3200]],extraLabel:'Materialval',extras:[['Standardmaterial',0],['Premiummaterial',25]]},
    stad:{brand:'Exempel Städ',heading:'Boka professionell städning',image:'bransch-stad.jpg',alt:'Professionell städning',unit:'m²',label:'Yta att städa',min:20,max:200,step:10,start:80,services:[['Hemstädning',30],['Flyttstädning',55]],extraLabel:'Städnivå',extras:[['Normal städning',0],['Extra grundlig',20]]},
    konsult:{brand:'Exempel Konsult',heading:'Få hjälp med ert nästa projekt',image:'bransch-ekonomi.jpg',alt:'Analys och rådgivning',unit:'tim',label:'Uppskattat antal timmar',min:2,max:40,step:2,start:10,services:[['Rådgivning',950],['Projektstöd',1200]],extraLabel:'Arbetsform',extras:[['Digitalt',0],['På plats',15]]}
  };
  const ind=get('industry'),service=get('service'),range=get('quantity'),time=get('time'),extra=get('extra');
  const kr=new Intl.NumberFormat('sv-SE',{maximumFractionDigits:0});
  const money=n=>kr.format(n)+' kr';
  let interactive=true,phase=0,timer=null,runId=0,quoteIndex=0;
  const write=(id,value)=>{get(id).textContent=value;};
  function render(){
    const config=industries[ind.value];
    const choice=config.services[Number(service.value)];
    const option=config.extras[Number(extra.value)];
    const quantity=Number(range.value)+' '+config.unit;
    const base=Number(range.value)*choice[1];
    const addition=Math.round(base*option[1]/100);
    const price=money(base+addition);
    const done=interactive?phase===4:phase===3;
    const showingQuote=interactive&&phase>=3;
    const busy=phase>0&&!done;
    write('quantity-value',quantity);
    write('price',price);
    range.setAttribute('aria-valuetext',quantity);
    write('result-service',interactive?choice[0]:'Ej specificerad');
    write('result-quantity',interactive?quantity:'Ej specificerad');
    write('result-time',interactive?time.value:'Ej specificerad');
    write('result-extra-label',config.extraLabel);
    write('result-extra',interactive?option[0]:'Ej specificerad');
    write('result-price',interactive?price:'Ej beräknat');
    get('result-message').hidden=interactive;
    write('complete-value',interactive?'5/5':'0/5');
    get('meter-fill').style.width=interactive?'100%':'0%';
    write('benefit',interactive?'Underlaget kan användas för att ta fram ett offertförslag.':'Företaget behöver kompletterande uppgifter innan en offert kan tas fram.');
    get('request').hidden=showingQuote;
    get('quote').hidden=!showingQuote;
    write('quote-brand',config.brand);
    write('quote-service',choice[0]);
    write('quote-description',quantity+' · '+option[0]);
    write('quote-time','Önskad start: '+time.value);
    write('quote-base',money(base));
    write('quote-extra-label',config.extraLabel+' (+'+option[1]+' %)');
    write('quote-extra',money(addition));
    get('quote-extra-row').hidden=addition===0;
    write('quote-total',price);
    write('quote-ref','EX-'+String(quoteIndex||1).padStart(3,'0'));
    write('quote-state',done&&interactive?'Skickad till exempelkund':'Förslag för granskning');
    get('customer-confirmation').hidden=!done;
    write('customer-title',interactive?'Exempeloffert mottagen':'Förfrågan mottagen');
    write('customer-detail',interactive?'Exempelpris '+price+' · se offerten i företagets vy.':'Företaget behöver fler uppgifter innan ett pris kan lämnas.');
    get('send').disabled=busy;
    write('send',busy?'Simulering pågår…':done?'Testa igen ↻':'Testa att skicka förfrågan →');
    write('step-3-label',interactive?'Offertförslag':'Komplettering');
    write('step-4-label',interactive?'Offert till kund':'Offert väntar');
    write('step-4-icon',interactive?'✓':'·');
    for(let i=1;i<=4;i++){
      get('step-'+i).dataset.state=(!interactive&&i===4&&phase===3)?'blocked':phase>i||phase===i&&done?'done':phase===i?'active':'waiting';
      if(i<4)get('link-'+i).dataset.state=phase>i?'done':phase===i&&!done?'active':'waiting';
    }
    get('receipt').dataset.sent=String(phase>=2);
    root.dataset.phase=String(phase);
    root.dataset.mode=interactive?'interactive':'static';
    write('result-title',showingQuote?(done?'Offert till kunden':'Offertförslag'):'Kundförfrågan');
    const label=phase===0?'Förhandsvisning':phase===1?'Skickar testförfrågan…':phase===2?'Testförfrågan mottagen':interactive?(phase===3?'Offertförslag för granskning':'Exempeloffert skickad'):'Komplettering behövs';
    write('result-label',label);
    write('result-icon',done?'✓':phase===1?'↗':phase>=2?'✉':'↳');
    const status=phase===0?(interactive?'Prova att ändra kundens val. Underlaget uppdateras direkt.':'Testa en vanlig förfrågan utan specificerade uppgifter.'):
      phase===1?'Kundens val skickas i simuleringen till företaget.':
      phase===2?(interactive?'Förfrågan mottagen. Ett offertförslag tas fram…':'Förfrågan mottagen. Nödvändiga uppgifter saknas.'):
      interactive&&phase===3?'Företaget granskar och godkänner förslaget i simuleringen.':
      interactive?'Exempelofferten har levererats till kunden i simuleringen. Ingen verklig förfrågan eller offert har skickats.':'Ingen verklig förfrågan har skickats. En offert kräver komplettering i detta exempel.';
    write('status',status);
  }
  function stop(){
    runId++;
    if(timer!==null){clearTimeout(timer);timer=null;}
    phase=0;
  }
  function fillOptions(select,values){
    const options=values.map(([name],i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=name;return o;});
    select.replaceChildren(...options);select.value='0';
  }
  function changeIndustry(){
    stop();
    const c=industries[ind.value];
    write('brand',c.brand);write('heading',c.heading);write('unit-label',c.label);
    write('extra-label',c.extraLabel);
    get('image').src='/assets/images/'+c.image;get('image').alt=c.alt;
    fillOptions(service,c.services);fillOptions(extra,c.extras);
    range.min=c.min;range.max=c.max;range.step=c.step;range.value=c.start;
    render();
  }
  function mode(value){
    stop();
    interactive=value;
    get('interactive').setAttribute('aria-pressed',String(value));
    get('static').setAttribute('aria-pressed',String(!value));
    get('form').hidden=!value;get('static-copy').hidden=value;
    write('intro',value?'Välj en tjänst och få en första prisbild.':'Läs om tjänsten och kontakta företaget för pris.');
    render();
  }
  function update(){stop();render();}
  ind.addEventListener('change',changeIndustry);
  service.addEventListener('change',update);
  extra.addEventListener('change',update);
  range.addEventListener('input',update);
  time.addEventListener('change',update);
  get('static').addEventListener('click',()=>mode(false));
  get('interactive').addEventListener('click',()=>mode(true));
  get('reset').addEventListener('click',()=>{
    ind.value='maleri';time.selectedIndex=1;quoteIndex=0;changeIndustry();mode(true);
  });
  get('send').addEventListener('click',()=>{
    if(get('send').disabled)return;
    stop();
    if(interactive)quoteIndex++;
    const token=runId;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const last=interactive?4:3;
    function next(){
      if(token!==runId)return;
      phase++;
      render();
      if(phase<last) timer=setTimeout(next,phase===1?850:phase===2?1000:1300);
      else timer=null;
    }
    if(reduced){phase=last;render();}
    else next();
    const title=get('result-title');
    title.focus({preventScroll:true});
    const receipt=get('receipt');
    if(window.innerWidth<=820 || (receipt.getBoundingClientRect&&receipt.getBoundingClientRect().top>window.innerHeight-80)){
      receipt.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'});
    }
  });
  changeIndustry();mode(true);root.hidden=false;
})();
