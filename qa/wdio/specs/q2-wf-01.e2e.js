import { normalizeText, paths, selectors, timeouts, workflowIdFromUrl } from '../../del2/shared/qlerify-ui.mjs';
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
    const link = await $(selectors.workflowLink);
    await link.waitForDisplayed({
      timeout: timeouts.element,
      timeoutMsg: 'Förutsättning saknas: dashboarden visade inget arbetsflöde att öppna.',
    });

    const workflowName = normalizeText(await link.getText());
    await expect(workflowName).not.toBe('');

    await link.click();

    // A2: URL:en pekar på ett arbetsflöde med id.
    await browser.waitUntil(async () => (await browser.getUrl()).includes('/workflow/'), {
      timeout: timeouts.navigation,
      timeoutMsg: 'URL:en pekade inte på ett arbetsflöde efter klicket.',
    });
    const workflowId = workflowIdFromUrl(await browser.getUrl());
    await expect(workflowId).toBeTruthy();

    await browser.refresh();

    // A3: samma id efter omladdning.
    await browser.waitUntil(
      async () => (await browser.getUrl()).includes(`/workflow/${workflowId}`),
      { timeout: timeouts.afterReload, timeoutMsg: 'Arbetsflödets id ändrades vid omladdning.' },
    );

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
