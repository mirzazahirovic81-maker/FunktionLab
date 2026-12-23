
/* FunktionLab 1.0 – gemensamt, transparent gränssnitt. Inga analysvärden fabriceras här. */
(function(){
'use strict';
const settings={"savings": {"method": "Energi per intervall omvandlas vid behov till medeleffekt. Profiler och observationer beräknas från importerade tidsstämplar. Driftprofilen påverkar tolkningen.", "limit": "Jämförelser mellan tidsperioder är inte väder- eller verksamhetsnormaliserade. Scenarier är antaganden, inte uppmätta besparingar.", "demo": "fls-demo", "export": "fls-export-pdf"}, "period": {"method": "Månadsdata för vald period jämförs mot referensperioden. Skillnad i kWh och procent beräknas från samma månadsunderlag.", "limit": "Olika väder, beläggning och ofullständiga månader kan påverka jämförbarheten.", "demo": "flp-demo", "export": "flp-pdf"}, "anomaly": {"method": "Avvikelser identifieras med vald statistisk metod eller gränsvärden. Resultatet visar berörd rad och varför värdet markerats.", "limit": "En statistisk avvikelse är inte automatiskt ett fel. Resultatet beror på datakvalitet och valda gränser.", "demo": "fla-demo", "export": "fla-export"}, "chart": {"method": "Diagram byggs från de valda kolumnerna. Visualiseringar och sammanfattningar utgår från samma inlästa tabell.", "limit": "Diagram visar mönster men bevisar inte orsakssamband. Kontrollera urval, enheter och saknade värden.", "demo": "flchart-example", "export": "flchart-png"}, "peak": {"method": "Effekttoppar identifieras i den importerade tidsserien. Energi per intervall måste relateras till intervallets längd för att ge kW.", "limit": "Beräknade tariffkostnader är förenklade och ersätter inte nätägarens faktiska tariffvillkor.", "demo": "peak-demo", "export": "peak-export"}, "invest": {"method": "Alternativ jämförs med angiven kalkylränta, tidsperiod och kostnads-/nyttoantaganden. Resultaten beräknas på inmatade värden.", "limit": "Framtida kostnader och besparingar är prognoser. Ändrade antaganden kan ändra rangordningen.", "demo": "inv-example", "export": "inv-export"}, "scenario": {"method": "Nuläge och scenario beräknas från samma typ av indata. Differensen visar konsekvensen av justerade antaganden.", "limit": "Resultatet är en känslighetsberäkning, inte en prognos eller garanti för framtida utfall.", "demo": "sc-example", "export": "sc-print"}, "workflow": {"method": "Processbilden genereras från dina steg, beslut, ordningsföljd och roller. Exporterade bilder återger diagrammet.", "limit": "Diagrammet visar det du har matat in; det kontrollerar inte om processen är komplett eller följer en viss standard.", "demo": "[data-wf-preset=\"purchase\"]", "export": "wf-svg"}, "aterbruk": {"method": "Alternativen jämförs med inmatade kostnader, livslängder, utbyten och klimatantaganden över vald period.", "limit": "Klimatvärden och framtida kostnader är antaganden; resultatet är en förenklad livscykeljämförelse.", "demo": "ab-example", "export": "ab-csv"}};
const names=["savings", "period", "anomaly", "chart", "peak", "invest", "scenario", "workflow", "aterbruk"];
function boot(){
 for(const [id,p] of Object.entries(settings)){
  const host=document.getElementById(id+'-view');if(!host)continue;
  host.classList.add('fl-v1-tool');
  const head=host.querySelector('.section-head');if(!head)continue;
  const intro=document.createElement('div');intro.className='fl-v1-intro';
  intro.innerHTML='<span class="fl-v1-eyebrow">FUNKTIONLAB / '+(id==='workflow'?'SKAPA':id==='invest'||id==='scenario'||id==='aterbruk'?'JÄMFÖR':'ANALYSERA')+'</span><div class="fl-v1-steps" aria-label="Arbetsgång"><span><b>01</b> Ladda upp</span><span><b>02</b> Analysera</span><span><b>03</b> Använd resultatet</span></div>';
  head.insertAdjacentElement('afterend',intro);
  const demo=document.querySelector(p.demo[0]==='['?p.demo:'#'+p.demo);
  if(demo&&host.contains(demo)){
    demo.textContent='▶ Visa komplett exempel';
    demo.setAttribute('title','Ladda realistiska exempeluppgifter i den ordinarie funktionen');
  }
  const guide=document.createElement('details');guide.className='fl-v1-method';
  const summary=document.createElement('summary');summary.textContent='Så fungerar beräkningen · metod och begränsningar';
  const inner=document.createElement('div');inner.className='fl-v1-method-body';
  const method=document.createElement('p');const strong=document.createElement('strong');strong.textContent='Så fungerar det: ';method.append(strong,document.createTextNode(p.method));
  const limit=document.createElement('p');const b=document.createElement('strong');b.textContent='Att tänka på: ';limit.append(b,document.createTextNode(p.limit));
  inner.append(method,limit);guide.append(summary,inner);
  host.append(guide);
  const exportControl=document.getElementById(p.export);
  if(exportControl&&host.contains(exportControl)){
    exportControl.setAttribute('title','Resultatet skapas från den aktuella funktionen och dina inmatade uppgifter');
  }
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
