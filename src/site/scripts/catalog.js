/* Filter server-rendered cards; all links are usable without JavaScript. */
(() => {
  const search = document.getElementById('search');
  const results = document.getElementById('catalog-results');
  const count = document.getElementById('lab-count');
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...results.querySelectorAll('[data-tool-category]')];
  const empty = document.getElementById('catalog-empty');
  let active = 'Alla';
  function render() {
    const term = search.value.toLocaleLowerCase('sv-SE').trim();
    let shown = 0;
    for (const card of cards) {
      const match = (active === 'Alla' || card.dataset.toolCategory === active) &&
        card.dataset.toolSearch.toLocaleLowerCase('sv-SE').includes(term);
      card.hidden = !match;
      if (match) shown++;
    }
    for (const filter of filters) {
      const selected = filter.dataset.filter === active;
      filter.classList.toggle('selected', selected);
      filter.setAttribute('aria-pressed', String(selected));
    }
    count.textContent = shown === cards.length ? 'Alla verktyg visas' : shown + ' verktyg hittades';
    empty.hidden = shown !== 0;
  }
  search.addEventListener('input', render);
  for (const filter of filters) filter.addEventListener('click', () => {active = filter.dataset.filter; render();});
  render();
})();
