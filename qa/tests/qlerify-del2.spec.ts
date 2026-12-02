import { expect, test } from '@playwright/test';
import { normalizeText, paths, selectors, timeouts, workflowRefFromUrl } from '../del2/shared/qlerify-ui.mjs';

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

    // Kortet innehåller även projektnamn och tidsstämpel, så bara titeln läses.
    const workflowName = normalizeText(
      await firstWorkflow.locator(selectors.workflowName).first().innerText(),
    );
    expect(workflowName, 'Arbetsflödet saknade synligt namn på dashboarden.').not.toBe('');

    await firstWorkflow.click();

    // A2: URL:en pekar på ett arbetsflöde med projekt-id och arbetsflödes-id.
    await expect(page).toHaveURL(/\/workflow\//, { timeout: timeouts.navigation });
    const ref = workflowRefFromUrl(page.url());
    expect(ref?.workflowId, 'Kunde inte läsa arbetsflödets id ur URL:en.').toBeTruthy();

    await page.reload({ timeout: timeouts.navigation });

    // A3: samma arbetsflöde efter omladdning.
    await expect(page).toHaveURL(new RegExp(ref.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), {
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
