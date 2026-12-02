# Testspecifikation Del 2 – verktygsjämförelse

Testspecifikation-ID: QA-DEL2-TS-001
Testobjekt: Qlerify-appen, `https://app.qlerify.com`, inloggad QA-miljö
QA-ansvarig: Ali Reza Hezareh
Senast uppdaterad: 2026-12-02

## 1. Testdesign

Syftet är att jämföra fyra testverktyg på samma testfall i samma miljö: Playwright, Cypress, Selenium och WebdriverIO.

För att jämförelsen ska bli rättvis gäller samma förutsättningar för alla fyra verktyg:

- Samma tre testfall och samma kontrollpunkter.
- Samma selektorer och tidsgränser, hämtade från `qa/del2/shared/qlerify-ui.mjs`.
- Samma inloggningssession, skapad en gång med `qa/tools/create-session.mjs` och återanvänd av alla verktyg.
- Samma webbläsarfamilj: Chrome eller Chromium.
- Samma maskin och samma körningsdatum.

Prioritering: Q2-WF-01 körs först eftersom den är skrivskyddad. Q2-WF-02 och Q2-WF-03 skapar syntetiska testdata och körs efter att Q2-WF-01 fungerar i alla fyra verktyg.

## 2. Testvillkor

| ID | Testvillkor | Typ |
|---|---|---|
| TV-01 | Ett befintligt arbetsflöde kan öppnas och finns kvar efter omladdning | Functional |
| TV-02 | Ett nytt namn på ett arbetsflöde sparas och finns kvar efter omladdning | Functional |
| TV-03 | En ändrad händelse behåller text och lane efter omladdning | Functional |
| TV-04 | Åäö och emoji i namn och händelsetext hanteras utan teckenfel | Edge case |
| TV-05 | Sessionen kan återanvändas av fyra olika verktyg utan ny inloggning | Functional |

## 3. Gemensamma kontrollpunkter

Alla tre testfall kontrollerar samma fyra saker, i samma ordning. Varje verktyg implementerar dem med sitt eget API men mot samma selektorer.

| Kontrollpunkt | Vad som kontrolleras |
|---|---|
| A1 | Rätt startläge syns: dashboarden listar minst ett arbetsflöde |
| A2 | URL:en pekar på ett arbetsflöde och innehåller ett id |
| A3 | Samma id finns kvar i URL:en efter omladdning |
| A4 | Arbetsflödets namn syns fortfarande på sidan efter omladdning |

## 4. Testfall

### Q2-WF-01 – Öppna befintligt arbetsflöde och ladda om

| Fält | Innehåll |
|---|---|
| Test Case ID | Q2-WF-01 |
| Titel | Befintligt arbetsflöde finns kvar efter omladdning |
| Beskrivning | Kontrollerar att ett arbetsflöde som öppnas från dashboarden har samma id och namn efter en omladdning |
| Förutsättningar | Giltig session i sessionsfilen. Minst ett arbetsflöde finns på dashboarden |
| Testdata | Endast läsning. Inga data skapas eller ändras |
| Prioritet | High |
| Testtyp | Functional, regression |
| Spårbarhet | TV-01, TV-05 |

Teststeg:

1. Öppna `/dashboard/` med den sparade sessionen.
2. Läs namnet på det första arbetsflödet i listan.
3. Klicka på arbetsflödet.
4. Läs arbetsflödets id ur URL:en.
5. Ladda om sidan.
6. Kontrollera id i URL:en och att namnet syns på sidan.

Förväntat resultat: A1, A2, A3 och A4 uppfylls. Inga data ändras.

### Q2-WF-02 – Skapa arbetsflöde, byt namn och ladda om

| Fält | Innehåll |
|---|---|
| Test Case ID | Q2-WF-02 |
| Titel | Nytt namn på arbetsflöde sparas |
| Beskrivning | Kontrollerar att ett nytt namn på ett arbetsflöde finns kvar efter omladdning |
| Förutsättningar | Giltig session. Kontot får skapa arbetsflöden |
| Testdata | `QA DEL2 WF02 ÅÄÖ <unikt suffix>` där suffixet är tidsstämpel och verktygsnamn |
| Prioritet | High |
| Testtyp | Functional, edge case för åäö |
| Spårbarhet | TV-02, TV-04 |

Teststeg:

1. Öppna `/dashboard/` med den sparade sessionen.
2. Skapa ett nytt arbetsflöde.
3. Byt namn till testdatavärdet.
4. Ladda om sidan.
5. Kontrollera att det nya namnet visas, både i arbetsflödet och på dashboarden.

Förväntat resultat: Namnet är exakt det angivna, med korrekta å, ä och ö. Inget gammalt namn visas.

### Q2-WF-03 – Skapa arbetsflöde, ändra händelse och ladda om

| Fält | Innehåll |
|---|---|
| Test Case ID | Q2-WF-03 |
| Titel | Ändrad händelse behåller text och lane |
| Beskrivning | Kontrollerar att en ändrad händelse har samma text, id och lane efter omladdning |
| Förutsättningar | Giltig session. Kontot får skapa och ändra arbetsflöden |
| Testdata | Händelsetext `QA Del2 Händelse ÅÄÖ <unikt suffix>` |
| Prioritet | High |
| Testtyp | Functional, edge case för åäö |
| Spårbarhet | TV-03, TV-04 |

Teststeg:

1. Öppna `/dashboard/` med den sparade sessionen.
2. Skapa ett nytt arbetsflöde.
3. Lägg till en startpunkt.
4. Ändra händelsens text till testdatavärdet.
5. Läs händelsens id och vilken lane den ligger i.
6. Ladda om sidan.
7. Kontrollera text, id och lane.

Förväntat resultat: Text, id och lane är oförändrade efter omladdningen.

## 5. Riskbaserade scenarier

| Risk | Vad som kan gå fel | Hanteras av |
|---|---|---|
| Osparad ändring | Namn eller händelsetext sparas bara i webbläsaren och försvinner vid omladdning | A3, A4 i Q2-WF-02 och Q2-WF-03 |
| Teckenkodning | Å, ä, ö eller emoji sparas fel i databasen | Testdata med åäö i Q2-WF-02 och Q2-WF-03 |
| Samtidighet | Snabb namnändring följd av nästa åtgärd ger konflikt, jämför tidigare APP-005 | Separat uppföljning, ingår inte i dessa tre testfall |
| Verktygsskillnad | Ett verktyg påverkar appen så att resultatet inte gäller riktiga användare | Dokumenteras i verktygsjämförelsen |

## 6. Status för implementation

| Testfall | Playwright | Cypress | Selenium | WebdriverIO |
|---|---|---|---|---|
| Q2-WF-01 | Implementerat och kört | Implementerat och kört | Implementerat och kört | Implementerat och kört |
| Q2-WF-02 | Ej implementerat | Ej implementerat | Ej implementerat | Ej implementerat |
| Q2-WF-03 | Ej implementerat | Ej implementerat | Ej implementerat | Ej implementerat |

Q2-WF-01 kördes tre gånger per verktyg den 2026-12-02. Resultaten finns i [testresultat-del2.md](testresultat-del2.md).

Q2-WF-02 och Q2-WF-03 kräver selektorer för att skapa arbetsflöde, byta namn och ändra händelse. Dessa är inte fastställda ännu.

Fastställt vid den första inloggade körningen: dashboardens kort är `a[href*="/workflow/"]`, arbetsflödets namn ligger i `.workflow-name` inne i kortet, och arbetsflödets URL har formen `/workflow/<projektId>/<workflowId>`.
