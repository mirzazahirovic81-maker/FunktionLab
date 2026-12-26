(function(){
  const root=document.getElementById('affarsmatch-demo');if(!root)return;
  const buttons=[...root.querySelectorAll('[data-sd-start]')],
    fields=[...root.querySelectorAll('.sd-field')],
    cards=[...root.querySelectorAll('.sd-result')],
    scan=root.querySelector('#sd-scan'),wire=root.querySelector('.sd-transfer'),status=root.querySelector('#sd-status'),
    progress=root.querySelector('#sd-progress'),progressLabel=root.querySelector('#sd-progress-label'),
    progressDetail=root.querySelector('#sd-progress-detail'),bar=root.querySelector('#sd-progress-bar'),
    profileNote=root.querySelector('#sd-profile-note'),workspace=root.querySelector('#sd-workspace'),
    resultPanel=root.querySelector('#sd-result-panel'),skip=root.querySelector('#sd-skip'),
    output=document.getElementById('sd-output'),outputStatus=document.getElementById('sd-output-status'),
    report=document.getElementById('affarsmatch-leveransexempel'),
    caption=report?.querySelector('.fl-am-report-caption'),reportLink=root.querySelector('.fl-am-demo-report-link');
  if(!skip||!output||!outputStatus||!report||!caption||!reportLink)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait=ms=>new Promise(r=>setTimeout(r,reduced?0:ms));
  let running=false,complete=false,sequence=0;
  const total=fields.length+1+cards.length;
  // Utan JavaScript är det färdiga exemplet synligt som vanlig sidtext.
  report.hidden=true;
  outputStatus.textContent='När sökningen är klar visas ett färdigt, fiktivt kundförslag här.';
  buttons.forEach(button=>button.hidden=false);skip.hidden=false;
  function showStage(label,detail,done,state){
    if(progressLabel.textContent!==label)progressLabel.textContent=label;
    progressDetail.textContent=detail;bar.value=done;progress.dataset.state=state;
  }
  function scrollToStage(element){
    element.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start',inline:'nearest'});
  }
  function inView(element){
    const r=element.getBoundingClientRect();
    return r.top<window.innerHeight&&r.bottom>96;
  }
  function showReport(fromSearch,focus){
    report.hidden=false;
    caption.textContent=fromSearch?'Kundförslag 1 av '+cards.length+' · Fiktivt exempel':'Fiktivt kundförslag';
    outputStatus.textContent=fromSearch
      ?cards.length+' fiktiva kundförslag hittades. Här är det fullständiga kundunderlaget för Nordhamn Fastigheter AB.'
      :'Förhandsvisning av ett färdigt kundunderlag från det fiktiva exemplet.';
    skip.textContent='Till kundförslaget ↓';
    if(focus){report.focus({preventScroll:true});scrollToStage(report);}
  }
  function finishDemo(focus){
    fields.forEach(f=>{f.firstElementChild.textContent=f.dataset.example;f.classList.remove('active')});
    cards.forEach(c=>c.hidden=false);
    scan.classList.remove('active');wire.classList.remove('active');
    status.textContent=cards.length+' fiktiva kundförslag';
    profileNote.textContent='Sökprofilen matchades mot fiktiva affärssignaler.';
    showStage('Exempelsökningen är klar',status.textContent,total,'complete');
    running=false;complete=true;
    buttons.forEach(button=>{button.disabled=false;button.textContent='Sök på nytt ↻'});
    reportLink.hidden=false;
    showReport(true,focus);
    if(!focus&&inView(workspace)&&!inView(output))scrollToStage(output);
  }
  async function runDemo(){
    if(running)return;
    const run=++sequence;
    running=true;complete=false;
    buttons.forEach(button=>{button.disabled=true;button.textContent='Exempelsökning pågår'});
    report.hidden=true;reportLink.hidden=true;
    skip.textContent='Visa kundförslaget direkt ↓';
    outputStatus.textContent='Sökningen pågår. Kundförslaget visas här när matchningen är klar.';
    cards.forEach(c=>c.hidden=true);
    fields.forEach(f=>{f.firstElementChild.textContent='';f.classList.remove('active')});
    status.textContent='Sökprofilen fylls i…';
    scan.classList.remove('active');wire.classList.remove('active');
    profileNote.textContent='De fiktiva företagsuppgifterna fylls i automatiskt.';
    workspace.hidden=false;progress.hidden=false;bar.max=total;
    showStage('Sökprofilen fylls i','Utgår från företagets erbjudande och målgrupp',0,'running');
    progress.focus({preventScroll:true});
    scrollToStage(progress);
    await wait(350);if(run!==sequence)return;
    let completed=0;
    for(const f of fields){
      f.classList.add('active');f.firstElementChild.textContent=f.dataset.example;
      completed++;
      showStage('Sökprofilen fylls i',completed+' av '+fields.length+' uppgifter ifyllda',completed,'running');
      await wait(320);if(run!==sequence)return;
      f.classList.remove('active');
    }
    profileNote.textContent='Sökprofilen är klar. Nu matchas erbjudandet mot affärssignaler.';
    scan.classList.add('active');wire.classList.add('active');
    status.textContent='Letar efter företag med passande behov…';
    showStage('Matchar erbjudandet mot affärssignaler','Simulerad marknadssökning',completed,'running');
    await wait(1200);if(run!==sequence)return;
    wire.classList.remove('active');scan.classList.remove('active');completed++;
    showStage('Tar fram kundförslag','0 av '+cards.length+' fiktiva kundförslag',completed,'running');
    if(matchMedia('(max-width: 720px)').matches&&inView(workspace)&&!inView(resultPanel))scrollToStage(resultPanel);
    for(let i=0;i<cards.length;i++){
      cards[i].hidden=false;completed++;
      const detail=(i+1)+' av '+cards.length+' fiktiva kundförslag';
      status.textContent=detail;
      showStage('Tar fram kundförslag',detail,completed,'running');
      await wait(340);if(run!==sequence)return;
    }
    finishDemo(false);
  }
  buttons.forEach(button=>button.addEventListener('click',runDemo));
  skip.addEventListener('click',()=>{
    if(running){sequence++;finishDemo(true);}
    else if(complete){showReport(true,true);}
    else{showReport(false,true);}
  });
})();
