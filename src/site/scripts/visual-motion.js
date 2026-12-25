// Visa startsidans nedåtpil bara medan heron är synlig.
const heroScrollButton=document.querySelector('#fl-start [data-hero-scroll]');
const startHero=document.querySelector('#fl-start .fl-main-hero');
if(heroScrollButton&&startHero&&typeof IntersectionObserver==='function'){
  const heroObserver=new IntersectionObserver(([entry])=>{
    heroScrollButton.hidden=!entry.isIntersecting;
  });
  heroObserver.observe(startHero);
}

// One visible photograph at a time, to avoid competing motion while reading.
(()=>{
  const photos=[...document.querySelectorAll('[data-fl-wave]')];
  if(!photos.length||typeof IntersectionObserver!=='function')return;
  const ratios=new Map();
  // Every overlay uses the exact visible image box, including mobile crops.
  // Change the SVG viewBox instead of extending the SVG outside the photo.
  const fit=photo=>{
    const img=photo.querySelector('img'),svg=photo.querySelector('.fl-home-wave-light');
    if(!img||!svg||!img.complete||!img.naturalWidth||!img.naturalHeight)return false;
    const r=img.getBoundingClientRect(),p=photo.getBoundingClientRect();
    if(!r.width||!r.height)return false;
    const css=getComputedStyle(img);
    const nw=img.naturalWidth,nh=img.naturalHeight;
    let sx=r.width/nw,sy=r.height/nh;
    if(css.objectFit!=='fill'){
      let scale=css.objectFit==='contain'||css.objectFit==='scale-down'?Math.min(sx,sy):Math.max(sx,sy);
      if(css.objectFit==='none')scale=1;
      if(css.objectFit==='scale-down')scale=Math.min(1,scale);
      sx=sy=scale;
    }
    const pos=css.objectPosition.split(/\s+/);
    const offset=(v,space)=>v?.endsWith('%')?parseFloat(v)*space/100:v?.endsWith('px')?parseFloat(v):v==='left'||v==='top'?0:v==='right'||v==='bottom'?space:space/2;
    const x=offset(pos[0],r.width-nw*sx),y=offset(pos[1],r.height-nh*sy);
    svg.setAttribute('viewBox',[-x/sx,-y/sy,r.width/sx,r.height/sy].join(' '));
    svg.setAttribute('preserveAspectRatio','none');
    Object.assign(svg.style,{left:(r.left-p.left-photo.clientLeft)+'px',top:(r.top-p.top-photo.clientTop)+'px',width:r.width+'px',height:r.height+'px',right:'auto',bottom:'auto'});
    return true;
  };
  const sync=()=>{
    const candidates=photos.filter(photo=>(ratios.get(photo)||0)>=.75&&photo.getClientRects().length);
    const center=window.innerHeight/2;
    const distance=photo=>{const r=photo.getBoundingClientRect();return Math.abs(r.top+r.height/2-center)};
    candidates.sort((a,b)=>distance(a)-distance(b));
    const active=document.hidden?null:candidates.find(fit);
    photos.forEach(photo=>photo.classList.toggle('fl-home-wave-visible',photo===active));
  };
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)ratios.set(entry.target,entry.isIntersecting?entry.intersectionRatio:0);
    sync();
  },{threshold:[0,.75,.9,1]});
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(sync):null;
  photos.forEach(photo=>{
    observer.observe(photo);
    const img=photo.querySelector('img');
    if(img){
      resize?.observe(img);
      resize?.observe(photo);
      img.addEventListener('load',sync);
      img.addEventListener('error',sync);
    }
  });
  window.addEventListener('resize',sync);
  document.addEventListener('visibilitychange',sync);
})();

