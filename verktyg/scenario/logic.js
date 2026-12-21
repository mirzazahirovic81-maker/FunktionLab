(() => {
  'use strict';
  // Positive economic effect always means improvement against the baseline.
  const row = (key, label, unit, example, max=1e12) => ({key,label,unit,example,max});
  const definitions = {
    purchase: {
      title:'Inköp och ändrade priser', metric:'Årskostnad', metricUnit:'kr',
      note:'Jämför pris, inköpsvolym och övriga kostnader. Använd priser exklusive moms.',
      fields:[
        row('price','Pris per enhet','kr',[1200,1100,1050]),
        row('volume','Årsvolym','st',[500,500,550]),
        row('discount','Rabatt','%',[0,0,2],100),
        row('running','Övriga årskostnader','kr',[0,10000,15000]),
        row('initial','Engångskostnad från idag','kr',[0,10000,30000])
      ],
      sensitive:['price','volume','running','initial'], defaultSensitive:'price',
      resultNote:'Olika inköpsvolymer kan göra jämförelsen ojämn. Jämför samma volym om ni endast vill undersöka priset.'
    },
    sales: {
      title:'Försäljning och prissättning', metric:'Årligt resultat före skatt', metricUnit:'kr',
      note:'Räkna på ändrade priser, antal sålda uppdrag eller produkter och kostnader.',
      fields:[
        row('price','Pris per försäljning','kr',[2500,2700,2300]),
        row('volume','Försäljningar per år','st',[400,390,470]),
        row('variable','Rörlig kostnad per försäljning','kr',[1200,1200,1150]),
        row('fixed','Fasta årskostnader','kr',[350000,350000,380000]),
        row('initial','Engångskostnad från idag','kr',[0,8000,20000])
      ],
      sensitive:['volume','price','variable','fixed','initial'], defaultSensitive:'volume',
      resultNote:'Resultatet avser de intäkter och kostnader som ni anger, inte en fullständig resultatbudget.'
    },
    capacity: {
      title:'Arbetstid och effektivisering', metric:'Tidsbehov per år', metricUnit:'tim',
      note:'Utgå från samma antal arbetsuppgifter. Räkna på hur en ny arbetsrutin eller digital funktion förändrar tidsbehovet.',
      shared:[
        row('volume','Antal arbetsuppgifter per år','st',1800),
        row('rate','Kostnad per arbetstimme','kr',450),
        row('realize','Andel tidsvinst som verkligen minskar kostnader','%',25,100)
      ],
      fields:[
        row('minutes','Tid per arbetsuppgift','min',[45,30,20]),
        row('running','Övriga årskostnader','kr',[0,6000,18000]),
        row('initial','Engångskostnad från idag','kr',[0,12000,45000])
      ],
      sensitive:['minutes','running','initial'], defaultSensitive:'minutes',
      resultNote:'Frigjord tid är inte automatiskt en kostnadsbesparing. Endast angiven realiserad andel räknas med i ekonomin.'
    },
    investment: {
      title:'Investering och lönsamhet', metric:'Årlig nettoeffekt före engångskostnad', metricUnit:'kr',
      note:'Jämför att avstå, fortsätta som idag eller genomföra olika investeringar.',
      fields:[
        row('gross','Årlig intäkt eller besparing','kr',[0,210000,285000]),
        row('running','Årliga merkostnader','kr',[0,20000,42000]),
        row('initial','Investeringskostnad från idag','kr',[0,750000,850000])
      ],
      sensitive:['gross','running','initial'], defaultSensitive:'gross',
      resultNote:'Rak kalkyl utan diskontering. Redan betalda kostnader ska inte räknas med som nya investeringar.'
    }
  };
  const labels={base:'Nuläge',a:'Alternativ A',b:'Alternativ B'};
  const keys=['base','a','b'];
  const options = useB => useB ? ['base','a','b'] : ['base','a'];
  const formats = new Map();
  const fmt=(n,d=0)=>{
    if(!Number.isFinite(n))return 'Kan inte beräknas';
    if(Math.abs(n)<.5*Math.pow(10,-d))n=0;
    if(!formats.has(d))formats.set(d,new Intl.NumberFormat('sv-SE',{maximumFractionDigits:d}));
    return formats.get(d).format(n);
  };
  const money=n=>fmt(n)+' kr';
  const signed=n=>(n>=0.5?'+':'')+money(n);
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const validNumber=(v,max=1e12,min=0)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  function fresh(mode,example=true) {
    const d=definitions[mode], rows={base:{},a:{},b:{}}, shared={years:mode==='investment'?5:3};
    keys.forEach((key,i)=>d.fields.forEach(f=>rows[key][f.key]=example?f.example[i]:(['discount','initial','running'].includes(f.key)?0:null)));
    (d.shared||[]).forEach(f=>shared[f.key]=example?f.example:(f.key==='realize'?0:null));
    return {mode,rows,shared,useB:example,sensitive:d.defaultSensitive,range:10,source:example?'example':'own'};
  }
  function validate(s) {
    if(!s||!Object.hasOwn(definitions,s.mode)||!s.rows||!s.shared||typeof s.useB!=='boolean')return false;
    const d=definitions[s.mode];
    return validNumber(s.shared.years,30,1)&&Number.isInteger(s.shared.years)
      && options(s.useB).every(k=>s.rows[k]&&d.fields.every(f=>validNumber(s.rows[k][f.key],f.max)))
      && (d.shared||[]).every(f=>validNumber(s.shared[f.key],f.max))
      && d.sensitive.includes(s.sensitive)&&validNumber(s.range,50,5);
  }
  function metrics(mode,r,shared) {
    if(mode==='purchase')return {value:r.price*r.volume*(1-r.discount/100)+r.running,initial:r.initial};
    if(mode==='sales')return {value:(r.price-r.variable)*r.volume-r.fixed,initial:r.initial,margin:r.price-r.variable};
    if(mode==='capacity')return {value:r.minutes*shared.volume/60,initial:r.initial,running:r.running};
    return {value:r.gross-r.running,initial:r.initial};
  }
  function compute(s) {
    if(!validate(s))return null;
    const {mode,rows,shared}=s, active=options(s.useB), d=definitions[mode], y=shared.years;
    const values=Object.fromEntries(active.map(k=>[k,metrics(mode,rows[k],shared)]));
    const base=values.base;
    const comparison={};
    for(const k of active){
      const m=values[k], r=rows[k], start=m.initial-base.initial;
      const hours=mode==='capacity'?base.value-m.value:null;
      const gross=hours===null?null:hours*shared.rate;
      const runningDelta=mode==='capacity'?m.running-base.running:0;
      const annual=mode==='purchase'?base.value-m.value:mode==='capacity'?gross*shared.realize/100-runningDelta:m.value-base.value;
      const total=annual*y-start;
      let payback=null;
      if(start>0&&annual>0)payback=start/annual;
      else if(start<=0&&annual>=0&&(start<0||annual>0))payback=0;
      comparison[k]={...m,start,hours,gross,annual,total,payback,yearly:Array.from({length:y+1},(_,i)=>annual*i-start)};
    }
    return {mode,d,active,years:y,comparison};
  }
  function threshold(s,k,result) {
    const r=s.rows[k], b=result.comparison.base, m=result.comparison[k], y=result.years;
    if(s.mode==='purchase'){
      const limit=(b.value-r.running-m.start/y)/r.volume;
      return {title:'Högsta nettopris per enhet',value:r.volume===0?'Årsvolymen är noll':limit<0?'Inget pris från 0 kr täcker kostnaden':fmt(limit,2)+' kr/st',text:'Gränsen för att inte bli dyrare än nuläget under hela perioden. Nettopris efter rabatt.'};
    }
    if(s.mode==='sales'){
      const margin=r.price-r.variable, required=b.value+r.fixed+m.start/y;
      return {title:'Minsta antal försäljningar per år',value:margin<=0?'Ingen positiv marginal per försäljning':fmt(Math.max(0,Math.ceil(required/margin)))+' st',text:'Ungefärligt antal för att minst nå nulägets samlade resultat under perioden.'};
    }
    if(s.mode==='capacity'){
      const required=(r.running-s.rows.base.running)+m.start/y;
      const pct=m.gross>0?Math.max(0,required/m.gross*100):null;
      return {title:'Andel av tidsvinsten som måste realiseras',value:pct===null?'Ingen positiv tidsvinst i kronor':pct>100?'Över 100 % (går inte med tidsvinsten)':fmt(pct,1)+' %',text:'Andel av tidsvinstens schablonvärde som måste minska kostnaderna för att nå noll över perioden.'};
    }
    return {title:'Minsta årliga bruttoeffekt',value:money(Math.max(0,b.value+r.running+m.start/y))+'/år',text:'Intäkt eller besparing per år som krävs för att nå minst nulägets ekonomiska utfall under perioden.'};
  }
  function sensitivity(s,result) {
    const field=result.d.fields.find(f=>f.key===s.sensitive);
    return result.active.slice(1).map(k=>{
      const v=s.rows[k][field.key];
      return {k,values:[-s.range,0,s.range].map(p=>{
        const adjusted=v*(1+p/100);
        const changed={...s,rows:{...s.rows,[k]:{...s.rows[k],[field.key]:adjusted}}};
        // Sensitivity can exceed an input bound. Such cases are marked unavailable.
        const r=compute(changed);
        return {input:adjusted,total:r?r.comparison[k].total:null};
      })};
    });
  }
  function paybackText(m,y) {
    if(m.start===0&&m.annual===0)return 'Ingen förändring';
    if(m.payback===0)return 'Direkt';
    if(m.payback!==null)return fmt(m.payback,2)+' år'+(m.payback>y?' (utanför perioden)':'');
    if(m.start<=0&&m.annual<0)return 'Sämre löpande utfall';
    return 'Ingen återbetalning';
  }
  function comparisonRows(s,r) {
    const values=r.comparison, active=r.active;
    const cell=(key,fn)=>key==='base'?'Utgångspunkt':fn(values[key]);
    const metric=m=>r.d.metricUnit==='tim'?fmt(m.value,1)+' tim':money(m.value);
    const rows=[[r.d.metric,...active.map(k=>metric(values[k]))]];
    if(s.mode==='purchase')rows.push(['Nettopris per enhet',...active.map(k=>fmt(s.rows[k].price*(1-s.rows[k].discount/100),2)+' kr')]);
    if(s.mode==='sales')rows.push(['Marginal per försäljning',...active.map(k=>money(values[k].margin))]);
    if(s.mode==='capacity'){
      rows.push(['Frigjord tid per år',...active.map(k=>cell(k,m=>fmt(m.hours,1)+' tim'))]);
      rows.push(['Beräknat värde av tidsvinst/år',...active.map(k=>cell(k,m=>signed(m.gross)))]);
      rows.push(['Antagen realiserad tidskostnadseffekt/år',...active.map(k=>cell(k,m=>signed(m.gross*s.shared.realize/100)))]);
    }
    rows.push(['Engångskostnad från idag',...active.map(k=>money(values[k].initial))],
      ['Årlig ekonomisk effekt mot nuläge',...active.map(k=>cell(k,m=>signed(m.annual)))],
      ['Nettoeffekt efter '+r.years+' år',...active.map(k=>cell(k,m=>signed(m.total)))],
      ['Återbetalning av merkostnad',...active.map(k=>cell(k,m=>paybackText(m,r.years)))]);
    return rows;
  }
  if(typeof module!=='undefined'&&module.exports)module.exports={definitions,fresh,validate,compute,threshold,sensitivity,comparisonRows,paybackText};
  if(typeof document==='undefined')return;
  const $=id=>document.getElementById(id);
  if(!$('sc-type'))return;
  let state=fresh('purchase'), states={purchase:state}, current=null, report='', workbook=[];
  const outputs=['sc-kpis','sc-bars','sc-comparison','sc-thresholds','sc-graph','sc-years-table','sc-sensitivity'];
  const outputBtns=['sc-export','sc-print','sc-copy','sc-save'];
  const val=(v,unit)=>v===null?'Kan inte beräknas':fmt(v,unit==='%'?1:2)+' '+unit;
  function numberInput(id,key,label,v,max,extra=''){
    return '<input id="'+id+'" data-key="'+key+'" '+extra+' type="number" inputmode="decimal" min="0" max="'+max+'" step="any" value="'+(v===null?'':v)+'" aria-label="'+esc(label)+'" autocomplete="off">';
  }
  function setup() {
    const d=definitions[state.mode], active=options(state.useB);
    $('sc-type').value=state.mode;$('sc-years').value=state.shared.years??'';
    $('sc-use-b').checked=state.useB;
    $('sc-note').textContent=d.note;
    $('sc-fields').innerHTML='<div class="sc-field-head" style="--sc-count:'+active.length+'"><span></span>'+active.map(k=>'<span class="sc-col-'+k+'">'+labels[k]+'</span>').join('')+'</div>'+d.fields.map(f=>'<div class="sc-field-row" style="--sc-count:'+active.length+'"><span class="sc-field-name">'+esc(f.label)+' <small>('+esc(f.unit)+')</small></span>'+active.map(k=>numberInput('sc-'+k+'-'+f.key,f.key,labels[k]+': '+f.label+' ('+f.unit+')',state.rows[k][f.key],f.max,'data-scenario="'+k+'"')).join('')+'</div>').join('');
    $('sc-shared').innerHTML=(d.shared||[]).map(f=>'<div><label for="sc-shared-'+f.key+'">'+esc(f.label)+' ('+f.unit+')</label>'+numberInput('sc-shared-'+f.key,f.key,f.label+' ('+f.unit+')',state.shared[f.key],f.max)+'</div>').join('');
    $('sc-input-actions').querySelector('[data-sc-copy-base="b"]').hidden=!state.useB;
    $('sc-sensitive').innerHTML=d.sensitive.map(k=>'<option value="'+k+'">'+esc(d.fields.find(f=>f.key===k).label)+'</option>').join('');
    $('sc-sensitive').value=state.sensitive;$('sc-range').value=state.range;
    render();
  }
  function sourceText(){return state.source==='example'?'Exempeldata':state.source==='modified'?'Ändrade exempeldata':'Eget underlag'}
  function markEdited(){if(state.source==='example')state.source='modified';$('sc-copy-status').textContent=''}
  function fieldValue(e){return e.value.trim()===''||e.validity.badInput?null:Number(e.value)}
  function inputsValid(){
    const d=definitions[state.mode];
    for(const k of options(state.useB))for(const f of d.fields){
      const el=$('sc-'+k+'-'+f.key);
      el.setAttribute('aria-invalid',String(!validNumber(state.rows[k][f.key],f.max)));
    }
    for(const f of d.shared||[])$('sc-shared-'+f.key).setAttribute('aria-invalid',String(!validNumber(state.shared[f.key],f.max)));
    $('sc-years').setAttribute('aria-invalid',String(!validNumber(state.shared.years,30,1)||!Number.isInteger(state.shared.years)));
  }
  function table(id,headers,rows,classes=[]) {
    const t=$(id);
    t.innerHTML='<thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(classes.includes(i)?' class="sc-key-row"':'')+'><th scope="row">'+esc(r[0])+'</th>'+r.slice(1).map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody>';
  }
  function chart(r) {
    // Readable, signed comparison bars; scale shared across alternatives.
    const active=r.active.slice(1), max=Math.max(1,...active.map(k=>Math.abs(r.comparison[k].total)));
    $('sc-bars').innerHTML='<div class="sc-bars-title">Nettoeffekt efter '+r.years+' år</div>'+active.map(k=>{
      const n=r.comparison[k].total,p=Math.min(50,Math.abs(n)/max*50),left=n<0?50-p:50;
      return '<div class="sc-bar-label"><span>'+labels[k]+'</span><strong>'+signed(n)+'</strong></div><div class="sc-track"><div class="sc-bar sc-series-'+k+'" style="left:'+left+'%;width:'+p+'%"></div></div>';
    }).join('')+'<div class="sc-axis"><span>Försämring</span><span>0 kr</span><span>Förbättring</span></div>';
  }
  function historyChart(r) {
    const active=r.active.slice(1), selected=[0,1,r.years].filter((v,i,a)=>a.indexOf(v)===i);
    if(r.years>3)selected.splice(2,0,Math.ceil(r.years/2));
    const max=Math.max(1,...active.flatMap(k=>r.comparison[k].yearly.map(Math.abs)));
    $('sc-graph').innerHTML=selected.map(i=>'<div class="sc-year-card"><strong>'+(i===0?'Vid start':'Efter '+i+' år')+'</strong>'+active.map(k=>{
      const n=r.comparison[k].yearly[i],w=Math.abs(n)/max*50;
      return '<div class="sc-year-value"><span>'+labels[k]+'</span><strong>'+signed(n)+'</strong></div><div class="sc-track sc-mini-track"><div class="sc-bar sc-series-'+k+'" style="left:'+(n<0?50-w:50)+'%;width:'+w+'%"></div></div>';
    }).join('')+'</div>').join('');
    table('sc-years-table',['Tidpunkt',...active.map(k=>labels[k])],Array.from({length:r.years+1},(_,i)=>[i===0?'Vid start':'År '+i,...active.map(k=>signed(r.comparison[k].yearly[i]))]));
  }
  function makeReport(r,rows,sensRows,thresholds) {
    const active=r.active, d=r.d, header=['Förutsättning',...active.map(k=>labels[k])];
    const assumptionRows=d.fields.map(f=>[f.label+' ('+f.unit+')',...active.map(k=>state.rows[k][f.key])]);
    const sharedRows=[['Jämförelseperiod (år)',r.years],...(d.shared||[]).map(f=>[f.label+' ('+f.unit+')',state.shared[f.key]])];
    const yearRows=Array.from({length:r.years+1},(_,i)=>[i,...active.slice(1).map(k=>r.comparison[k].yearly[i])]);
    const field=d.fields.find(f=>f.key===state.sensitive);
    const sensHead=['Alternativ','−'+state.range+' %','Angivet värde','+'+state.range+' %'];
    const thRows=thresholds.map((t,i)=>[labels[active[i+1]],t.title,t.value,t.text]);
    const method='Årsbeloppen antas oförändrade. Engångskostnader uppstår vid start. Ingen diskontering, inflation, skatt, moms eller restvärde ingår. '+d.resultNote+' Känslighetsanalysen ändrar en vald förutsättning, inte nuläget.';
    const parts=[['Vad händer om…?',d.title],['Underlag',sourceText()],[],['Gemensamma antaganden'],...sharedRows,[],header,...assumptionRows,[],['Resultat',...active.map(k=>labels[k])],...rows,[],['Känslighet: '+field.label+' ('+field.unit+')'],sensHead,...sensRows,[],['Brytpunkter'],...thRows,[],['År',...active.slice(1).map(k=>labels[k]+' (kr)')],...yearRows,[],['Metod',method]];
    report=parts.map(row=>row.map(v=>typeof v==='number'?fmt(v,2):v).join(' | ')).join('\n');
    // Keep calculation inputs and key outputs numeric in separate Excel tabs.
    const currencyMetrics=[
      ['Resultat (kr om inget annat anges)',...active.map(k=>labels[k])],
      [d.metric+' ('+d.metricUnit+')',...active.map(k=>r.comparison[k].value)],
      ['Engångskostnad (kr)',...active.map(k=>r.comparison[k].initial)],
      ['Årlig ekonomisk effekt (kr)',...active.map(k=>r.comparison[k].annual)],
      ['Nettoeffekt under perioden (kr)',...active.map(k=>r.comparison[k].total)],
      ['Återbetalning av merkostnad (år)',...active.map(k=>k==='base'?'Utgångspunkt':r.comparison[k].payback??'Ingen återbetalning')]
    ];
    if(state.mode==='capacity')currencyMetrics.push(
      ['Frigjord tid (tim/år)',...active.map(k=>r.comparison[k].hours)],
      ['Värde av tidsvinst (kr/år)',...active.map(k=>r.comparison[k].gross)],
      ['Realiserad tidskostnadseffekt (kr/år)',...active.map(k=>r.comparison[k].gross*state.shared.realize/100)]);
    const sensitivityNumbers=sensitivity(state,r).flatMap(x=>x.values.map((v,i)=>[labels[x.k],[-state.range,0,state.range][i],v.input,v.total??'Kan inte beräknas']));
    workbook=[
      ['Underlag',[[d.title,sourceText()],[],['Gemensamma antaganden'],...sharedRows,[],header,...assumptionRows,[],['Metod',method]]],
      ['Resultat',[...currencyMetrics,[],['Detaljer',...active.map(k=>labels[k])],...rows,[],['Brytpunkter'],...thRows]],
      ['Känslighet',[[field.label+' ('+field.unit+')'],['Alternativ','Ändring (%)','Ändrat värde','Nettoeffekt (kr)'],...sensitivityNumbers]],
      ['År för år',[['År',...active.slice(1).map(k=>labels[k]+' (kr)')],...yearRows]]
    ];
    const htmlTable=(headers,rs)=>'<table class="sc-report-table"><thead><tr>'+headers.map(v=>'<th>'+esc(v)+'</th>').join('')+'</tr></thead><tbody>'+rs.map(row=>'<tr>'+row.map(v=>'<td>'+esc(typeof v==='number'?fmt(v,2):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
    $('sc-print-report').innerHTML='<h1>FunktionLab | Vad händer om…?</h1><h2>'+esc(d.title)+'</h2><p>'+esc(sourceText())+' • '+r.years+' år</p><h3>Antaganden</h3>'+htmlTable(['Gemensam förutsättning','Värde'],sharedRows)+htmlTable(header,assumptionRows)+'<h3>Jämförelse</h3>'+htmlTable(['Resultat',...active.map(k=>labels[k])],rows)+'<h3>Känslighet: '+esc(field.label)+'</h3>'+htmlTable(sensHead,sensRows)+'<h3>Brytpunkter</h3>'+thresholds.map((t,i)=>'<p><strong>'+labels[active[i+1]]+': '+esc(t.title)+'</strong><br>'+esc(t.value)+'<br>'+esc(t.text)+'</p>').join('')+'<h3>Utfall över tid (kr)</h3>'+htmlTable(['År',...active.slice(1).map(k=>labels[k])],yearRows)+'<p>'+esc(method)+'</p>';
  }
  function render() {
    $('sc-data-state').textContent=sourceText();$('sc-range-label').textContent=state.range+' %';
    inputsValid();
    current=compute(state);
    outputBtns.forEach(id=>$(id).disabled=!current);
    $('sc-analysis').hidden=!current;$('sc-history').hidden=!current;
    if(!current){
      $('sc-error').textContent='Fyll i giltiga värden för nuläget och de alternativ som visas. Jämförelseperioden ska vara 1–30 hela år.';
      $('sc-summary').textContent='Resultatet visas när underlaget är komplett.';
      $('sc-result-note').textContent='';$('sc-sensitivity-note').textContent='';
      outputs.forEach(id=>$(id).innerHTML='');$('sc-print-report').innerHTML='';report='';workbook=[];return;
    }
    $('sc-error').textContent='';
    const r=current, active=r.active.slice(1), values=r.comparison;
    const best=Math.max(...active.map(k=>values[k].total)), winners=active.filter(k=>Math.abs(values[k].total-best)<.01);
    $('sc-summary').textContent=best>=0.5?(winners.length>1?'Båda alternativen har samma högsta beräknade nettoeffekt: ':labels[winners[0]]+' ger högst beräknad ekonomisk effekt: ')+money(best)+' efter '+r.years+' år jämfört med nuläget.':best<=-0.5?'Inget alternativ förbättrar ekonomin jämfört med nuläget under den valda perioden.':'Den högsta beräknade nettoeffekten är oförändrad jämfört med nuläget.';
    $('sc-kpis').innerHTML=active.map(k=>'<article class="sc-kpi '+(values[k].total<-.005?'sc-negative':'')+'"><small>'+labels[k]+' · efter '+r.years+' år</small><strong>'+signed(values[k].total)+'</strong><span>'+signed(values[k].annual)+'/år'+(state.mode==='capacity'?' · '+fmt(Math.abs(values[k].hours),1)+(values[k].hours<0?' fler tim/år':' frigjorda tim/år'):'')+'</span></article>').join('');
    const rows=comparisonRows(state,r);
    table('sc-comparison',['Jämförelse',...r.active.map(k=>labels[k])],rows,[rows.length-2]);
    $('sc-result-note').textContent=r.d.resultNote;
    chart(r);historyChart(r);
    const field=r.d.fields.find(f=>f.key===state.sensitive), sens=sensitivity(state,r);
    const sensRows=sens.map(x=>[labels[x.k],...x.values.map(v=>v.total===null?'Kan inte beräknas':signed(v.total)+' vid '+val(v.input,field.unit))]);
    table('sc-sensitivity',['Nettoeffekt efter '+r.years+' år','−'+state.range+' %','Angivet värde','+'+state.range+' %'],sensRows);
    $('sc-sensitivity-note').textContent='Ändrar '+field.label.toLocaleLowerCase('sv-SE')+' i varje alternativ för sig. Nuläget är oförändrat.';
    const thresholds=active.map(k=>threshold(state,k,r));
    $('sc-thresholds').innerHTML=thresholds.map((t,i)=>'<article><small>'+labels[active[i]]+'</small><h5>'+esc(t.title)+'</h5><strong>'+esc(t.value)+'</strong><p>'+esc(t.text)+'</p></article>').join('');
    makeReport(r,rows,sensRows,thresholds);
  }
  $('sc-fields').addEventListener('input',e=>{const el=e.target;if(!el.matches('input[data-scenario]'))return;state.rows[el.dataset.scenario][el.dataset.key]=fieldValue(el);markEdited();render()});
  $('sc-shared').addEventListener('input',e=>{const el=e.target;if(!el.matches('input[data-key]'))return;state.shared[el.dataset.key]=fieldValue(el);markEdited();render()});
  $('sc-years').addEventListener('input',e=>{state.shared.years=fieldValue(e.target);markEdited();render()});
  $('sc-use-b').addEventListener('change',e=>{state.useB=e.target.checked;markEdited();setup()});
  $('sc-type').addEventListener('change',e=>{const mode=e.target.value;if(!Object.hasOwn(definitions,mode))return;state=states[mode]||(states[mode]=fresh(mode));$('sc-copy-status').textContent='';setup()});
  $('sc-example').addEventListener('click',()=>{state=states[state.mode]=fresh(state.mode);setup();$('sc-copy-status').textContent='Exempeldata har fyllts i.'});
  $('sc-reset').addEventListener('click',()=>{state=states[state.mode]=fresh(state.mode,false);setup();$('sc-copy-status').textContent='Ange era egna uppgifter. Engångskostnader och övriga kostnader kan anges som noll.'});
  $('sc-input-actions').addEventListener('click',e=>{const b=e.target.closest('[data-sc-copy-base]');if(!b)return;state.rows[b.dataset.scCopyBase]={...state.rows.base};markEdited();setup()});
  $('sc-sensitive').addEventListener('change',e=>{state.sensitive=e.target.value;render()});
  $('sc-range').addEventListener('input',e=>{state.range=Number(e.target.value);render()});
  function download(name,content,type){
    const a=document.createElement('a'), url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  $('sc-export').addEventListener('click',()=>{if(!current)return;if(typeof window.flExportWorkbook==='function'){window.flExportWorkbook(workbook,'funktionlab-scenario');return} $('sc-copy-status').textContent='Excel-exporten kunde inte startas. Spara kalkylen eller kopiera beslutsunderlaget.'});
  $('sc-copy').addEventListener('click',async()=>{if(!report)return;try{await navigator.clipboard.writeText(report);$('sc-copy-status').textContent='Beslutsunderlaget har kopierats.'}catch(e){$('sc-copy-status').textContent='Kopiering stöds inte här. Ladda i stället ner underlaget som Excel.'}});
  $('sc-print').addEventListener('click',()=>{if(!current)return;document.body.classList.add('sc-print-mode');$('sc-print-report').setAttribute('aria-hidden','false');window.print()});
  window.addEventListener('afterprint',()=>{document.body.classList.remove('sc-print-mode');$('sc-print-report').setAttribute('aria-hidden','true')});
  $('sc-save').addEventListener('click',()=>{if(current)download('funktionlab-scenario.json',JSON.stringify({version:1,...state},null,2),'application/json')});
  $('sc-open').addEventListener('click',()=>$('sc-project-file').click());
  $('sc-project-file').addEventListener('change',async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    try{
      if(f.size>100000)throw Error('size');
      const raw=JSON.parse(await f.text());
      if(raw.version!==1||!validate(raw))throw Error('format');
      const clean=fresh(raw.mode,false);
      clean.useB=raw.useB;clean.shared.years=raw.shared.years;clean.sensitive=raw.sensitive;clean.range=raw.range;
      clean.source=['example','modified','own'].includes(raw.source)?raw.source:'own';
      const d=definitions[raw.mode];for(const field of d.shared||[])clean.shared[field.key]=raw.shared[field.key];
      for(const k of keys)for(const field of d.fields){
        const v=raw.rows[k]?.[field.key];
        clean.rows[k][field.key]=validNumber(v,field.max)?v:null;
      }
      state=states[clean.mode]=clean;setup();$('sc-copy-status').textContent='Kalkylen har öppnats.';
    }catch(err){$('sc-copy-status').textContent='Filen kunde inte öppnas. Välj en giltig kalkylfil sparad från detta verktyg.'}
  });
  setup();
})();
