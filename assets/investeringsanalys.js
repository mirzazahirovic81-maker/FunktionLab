
(function(){
const el=id=>document.getElementById(id);
const sample=()=>[{name:'Alternativ A',cost:'500000',saving:'85000',annual:'10000',residual:'0'},{name:'Alternativ B',cost:'750000',saving:'135000',annual:'12000',residual:'0'}];
let items=sample();let current=[];let lastValid=false;
const money=n=>new Intl.NumberFormat('sv-SE',{maximumFractionDigits:0}).format(n)+' kr';
const num=n=>new Intl.NumberFormat('sv-SE',{maximumFractionDigits:1}).format(n);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cols=[['name','Namn','text'],['cost','Grundinvestering (kr)','number'],['saving','Årlig besparing (kr/år)','number'],['annual','Årlig merkostnad (kr/år)','number'],['residual','Restvärde efter kalkylperioden (kr)','number'],['life','Teknisk livslängd (år, 0 = ingen reinvestering)','number'],['replacement','Kostnad per reinvestering (kr)','number']];
function renderInputs(){el('inv-options').innerHTML=items.map((o,i)=>`<div class="inv-option"><div class="inv-option-head"><h4>Alternativ ${i+1}</h4><button class="inv-btn danger" type="button" data-inv-remove="${i}" ${items.length<=2?'disabled':''}>Ta bort</button></div><div class="inv-fields">${cols.map(([key,label,type])=>`<div class="inv-field ${key==='name'?'inv-wide':''}"><label for="inv-${i}-${key}">${label}</label><input id="inv-${i}-${key}" data-inv-i="${i}" data-inv-key="${key}" type="${type}" ${type==='number'?'min="0" step="any"':''} value="${esc(o[key]??'0')}"></div>`).join('')}</div></div>`).join('');calculate()}
function model(o,years,rate,change){const cost=Number(o.cost),saving=Number(o.saving)*(1+change),annual=Number(o.annual),residual=Number(o.residual),life=Number(o.life??0),replacement=Number(o.replacement??0),net=saving-annual;let npv=-cost,lcc=cost,reinvest=0;const flow=[-cost];for(let y=1;y<=years;y++){const rep=life>0&&y<years&&y%life===0?replacement:0,rv=y===years?residual:0,d=(1+rate)**y;reinvest+=rep;npv+=(net-rep+rv)/d;lcc+=(annual+rep-rv)/d;flow.push(flow[y-1]+net-rep+rv)}return{name:o.name,cost,net,npv,lcc,reinvest,life,replacement,residual,flow,payback:net>0?cost/net:null}}
// Use the original model's annual, undiscounted values. Only the presentation changes.
const flowColors=['#315b89','#168477','#a65a42','#7757a0','#82702a','#ad3b73'];
const flowDashes=['','7 4','3 3','10 3 2 3','2 4 8 4'];
let flowYear=null,flowWidth=0,flowYears=0;
function flowStep(span,count){
 const rough=Math.max(1,span/count),base=10**Math.floor(Math.log10(rough));
 return [1,2,2.5,5,10].map(v=>v*base).find(v=>v>=rough)||base*10;
}
function renderFlow(rows,years){
 const chart=el('inv-flow-chart');
 const width=Math.max(280,Math.round(chart.clientWidth||780)),compact=width<560;
 flowWidth=width;flowYear=flowYear===null||flowYear===flowYears?years:Math.max(0,Math.min(years,flowYear));flowYears=years;
 const height=compact?282:Math.min(380,Math.max(320,Math.round(width*.37)));
 const values=rows.flatMap(r=>r.flow),min=Math.min(0,...values),max=Math.max(0,...values);
 if(!Number.isFinite(max-min)){chart.innerHTML='<p class="inv-error">Kassaflödet är för stort för att visas i diagrammet.</p>';return;}
 // The zero line remains present even when all alternatives are negative or all values are zero.
 const step=flowStep(max-min,compact?4:5),lo=Math.floor(min/step)*step,hi=Math.ceil(max/step)*step;
 const bottom=lo===hi?lo-step:lo,top=lo===hi?hi+step:hi;
 if(!Number.isFinite(top-bottom)){chart.innerHTML='<p class="inv-error">Kassaflödet är för stort för att visas i diagrammet.</p>';return;}
 const magnitude=Math.max(Math.abs(bottom),Math.abs(top));
 const divisor=magnitude>=10000000?1000000:magnitude>=10000?1000:1;
 const unit=divisor===1000000?'mnkr':divisor===1000?'tkr':'kr';
 const fmt=new Intl.NumberFormat('sv-SE',{maximumFractionDigits:Math.min(6,Math.max(0,Math.ceil(-Math.log10(step/divisor))+2))});
 const tick=v=>fmt.format(v/divisor);
 const labelWidth=Math.max(tick(bottom).length,tick(top).length);
 const left=Math.max(compact?57:74,Math.min(110,labelWidth*7+15)),right=width-17,plotTop=32,plotBottom=height-44;
 const x=j=>left+j/years*(right-left),y=v=>plotTop+(top-v)/(top-bottom)*(plotBottom-plotTop);
 const yTicks=[];for(let i=0;i<=Math.round((top-bottom)/step);i++)yTicks.push(bottom+i*step);
 const yearStep=[1,2,3,4,5,10,15,20,25,50,100].find(n=>n>=years/(compact?4:7))||100;
 const yearTicks=[0];for(let j=yearStep;j<years;j+=yearStep)if(years-j>=yearStep*.55)yearTicks.push(j);yearTicks.push(years);
 const color=i=>flowColors[i%flowColors.length],dash=i=>flowDashes[Math.floor(i/flowColors.length)%flowDashes.length];
 const stroke=i=>`stroke="${color(i)}" stroke-width="2.5" stroke-dasharray="${dash(i)||'none'}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"`;
 const swatch=i=>`<svg width="29" height="12" viewBox="0 0 29 12" aria-hidden="true"><line x1="2" y1="6" x2="27" y2="6" ${stroke(i)}/></svg>`;
 const first=r=>r.flow.findIndex(v=>v>=0);
 const firstText=r=>first(r)<0?'Ej inom kalkylperioden':first(r)===0?'År 0 (start)':`År ${first(r)}`;
 const axisFont=compact?11:12;
 chart.innerHTML=`<div class="inv-flow-plot"><svg class="inv-flow-svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="inv-flow-svg-title inv-flow-svg-desc" style="width:100%;height:auto">
 <title id="inv-flow-svg-title">Ackumulerat kassaflöde per kalkylår</title><desc id="inv-flow-svg-desc">Kassaflöde i ${unit}. Nollinjen skiljer negativa och positiva värden. Varje linje visar ett investeringsalternativ. År 0 visar grundinvesteringen. Värdena vid varje årsslut inkluderar eventuella reinvesteringar och restvärdet vid periodens slut. Värdena är odiskonterade.</desc>
 <rect x="${left}" y="${plotTop}" width="${right-left}" height="${Math.max(0,y(0)-plotTop)}" fill="#f2f8f6"/>
 <rect x="${left}" y="${y(0)}" width="${right-left}" height="${Math.max(0,plotBottom-y(0))}" fill="#fcf5f3"/>
 <text x="${left}" y="17" font-size="${axisFont}" fill="#365666" font-weight="650">Ack. kassaflöde (${unit})</text>
 ${yTicks.map(v=>`<g><line x1="${left}" y1="${y(v)}" x2="${right}" y2="${y(v)}" stroke="${v===0?'#687b89':'#dbe6e8'}" stroke-width="${v===0?1.8:1}"${v===0?' stroke-dasharray="5 3"':''}/><text x="${left-8}" y="${y(v)}" dominant-baseline="middle" text-anchor="end" font-size="${axisFont}" fill="#365666" font-weight="${v===0?700:400}">${esc(tick(v))}</text></g>`).join('')}
 ${yearTicks.map(j=>`<g><line x1="${x(j)}" y1="${plotTop}" x2="${x(j)}" y2="${plotBottom}" stroke="#dbe6e8" stroke-width="1"/><text x="${x(j)}" y="${plotBottom+17}" text-anchor="${j===0?'start':j===years?'end':'middle'}" font-size="${axisFont}" fill="#365666">${j}</text></g>`).join('')}
 <path d="M${left} ${plotTop} V${plotBottom} H${right}" fill="none" stroke="#9bafb8" stroke-width="1.2"/>
 <text x="${(left+right)/2}" y="${height-7}" text-anchor="middle" font-size="${axisFont}" fill="#365666" font-weight="650">Kalkylår</text>
 ${rows.map((r,i)=>`<polyline class="inv-flow-series" fill="none" ${stroke(i)} points="${r.flow.map((v,j)=>`${x(j)},${y(v)}`).join(' ')}"><title>${esc(r.name)}: ${esc(money(r.flow[years]))} vid år ${years}</title></polyline>${rows.length<=6?[0,years,...(first(r)>0&&first(r)<years?[first(r)]:[])].map(j=>`<circle cx="${x(j)}" cy="${y(r.flow[j])}" r="3" fill="white" stroke="${color(i)}" stroke-width="1.7"><title>${esc(r.name)}, år ${j}: ${esc(money(r.flow[j]))}</title></circle>`).join(''):''}`).join('')}
 <line data-flow-cursor="" x1="${x(flowYear)}" x2="${x(flowYear)}" y1="${plotTop}" y2="${plotBottom}" stroke="#536674" stroke-dasharray="3 4" opacity=".8"/>
 ${rows.map((r,i)=>`<circle data-flow-marker="${i}" cx="${x(flowYear)}" cy="${y(r.flow[flowYear])}" r="${rows.length<=6?4:2.5}" fill="${color(i)}" stroke="#fff" stroke-width="1.1"><title>${esc(r.name)}: ${esc(money(r.flow[flowYear]))}</title></circle>`).join('')}
 </svg></div>
 <div class="inv-flow-controls"><label for="inv-flow-year">Visa årsvärden: <strong data-flow-year-label>År ${flowYear}</strong></label><div class="inv-flow-range"><span>0</span><input id="inv-flow-year" type="range" min="0" max="${years}" step="1" value="${flowYear}" aria-label="Välj kalkylår för kassaflödet"><span>${years}</span></div></div>
 <div class="inv-flow-legend" role="list" aria-label="Kassaflöde per alternativ">${rows.map((r,i)=>`<div class="inv-flow-card" role="listitem"><div class="inv-flow-name">${swatch(i)}<strong>${esc(r.name)}</strong></div><div class="inv-flow-selected"><span data-flow-card-year>År ${flowYear}</span><strong data-flow-value="${i}">${esc(money(r.flow[flowYear]))}</strong></div><div class="inv-flow-details"><span>År 0: ${esc(money(r.flow[0]))}</span><span>Slut år ${years}: ${esc(money(r.flow[years]))}</span><span>Första år med minst 0 kr: ${firstText(r)}</span></div></div>`).join('')}</div>
 <p class="inv-note inv-flow-note">År 0 visar grundinvesteringen som ett utflöde. Nollinjen markerar balans. Värdena beräknas vid årsslut utan diskontering, inklusive reinvesteringar och restvärde vid periodens slut. Ett senare år kan åter bli negativt.</p>`;
 // The chart can be rendered by the isolated calculation tests as well as a browser.
 if(typeof chart.querySelector!=='function')return;
 const slider=chart.querySelector('#inv-flow-year');
 slider.addEventListener('input',()=>{
  flowYear=Number(slider.value);
  chart.querySelector('[data-flow-year-label]').textContent=`År ${flowYear}`;
  chart.querySelectorAll('[data-flow-card-year]').forEach(n=>{n.textContent=`År ${flowYear}`});
  chart.querySelectorAll('[data-flow-value]').forEach((n,i)=>{n.textContent=money(rows[i].flow[flowYear])});
  const cursor=chart.querySelector('[data-flow-cursor]');cursor.setAttribute('x1',x(flowYear));cursor.setAttribute('x2',x(flowYear));
  chart.querySelectorAll('[data-flow-marker]').forEach((n,i)=>{n.setAttribute('cx',x(flowYear));n.setAttribute('cy',y(rows[i].flow[flowYear]));n.querySelector('title').textContent=`${rows[i].name}: ${money(rows[i].flow[flowYear])}`});
 });
}
function calculate(){const years=Number(el('inv-years').value),rate=Number(el('inv-rate').value)/100,change=Number(el('inv-energy-change').value)/100;
let error='';if(!el('inv-years').value||!Number.isInteger(years)||years<1||years>100)error='Ange en kalkylperiod mellan 1 och 100 år.';
if(!el('inv-rate').value||!Number.isFinite(rate)||rate<0||rate>1)error='Ange en kalkylränta mellan 0 och 100 %.';
if(!el('inv-energy-change').value||!Number.isFinite(change)||change< -1||change>10)error='Ange en förändring av besparingen mellan −100 och 1 000 %.';
if(items.some(o=>!o.name.trim()||['cost','saving','annual','residual'].some(k=>o[k]===''||!Number.isFinite(Number(o[k]))||Number(o[k])<0)))error='Fyll i namn och alla belopp med giltiga tal som är 0 eller större.';
if(items.some(o=>!Number.isInteger(Number(o.life??0))||Number(o.life??0)<0||Number(o.life??0)>100||!Number.isFinite(Number(o.replacement??0))||Number(o.replacement??0)<0||o.life===''||o.replacement===''||(Number(o.replacement??0)>0&&!Number(o.life??0))))error='Ange giltig livslängd och reinvesteringskostnad. Kostnad kräver livslängd över 0 år.';
el('inv-error').textContent=error;lastValid=!error;el('inv-export').disabled=!!error;el('inv-print').disabled=!!error;
if(error){el('inv-recommendation').textContent='Komplettera investeringsalternativen eller testa med exempeldata.';el('inv-result-rows').innerHTML='';el('inv-bars').innerHTML='';el('inv-cashflow').textContent='';el('inv-flow-chart').innerHTML='';return}
current=items.map(o=>model(o,years,rate,change));
el('inv-cashflow').textContent='Utveckling från grundinvesteringen till kalkylperiodens slut. Välj ett år för att jämföra exakta belopp.';
renderFlow(current,years);
const best=current.reduce((a,b)=>b.npv>a.npv?b:a);const tied=current.filter(x=>Math.abs(x.npv-best.npv)<0.005).length>1;
el('inv-recommendation').innerHTML=`<span class="inv-muted">${tied?'Delad förstaplats':'Högst beräknat nettonuvärde'}</span><strong>${esc(tied?'Flera likvärdiga alternativ':best.name)}</strong><p>${tied?'Flera alternativ har samma nettonuvärde.':esc(best.name)+' ger högst beräknat ekonomiskt värde med de angivna antagandena.'} ${best.npv<0?'Samtliga alternativ har negativt nettonuvärde och når därmed inte kalkylräntans avkastningskrav.':'Högst nettonuvärde innebär inte automatiskt bäst val om alternativens funktion eller risk skiljer sig.'}</p><b>${money(best.npv)} i nettonuvärde</b>`;
el('inv-result-rows').innerHTML=current.map(r=>`<tr class="${r===best?'inv-best':''}"><td>${esc(r.name)}${r===best?' ★':''}</td><td>${money(r.cost)}</td><td>${money(r.net)}</td><td>${money(r.npv)}</td><td>${r.payback===null?'Ej möjlig':num(r.payback)+' år'}</td><td>${money(r.lcc)}</td></tr>`).join('');
const max=Math.max(1,...current.map(r=>Math.abs(r.npv)));el('inv-bars').innerHTML=current.map(r=>`<div class="inv-bar-row"><span>${esc(r.name)}</span><div class="inv-bar-track"><div class="inv-bar-fill ${r.npv<0?'negative':''}" style="width:${Math.max(1,Math.abs(r.npv)/max*100)}%"></div></div><b>${money(r.npv)}</b></div>`).join('')}
el('inv-options').addEventListener('input',e=>{const input=e.target.closest('[data-inv-key]');if(!input)return;items[Number(input.dataset.invI)][input.dataset.invKey]=input.value;calculate()});
el('inv-options').addEventListener('click',e=>{const btn=e.target.closest('[data-inv-remove]');if(!btn||items.length<=2)return;items.splice(Number(btn.dataset.invRemove),1);renderInputs()});
['inv-years','inv-rate','inv-energy-change'].forEach(id=>el(id).addEventListener('input',calculate));
el('inv-add').addEventListener('click',()=>{if(items.length>=30){el('inv-import-error').textContent='Max 30 alternativ per jämförelse.';return}items.push({name:'Alternativ '+(items.length+1),cost:'',saving:'',annual:'0',residual:'0'});renderInputs()});
el('inv-example').addEventListener('click',()=>{items=sample();renderInputs()});el('inv-clear').addEventListener('click',()=>{items=[1,2].map(i=>({name:'Alternativ '+i,cost:'',saving:'',annual:'0',residual:'0'}));renderInputs()});
function csvCell(s){return '"'+String(s).replace(/"/g,'""')+'"'}
function download(name,text){const blob=new Blob(['\ufeff'+text],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
el('inv-template').addEventListener('click',()=>download('funktionlab-investeringsmall.csv','Namn;Investering;Årlig besparing;Årlig merkostnad;Restvärde;Livslängd;Reinvestering\r\n'+sample().map(o=>[o.name,o.cost,o.saving,o.annual,o.residual,o.life??0,o.replacement??0].map(csvCell).join(';')).join('\r\n')));
el('inv-export').addEventListener('click',()=>{if(!lastValid){el('inv-error').textContent='Korrigera uppgifterna innan export.';return}const lines=[['Alternativ','Investering','Årligt netto','Nettonuvärde','Enkel återbetalning (år)','LCC (exkl. besparingar)','Livslängd','Kostnad per reinvestering','Totala reinvesteringar','Restvärde',...Array.from({length:Number(el('inv-years').value)+1},(_,i)=>'Ackumulerat år '+i)],...current.map(r=>[r.name,r.cost,r.net,r.npv,r.payback===null?'':r.payback,r.lcc,r.life,r.replacement,r.reinvest,r.residual,...r.flow])];download('funktionlab-investeringsjamforelse.csv','Kalkylperiod (år);'+el('inv-years').value+'\r\nKalkylränta (%);'+el('inv-rate').value+'\r\nÄndring av årlig besparing (%);'+el('inv-energy-change').value+'\r\n\r\n'+lines.map(row=>row.map(csvCell).join(';')).join('\r\n'))});
// The report reuses the already-calculated rows and the on-screen recommendation.
function investmentReport(R){
 const amount=n=>new Intl.NumberFormat('sv-SE',{maximumFractionDigits:0}).format(n);
 const inputAmount=n=>new Intl.NumberFormat('sv-SE',{maximumFractionDigits:20}).format(Number(n??0));
 const table=(heads,rows,styles=[])=>`<table class="fl-invest-table"><colgroup><col class="fl-invest-name-col">${heads.slice(1).map(()=>'<col>').join('')}</colgroup><thead><tr>${heads.map((h,i)=>`<th scope="col" class="${i?'fl-invest-number':''}">${R.esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((row,j)=>`<tr><th scope="row">${R.esc(row[0])}</th>${row.slice(1).map((value,i)=>`<td class="fl-invest-number ${styles[j]?.[i]||''}">${R.esc(value)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const economic=current.map(r=>[r.name,amount(r.cost),amount(r.net),amount(r.npv),r.payback===null?'Ej möjlig':num(r.payback),amount(r.lcc)]);
 const inputs=items.map(o=>[o.name,inputAmount(o.cost),inputAmount(o.saving),inputAmount(o.annual),inputAmount(o.residual)]);
 const reinvestment=current.map(r=>[r.name,r.life,inputAmount(r.replacement),amount(r.reinvest),amount(r.flow.at(-1))]);
 const npvStyles=current.map(r=>['','',r.npv<0?'fl-invest-negative':r.npv>0?'fl-invest-positive':'','','']);
 return {role:'Ekonomi',title:'Investeringsanalys',subtitle:'Investeringsjämförelse',logo:location.protocol==='file:'?'assets/images/logo.png':'/assets/images/logo.png',
  metrics:[['Kalkylperiod',el('inv-years').value+' år'],['Kalkylränta',el('inv-rate').value+' %'],['Ändring av årlig besparing',el('inv-energy-change').value+' %']],
  body:`<div class="fl-invest-report">
  <section class="fl-invest-recommendation"><h2>Bedömning</h2><div class="fl-invest-recommendation-content">${el('inv-recommendation').innerHTML}</div></section>
  ${R.section('Ekonomisk jämförelse',table(['Alternativ','Investering (kr)','Årligt netto (kr/år)','Nettonuvärde (kr)','Enkel återbetalning (år)','LCC (kr)'],economic,npvStyles)+
  '<p class="fl-invest-note">Negativt nettonuvärde innebär att alternativet inte når kalkylräntans avkastningskrav. LCC anges exklusive besparingar.</p>')}
  ${R.section('Indata per alternativ',table(['Alternativ','Grundinvestering (kr)','Årlig besparing (kr/år)','Årlig merkostnad (kr/år)','Restvärde (kr)'],inputs)+'<p class="fl-invest-note">Angivna belopp före känslighetsjustering, i samma prisnivå och exklusive eventuell avdragsgill moms.</p>')}
  ${R.section('Reinvesteringar och kassaflöde',table(['Alternativ','Teknisk livslängd (år)','Kostnad per reinvestering (kr)','Totala reinvesteringar (kr)','Ackumulerat kassaflöde vid periodslut (kr)'],reinvestment)+'<p class="fl-invest-note">0 års teknisk livslängd innebär ingen reinvestering. Kassaflödet är odiskonterat och inkluderar restvärde.</p>')}
  ${R.section('Kalkylens antaganden','<p>Årliga kassaflöden och reinvesteringar vid årets slut. Ingen reinvestering vid kalkylperiodens slut. Enkel återbetalning exkluderar reinvesteringar. Skatter och inflation ingår inte. Jämförelsen förutsätter jämförbar funktion och kvalitet.</p>')}
  </div>`,notice:''};
}
el('inv-print').addEventListener('click',()=>{if(!lastValid)return;const R=window.FLReport;R.show(investmentReport(R))});
function parseRows(text){const lines=text.replace(/^\ufeff/,'').trim().split(/\r?\n/).filter(x=>x.trim());if(lines.length<2)throw Error('Tabellen behöver en rubrikrad och minst en datarad.');const delimiter=lines[0].includes('\t')?'\t':lines[0].includes(';')?';':',';
function split(line){const out=[];let val='',quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'){if(quoted&&line[i+1]==='"'){val+='"';i++}else quoted=!quoted}else if(c===delimiter&&!quoted){out.push(val.trim());val=''}else val+=c}out.push(val.trim());return out}
return parseGrid(lines.map(split))}
function parseGrid(grid){const lines=grid.filter(r=>r&&r.some(v=>String(v??'').trim())).map(row=>Array.from(row,v=>String(v??'').trim()));if(lines.length<2)throw Error('Tabellen behöver en rubrikrad och minst en datarad.');
const header=lines[0].map(x=>x.toLocaleLowerCase('sv-SE').replace(/[^a-zåäö]/g,''));const aliases=[['namn','alternativ','name'],['investering','grundinvestering','kostnad','cost'],['årligbesparing','besparing','saving'],['årligmerkostnad','merkostnad','driftunderhåll','driftkostnad','annual'],['restvärde','restvarde','residual'],['livslängd','life'],['reinvestering','replacement']];const pos=aliases.map(a=>header.findIndex(h=>a.includes(h)));if(pos.slice(0,3).some(i=>i<0))throw Error('Rubrikerna Namn, Investering och Årlig besparing måste finnas.');if(lines.length>31)throw Error('Max 30 alternativ kan importeras.');const result=lines.slice(1).map(row=>{const number=k=>{const v=pos[k]<0?'0':(row[pos[k]]||'').replace(/\s/g,'').replace(',','.');if(!/^\d+(\.\d+)?$/.test(v)||!Number.isFinite(Number(v)))throw Error('Kontrollera numeriska värden i importen.');return v};const name=(row[pos[0]]||'').trim();if(!name)throw Error('Ett alternativ saknar namn.');return{name,cost:number(1),saving:number(2),annual:number(3),residual:number(4),life:number(5),replacement:number(6)}});if(result.length<2)throw Error('Importera minst två alternativ.');return result}
function applyImport(next){items=next;el('inv-import-error').textContent='';renderInputs()}
function importText(text){try{applyImport(parseRows(text))}catch(e){el('inv-import-error').textContent=e.message}}
el('inv-import-paste').addEventListener('click',()=>importText(el('inv-paste').value));el('inv-file').addEventListener('change',async e=>{const input=e.target;const f=input.files[0];if(!f)return;if(f.size>1024*1024){el('inv-import-error').textContent='Filen får vara högst 1 MB.';return}try{if(/\.xlsx$/i.test(f.name)){applyImport(parseGrid((await window.flPeriodReadXlsx(f)).rows))}else if(/\.(csv|tsv|txt)$/i.test(f.name)){importText(await f.text())}else throw Error('Ladda upp en Excel- eller CSV-fil.')}catch(err){el('inv-import-error').textContent=err.message||'Kunde inte läsa filen.'}finally{input.value=''}});
renderInputs();
if(typeof window.ResizeObserver==='function'){
 const chart=el('inv-flow-chart');
 const observer=new window.ResizeObserver(()=>{
  const width=Math.max(280,Math.round(chart.clientWidth||780));
  if(lastValid&&current.length&&width!==flowWidth)renderFlow(current,Number(el('inv-years').value));
 });
 observer.observe(chart);
}
})();
