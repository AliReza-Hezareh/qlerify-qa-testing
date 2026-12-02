import { expect, test } from '@playwright/test';
import { normalizeText, paths, selectors, timeouts, workflowIdFromUrl } from '../del2/shared/qlerify-ui.mjs';

// Del 2: samma testfall körs i Playwright, Cypress, Selenium och WebdriverIO.
// Playwright läser sessionen via storageState i playwright.config.ts.

test.describe('Del 2 – Playwright', () => {
  test.skip(
    !process.env.QA_STORAGE_STATE,
    'Ange QA_STORAGE_STATE med en lokal session som testaren själv har skapat.',
  );

  test('Q2-WF-01: befintligt workflow finns kvar efter omladdning', async ({ page }) => {
    await page.goto(paths.dashboard, { timeout: timeouts.navigation });

    // A1: dashboarden listar minst ett arbetsflöde.
    const firstWorkflow = page.locator(selectors.workflowLink).first();
    await expect(
      firstWorkflow,
      'Förutsättning saknas: dashboarden visade inget arbetsflöde att öppna.',
    ).toBeVisible({ timeout: timeouts.element });

    const workflowName = normalizeText(await firstWorkflow.innerText());
    expect(workflowName, 'Arbetsflödet saknade synligt namn på dashboarden.').not.toBe('');

    await firstWorkflow.click();

    // A2: URL:en pekar på ett arbetsflöde med id.
    await expect(page).toHaveURL(/\/workflow\//, { timeout: timeouts.navigation });
    const workflowId = workflowIdFromUrl(page.url());
    expect(workflowId, 'Kunde inte läsa arbetsflödets id ur URL:en.').not.toBeNull();

    await page.reload({ timeout: timeouts.navigation });

    // A3: samma id efter omladdning.
    await expect(page).toHaveURL(new RegExp(`/workflow/${workflowId}`), {
      timeout: timeouts.afterReload,
    });

    // A4: arbetsflödets namn syns fortfarande på sidan.
    await expect
      .poll(async () => normalizeText(await page.locator('body').innerText()), {
        timeout: timeouts.afterReload,
        message: `Arbetsflödets namn "${workflowName}" syntes inte efter omladdning.`,
      })
      .toContain(workflowName);
  });
});
