# FunktionLab

## Projektets struktur

- `verktygslada-template.html` är sidornas gemensamma HTML-källa.
- `src/site/styles/` och `src/site/scripts/` innehåller sidornas CSS och JavaScript.
  Den numeriska ordningen bevarar befintlig CSS-kaskad och skriptens initieringsordning.
  Källfilernas tidigare selektorer och beräkningslogik är medvetet inte omskrivna i denna etapp.
- `core.js` innehåller navigering, verktygskatalog och delad kod.
- `verktyg/<id>/` innehåller ett verktygs metadata, vy, stil och beräkningar.
- `assets/` innehåller delade resurser. Bilder är separata filer, inte stora base64-strängar i huvudkoden.
- `*-verktyg.html` är ingångar till arbetsverktyg som byggs in i huvudwebbplatsen.
- Kund- och demonstrationssidor behåller sina filnamn och kundanpassningar.
- `Backend/` är en inaktiv serverskiss. Den publiceras inte på GitHub Pages.

## Bygg och förhandsgranska

```bash
python3 build_public.py
python3 tests/quality.py
python3 -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Öppna http://localhost:8765/ . Avsluta servern med Ctrl+C.

`build.py` bygger fortfarande den genererade `index.html` som lokala och äldre testflöden använder.
`build_public.py` skapar dessutom `dist/`, den enda mapp som GitHub Pages publicerar.
Den inkluderar endast avsedda publika sidor och resurser. CSS och JavaScript flyttas till separata filer
utan att skriptens synkrona ordning ändras. Gamla innehållsadresser omdirigeras till aktuella tjänster.
Kundspecifika offertassistenter kopieras oförändrade.

## Kvalitetskontroll

```bash
node tests/scenario.test.cjs
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/public_smoke.py
```

GitHub Actions bygget verifierar målstrukturen, beräkningstestet och webbläsarflöden i desktop- och mobilstorlek.
En gren med namnet `kvalitetslyft-*` testas men publiceras inte. Endast `main` kan publiceras, efter godkända tester.
Befintlig domäninställning behålls. Om en CNAME-fil finns i källan kopieras den.
Ändra inte kundsidornas filnamn eller åtkomst utan ett separat beslut.

## Nästa etapp

Riktiga undersidesadresser, fullständig CSS-konsolidering, behovsstyrd laddning och fördjupad import-, export- och säkerhetstestning
är separata utvecklingssteg, inte del av denna riskbegränsade ändring.
