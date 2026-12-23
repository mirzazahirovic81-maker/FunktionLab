(function(){
  const root=document.getElementById('affarsmatch-demo');if(!root)return;
  const buttons=[...document.querySelectorAll('#affarsmatch-section [data-sd-start]')],
    fields=[...root.querySelectorAll('.sd-field')],
    cards=[...root.querySelectorAll('.sd-result')],
    scan=root.querySelector('#sd-scan'),wire=root.querySelector('.sd-transfer'),status=root.querySelector('#sd-status'),
    progress=root.querySelector('#sd-progress'),progressLabel=root.querySelector('#sd-progress-label'),
    progressDetail=root.querySelector('#sd-progress-detail'),bar=root.querySelector('#sd-progress-bar'),
    profileNote=root.querySelector('#sd-profile-note'),workspace=root.querySelector('#sd-workspace'),
    resultPanel=root.querySelector('#sd-result-panel');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait=ms=>new Promise(r=>setTimeout(r,reduced?0:ms));
  let running=false;
  const total=fields.length+1+cards.length;
  function showStage(label,detail,done,state){
    if(progressLabel.textContent!==label)progressLabel.textContent=label;progressDetail.textContent=detail;
    bar.value=done;progress.dataset.state=state;
  }
  function scrollToStage(element){
    element.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start',inline:'nearest'});
  }
  function showResultsOnMobile(){
    if(!matchMedia('(max-width: 720px)').matches||!workspace.getClientRects().length)return false;
    const r=workspace.getBoundingClientRect(),result=resultPanel.getBoundingClientRect();
    // Växla till resultat endast om besökaren fortfarande befinner sig i demoarbetsytan.
    if(r.top<window.innerHeight&&r.bottom>96&&result.top>window.innerHeight*.65){
      scrollToStage(resultPanel);
      return true;
    }
    return false;
  }
  async function runDemo(){
    if(running)return;
    running=true;buttons.forEach(button=>{button.disabled=true;button.textContent='Demonstration pågår'});
    cards.forEach(c=>c.hidden=true);
    fields.forEach(f=>{f.firstElementChild.textContent='';f.classList.remove('active')});
    status.textContent='Företagets uppgifter fylls i…';
    scan.classList.remove('active');wire.classList.remove('active');
    profileNote.textContent='De fiktiva företagsuppgifterna fylls i automatiskt.';
    workspace.hidden=false;progress.hidden=false;bar.max=total;
    showStage('Företagets uppgifter fylls i','Fyller i företagets uppgifter',0,'running');
    progress.focus({preventScroll:true});
    scrollToStage(progress);
    // Låt förflyttningen avslutas innan den första sökprofilen börjar fyllas i.
    await wait(480);
    let completed=0;
    for(const f of fields){
      f.classList.add('active');
      for(const char of f.dataset.example){f.firstElementChild.textContent+=char;if(!reduced)await wait(22)}
      f.classList.remove('active');completed++;
      showStage('Företagets uppgifter fylls i',completed+' av '+fields.length+' fält ifyllda',completed,'running');
      await wait(160);
    }
    profileNote.textContent='Uppgifterna är klara. Nu visas hur FunktionLab söker fram möjliga kunder.';
    scan.classList.add('active');wire.classList.add('active');
    status.textContent='Letar efter företag med behov som passar erbjudandet…';
    showStage('Visar hur en sökning går till','Letar efter företag med passande behov',completed,'running');
    await wait(1400);
    wire.classList.remove('active');scan.classList.remove('active');completed++;
    profileNote.textContent='Sökningen är simulerad. Se vilka fiktiva kundförslag den ger.';
    showStage('Visar resultatet','0 av '+cards.length+' fiktiva kundförslag',completed,'running');
    status.textContent='Visar möjliga kunder från den simulerade sökningen…';
    if(showResultsOnMobile())await wait(400);
    for(let i=0;i<cards.length;i++){
      cards[i].hidden=false;completed++;
      const detail=(i+1)+' av '+cards.length+' fiktiva kundförslag';
      status.textContent=detail;
      showStage('Visar resultatet',detail,completed,'running');
      await wait(350);
    }
    status.textContent=cards.length+' fiktiva kundförslag';
    showStage('Demonstrationen är klar',status.textContent,total,'complete');
    running=false;buttons.forEach(button=>{button.disabled=false;button.textContent='↻ Spela upp igen'});
  }
  buttons.forEach(button=>button.addEventListener('click',runDemo));
})();