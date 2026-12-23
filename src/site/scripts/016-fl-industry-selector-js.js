
(function(){
  'use strict';
  const select=document.getElementById('fl-industry-select');
  const title=document.getElementById('fl-industry-result-title');
  const description=document.getElementById('fl-industry-description');
  const image=document.getElementById('fl-industry-image');
  const button=document.getElementById('fl-industry-request');
  if(!select||!title||!description||!image||!button)return;
  function update(){
    const option=select.options[select.selectedIndex];
    if(!option)return;
    title.textContent=option.dataset.title;
    description.textContent=option.dataset.description;
    image.src='assets/images/bransch-'+option.value+'.jpg'+(option.dataset.imageVersion?'?v='+encodeURIComponent(option.dataset.imageVersion):'');
    button.dataset.contactTopic='digitala lösningar för '+option.dataset.topic;
  }
  select.addEventListener('change',update);
  update();
})();
