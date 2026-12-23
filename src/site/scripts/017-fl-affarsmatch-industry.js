(() => {
  const selector = document.getElementById('fl-am-industry-select');
  const name = document.getElementById('fl-am-industry-name');
  const description = document.getElementById('fl-am-industry-description');
  const image = document.getElementById('fl-am-industry-image');
  if (!selector || !name || !description || !image) return;
  const examples = {
    tech: { name: 'Teknikkonsulter', description: 'Företag som förstärker sin tekniska organisation, planerar investeringar eller utvecklar produktionen kan behöva extern specialistkompetens inom exempelvis energi, installation eller projektering.', image: '/assets/images/bransch-energi.webp' },
    recruit: { name: 'Rekryteringsföretag', description: 'Företag som annonserar efter kompetens inom de yrkesroller ni arbetar med kan vara relevanta att kontakta om rekryteringsstöd. Särskilt när de växer eller behöver tillsätta flera tjänster.', image: '/assets/images/affarsmatch-rekrytering.webp' },
    it: { name: 'IT-företag', description: 'Företag som rekryterar IT-kompetens, etablerar nya kontor eller utvecklar sin digitala verksamhet kan behöva stöd inom IT-drift, systemintegration eller informationssäkerhet.', image: '/assets/images/affarsmatch-it.webp' },
    service: { name: 'Serviceföretag', description: 'Nya etableringar, utökade lokaler eller verksamheter som växer kan skapa behov av exempelvis lokalvård, fastighetsservice eller andra återkommande servicetjänster.', image: '/assets/images/affarsmatch-service.webp' },
    property: { name: 'Fastighetsrelaterade företag', description: 'Fastighetsägare som utvecklar sitt bestånd, rekryterar teknisk personal eller förändrar förvaltningen kan behöva hjälp med underhåll, installationer och energieffektivisering.', image: '/assets/images/bransch-fastighet.webp' }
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
