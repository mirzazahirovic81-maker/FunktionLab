(() => {
  const selector = document.getElementById('fl-am-industry-select');
  const name = document.getElementById('fl-am-industry-name');
  const description = document.getElementById('fl-am-industry-description');
  const image = document.getElementById('fl-am-industry-image');
  if (!selector || !name || !description || !image) return;
  const examples = {
    tech: { name: 'Teknikkonsulter', description: 'Hitta företag med potentiella behov av teknisk specialistkompetens.', image: '/assets/images/bransch-energi.webp' },
    recruit: { name: 'Rekryteringsföretag', description: 'Identifiera företag med aktuella rekryteringsbehov.', image: '/assets/images/funktionlab-huvudhero-foretagsmiljo.webp' },
    it: { name: 'IT-företag', description: 'Identifiera verksamheter där tillväxt eller förändringar kan skapa behov av nya digitala lösningar.', image: '/assets/images/om-funktionlab-verktygslada-laptop.webp' },
    service: { name: 'Serviceföretag', description: 'Hitta potentiella kunder i samband med etableringar och verksamhetsförändringar.', image: '/assets/images/bransch-vvs.webp' },
    property: { name: 'Fastighetsrelaterade företag', description: 'Identifiera potentiella behov av installationer, underhåll och tekniska tjänster.', image: '/assets/images/bransch-fastighet.webp' }
  };
  function render() {
    const example = examples[selector.value];
    if (!example) return;
    name.textContent = example.name;
    description.textContent = example.description;
    image.src = example.image;
  }
  selector.addEventListener('change', render);
  render();
})();
