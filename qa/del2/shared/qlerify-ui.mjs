// Delade selektorer och tider för Del 2-jämförelsen.
// Alla fyra verktyg (Playwright, Cypress, Selenium, WebdriverIO) läser denna fil
// så att testfallen använder exakt samma underlag.

export const ORIGIN = 'https://app.qlerify.com';

export const paths = {
  dashboard: '/dashboard/',
};

export const selectors = {
  // Lista med arbetsflöden på dashboarden.
  workflowLink: 'a[href*="/workflow/"]',
};

export const timeouts = {
  // Millisekunder.
  navigation: 30000,
  element: 15000,
  afterReload: 15000,
};

// Plockar ut arbetsflödets id ur en workflow-URL.
// Returnerar null när URL:en inte innehåller något id.
export function workflowIdFromUrl(url) {
  if (typeof url !== 'string') {
    return null;
  }
  const match = url.match(/\/workflow\/([^/?#]+)/);
  return match ? match[1] : null;
}

// Normaliserar synlig text så att jämförelser före och efter omladdning
// inte påverkas av radbrytningar eller dubbla blanksteg.
export function normalizeText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}
