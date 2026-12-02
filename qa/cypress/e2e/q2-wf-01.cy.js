import { normalizeText, paths, selectors, timeouts, workflowRefFromUrl } from '../../del2/shared/qlerify-ui.mjs';

describe('Del 2 – Cypress', () => {
  it('Q2-WF-01: befintligt workflow finns kvar efter omladdning', () => {
    cy.qlerifyVisit(paths.dashboard);

    // A1: dashboarden listar minst ett arbetsflöde.
    cy.get(selectors.workflowLink, { timeout: timeouts.element }).first().as('kort');
    cy.get('@kort').should('be.visible');

    // Kortet innehåller även projektnamn och tidsstämpel, så bara titeln läses.
    cy.get('@kort')
      .find(selectors.workflowName)
      .first()
      .invoke('text')
      .then((text) => {
        const workflowName = normalizeText(text);
        expect(workflowName, 'arbetsflödets namn på dashboarden').to.not.equal('');
        cy.wrap(workflowName).as('workflowName');
      });

    cy.get('@kort').click();

    // A2: URL:en pekar på ett arbetsflöde med projekt-id och arbetsflödes-id.
    cy.location('pathname', { timeout: timeouts.navigation }).should('include', '/workflow/');
    cy.location('href').then((href) => {
      const ref = workflowRefFromUrl(href);
      expect(ref && ref.workflowId, 'arbetsflödets id i URL:en').to.be.a('string').and.not.be.empty;
      cy.wrap(ref.path).as('workflowPath');
    });

    cy.reload();

    // A3: samma arbetsflöde efter omladdning.
    cy.get('@workflowPath').then((workflowPath) => {
      cy.location('pathname', { timeout: timeouts.afterReload }).should('include', workflowPath);
    });

    // A4: arbetsflödets namn syns fortfarande på sidan.
    // Kontrollen ligger i should med callback. En kedja med then() gör inte om
    // försöket, och appen hinner inte rendera klart efter omladdningen.
    cy.get('@workflowName').then((workflowName) => {
      cy.get('body', { timeout: timeouts.afterReload }).should(($body) => {
        expect(normalizeText($body.text()), 'sidans text efter omladdning').to.include(workflowName);
      });
    });
  });
});
