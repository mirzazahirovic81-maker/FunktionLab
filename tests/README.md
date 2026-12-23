# Tester

Bygg med `python3 build_public.py`.

- `python3 tests/quality.py`: HTML-struktur, URL:er, metadata, resurser, sitemap, isolering, JS-syntax och oförändrade kundsidor.
- `node tests/scenario.test.cjs`: oberoende numeriska regressionstester.
- `python3 tests/public_smoke.py`: Chromium på 1440 och 390 px, gamla länkar, historik, katalog, alla tolv exempel, investering, import/export och kontaktmodal utan inskickning.

Installera Chromium via `python3 -m pip install playwright` och `python3 -m playwright install chromium`.
För äldre Mac kan `python3 tests/quality.py --skip-node` användas som lokal statisk kontroll. GitHub Actions kör samtliga tester utan undantag.

Dessa tester ersätter äldre testskript som förutsatte hash-navigering och en enda HTML-fil. De utgör inte en fullständig kontroll av alla möjliga beräkningar, filformat, webbläsare eller verklig leverans av kontaktformulär.
