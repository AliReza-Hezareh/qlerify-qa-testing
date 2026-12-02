#!/usr/bin/env node
// Loggar in i Qlerify en gång och sparar sessionen till en storageState-fil.
// Filen återanvänds sedan av Playwright, Cypress, Selenium och WebdriverIO,
// så att alla fyra verktyg testar med samma inloggning.
//
// Uppgifterna läses från miljövariabler och skrivs aldrig till någon fil:
//   QA_EMAIL, QA_PASSWORD      inloggning
//   QA_STORAGE_STATE           var sessionsfilen sparas
//   QA_CHROME_PATH             valfri sökväg till webbläsaren
//   QA_COOKIE_CHOICE           reject (standard) eller accept
//   QA_HEADED                  1 för synligt fönster

import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { ORIGIN, paths, timeouts } from '../del2/shared/qlerify-ui.mjs';

const email = process.env.QA_EMAIL;
const password = process.env.QA_PASSWORD;
const statePath = resolve(process.env.QA_STORAGE_STATE ?? '.auth/user.json');
const cookieChoice = (process.env.QA_COOKIE_CHOICE ?? 'reject').toLowerCase();

if (!email || !password) {
  console.error('Sätt QA_EMAIL och QA_PASSWORD innan skriptet körs.');
  process.exit(1);
}

const browser = await chromium.launch({
  headless: process.env.QA_HEADED !== '1',
  ...(process.env.QA_CHROME_PATH ? { executablePath: process.env.QA_CHROME_PATH } : {}),
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

try {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();

  await page.goto(`${ORIGIN}/login`, { timeout: timeouts.navigation });

  // Cookie-bannern ligger över formuläret och måste stängas först.
  const cookieButton = page.getByRole('button', {
    name: cookieChoice === 'accept' ? 'Accept all' : 'Reject all',
  });
  if (await cookieButton.isVisible({ timeout: 5000 }).catch(() => false)) {
    await cookieButton.click();
    console.log(`Cookie-banner: valde "${cookieChoice === 'accept' ? 'Accept all' : 'Reject all'}".`);
  } else {
    console.log('Cookie-banner: ingen banner syntes.');
  }

  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();

  // Inloggningen räknas som klar när appen lämnar /login.
  try {
    await page.waitForURL((url) => !url.pathname.startsWith('/login'), {
      timeout: timeouts.navigation,
    });
  } catch {
    const visibleError = await page
      .locator('.v-alert, [role="alert"], .error--text')
      .first()
      .innerText()
      .catch(() => '');
    throw new Error(
      `Inloggningen slutfördes inte. Sidan stannade på ${page.url()}.` +
        (visibleError ? ` Meddelande på sidan: ${visibleError.replace(/\s+/g, ' ').trim()}` : ''),
    );
  }

  await page.goto(`${ORIGIN}${paths.dashboard}`, { timeout: timeouts.navigation });
  await page.waitForLoadState('networkidle', { timeout: timeouts.navigation }).catch(() => {});

  mkdirSync(dirname(statePath), { recursive: true });
  await context.storageState({ path: statePath });

  // Kort kvittens utan sessionsvärden.
  const state = await context.storageState();
  const appOrigin = state.origins.find((item) => item.origin === ORIGIN);
  const lsCount = appOrigin?.localStorage?.length ?? 0;
  console.log(`Sessionsfil sparad: ${statePath}`);
  console.log(`Cookies: ${state.cookies.length}, localStorage-poster för ${ORIGIN}: ${lsCount}`);
  console.log(`Sida efter inloggning: ${page.url()}`);

  if (lsCount === 0 && state.cookies.length === 0) {
    console.error('Sessionsfilen blev tom. Kontrollera att inloggningen verkligen gick igenom.');
    process.exitCode = 2;
  }
} finally {
  await browser.close();
}
