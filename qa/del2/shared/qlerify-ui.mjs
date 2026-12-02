// Delade selektorer och tider för Del 2-jämförelsen.
// Alla fyra verktyg (Playwright, Cypress, Selenium, WebdriverIO) läser denna fil
// så att testfallen använder exakt samma underlag.

export const ORIGIN = 'https://app.qlerify.com';

export const paths = {
  dashboard: '/dashboard/',
};

export const selectors = {
  // Lista med arbetsflöden på dashboarden. Länken omsluter hela kortet.
  workflowLink: 'a[href*="/workflow/"]',
  // Arbetsflödets namn inne i kortet. Kortet innehåller även projektnamn,
  // organisation och tidsstämpel, som inte ingår i namnet.
  workflowName: '.workflow-name',
};

export const timeouts = {
  // Millisekunder.
  navigation: 30000,
  element: 15000,
  afterReload: 15000,
};

// Qlerifys arbetsflödes-URL har formen /workflow/<projektId>/<workflowId>.
// Returnerar båda id:na, eller null när URL:en inte är en arbetsflödes-URL.
export function workflowRefFromUrl(url) {
  if (typeof url !== 'string') {
    return null;
  }
  const match = url.match(/\/workflow\/([^/?#]+)(?:\/([^/?#]+))?/);
  if (!match) {
    return null;
  }
  return { projectId: match[1], workflowId: match[2] ?? null, path: match[0] };
}

// Plockar ut arbetsflödets id. Returnerar null när id saknas.
export function workflowIdFromUrl(url) {
  return workflowRefFromUrl(url)?.workflowId ?? null;
}

// Normaliserar synlig text så att jämförelser före och efter omladdning
// inte påverkas av radbrytningar eller dubbla blanksteg.
export function normalizeText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}
