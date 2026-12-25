# FunktionLab

## Källkod och sidstruktur

- `site_pages.py`: sidregister, sökmetadata, URL:er och rendering.
- `src/site/layout.html`: gemensam webbplatsram.
- `src/site/components/`: meny, sidhuvud, sidfot, ikoner och dialoger.
- `src/site/pages/`: åtta egna innehållssidor.
- `src/site/styles/`: befintliga stilkomponenter i bevarad kaskadordning.
- `src/site/scripts/` och `core.js`: delade och sidspecifika funktioner.
- `verktyg/<id>/`: tolv verktyg med metadata, vy, stil och beräkningar.
- `assets/`: bilder, stilar och gemensamma resurser.
- Kund- och demonstrationssidor behåller befintliga adresser och kundanpassningar.
- `Backend/` är en inaktiv serverskiss och publiceras inte.

## Bygg och förhandsgranska

```bash
python3 build_public.py
python3 tests/quality.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Öppna http://127.0.0.1:8765/ . Avsluta med Ctrl+C.

`build.py` är en alternativ ingång till samma byggfunktion.
Endast `dist/` publiceras; ändra aldrig genererade filer där direkt.
De 21 riktiga sidorna byggs från gemensamma komponenter, med egen titel, beskrivning och canonical.
Gamla hash-länkar och äldre adresser har kompatibilitetsomdirigeringar.
Kundspecifika offertassistenter kopieras oförändrade.

## Kvalitet och publicering

Alla grenar med namnet `kvalitetslyft-*` testas utan att publiceras.
Endast godkända byggen på `main` kan publiceras.
Se `tests/README.md` för testkommandon och begränsningar.
Den befintliga CSS-kaskaden och beräkningsmotorerna har avsiktligt bevarats för att begränsa förändringsrisken. Fortsatt konsolidering är en separat uppgift.
