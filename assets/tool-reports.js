(()=>{const R=window.FLReport;if(!R)return;const configs={
'flp-pdf':['Jämför energianvändning','#flp-report'],
'peak-print':['Hitta effekttoppar','#peak-results'],
'inv-print':['Jämför investeringar','#inv-result-rows'],
'sc-print':['Scenarioanalys','#scenario-view .sc-output'],
'ab-print':['Återbruka eller köpa nytt?','#aterbruk-view .ab-results'],
'ea-print':['Energianalys','#ea-printReport'],
'sync-print':['Samordnade åtgärder','#sync-result-rows']};
function wrapTable(selector){const n=document.querySelector(selector);if(!n)return '';const t=n.closest('table');if(!t)return R.snapshot(selector);const c=t.cloneNode(true);c.querySelectorAll('button').forEach(b=>b.remove());return c.outerHTML;}
document.addEventListener('click',e=>{const b=e.target.closest('button');const cfg=b&&configs[b.id];if(!cfg)return;const node=document.querySelector(cfg[1]);if(!node)return;e.preventDefault();e.stopImmediatePropagation();let content=R.snapshot(cfg[1]);if(b.id==='inv-print')content=R.snapshot('#inv-recommendation')+wrapTable(cfg[1])+R.snapshot('#inv-bars');if(b.id==='sync-print')content=R.snapshot('#sync-stats')+wrapTable(cfg[1]);R.show({role:'FunktionLab | Verktygslådan',title:cfg[0],body:R.section('Resultat','<div class="fl-tool-snapshot">'+content+'</div>')});},true);})();