// WebdriverIO-konfiguration för Del 2-jämförelsen.

import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { ORIGIN } from './del2/shared/qlerify-ui.mjs';

const require = createRequire(import.meta.url);

function chromedriverBinary() {
  try {
    return require('chromedriver').path;
  } catch {
    return undefined;
  }
}

const chromeArgs = ['--window-size=1366,900', '--no-sandbox', '--disable-dev-shm-usage'];
if (process.env.QA_HEADED !== '1') {
  chromeArgs.push('--headless=new');
}

const driverBinary = chromedriverBinary();

export const config = {
  runner: 'local',
  specs: ['./wdio/specs/**/*.e2e.js'],
  maxInstances: 1,
  baseUrl: ORIGIN,
  logLevel: 'error',
  waitforTimeout: 15000,
  connectionRetryTimeout: 90000,
  connectionRetryCount: 2,
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: { ui: 'bdd', timeout: 120000 },
  capabilities: [
    {
      browserName: 'chrome',
      'goog:chromeOptions': {
        args: chromeArgs,
        ...(process.env.QA_CHROME_PATH ? { binary: process.env.QA_CHROME_PATH } : {}),
      },
      ...(driverBinary ? { 'wdio:chromedriverOptions': { binary: driverBinary } } : {}),
    },
  ],
  // Skärmbild sparas bara när ett testfall misslyckas.
  afterTest: async function (test, context, { passed }) {
    if (passed) {
      return;
    }
    const dir = 'evidence/del2/wdio';
    mkdirSync(dir, { recursive: true });
    const name = test.title.replace(/[^\wÅÄÖåäö-]+/g, '-').slice(0, 60);
    writeFileSync(`${dir}/${name}.png`, Buffer.from(await browser.takeScreenshot(), 'base64'));
  },
};
