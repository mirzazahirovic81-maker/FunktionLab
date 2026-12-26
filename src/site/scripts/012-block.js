(function(){
  const root=document.getElementById('affarsmatch-demo');if(!root)return;
  const buttons=[...root.querySelectorAll('[data-sd-start]')],
    fields=[...root.querySelectorAll('.sd-field')],
    cards=[...root.querySelectorAll('.sd-result')],
    scan=root.querySelector('#sd-scan'),wire=root.querySelector('.sd-transfer'),status=root.querySelector('#sd-status'),
    progress=root.querySelector('#sd-progress'),progressLabel=root.querySelector('#sd-progress-label'),
    progressDetail=root.querySelector('#sd-progress-detail'),bar=root.querySelector('#sd-progress-bar'),
    profileNote=root.querySelector('#sd-profile-note'),workspace=root.querySelector('#sd-workspace'),
    resultPanel=root.querySelector('#sd-result-panel'),
    output=document.getElementById('sd-output'),outputStatus=document.getElementById('sd-output-status'),
    report=document.getElementById('affarsmatch-leveransexempel'),
    caption=report?.querySelector('.fl-am-report-caption'),reportLink=root.querySelector('.fl-am-demo-report-link');
  if(!buttons.length||!output||!outputStatus||!report||!caption||!reportLink)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait=ms=>new Promise(r=>setTimeout(r,reduced?0:ms));
  // Ge besökaren tid att läsa varje steg, även på en liten skärm.
  const timing={intro:800,field:2000,profileReady:2000,match:4500,result:3000};
  let running=false;
  const total=fields.length+1+cards.length;
  // Utan JavaScript är det färdiga exemplet synligt som vanlig sidtext.
  report.hidden=true;
  outputStatus.textContent='När sökningen är klar visas ett färdigt, fiktivt kundförslag här.';
  buttons.forEach(button=>button.hidden=false);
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
  function finishDemo(){
    fields.forEach(f=>{f.firstElementChild.textContent=f.dataset.example;f.classList.remove('active')});
    cards.forEach(c=>c.hidden=false);
    scan.classList.remove('active');wire.classList.remove('active');
    status.textContent=cards.length+' fiktiva kundförslag';
    profileNote.textContent='Sökprofilen matchades mot fiktiva affärssignaler.';
    showStage('Exempelsökningen är klar',status.textContent,total,'complete');
    running=false;
    buttons.forEach(button=>{button.disabled=false;button.textContent='Sök på nytt ↻'});
    reportLink.hidden=false;
    report.hidden=false;
    caption.textContent='Kundförslag 1 av '+cards.length+' · Fiktivt exempel';
    outputStatus.textContent=cards.length+' fiktiva kundförslag hittades. Här är det fullständiga kundunderlaget för Nordhamn Fastigheter AB.';
    if(inView(workspace)&&!inView(output))scrollToStage(output);
  }
  async function runDemo(){
    if(running)return;
    running=true;
    buttons.forEach(button=>{button.disabled=true;button.textContent='Exempelsökning pågår'});
    report.hidden=true;reportLink.hidden=true;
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
    await wait(timing.intro);
    let completed=0;
    for(const f of fields){
      f.classList.add('active');f.firstElementChild.textContent=f.dataset.example;
      completed++;
      showStage('Sökprofilen fylls i',completed+' av '+fields.length+' uppgifter ifyllda',completed,'running');
      await wait(timing.field);
      f.classList.remove('active');
    }
    profileNote.textContent='Sökprofilen är klar. Nästa steg är att matcha erbjudandet mot affärssignaler.';
    status.textContent='Sökprofilen är klar';
    showStage('Sökprofilen är klar','Samtliga uppgifter är ifyllda',completed,'running');
    await wait(timing.profileReady);
    profileNote.textContent='Sökprofilen är klar. Nu matchas erbjudandet mot affärssignaler.';
    scan.classList.add('active');wire.classList.add('active');
    status.textContent='Letar efter företag med passande behov…';
    showStage('Matchar erbjudandet mot affärssignaler','Simulerad marknadssökning',completed,'running');
    await wait(timing.match);
    wire.classList.remove('active');scan.classList.remove('active');completed++;
    showStage('Tar fram kundförslag','0 av '+cards.length+' fiktiva kundförslag',completed,'running');
    if(matchMedia('(max-width: 720px)').matches&&inView(workspace)&&!inView(resultPanel))scrollToStage(resultPanel);
    for(let i=0;i<cards.length;i++){
      cards[i].hidden=false;completed++;
      const detail=(i+1)+' av '+cards.length+' fiktiva kundförslag';
      status.textContent=detail;
      showStage('Tar fram kundförslag',detail,completed,'running');
      await wait(timing.result);
    }
    finishDemo();
  }
  buttons.forEach(button=>button.addEventListener('click',runDemo));
})();
