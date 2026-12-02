# Observationer Del 2

Dokument-ID: QA-DEL2-OBS-001
QA-ansvarig: Ali Reza Hezareh
Senast uppdaterad: 2026-12-02
Testobjekt: Qlerify-appen, `https://app.qlerify.com`

Observationerna nedan är sidofynd från arbetet med verktygsjämförelsen. De är inte buggrapporter. Varje rad säger vad som är verifierat och vad som är en hypotes.

## OBS-DEL2-01 – Appens bundle byter konfiguration när Cypress upptäcks

Status: verifierad i publik kod
Severity: Low
Påverkan: testvaliditet

Appens publika bundle `https://app.qlerify.com/js/app.a5ae8899.js`, läst 2026-12-01, innehåller grenar som läser konfiguration med `Cypress.env(...)` när `window.Cypress` finns. Sex värden hämtas på det sättet: region, Cognito-userpool, Cognito-klient, Cognito-domän, AppSync-region och AppSync-endpoint.

Verifierat: koden finns i den publika bundlen, och Cypress 16 avbryter testet eftersom `Cypress.env()` är borttaget i den versionen.

Hypotes om orsak, inte verifierad: grenen är avsedd för Qlerifys egna Cypress-tester och har följt med in i produktionsbygget.

Konsekvens för testningen: när appen körs i Cypress hämtar den konfiguration från en annan källa än riktiga användare får. Ett godkänt Cypress-resultat gäller därför inte automatiskt för produktionsvägen. Detaljer och felutskrift finns i [verktygsjämförelsen](verktygsjamforelse.md).

## OBS-DEL2-02 – Misslyckad inloggning svarar HTTP 200

Status: verifierad genom eget anrop
Severity: Low
Påverkan: API-testning och övervakning

Inloggningen i webbgränssnittet skickar `POST https://310edzkanj.execute-api.eu-central-1.amazonaws.com/v1/auth/login`.

Vid ett inloggningsförsök med felaktiga uppgifter den 2026-12-02 svarade tjänsten:

```
HTTP 200
{"ok":false,"message":"Incorrect email or password."}
```

Faktiskt resultat: HTTP-statuskoden är 200 trots att inloggningen nekades. Resultatet ligger bara i svarskroppens `ok`-fält.

Förväntat resultat enligt vanlig praxis: en nekad inloggning svarar med 401 Unauthorized.

Konsekvens: automatiska kontroller, övervakning och loggning som utgår från statuskoden ser ett misslyckat inloggningsförsök som lyckat. Test av inloggning måste läsa svarskroppen.

Positivt i samma svar: meddelandet skiljer inte på fel e-postadress och fel lösenord, vilket inte avslöjar om ett konto finns.

Ingen slutsats om serverns loggning, spärr efter upprepade försök eller rate limiting dras här. Det är inte testat.
