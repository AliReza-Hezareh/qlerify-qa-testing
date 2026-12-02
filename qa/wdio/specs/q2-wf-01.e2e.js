import { normalizeText, paths, selectors, timeouts, workflowRefFromUrl } from '../../del2/shared/qlerify-ui.mjs';
import { ORIGIN } from '../../del2/shared/qlerify-ui.mjs';
import { sessionForOrigin } from '../../session/storage-state.mjs';

// Lägger in testarens session och öppnar sidan.
async function openWithSession(path) {
  const session = sessionForOrigin(ORIGIN);

  await browser.url('/login');
  await browser.setCookies(
    session.webDriverCookies.map((cookie) => ({
      name: cookie.name,
      value: cookie.value,
      path: cookie.path,
      domain: cookie.domain,
      secure: cookie.secure,
      httpOnly: cookie.httpOnly,
      ...(cookie.expiry ? { expiry: cookie.expiry } : {}),
    })),
  );
  await browser.execute(
    (entries) => {
      for (const entry of entries) {
        window.localStorage.setItem(entry.name, entry.value);
      }
    },
    session.localStorage,
  );

  await browser.url(path);
}

describe('Del 2 – WebdriverIO', () => {
  it('Q2-WF-01: befintligt workflow finns kvar efter omladdning', async () => {
    await openWithSession(paths.dashboard);

    // A1: dashboarden listar minst ett arbetsflöde.
    // WebdriverIO kräver att en enkel selektor matchar exakt ett element, och
    // dashboarden visar flera kort. Därför hämtas alla kort och det första används.
    await browser.waitUntil(async () => (await browser.$$(selectors.workflowLink)).length > 0, {
      timeout: timeouts.element,
      timeoutMsg: 'Förutsättning saknas: dashboarden visade inget arbetsflöde att öppna.',
    });
    const kort = await browser.$$(selectors.workflowLink);
    const link = kort[0];
    await link.waitForDisplayed({ timeout: timeouts.element });

    // Kortet innehåller även projektnamn och tidsstämpel, så bara titeln läses.
    const workflowName = normalizeText(await link.$(selectors.workflowName).getText());
    await expect(workflowName).not.toBe('');

    await link.click();

    // A2: URL:en pekar på ett arbetsflöde med projekt-id och arbetsflödes-id.
    await browser.waitUntil(async () => (await browser.getUrl()).includes('/workflow/'), {
      timeout: timeouts.navigation,
      timeoutMsg: 'URL:en pekade inte på ett arbetsflöde efter klicket.',
    });
    const ref = workflowRefFromUrl(await browser.getUrl());
    await expect(ref && ref.workflowId).toBeTruthy();

    await browser.refresh();

    // A3: samma arbetsflöde efter omladdning.
    await browser.waitUntil(async () => (await browser.getUrl()).includes(ref.path), {
      timeout: timeouts.afterReload,
      timeoutMsg: 'Arbetsflödet ändrades vid omladdning.',
    });

    // A4: arbetsflödets namn syns fortfarande på sidan.
    await browser.waitUntil(
      async () => normalizeText(await $('body').getText()).includes(workflowName),
      {
        timeout: timeouts.afterReload,
        timeoutMsg: `Arbetsflödets namn "${workflowName}" syntes inte efter omladdning.`,
      },
    );
  });
});
