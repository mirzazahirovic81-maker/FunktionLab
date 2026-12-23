
(function () {
  'use strict';
  function track(name, data) {
    if (typeof window.umami !== 'undefined' && typeof window.umami.track === 'function') {
      try { window.umami.track(name, data || {}); } catch (_) {}
    }
  }
  function section() {
    return (location.hash || '#hem').replace(/^#/, '').split('?')[0].slice(0, 70);
  }
  document.addEventListener('click', function (event) {
    var el = event.target.closest('a,button,input[type="radio"],label');
    if (!el) return;
    if (el.matches('[data-contact-trigger], #fl-contact-open')) {
      track('kontakt_oppnad', { plats: section() });
      return;
    }
    if (el.matches('a[href="demomaleri.html"],a[href="demovvs.html"]')) {
      track('foretagsdemo_oppnad', { demo: el.getAttribute('href').replace('.html', '') });
      return;
    }
    if (el.closest('#catalog-results') && el.closest('a,button')) {
      var action = el.closest('a,button');
      track('funktionsval', { funktion: (action.getAttribute('data-go') || action.getAttribute('href') || action.textContent || '').trim().slice(0, 90) });
      return;
    }
    if (el.closest('.fl-viken') || el.closest('[class*="viken"]')) {
      var label = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 65);
      if (label && /^(2-sits|3-sits|Fåtölj|Sand|Marinblå|Salvia|Terrakotta)/i.test(label)) {
        track('soffval', { val: label });
      }
    }
  });
  document.addEventListener('submit', function (event) {
    if (['fl-inline-form','fl-page-form','fl-affarsmatch-request-form','fl-web-request-form'].includes(event.target.id)) track('kontakt_skickforsok');
    if (event.target.id === 'idea-form') track('forslag_skickforsok');
  });
  window.addEventListener('hashchange', function () {
    var value = section();
    if (value && value !== 'hem' && value !== 'verktyg') track('funktion_visad', { funktion: value });
  });
  // Registrera faktisk interaktion, inte bara att en funktion öppnas.
  var usedFunctions = Object.create(null);
  function markUsed(target) {
    var view = target && target.closest && target.closest('.tool-view');
    if (!view || !view.classList.contains('visible')) return;
    var id = (view.id || '').replace(/-view$/, '');
    if (!id || usedFunctions[id]) return;
    usedFunctions[id] = true;
    track('funktion_anvand', { funktion: id });
  }
  document.addEventListener('click', function (event) {
    var action = event.target.closest('button, input[type="button"], input[type="submit"]');
    if (action && !action.matches('[data-go], [data-contact-trigger]')) markUsed(action);
  });
  document.addEventListener('change', function (event) {
    if (event.target.matches('input,select,textarea')) markUsed(event.target);
  });
  window.flTrackUmami = track;
})();
