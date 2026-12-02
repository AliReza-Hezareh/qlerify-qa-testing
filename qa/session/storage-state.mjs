// Läser den inloggningssession som testaren själv har skapat med
// "npx playwright codegen --save-storage=.\.auth\user.json" och översätter den
// till det format som Cypress, Selenium och WebdriverIO behöver.
//
// Filen innehåller riktiga sessionsvärden. Den ligger i qa/.auth/ som är
// ignorerad av Git och ska aldrig committas, loggas eller skickas vidare.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const STORAGE_STATE_ENV = 'QA_STORAGE_STATE';

export function storageStatePath() {
  const value = process.env[STORAGE_STATE_ENV];
  if (!value) {
    throw new Error(
      `Miljövariabeln ${STORAGE_STATE_ENV} är inte satt. Peka den på din lokala sessionsfil, t.ex. qa\\.auth\\user.json.`,
    );
  }
  return resolve(value);
}

export function loadStorageState(path = storageStatePath()) {
  let raw;
  try {
    raw = readFileSync(path, 'utf8');
  } catch (error) {
    throw new Error(`Sessionsfilen kunde inte läsas: ${path} (${error.code ?? error.message}).`);
  }

  let state;
  try {
    state = JSON.parse(raw);
  } catch {
    throw new Error(`Sessionsfilen är inte giltig JSON: ${path}.`);
  }

  if (!Array.isArray(state.cookies) || !Array.isArray(state.origins)) {
    throw new Error(
      `Sessionsfilen saknar fälten cookies och origins: ${path}. Skapa den igen med playwright codegen --save-storage.`,
    );
  }

  return state;
}

function hostMatches(cookieDomain, host) {
  const domain = String(cookieDomain ?? '').replace(/^\./, '').toLowerCase();
  const target = String(host ?? '').toLowerCase();
  return domain === target || target.endsWith(`.${domain}`);
}

// Cookies som hör till den angivna origin-värden.
export function cookiesForOrigin(state, origin) {
  const host = new URL(origin).hostname;
  return state.cookies.filter((cookie) => hostMatches(cookie.domain, host));
}

// localStorage-poster för exakt den angivna origin.
export function localStorageForOrigin(state, origin) {
  const entry = state.origins.find((item) => item.origin === origin);
  return Array.isArray(entry?.localStorage) ? entry.localStorage : [];
}

// Selenium och WebdriverIO använder sekunder för expiry och tål inte
// Playwrights -1 för sessionscookies.
export function toWebDriverCookie(cookie) {
  const out = {
    name: cookie.name,
    value: cookie.value,
    path: cookie.path || '/',
    domain: String(cookie.domain ?? '').replace(/^\./, ''),
    secure: Boolean(cookie.secure),
    httpOnly: Boolean(cookie.httpOnly),
  };
  if (typeof cookie.expires === 'number' && cookie.expires > 0) {
    out.expiry = Math.floor(cookie.expires);
  }
  if (cookie.sameSite && ['Strict', 'Lax', 'None'].includes(cookie.sameSite)) {
    out.sameSite = cookie.sameSite;
  }
  return out;
}

// Underlag för ett verktyg i ett anrop: cookies i WebDriver-format och
// localStorage-poster för origin.
export function sessionForOrigin(origin, path = storageStatePath()) {
  const state = loadStorageState(path);
  const cookies = cookiesForOrigin(state, origin);
  const localStorage = localStorageForOrigin(state, origin);

  if (cookies.length === 0 && localStorage.length === 0) {
    throw new Error(
      `Sessionsfilen innehåller varken cookies eller localStorage för ${origin}. Kontrollera att du loggade in i codegen-fönstret innan det stängdes.`,
    );
  }

  return {
    origin,
    cookies,
    webDriverCookies: cookies.map(toWebDriverCookie),
    localStorage,
  };
}
