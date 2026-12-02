# Verktygsjämförelse Del 2 – Playwright, Cypress, Selenium och WebdriverIO

Dokument-ID: QA-DEL2-JMF-001
QA-ansvarig: Ali Reza Hezareh
Senast uppdaterad: 2026-12-02
Testobjekt: Qlerify-appen, `https://app.qlerify.com`, inloggad miljö
Testspecifikation: [QA-DEL2-TS-001](testspecifikation-del2.md)

## 1. Vad som är gjort och vad som inte är gjort

| Aktivitet | Status |
|---|---|
| Fyra verktyg installerade som QA-beroenden | Klart |
| Gemensamma selektorer och tidsgränser i en delad fil | Klart |
| Gemensam inloggningssession som alla fyra verktyg kan läsa | Klart, mekaniken verifierad |
| Q2-WF-01 implementerat i alla fyra verktyg | Klart |
| Q2-WF-01 kört med syntetisk session, som förväntat avbrott på A1 | Klart |
| Q2-WF-01 kört med giltig inloggning | Klart, 3 körningar per verktyg den 2026-12-02 |
| Jämförelse av körtider och resultat mellan verktygen | Klart för Q2-WF-01 |
| Q2-WF-02 och Q2-WF-03 implementerade | Ej genomfört |

Resultaten finns i [testresultat-del2.md](testresultat-del2.md).

## 2. Testmiljö vid förberedelsen

| Uppgift | Värde |
|---|---|
| Miljö | Linux-container, Ubuntu 24.04.5 LTS |
| Node | v22.23.5 |
| Webbläsare | Google Chrome for Testing 158.0.8127.36 |
| chromedriver | npm-paket 158.0.1, binär 158.0.8127.88 |
| Datum | 2026-12-01 och 2026-12-02 |

Körningar på en Windows-maskin får andra versioner. Versionerna ska därför skrivas av från den maskin där testet faktiskt kördes.

## 3. Verktygsversioner

| Verktyg | Paket | Version |
|---|---|---|
| Playwright | `@playwright/test` | 1.63.0 |
| Cypress | `cypress` | 16.5.0 |
| Selenium | `selenium-webdriver` | 4.54.0 |
| WebdriverIO | `webdriverio`, `@wdio/cli`, `@wdio/local-runner`, `@wdio/mocha-framework`, `@wdio/spec-reporter` | 10.2.0 |
| WebdriverIO assertions | `expect-webdriverio` | 8.1.0 |

Playwright låstes till 1.63.0 eftersom version 1.64.1 kräver `ffmpeg-1013` för videoinspelning, och containern har `ffmpeg-1011`. Felmeddelandet var: `Executable doesn't exist at /opt/pw-browsers/ffmpeg-1013/ffmpeg-linux`.

## 4. Hinder per verktyg

### 4.1 Cypress kan inte köra appen utan åtgärd

Appens egen produktionsbundle innehåller kod som byter konfigurationskälla när den upptäcker Cypress. Utdrag från `https://app.qlerify.com/js/app.a5ae8899.js`, läst 2026-12-01:

```
let r; try { Cypress && (r = true) } catch (v) { r = false }
r ? this.configure({ UserPoolId: Cypress.env("VUE_APP_COGNITO_USER_POOL_ID"),
                     ClientId: Cypress.env("VUE_APP_COGNITO_USER_POOL_CLIENT_ID") })
  : this.configure({ UserPoolId: "eu-central-1_...", ClientId: "..." })
```

Appen läser sex värden på det sättet: `VUE_APP_AWS_REGION`, `VUE_APP_APPSYNC_REGION`, `VUE_APP_COGNITO_USER_POOL_ID`, `VUE_APP_COGNITO_USER_POOL_CLIENT_ID`, `VUE_APP_COGNITO_DOMAIN` och `VUE_APP_APPSYNC_GRAPHQL_ENDPOINT`.

Cypress 16 har tagit bort `Cypress.env()`. Vid körning avbröts testet direkt med appens eget fel:

```
CypressError: The following error originated from your application code, not from Cypress.
> `Cypress.env()` was removed in Cypress version 16.0.0. Please update to use
  `Cypress.expose()` for non-sensitive values, or `cy.env()` for sensitive values.
The key being accessed was: `VUE_APP_AWS_REGION`
```

Åtgärd i testkoden: `cypress/support/e2e.js` lägger tillbaka `Cypress.env` med appens publika konfiguration. Efter det startade appen och testet nådde fram till kontrollpunkt A1. Appens kod är inte ändrad.

Observation, märkt som hypotes om orsak: Cypress-grenen ligger kvar i den publika bundlen. Det betyder att appen under Cypress hämtar konfiguration från en annan källa än vad riktiga användare får. Ett testresultat från Cypress gäller därför inte automatiskt för produktionsvägen. Detta är inte verifierat mot Qlerifys bygg- eller releaseprocess.

Källor för borttagningen: [Cypress 16.0.0](https://www.cypress.io/releases/16-0-0), [Cypress 15.10.0](https://www.cypress.io/releases/15-10-0), [migrationsguiden](https://docs.cypress.io/app/references/migration-guide).

### 4.2 Selenium och WebdriverIO behöver matchande driver

Första försöket misslyckades med:

```
SessionNotCreatedError: session not created: This version of ChromeDriver only supports Chrome version 147
Current browser version is 158.0.8127.36
```

Åtgärd: `chromedriver` lades till som QA-beroende i `qa/package.json` och båda verktygen pekas på den binären. Efter det fick Selenium och WebdriverIO igång Chrome 158 mot appen.

### 4.3 Nätverk i containern

Dessa värdar behövde öppnas för att köra testerna i containern: `app.qlerify.com`, `download.cypress.io`, `cdn.cypress.io`, `storage.googleapis.com` och `googlechromelabs.github.io`. `cognito-idp.eu-central-1.amazonaws.com` och AppSync-endpointen var redan nåbara. `agiledesigner-prod-oauth.qlerify.com` är fortfarande blockerad, vilket gör att Google-inloggning inte kan testas i containern.

## 5. Resultat per verktyg

Testfall Q2-WF-01, tre körningar per verktyg, 2026-12-02. Miljön står i avsnitt 2.

| Verktyg | Version | Webbläsare | Datum | Körtid median | Pass | Fail | Blocked | Ej körda | Manuella ingrepp | Bevis |
|---|---|---|---|---|---|---|---|---|---|---|
| Playwright | 1.63.0 | Chrome 158 headless | 2026-12-02 | 10,2 s | 3 | 0 | 0 | 0 | Inga under körning | `evidence/del2/runs/` |
| Cypress | 16.5.0 | Chrome 158 headless | 2026-12-02 | 13,6 s | 3 | 0 | 0 | 0 | Inga under körning | `evidence/del2/runs/` |
| Selenium | 4.54.0 | Chrome 158 headless | 2026-12-02 | 9,2 s | 3 | 0 | 0 | 0 | Inga under körning | `evidence/del2/runs/` |
| WebdriverIO | 10.2.0 | Chrome 158 headless | 2026-12-02 | 11,3 s | 3 | 0 | 0 | 0 | Inga under körning | `evidence/del2/runs/` |

Manuella ingrepp före körningarna, lika för alla fyra verktyg: testaren loggade in i sin egen webbläsare och exporterade sessionen till en fil. Inget verktyg kunde logga in själv, eftersom kontot använder Google-inloggning med tvåstegsverifiering.

Sammanlagt 12 körningar, 12 Pass och 0 Fail. Appen behöll arbetsflödets id och namn efter omladdning i samtliga körningar. Fullständiga siffror, körtider per körning och avgränsningar finns i [testresultat-del2.md](testresultat-del2.md).

## 5.1 Skillnader mellan verktygen som visade sig i praktiken

| Fråga | Playwright | Cypress | Selenium | WebdriverIO |
|---|---|---|---|---|
| Kunde köra appen utan åtgärd i testkoden | Ja | Nej, kräver att `Cypress.env` läggs tillbaka | Ja | Ja |
| Behövde separat driver | Nej | Nej | Ja, chromedriver | Ja, chromedriver |
| Gjorde om kontrollen efter omladdning utan extra kod | Ja, `expect.poll` | Nej, `then` bryter omförsöken | Ja, `driver.wait` | Ja, `browser.waitUntil` |
| Kräver att en selektor matchar exakt ett element | Ja, vid åtgärder | Nej, tar första träffen | Nej, tar första träffen | Ja |
| Video utan extra konfiguration | Nej, kräver ffmpeg | Ja | Nej, egen kod behövs | Nej, egen kod behövs |
| Skärmbild vid fel utan extra kod | Ja | Ja | Nej, egen kod behövs | Nej, egen kod behövs |
| Körs i samma JavaScript-kontext som appen | Nej | Ja | Nej | Nej |
| Körtid median för Q2-WF-01 | 10,2 s | 13,6 s | 9,2 s | 11,3 s |

Den sista raden i tabellen är den viktigaste för testvaliditeten: Cypress kör i samma kontext som appen, och den här appen beter sig annorlunda när Cypress upptäcks. Se OBS-DEL2-01.

## 6. Kontroll av harnessen med syntetisk session

Innan den riktiga inloggningen kördes Q2-WF-01 i alla fyra verktyg med en påhittad sessionsfil. Syftet var att kontrollera att webbläsare, sessionsinjektion och felmeddelanden fungerar. Alla fyra nådde appen och avbröt på kontrollpunkt A1 med texten "Förutsättning saknas: dashboarden visade inget arbetsflöde att öppna", vilket är det förväntade utfallet när sessionen inte är giltig.

| Verktyg | Utfall | Körtid |
|---|---|---|
| Playwright | Avbrott på A1 som förväntat | cirka 15 s |
| Cypress | Avbrott på A1 som förväntat | 17 s |
| Selenium | Avbrott på A1 som förväntat | 18 s |
| WebdriverIO | Avbrott på A1 som förväntat | 18 s |

Dessa siffror är kontroller av harnessen, inte testresultat för appen. De är inte jämförbara med körtider från en inloggad körning.
