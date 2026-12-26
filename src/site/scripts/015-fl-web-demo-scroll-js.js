
(function(){
  'use strict';
  const page=document.getElementById('fl-business-demo');
  const demos=document.getElementById('fl-web-demos');
  if(!page || !demos) return;
  const target=document.getElementById('fl-web-positioning')||demos;
  page.querySelectorAll('[data-fl-web-scroll]').forEach(button=>button.addEventListener('click',()=>{
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.focus({preventScroll:true});
    target.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
  }));
})();

// Two fictional websites presenting the same services. No submission or internal processing.
(function(){
  'use strict';
  const root=document.getElementById('fl-web-live');
  if(!root) return;
  const get=id=>document.getElementById('fl-live-'+id);
  const industries={
    maleri:{brand:'Exempel Måleri',heading:'Måla om era rum',intro:'Vi hjälper er med målning och förarbete.',image:'demo-maleri-hero.webp',unit:'m²',label:'Yta att måla',min:10,max:100,step:5,start:35,services:[['Invändig målning',240,'Målning av väggar och tak i bostäder och lokaler.'],['Målning och förarbete',360,'Spackling och slipning före målning för ett jämnt resultat.']],deduction:{kind:'ROT',rate:30,labourShare:0.7,extraLabourShare:0.7},extraLabel:'Takhöjd',extras:[['Normal takhöjd',0],['Högre tak',15]]},
    vvs:{brand:'Exempel VVS',heading:'VVS för ert hem',intro:'Vi hjälper er med installation och byte av VVS-utrustning.',image:'demo-vvs-hero.webp',unit:'st',label:'Antal installationer',min:1,max:6,step:1,start:2,services:[['Byta blandare',1800,'Byte och installation av blandare i kök och badrum.'],['Installera tvättställ',3200,'Montering av tvättställ och anslutning till vatten och avlopp.']],deduction:{kind:'ROT',rate:30,labourShare:0.6,extraLabourShare:0},extraLabel:'Materialval',extras:[['Standardmaterial',0],['Premiummaterial',25]]},
    stad:{brand:'Exempel Städ',heading:'Boka professionell städning',intro:'Vi erbjuder städtjänster för hem och lokaler.',image:'bransch-stad.jpg',unit:'m²',label:'Yta att städa',min:20,max:200,step:10,start:80,services:[['Hemstädning',30,'Regelbunden eller enstaka städning av bostaden.'],['Flyttstädning',55,'Grundlig städning av bostaden inför överlämning.']],deduction:{kind:'RUT',rate:50,labourShare:1,extraLabourShare:1},extraLabel:'Städnivå',extras:[['Normal städning',0],['Extra grundlig',20]]},
    konsult:{brand:'Exempel Konsult',heading:'Få hjälp med ert nästa projekt',intro:'Vi erbjuder rådgivning och stöd för ert projekt.',image:'bransch-ekonomi.jpg',unit:'tim',label:'Uppskattat antal timmar',min:2,max:40,step:2,start:10,services:[['Rådgivning',950,'Specialiststöd och vägledning inför era beslut.'],['Projektstöd',1200,'Praktiskt stöd med planering och genomförande.']],extraLabel:'Arbetsform',extras:[['Digitalt',0],['På plats',15]]}
  };
  const ind=get('industry'),range=get('quantity'),extra=get('extra');
  const kr=new Intl.NumberFormat('sv-SE',{maximumFractionDigits:0});
  let service=0,withDeduction=false;
  const money=value=>kr.format(value)+' kr';
  const write=(id,value)=>{get(id).textContent=value;};
  function render(){
    const config=industries[ind.value];
    const choice=config.services[service],option=config.extras[Number(extra.value)];
    const quantity=Number(range.value)+' '+config.unit;
    const base=Number(range.value)*choice[1];
    const surcharge=Math.round(base*option[1]/100),total=base+surcharge;
    const deduction=config.deduction;
    const applied=Boolean(deduction&&withDeduction);
    const labour=deduction?Math.round(base*deduction.labourShare+surcharge*deduction.extraLabourShare):0;
    const reduction=applied?Math.round(labour*deduction.rate/100):0;
    const price=money(total-reduction);
    get('deduction').hidden=!deduction;
    get('deduction-details').hidden=!applied;
    get('deduction-note').hidden=!applied;
    get('deduction-toggle').setAttribute('aria-pressed',String(applied));
    if(deduction){
      write('deduction-toggle','Visa pris med '+deduction.kind+'-avdrag');
      write('deduction-label',deduction.kind+'-avdrag ('+deduction.rate+' % av arbetskostnaden)');
      write('price-before',money(total));
      write('labour',money(labour));
      write('other-costs',money(total-labour));
      write('deduction-amount','−'+money(reduction));
    }
    write('price-label',applied?'Exempelpris efter '+deduction.kind:'Uppskattat exempelpris');
    write('summary-price-label',applied?'Exempelpris efter '+deduction.kind:'Exempelpris');
    for(let i=0;i<2;i++)get('service-'+i).setAttribute('aria-pressed',String(i===service));
    write('service-description',choice[2]);
    write('quantity-value',quantity);
    range.setAttribute('aria-valuetext',quantity);
    write('price',price);
    write('summary',choice[0]+' · '+quantity+' · '+option[0]);
    write('summary-price',price);
  }
  function disclose(button,panel,show){
    get(button).setAttribute('aria-expanded',String(show));
    get(panel).hidden=!show;
  }
  function changeIndustry(){
    const c=industries[ind.value];
    service=0;withDeduction=false;
    for(const prefix of ['', 'static-']){
      write(prefix+'brand',c.brand);
      write(prefix+'heading',c.heading);
      get(prefix+'image').src='/assets/images/'+c.image;
    }
    write('static-intro',c.intro);
    c.services.forEach(([name,rate,description],i)=>{
      write('static-service-'+i,name);write('static-description-'+i,description);
      write('service-'+i,name);
    });
    write('unit-label',c.label);
    write('extra-label',c.extraLabel);
    extra.replaceChildren(...c.extras.map(([name],i)=>{
      const o=document.createElement('option');o.value=String(i);o.textContent=name;return o;
    }));
    extra.value='0';
    range.min=c.min;range.max=c.max;range.step=c.step;range.value=c.start;
    disclose('contact','contact-details',false);
    disclose('preview','selection',false);
    render();
  }
  ind.addEventListener('change',changeIndustry);
  for(let i=0;i<2;i++)get('service-'+i).addEventListener('click',()=>{service=i;render();});
  range.addEventListener('input',render);
  extra.addEventListener('change',render);
  get('deduction-toggle').addEventListener('click',()=>{
    if(!industries[ind.value].deduction)return;
    withDeduction=!withDeduction;render();
  });
  get('contact').addEventListener('click',()=>disclose('contact','contact-details',get('contact-details').hidden));
  get('preview').addEventListener('click',()=>disclose('preview','selection',get('selection').hidden));
  get('reset').addEventListener('click',()=>{ind.value='maleri';changeIndustry();});
  changeIndustry();root.hidden=false;
})();
