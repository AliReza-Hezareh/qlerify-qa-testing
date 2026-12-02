import { defineConfig } from 'cypress';
import { ORIGIN } from './del2/shared/qlerify-ui.mjs';
import { sessionForOrigin } from './session/storage-state.mjs';

// Cypress kör Del 2-testfallen med samma session som Playwright.
// Sessionsfilen läses i Node-processen och skickas till testet via en task.

export default defineConfig({
  e2e: {
    baseUrl: ORIGIN,
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    screenshotsFolder: 'evidence/del2/cypress/screenshots',
    videosFolder: 'evidence/del2/cypress/videos',
    downloadsFolder: 'evidence/del2/cypress/downloads',
    video: true,
    screenshotOnRunFailure: true,
    defaultCommandTimeout: 15000,
    pageLoadTimeout: 30000,
    retries: 0,
    setupNodeEvents(on) {
      on('task', {
        // Returnerar cookies och localStorage för appens origin.
        qaSession() {
          return sessionForOrigin(ORIGIN);
        },
      });
    },
  },
});
