
(function(){
const backdrop=document.getElementById('fl-thanks-backdrop');
const x=document.getElementById('fl-thanks-x');
const home=document.getElementById('fl-thanks-home');
function closeThanks(){backdrop.classList.remove('fl-visible');backdrop.setAttribute('aria-hidden','true');document.body.classList.remove('fl-modal-open');history.replaceState(null,'',location.pathname+location.search);}
function syncThanks(){if(location.hash==='#tack'){backdrop.classList.add('fl-visible');backdrop.setAttribute('aria-hidden','false');document.body.classList.add('fl-modal-open');x.focus();}else{backdrop.classList.remove('fl-visible');backdrop.setAttribute('aria-hidden','true');document.body.classList.remove('fl-modal-open');}}
x.addEventListener('click',closeThanks);home.addEventListener('click',closeThanks);
backdrop.addEventListener('click',e=>{if(e.target===backdrop)closeThanks()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&backdrop.classList.contains('fl-visible'))closeThanks()});
window.addEventListener('hashchange',syncThanks);window.addEventListener('pageshow',syncThanks);syncThanks();
})();

