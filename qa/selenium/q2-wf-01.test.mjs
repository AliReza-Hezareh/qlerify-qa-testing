import { strict as assert } from 'node:assert';
import { after, before, test } from 'node:test';
import { until } from 'selenium-webdriver';
import { normalizeText, paths, selectors, timeouts, workflowRefFromUrl } from '../del2/shared/qlerify-ui.mjs';
import { createDriver, openWithSession, saveScreenshot } from './driver.mjs';

let driver;

before(async () => {
  driver = await createDriver();
});

after(async () => {
  if (driver) {
    await driver.quit();
  }
});

test('Q2-WF-01: befintligt workflow finns kvar efter omladdning', async () => {
  try {
    await openWithSession(driver, paths.dashboard);

    // A1: dashboarden listar minst ett arbetsflöde.
    const link = await driver.wait(
      until.elementLocated({ css: selectors.workflowLink }),
      timeouts.element,
      'Förutsättning saknas: dashboarden visade inget arbetsflöde att öppna.',
    );
    await driver.wait(until.elementIsVisible(link), timeouts.element);

    // Kortet innehåller även projektnamn och tidsstämpel, så bara titeln läses.
    const titleElement = await link.findElement({ css: selectors.workflowName });
    const workflowName = normalizeText(await titleElement.getText());
    assert.notEqual(workflowName, '', 'Arbetsflödet saknade synligt namn på dashboarden.');

    await link.click();

    // A2: URL:en pekar på ett arbetsflöde med projekt-id och arbetsflödes-id.
    await driver.wait(until.urlContains('/workflow/'), timeouts.navigation);
    const ref = workflowRefFromUrl(await driver.getCurrentUrl());
    assert.ok(ref && ref.workflowId, 'Kunde inte läsa arbetsflödets id ur URL:en.');

    await driver.navigate().refresh();

    // A3: samma arbetsflöde efter omladdning.
    await driver.wait(until.urlContains(ref.path), timeouts.afterReload);

    // A4: arbetsflödets namn syns fortfarande på sidan.
    await driver.wait(
      async () => normalizeText(await driver.findElement({ css: 'body' }).getText()).includes(workflowName),
      timeouts.afterReload,
      `Arbetsflödets namn "${workflowName}" syntes inte efter omladdning.`,
    );
  } catch (error) {
    const file = await saveScreenshot(driver, 'q2-wf-01-fail').catch(() => null);
    if (file) {
      error.message += `\nSkärmbild: ${file}`;
    }
    throw error;
  }
});
