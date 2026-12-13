# FunktionLab

## Utveckling och publicering

Ändra startsidan i `verktygslada-template.html`, inte i genererade `index.html`.
Ändra verktygslådans layout i `verktygslada-template.html` och dess gemensamma kod i `core.js` och `style.css`.
Varje verktyg har en egen mapp under `verktyg/` med `meta.json`, `view.html` och vid behov `style.css` och `logic.js`.
Kör `python build.py` från projektmappen för att generera `index.html` och en omdirigering från `verktygslada.html`. Nya verktyg registreras automatiskt; använd unikt ID och motsvarande vy-ID (`<id>-view`).
GitHub Actions kör samma byggscript före publicering från main. GitHub Pages måste använda GitHub Actions som källa. Behåll eventuell befintlig CNAME och domäninställningar.
Kundanpassade offertassistenter ligger kvar på ursprungliga sökvägar och får inte byta namn.
