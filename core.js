/* Shared menu and in-page scroll actions. Page navigation uses native links. */
const $ = id => document.getElementById(id);
function closeMenu() {
  $('sidebar')?.classList.remove('open');
  $('overlay')?.classList.remove('on');
  $('menu')?.setAttribute('aria-expanded', 'false');
}
$('menu')?.addEventListener('click', () => {
  const opened = $('sidebar').classList.toggle('open');
  $('overlay')?.classList.toggle('on', opened);
  $('menu').setAttribute('aria-expanded', String(opened));
});
$('overlay')?.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && $('sidebar')?.classList.contains('open')) {
    closeMenu();
    $('menu')?.focus();
  }
});
document.addEventListener('click', event => {
  const button = event.target.closest('[data-hero-scroll], [data-eff-scroll]');
  if (!button) return;
  const target = $(button.hasAttribute('data-eff-scroll') ? 'fl-eff-app' :
    (button.getAttribute('aria-controls') || 'affarsmatch-home-card'));
  if (!target) return;
  event.preventDefault();
  target.focus({preventScroll: true});
  target.scrollIntoView({block: 'start', behavior:
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
});
if ($('year')) $('year').textContent = String(new Date().getFullYear());
if (matchMedia('(max-width: 850px)').matches) {
  document.querySelectorAll('main img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
}
