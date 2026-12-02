# Bevis – Del 2

Mappen innehåller bevis från Del 2-körningarna, en undermapp per verktyg.

- `cypress/screenshots/` och `cypress/videos/` - Cypress. Videomappen är ignorerad av Git eftersom filerna är stora.
- `selenium/` - skärmbild som sparas när ett Selenium-testfall misslyckas.
- `wdio/` - skärmbild som sparas när ett WebdriverIO-testfall misslyckas.
- `runs/` - underlag per körning från `qa/run-del2.ps1`: verktyg, version, exitkod och körtid.

## Filerna från 2026-12-02

De skärmbilder som ligger här nu kommer från en kontroll av testharnessen, inte från ett test av appen.

Q2-WF-01 kördes i alla fyra verktyg med en påhittad sessionsfil för att kontrollera att webbläsaren startar, att sessionsinjektionen körs och att felmeddelandena blir läsbara. Alla fyra avbröt på kontrollpunkt A1 eftersom en påhittad session inte ger någon inloggning. Skärmbilderna visar därför Qlerifys inloggningssida.

Dessa filer är inte testresultat för appen och ska inte räknas som Pass, Fail eller Blocked i någon rapport.
