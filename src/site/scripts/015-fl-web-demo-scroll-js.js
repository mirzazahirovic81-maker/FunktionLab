
(function(){
  'use strict';
  const page=document.getElementById('fl-business-demo');
  const demos=document.getElementById('fl-web-demos');
  if(!page || !demos) return;
  page.querySelectorAll('[data-fl-web-scroll]').forEach(button=>button.addEventListener('click',()=>{
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    demos.focus({preventScroll:true});
    demos.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
  }));
})();
