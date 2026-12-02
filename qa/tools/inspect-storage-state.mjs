#!/usr/bin/env node
// Visar strukturen i den lokala sessionsfilen utan att skriva ut några
// sessionsvärden. Används för att kontrollera om Cypress, Selenium och
// WebdriverIO kan återanvända samma session som Playwright.
//
// Körs med: node .\qa\tools\inspect-storage-state.mjs
// Sessionsfilen pekas ut med miljövariabeln QA_STORAGE_STATE.

import { statSync } from 'node:fs';
import { loadStorageState, storageStatePath } from '../session/storage-state.mjs';
import { ORIGIN } from '../del2/shared/qlerify-ui.mjs';

// Maskerar långa slumpmässiga strängar så att nycklar kan visas utan att
// identifierare eller tokens hamnar i utskriften.
function mask(text) {
  return String(text ?? '').replace(/[A-Za-z0-9_-]{20,}/g, '<maskerad>');
}

function expiryKind(cookie) {
  if (typeof cookie.expires !== 'number' || cookie.expires <= 0) {
    return 'session';
  }
  const date = new Date(cookie.expires * 1000);
  return Number.isNaN(date.getTime()) ? 'okänd' : date.toISOString().slice(0, 10);
}

function main() {
  const path = storageStatePath();
  const state = loadStorageState(path);
  const size = statSync(path).size;

  console.log('Sessionsfil:', path);
  console.log('Filstorlek:', size, 'byte');
  console.log('');

  console.log(`Cookies totalt: ${state.cookies.length}`);
  for (const cookie of state.cookies) {
    console.log(
      [
        `  namn=${mask(cookie.name)}`,
        `domän=${cookie.domain}`,
        `path=${cookie.path}`,
        `värdelängd=${String(cookie.value ?? '').length}`,
        `secure=${Boolean(cookie.secure)}`,
        `httpOnly=${Boolean(cookie.httpOnly)}`,
        `sameSite=${cookie.sameSite ?? '-'}`,
        `giltig=${expiryKind(cookie)}`,
      ].join(' '),
    );
  }
  console.log('');

  console.log(`Origins totalt: ${state.origins.length}`);
  for (const origin of state.origins) {
    const entries = Array.isArray(origin.localStorage) ? origin.localStorage : [];
    console.log(`  ${origin.origin} – localStorage-poster: ${entries.length}`);
    for (const entry of entries) {
      console.log(`    nyckel=${mask(entry.name)} värdelängd=${String(entry.value ?? '').length}`);
    }
  }
  console.log('');

  const appCookies = state.cookies.filter((cookie) =>
    String(cookie.domain ?? '')
      .replace(/^\./, '')
      .toLowerCase()
      .endsWith('qlerify.com'),
  );
  const appOrigin = state.origins.find((origin) => origin.origin === ORIGIN);
  const appLocalStorage = Array.isArray(appOrigin?.localStorage) ? appOrigin.localStorage : [];

  console.log(`Underlag för ${ORIGIN}:`);
  console.log(`  cookies: ${appCookies.length}`);
  console.log(`  localStorage-poster: ${appLocalStorage.length}`);

  if (appCookies.length === 0 && appLocalStorage.length === 0) {
    console.log('');
    console.log(
      'Ingen session hittades för appens origin. Playwrights sessionsfil sparar bara cookies och localStorage.',
    );
    console.log(
      'Om inloggningen ligger i IndexedDB eller sessionStorage kan ingen av de fyra verktygen återanvända filen.',
    );
    process.exitCode = 2;
    return;
  }

  console.log('');
  console.log('Sessionsfilen innehåller underlag som kan återanvändas av alla fyra verktyg.');
}

try {
  main();
} catch (error) {
  console.error('Kontrollen kunde inte köras.');
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
