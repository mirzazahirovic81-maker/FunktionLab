/* Filter only the public resource directory. No network request or data collection. */
(() => {
  const section = document.getElementById('fl-resource-directory');
  if (!section) return;
  const filter = section.querySelector('#fl-resource-filter');
  const controls = section.querySelector('#fl-resource-filter-controls');
  const count = section.querySelector('#fl-resource-count');
  const cards = [...section.querySelectorAll('[data-resource-category]')];
  if (!filter || !controls || !count || !cards.length) return;
  const update = () => {
    let visible = 0;
    for (const card of cards) {
      const shown = filter.value === 'all' || card.dataset.resourceCategory === filter.value;
      card.hidden = !shown;
      if (shown) visible++;
    }
    count.textContent = visible + (visible === 1 ? ' resurs' : ' resurser');
  };
  filter.addEventListener('change', update);
  update();
  controls.hidden = false;
})();
