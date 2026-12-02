# Bevis – Del 2

Mappen innehåller bevis från Del 2-körningarna, en undermapp per verktyg.

- `cypress/screenshots/` och `cypress/videos/` - Cypress. Videomappen är ignorerad av Git eftersom filerna är stora.
- `selenium/` - skärmbild som sparas när ett Selenium-testfall misslyckas.
- `wdio/` - skärmbild som sparas när ett WebdriverIO-testfall misslyckas.
- `runs/` - underlag per körning från `qa/run-del2.ps1`: verktyg, version, exitkod och körtid.

## Vad som ligger här nu

### runs/

Underlag från mätserien den 2026-12-02: Q2-WF-01 kört tre gånger i varje verktyg mot den inloggade appen.

- `2026-12-02-matserie-q2-wf-01.json` - verktyg, körningsnummer, exitkod och körtid i millisekunder för alla tolv körningar.
- `2026-12-02-<verktyg>-korning3.log` - utskriften från den tredje körningen i respektive verktyg.

Alla tolv körningar fick Pass. Resultaten är sammanställda i [testresultat-del2.md](../../del2/testresultat-del2.md).

### Skärmbilder

Skärmbilderna sparas bara när ett testfall misslyckas. De som ligger här kommer från arbetet med att få harnessen på plats, inte från ett bekräftat produktfel:

- `selenium/q2-wf-01-fail.png` - körning med en påhittad sessionsfil. Visar inloggningssidan, eftersom sessionen inte gav någon inloggning.
- `wdio/Q2-WF-01-...png` - körning som stoppades av WebdriverIOs krav på att en selektor matchar exakt ett element. Felet låg i testkoden och är rättat.

Dessa filer ska inte räknas som Pass, Fail eller Blocked i någon rapport.

### cypress/videos/

Cypress spelar in video vid varje körning. Mappen är ignorerad av Git eftersom filerna är stora.
