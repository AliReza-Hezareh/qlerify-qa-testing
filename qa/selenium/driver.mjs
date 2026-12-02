// Gemensam uppsättning för Selenium-testfallen i Del 2.

import { Builder } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome.js';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ORIGIN } from '../del2/shared/qlerify-ui.mjs';
import { sessionForOrigin } from '../session/storage-state.mjs';

const require = createRequire(import.meta.url);

// Använder chromedriver från projektets beroenden när det finns,
// annars den driver som Selenium Manager hittar.
function chromeService() {
  try {
    const { path } = require('chromedriver');
    return new chrome.ServiceBuilder(path);
  } catch {
    return undefined;
  }
}

export async function createDriver() {
  const options = new chrome.Options();
  options.addArguments('--window-size=1366,900', '--no-sandbox', '--disable-dev-shm-usage');
  if (process.env.QA_HEADED !== '1') {
    options.addArguments('--headless=new');
  }
  if (process.env.QA_CHROME_PATH) {
    options.setChromeBinaryPath(process.env.QA_CHROME_PATH);
  }

  const builder = new Builder().forBrowser('chrome').setChromeOptions(options);
  const service = chromeService();
  if (service) {
    builder.setChromeService(service);
  }
  return builder.build();
}

// Lägger in testarens session och öppnar därefter den begärda sidan.
// Cookies kan bara sättas när webbläsaren redan står på rätt origin.
export async function openWithSession(driver, path) {
  const session = sessionForOrigin(ORIGIN);

  await driver.get(`${ORIGIN}/login`);
  for (const cookie of session.webDriverCookies) {
    try {
      await driver.manage().addCookie(cookie);
    } catch (error) {
      throw new Error(`Cookien ${cookie.name} kunde inte sättas: ${error.message}`);
    }
  }
  await driver.executeScript(
    'for (const entry of arguments[0]) { window.localStorage.setItem(entry.name, entry.value); }',
    session.localStorage,
  );

  await driver.get(`${ORIGIN}${path}`);
}

export async function saveScreenshot(driver, name) {
  const dir = 'evidence/del2/selenium';
  mkdirSync(dir, { recursive: true });
  const file = `${dir}/${name}.png`;
  writeFileSync(file, Buffer.from(await driver.takeScreenshot(), 'base64'));
  return file;
}
