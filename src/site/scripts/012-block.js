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
  // En gemensam, tidsstyrd demo på 10 sekunder. Undvik att stapla fördröjningar.
  const timing={total:10000,intro:200,typing:5500,fieldGap:100,profileReady:300,match:1700};
  const matchEnd=timing.intro+timing.typing+timing.profileReady+timing.match;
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
    const started=performance.now();
    const waitUntil=elapsed=>{
      if(reduced)return Promise.resolve();
      const remaining=started+elapsed-performance.now();
      return remaining>0?new Promise(resolve=>setTimeout(resolve,remaining)):Promise.resolve();
    };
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
    await waitUntil(timing.intro);
    const examples=fields.map(f=>Array.from(f.dataset.example||''));
    const characterCount=examples.reduce((sum,chars)=>sum+chars.length,0);
    const typingBudget=Math.max(0,timing.typing-fields.length*timing.fieldGap);
    let completed=0,typed=0;
    for(const [index,f] of fields.entries()){
      const chars=examples[index],span=f.firstElementChild;
      f.classList.add('active');
      if(reduced){
        span.textContent=chars.join('');
        typed+=chars.length;
      }else{
        let value='';
        for(const char of chars){
          typed++;
          await waitUntil(timing.intro+Math.round(typed*typingBudget/Math.max(1,characterCount))+index*timing.fieldGap);
          value+=char;
          span.textContent=value;
        }
      }
      completed++;
      showStage('Sökprofilen fylls i',completed+' av '+fields.length+' uppgifter ifyllda',completed,'running');
      await waitUntil(timing.intro+Math.round(typed*typingBudget/Math.max(1,characterCount))+completed*timing.fieldGap);
      f.classList.remove('active');
    }
    await waitUntil(timing.intro+timing.typing);
    profileNote.textContent='Sökprofilen är klar. Nästa steg är att matcha erbjudandet mot affärssignaler.';
    status.textContent='Sökprofilen är klar';
    showStage('Sökprofilen är klar','Samtliga uppgifter är ifyllda',completed,'running');
    await waitUntil(timing.intro+timing.typing+timing.profileReady);
    profileNote.textContent='Sökprofilen är klar. Nu matchas erbjudandet mot affärssignaler.';
    scan.classList.add('active');wire.classList.add('active');
    status.textContent='Letar efter företag med passande behov…';
    showStage('Matchar erbjudandet mot affärssignaler','Simulerad marknadssökning',completed,'running');
    await waitUntil(matchEnd);
    wire.classList.remove('active');scan.classList.remove('active');completed++;
    showStage('Tar fram kundförslag','0 av '+cards.length+' fiktiva kundförslag',completed,'running');
    if(matchMedia('(max-width: 720px)').matches&&inView(workspace)&&!inView(resultPanel))scrollToStage(resultPanel);
    for(let i=0;i<cards.length;i++){
      cards[i].hidden=false;completed++;
      const detail=(i+1)+' av '+cards.length+' fiktiva kundförslag';
      status.textContent=detail;
      showStage('Tar fram kundförslag',detail,completed,'running');
      await waitUntil(matchEnd+Math.round((i+1)*(timing.total-matchEnd)/Math.max(1,cards.length)));
    }
    await waitUntil(timing.total);
    finishDemo();
  }
  buttons.forEach(button=>button.addEventListener('click',runDemo));
})();
