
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
    maleri:{brand:'Exempel Måleri',heading:'Måla om era rum',image:'demo-maleri-hero.webp',alt:'Målat rum',unit:'m²',label:'Yta att måla',min:10,max:100,step:5,start:35,services:[['Invändig målning',240],['Målning och förarbete',360]]},
    vvs:{brand:'Exempel VVS',heading:'Installera ny VVS-utrustning',image:'demo-vvs-hero.webp',alt:'Modernt badrum med VVS-utrustning',unit:'st',label:'Antal installationer',min:1,max:6,step:1,start:2,services:[['Byta blandare',1800],['Installera tvättställ',3200]]},
    stad:{brand:'Exempel Städ',heading:'Boka professionell städning',image:'bransch-stad.jpg',alt:'Professionell städning',unit:'m²',label:'Yta att städa',min:20,max:200,step:10,start:80,services:[['Hemstädning',30],['Flyttstädning',55]]},
    konsult:{brand:'Exempel Konsult',heading:'Få hjälp med ert nästa projekt',image:'bransch-ekonomi.jpg',alt:'Analys och rådgivning',unit:'tim',label:'Uppskattat antal timmar',min:2,max:40,step:2,start:10,services:[['Rådgivning',950],['Projektstöd',1200]]}
  };
  const ind=get('industry'),service=get('service'),range=get('quantity'),time=get('time');
  const kr=new Intl.NumberFormat('sv-SE',{maximumFractionDigits:0});
  let interactive=true,submitted=false;
  const write=(id,value)=>{get(id).textContent=value;};
  function render(){
    const config=industries[ind.value];
    const choice=config.services[Number(service.value)];
    const quantity=Number(range.value)+' '+config.unit;
    const price=kr.format(Number(range.value)*choice[1])+' kr';
    write('quantity-value',quantity);
    write('price',price);
    range.setAttribute('aria-valuetext',quantity);
    write('result-service',interactive?choice[0]:'Ej specificerad');
    write('result-quantity',interactive?quantity:'Ej specificerad');
    write('result-time',interactive?time.value:'Ej specificerad');
    write('result-price',interactive?price:'Ej beräknat');
    get('result-message').hidden=interactive;
    write('complete-value',interactive?'4/4':'0/4');
    get('meter-fill').style.width=interactive?'100%':'0%';
    write('benefit',interactive?'Med tjänst, omfattning, önskad start och prisbild kan företaget enklare bedöma uppdraget och återkomma med en offert.':'Företaget behöver ställa följdfrågor för att kunna bedöma uppdraget och lämna ett prisförslag.');
    write('result-label',submitted?'Testförfrågan mottagen':'Förhandsvisning');
    write('result-icon',submitted?'✓':'↳');
    get('receipt').dataset.sent=String(submitted);
    write('status',submitted?'Simuleringen är klar. Ingen verklig förfrågan har skickats.':interactive?'Prova att ändra kundens val. Underlaget uppdateras direkt.':'Testa en vanlig förfrågan utan specificerade uppgifter.');
  }
  function changeIndustry(){
    const c=industries[ind.value];
    write('brand',c.brand);write('heading',c.heading);write('unit-label',c.label);
    get('image').src='/assets/images/'+c.image;get('image').alt=c.alt;
    const options=c.services.map(([name],i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=name;return o;});
    service.replaceChildren(...options);service.value='0';
    range.min=c.min;range.max=c.max;range.step=c.step;range.value=c.start;
    submitted=false;render();
  }
  function mode(value){
    interactive=value;submitted=false;
    get('interactive').setAttribute('aria-pressed',String(value));
    get('static').setAttribute('aria-pressed',String(!value));
    get('form').hidden=!value;get('static-copy').hidden=value;
    write('intro',value?'Välj en tjänst och få en första prisbild.':'Läs om tjänsten och kontakta företaget för pris.');
    render();
  }
  function update(){submitted=false;render();}
  ind.addEventListener('change',changeIndustry);
  service.addEventListener('change',update);
  range.addEventListener('input',update);
  time.addEventListener('change',update);
  get('static').addEventListener('click',()=>mode(false));
  get('interactive').addEventListener('click',()=>mode(true));
  get('reset').addEventListener('click',()=>{
    ind.value='maleri';time.selectedIndex=1;changeIndustry();mode(true);
  });
  get('send').addEventListener('click',()=>{
    submitted=true;render();
    const title=get('result-title');
    title.focus({preventScroll:true});
    if(window.innerWidth<=820){
      get('receipt').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  });
  changeIndustry();mode(true);root.hidden=false;
})();
