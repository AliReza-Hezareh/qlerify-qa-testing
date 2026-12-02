// Delat stöd för Del 2-testfallen i Cypress.

import { cypressAppConfig } from '../../del2/shared/qlerify-public-config.mjs';

// Appens bundle anropar Cypress.env(...) när den upptäcker att den körs i Cypress.
// Cypress 16 har tagit bort Cypress.env(), så funktionen läggs tillbaka här med
// appens publika konfiguration. Utan detta kastar appen ett fel direkt vid start.
// Källa: https://www.cypress.io/releases/16-0-0
// I Cypress 16 finns Cypress.env kvar som en stub som kastar fel, därför ersätts
// den alltid och inte bara när funktionen saknas.
Cypress.env = (key) => (key === undefined ? { ...cypressAppConfig } : cypressAppConfig[key]);

// Playwright och Cypress använder olika namn för sameSite.
function toCypressSameSite(value) {
  switch (value) {
    case 'None':
      return 'no_restriction';
    case 'Strict':
      return 'strict';
    case 'Lax':
      return 'lax';
    default:
      return undefined;
  }
}

// Öppnar en sida i appen med den session som testaren har skapat.
// Cookies sätts före anropet och localStorage fylls innan sidans skript startar.
Cypress.Commands.add('qlerifyVisit', (path) => {
  cy.task('qaSession').then((session) => {
    for (const cookie of session.cookies) {
      cy.setCookie(cookie.name, cookie.value, {
        domain: String(cookie.domain ?? '').replace(/^\./, ''),
        path: cookie.path || '/',
        secure: Boolean(cookie.secure),
        httpOnly: Boolean(cookie.httpOnly),
        sameSite: toCypressSameSite(cookie.sameSite),
      });
    }

    cy.visit(path, {
      onBeforeLoad(win) {
        for (const entry of session.localStorage) {
          win.localStorage.setItem(entry.name, entry.value);
        }
      },
    });
  });
});
