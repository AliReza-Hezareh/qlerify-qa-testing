import { normalizeText, paths, selectors, timeouts, workflowIdFromUrl } from '../../del2/shared/qlerify-ui.mjs';

describe('Del 2 – Cypress', () => {
  it('Q2-WF-01: befintligt workflow finns kvar efter omladdning', () => {
    cy.qlerifyVisit(paths.dashboard);

    // A1: dashboarden listar minst ett arbetsflöde.
    cy.get(selectors.workflowLink, { timeout: timeouts.element })
      .should('be.visible')
      .first()
      .then(($link) => {
        const workflowName = normalizeText($link.text());
        expect(workflowName, 'arbetsflödets namn på dashboarden').to.not.equal('');
        cy.wrap(workflowName).as('workflowName');
        cy.wrap($link).click();
      });

    // A2: URL:en pekar på ett arbetsflöde med id.
    cy.location('pathname', { timeout: timeouts.navigation }).should('include', '/workflow/');
    cy.location('href').then((href) => {
      const workflowId = workflowIdFromUrl(href);
      expect(workflowId, 'arbetsflödets id i URL:en').to.be.a('string').and.not.be.empty;
      cy.wrap(workflowId).as('workflowId');
    });

    cy.reload();

    // A3: samma id efter omladdning.
    cy.get('@workflowId').then((workflowId) => {
      cy.location('href', { timeout: timeouts.afterReload }).should('include', `/workflow/${workflowId}`);
    });

    // A4: arbetsflödets namn syns fortfarande på sidan.
    cy.get('@workflowName').then((workflowName) => {
      cy.get('body', { timeout: timeouts.afterReload })
        .invoke('text')
        .then((text) => normalizeText(text))
        .should('include', workflowName);
    });
  });
});
