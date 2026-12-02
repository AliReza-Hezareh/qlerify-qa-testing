# Testresultat Del 2 – Q2-WF-01 i fyra verktyg

Dokument-ID: QA-DEL2-RES-001
QA-ansvarig: Ali Reza Hezareh
Testspecifikation: [QA-DEL2-TS-001](testspecifikation-del2.md)

## 1. Översikt

| Uppgift | Värde |
|---|---|
| Körningsdatum | 2026-12-02 |
| Testobjekt | Qlerify-appen, `https://app.qlerify.com`, inloggad |
| Miljö | Linux-container, Ubuntu 24.04.5 LTS, Node v22.23.5 |
| Webbläsare | Google Chrome for Testing 158.0.8127.36, headless |
| Driver | chromedriver 158.0.8127.88 för Selenium och WebdriverIO |
| Inloggning | Session exporterad från testarens egen webbläsare och återanvänd av alla fyra verktyg |
| Testfall som kördes | Q2-WF-01 |
| Antal körningar | 3 per verktyg, 12 totalt |
| Version/build av appen | Okänd. Appen visar inget versionsnummer. Bundle `app.a5ae8899.js` |

Appens build identifieras här med filnamnet på JavaScript-bundlen, eftersom appen inte visar något versionsnummer.

## 2. Detaljerad resultattabell

| Test Case ID | Titel | Verktyg | Status | Faktiskt resultat | Förväntat jämfört med faktiskt | Bugg-ID | Kommentar och bevis |
|---|---|---|---|---|---|---|---|
| Q2-WF-01 | Befintligt arbetsflöde finns kvar efter omladdning | Playwright 1.63.0 | Pass | A1–A4 uppfyllda i tre körningar | Lika | - | `evidence/del2/runs/2026-12-02-playwright-korning3.log` |
| Q2-WF-01 | Befintligt arbetsflöde finns kvar efter omladdning | Cypress 16.5.0 | Pass | A1–A4 uppfyllda i tre körningar | Lika | - | `evidence/del2/runs/2026-12-02-cypress-korning3.log` |
| Q2-WF-01 | Befintligt arbetsflöde finns kvar efter omladdning | Selenium 4.54.0 | Pass | A1–A4 uppfyllda i tre körningar | Lika | - | `evidence/del2/runs/2026-12-02-selenium-korning3.log` |
| Q2-WF-01 | Befintligt arbetsflöde finns kvar efter omladdning | WebdriverIO 10.2.0 | Pass | A1–A4 uppfyllda i tre körningar | Lika | - | `evidence/del2/runs/2026-12-02-wdio-korning3.log` |
| Q2-WF-02 | Nytt namn på arbetsflöde sparas | Alla fyra | Ej körd | Testfallet är inte implementerat | - | - | Selektorer för att skapa och byta namn är inte fastställda |
| Q2-WF-03 | Ändrad händelse behåller text och lane | Alla fyra | Ej körd | Testfallet är inte implementerat | - | - | Selektorer för startpunkt och händelse är inte fastställda |

Arbetsflödet som öppnades var `QA 110 – ÅÄÖ 🧪 test-namn` i projektet `My first project`. Namnet innehåller å, ä, ö och emoji, och lästes korrekt av alla fyra verktyg både före och efter omladdning.

## 3. Sammanfattning

| Mått | Värde |
|---|---|
| Dokumenterade testfall | 3 |
| Körda testfall | 1 |
| Ej körda testfall | 2 |
| Körningar totalt | 12 |
| Pass | 12 |
| Fail | 0 |
| Blocked | 0 |
| Pass rate | 100 % |
| Fail rate | 0 % |

Pass rate räknas som Pass delat med Pass plus Fail. Ej körda testfall ingår inte i procenttalen.

Siffrorna gäller ett enda testfall. De säger ingenting om appens kvalitet i övrigt.

## 4. Körtider

Väggklockstid per körning, mätt likadant för alla fyra verktyg. Tiden innehåller verktygets uppstart, webbläsarstart, testet och nedstängning.

| Verktyg | Körning 1 | Körning 2 | Körning 3 | Snabbast | Median |
|---|---|---|---|---|---|
| Selenium | 9,2 s | 9,2 s | 9,2 s | 9,2 s | 9,2 s |
| Playwright | 10,5 s | 10,2 s | 9,6 s | 9,6 s | 10,2 s |
| WebdriverIO | 11,5 s | 10,8 s | 11,3 s | 10,8 s | 11,3 s |
| Cypress | 14,0 s | 13,6 s | 13,6 s | 13,6 s | 13,6 s |

Mediantid per verktyg, en ruta motsvarar ungefär en sekund:

```
Selenium     ████████▌          9,2 s
Playwright   ██████████▏       10,2 s
WebdriverIO  ███████████▎      11,3 s
Cypress      █████████████▌    13,6 s
```

Underlag: `evidence/del2/runs/2026-12-02-matserie-q2-wf-01.json`.

Selenium var snabbast och jämnast. Skillnaden mellan snabbaste och långsammaste verktyg var 4,4 sekunder per körning. Mätningen gäller ett testfall på en maskin och ska inte användas som generellt prestandaomdöme.

## 5. Identifierade problem

Inga produktfel bekräftades i Q2-WF-01. Appen behöll arbetsflödets id och namn efter omladdning i alla tolv körningar.

Fyra fel hittades i testkoden under arbetet. De är testfel, inte produktfel, och är rättade:

| ID | Problem | Verktyg som avslöjade det | Åtgärd |
|---|---|---|---|
| TF-01 | Namnet lästes från hela kortet och innehöll projektnamn, organisation och tidsstämpel | Playwright | Läser `.workflow-name` i kortet |
| TF-02 | Regexen för arbetsflödets id tog projekt-id, eftersom URL:en är `/workflow/<projektId>/<workflowId>` | Playwright | Ny funktion `workflowRefFromUrl` som läser båda id:na |
| TF-03 | En enkel selektor matchade fem kort | WebdriverIO | Hämtar alla kort och använder det första |
| TF-04 | Kontrollen efter omladdning gjordes inte om, så sidan lästes innan appen hade renderat | Cypress | Kontrollen ligger i `should` med callback i stället för `then` |

TF-03 och TF-04 är verktygsskillnader som inte syns förrän man kör samma testfall i flera verktyg. Playwright, Selenium och WebdriverIO gjorde om kontrollen efter omladdning automatiskt. Cypress gjorde det inte, eftersom kedjan bröts av `then`.

Två observationer om appen är dokumenterade separat i [observationer-del2.md](observationer-del2.md): Cypress-grenen i den publika bundlen och att en nekad inloggning svarar HTTP 200.

## 6. Avgränsningar

- Endast Chrome och Chromium testades. Firefox och WebKit ingick inte.
- Endast headless-läge användes.
- Inloggningen gjordes manuellt av testaren i en vanlig webbläsare och återanvändes som sessionsfil. Själva inloggningsflödet är därför inte automattestat.
- Google-inloggning kan inte köras i den här miljön. Googles kontosida avvisar automatiserade webbläsare, och Qlerifys OAuth-domän är inte öppen i testmiljön.
- Appens version är inte känd, så resultatet kan inte knytas till ett bygge.
