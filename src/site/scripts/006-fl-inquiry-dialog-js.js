
(function(){
  const overlay=document.getElementById('fl-contact-overlay');
  const close=document.getElementById('fl-contact-close');
  const content=document.getElementById('fl-contact-content');
  if(!overlay||!close||!content)return;
  let previousFocus=null,previousOverflow='';
  function renderInquiry(templateId,formId,subject){
    const source=document.getElementById('fl-contact-config')?.content.querySelector('form');
    const template=document.getElementById(templateId);
    if(!source||!template||!source.action||!source.querySelector('[name="access_key"]')?.value)return false;
    const fragment=template.content.cloneNode(true);
    const target=fragment.querySelector('#'+formId);
    if(!target)return false;
    target.action=source.action;
    target.method=source.method;
    source.querySelectorAll('input[name="botcheck"],input[type="hidden"]').forEach(input=>target.appendChild(input.cloneNode(true)));
    const subjectField=target.querySelector('[name="subject"]');
    if(!subjectField)return false;
    if(subject)subjectField.value=subject;
    content.replaceChildren(fragment);
    return true;
  }
  function contactPayload(form){
    const payload=new FormData(form);
    let fields=null;
    if(form.id==='fl-affarsmatch-request-form'){
      fields=[['company','Företagets namn'],['business','Verksamhet'],['offer','Vad erbjuder ni?'],['search','Vilka kunder söker ni?']];
    }else if(form.id==='fl-web-request-form'){
      fields=[['company','Företagets namn'],['business','Typ av verksamhet'],['needs','Meddelande']];
    }
    if(fields){
      payload.set('message',fields.map(([name,label])=>label+':\n'+(String(payload.get(name)||'').trim()||'Ej angivet')).join('\n\n'));
      fields.forEach(([name])=>payload.delete(name));
    }
    return payload;
  }
  function show(topic,webOffering){
    previousFocus=document.activeElement;
    previousOverflow=document.body.style.overflow;
    overlay.classList.remove('is-contact-page','is-affarsmatch-inquiry','is-web-inquiry','is-general-inquiry');
    let ready=false;
    if(topic==='Affärsmatchning'){
      overlay.classList.add('is-affarsmatch-inquiry');
      ready=renderInquiry('fl-affarsmatch-inquiry-template','fl-affarsmatch-request-form','Förfrågan: Affärsmatchning');
    }else if(topic==='Interaktiv webbplats'){
      overlay.classList.add('is-web-inquiry');
      const cardTitle=webOffering==='komplett'?'Förfrågan om ny webbplats':
        webOffering==='funktion'?'Förfrågan om en interaktiv funktion':null;
      const subject=webOffering==='komplett'?'Förfrågan: Komplett interaktiv webbplats':
        webOffering==='funktion'?'Förfrågan: Interaktiv funktion till befintlig webbplats':'Förfrågan: Interaktiv webblösning';
      ready=renderInquiry('fl-web-inquiry-template','fl-web-request-form',subject);
      if(ready&&cardTitle){
        const heading=content.querySelector('#fl-contact-heading');
        if(heading)heading.textContent=cardTitle;
      }
    }else{
      overlay.classList.add('is-general-inquiry');
      ready=renderInquiry('fl-general-inquiry-template','fl-page-form',topic?'Förfrågan: '+topic:null);
      if(ready&&topic){
        const label=content.querySelector('[data-inquiry-topic]');
        if(label)label.textContent=topic;
        const field=content.querySelector('textarea[name="message"]');
        if(field)field.value='Hej! Jag vill skicka en förfrågan om '+topic+'.\n\n';
      }
    }
    if(!ready)content.innerHTML='<div class="fl-inquiry-feedback"><h2 id="fl-contact-heading">Kontaktformuläret är tillfälligt otillgängligt</h2><p>Försök igen om en stund eller använd kontakt@funktionlab.se.</p></div>';
    overlay.hidden=false;
    document.body.style.overflow='hidden';
    overlay.querySelector('.fl-contact-dialog').scrollTop=0;
    close.focus();
  }
  function hide(){
    overlay.hidden=true;
    document.body.style.overflow=previousOverflow;
    if(previousFocus?.isConnected)previousFocus.focus();
  }
  document.querySelectorAll('[data-contact-trigger],#fl-contact-open').forEach(el=>el.addEventListener('click',e=>{
    e.preventDefault();closeMenu();show(el.dataset.contactTopic||null,el.dataset.webOffering||null);
  }));
  content.addEventListener('submit',async e=>{
    if(!['fl-page-form','fl-affarsmatch-request-form','fl-web-request-form'].includes(e.target.id))return;
    e.preventDefault();
    const form=e.target,status=form.querySelector('[role=status]'),send=form.querySelector('.fl-contact-send');
    if(!form.reportValidity()||send.disabled)return;
    send.disabled=true;status.textContent='Skickar meddelandet…';
    try{
      const response=await fetch(form.action,{method:'POST',body:contactPayload(form),headers:{Accept:'application/json'}});
      const result=await response.json();
      if(!response.ok||!(result.success===true||result.success==='true'))throw new Error('Web3Forms kunde inte bekräfta mottagandet');
      if(!content.contains(form))return;
      content.innerHTML='<div class="fl-inquiry-feedback"><span class="fl-inquiry-check" aria-hidden="true">✓</span><h2 id="fl-contact-heading" tabindex="-1">Tack för ert meddelande.</h2><p>FunktionLab återkommer via mejl.</p></div>';
      if(!overlay.hidden)content.querySelector('#fl-contact-heading').focus();
    }catch(err){
      if(content.contains(form)){status.textContent='Meddelandet kunde inte skickas. Försök igen om en stund.';send.disabled=false;}
    }
  });
  close.addEventListener('click',hide);
  overlay.addEventListener('click',e=>{if(e.target===overlay)hide()});
  document.addEventListener('keydown',e=>{
    if(overlay.hidden)return;
    if(e.key==='Escape'){e.preventDefault();hide();return;}
    if(e.key==='Tab'){
      const nodes=[...overlay.querySelectorAll('button:not(:disabled),input:not([tabindex="-1"]):not([type=hidden]):not(:disabled),textarea:not(:disabled),a[href],select:not(:disabled)')].filter(el=>el.getClientRects().length);
      if(!nodes.length)return;
      const first=nodes[0],last=nodes[nodes.length-1];
      if(!nodes.includes(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus();return;}
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
  });
})();
