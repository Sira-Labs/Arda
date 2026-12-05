// Looks for touch targets under 44 px (spec 01 §6, design system §9), by hand, against a build
// that is being served:
//
//   npm run build -w @arda/web && npm run preview -w @arda/web -- --port 4173
//
// and, in a second terminal once the preview says it is listening:
//
//   NODE_PATH=$(npm root -g) node apps/web/scripts/targets.mjs http://localhost:4173
//
// It needs Playwright with Chromium, which the repository does not depend on, so it is not run
// in CI: jsdom lays nothing out and cannot measure. CI holds the reasons instead
// (tests/targets.test.ts): the rules that give links, buttons, fields and checkbox labels
// their size.
//
// It opens every screen on a phone, signed out and as student, teacher and admin, in German
// and Arabic, and a few states behind a tap (a word's sheet, a game in play, what a screen
// folds away). Signed in, the api answers with sample data (targets-data.json): a ḥalaqa with
// members, assignments, recordings with and without a review, the ʿarḍ log, the rules a
// student struggles with, the admin's people and audit log, so the screens are measured with
// what they show in use. tests/targetsData.test.tsx holds that the screens take those answers.
//
// Exempt, as in WCAG 2.5.8: a link inside a sentence, and a word of the muṣḥaf, which is a
// word in a line of text. Exits 1 when it finds anything else.

// The functions handed to the page run in the browser.
/* global document, getComputedStyle, localStorage */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const base = process.argv[2] ?? 'http://localhost:4173';
const MIN = 44;
/** What the api answers: one ḥalaqa as its teacher, a student and an admin see it. */
const sample = JSON.parse(
  readFileSync(new URL('./targets-data.json', import.meta.url), 'utf8')
);
const HALAQA = sample.halaqa;

const PATHS = [
  '/',
  '/anmelden',
  '/konto',
  '/pfad',
  '/lernplan',
  '/abzeichen',
  '/mushaf',
  '/mushaf/78',
  '/labor',
  '/labor/ra',
  '/labor/ra/quiz',
  '/pfad/2/izhar',
  '/pfad/2/spiel/welche-regel',
  '/pfad/2/spiel/sortieren',
  '/pfad/3/spiel/welche-regel',
  '/pfad/3/spiel/ghunna-halten',
  '/pfad/4/spiel/buchstaben',
  '/pfad/5/spiel/wie-lang',
  '/pfad/6/spiel/schwer-oder-leicht',
  '/pfad/7/spiel/anhalten',
  '/pfad/7/spiel/zeichen',
  '/pfad/8/spiel/was-aendert-warsh',
  '/pfad/8/spiel/hafs-oder-warsh',
  '/pfad/2/test',
  '/pfad/wiederholen',
  '/sheikh',
  '/beitreten',
  '/gibt-es-nicht',
];
/** The screens a signed-in person sees differently. */
const SIGNED_IN = [
  '/',
  '/konto',
  '/lernplan',
  '/abzeichen',
  '/sheikh',
  `/halaqa/${HALAQA}`,
  '/verwaltung',
  '/mushaf/78',
];

/**
 * The api: who is signed in, and the sample answers for that role (targets-data.json), by
 * method and path without the query. Signed out, and for everything else, it knows nothing.
 */
const unanswered = new Set();
function answer(route, who, language) {
  const request = route.request();
  const path = new URL(request.url()).pathname;
  const json = (body, status = 200) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      body: JSON.stringify(body),
    });
  if (path === '/api/v1/me') {
    return who
      ? json({
          id: 'u1',
          email: 'person@example.org',
          name: 'Person',
          role: who,
          timeZone: 'Europe/Berlin',
          language,
        })
      : json({ error: 'unauthorized' }, 401);
  }
  const key = `${request.method()} ${path}`;
  const known = who ? (sample[who][key] ?? sample.everyone[key]) : undefined;
  // A question the sample has no answer to leaves a screen in its error state, and the
  // script would measure that instead of the screen in use: it is reported like a finding.
  if (who && !known) unanswered.add(`${key} (${who})`);
  return known ? json(known) : json({ error: 'not_found' }, 404);
}

/** What can be tapped on the page and is smaller than `min` either way. */
function tooSmall(min) {
  const controls =
    'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], ' +
    '[role=tab], [role=radio], [role=checkbox], [role=switch], [tabindex]:not([tabindex="-1"])';
  const found = [];
  for (const element of document.querySelectorAll(controls)) {
    if (element.closest('[aria-hidden=true]') || element.disabled) continue;
    const style = getComputedStyle(element);
    if (style.visibility === 'hidden' || style.display === 'none') continue;
    // A checkbox or radio button is tapped on its label.
    const label =
      (element.type === 'checkbox' || element.type === 'radio') &&
      element.closest('label');
    const box = (label || element).getBoundingClientRect();
    if (box.width === 0 || box.height === 0) continue;
    // Half a pixel of rounding is not a smaller target.
    if (box.width >= min - 0.5 && box.height >= min - 0.5) continue;
    if (
      element.classList.contains('mushaf-word') ||
      element.classList.contains('in-text')
    )
      continue;
    found.push({
      what: `${element.tagName.toLowerCase()}${
        typeof element.className === 'string' && element.className
          ? `.${element.className.trim().split(/\s+/).join('.')}`
          : ''
      }`,
      text: (
        element.getAttribute('aria-label') ||
        element.textContent ||
        element.getAttribute('name') ||
        element.type ||
        ''
      )
        .trim()
        .slice(0, 30),
      size: `${Math.round(box.width)}×${Math.round(box.height)}`,
    });
  }
  return found;
}

/** States behind a tap, where the screen has one that needs no data of its own. */
async function behindATap(page, path) {
  if (path === '/mushaf/78') {
    await page.locator('.mushaf-word').nth(3).click();
    await page.getByRole('dialog').waitFor();
    return 'a word’s sheet';
  }
  // What a screen folds away (a student's entries in the log, an original under its
  // translation) is opened, one after the other, as opening one can show another.
  const folded = page.locator(
    'main details:not([open]) > summary, main button[aria-expanded="false"]'
  );
  let opened = 0;
  while (opened < 12 && (await folded.count()) > 0) {
    await folded.first().click();
    await page.waitForTimeout(250);
    opened += 1;
  }
  if (opened > 0) return 'everything unfolded';
  if (path.includes('/spiel/') || path.endsWith('/test') || path.endsWith('/quiz')) {
    // The first thing a game offers: its start, or its first answer.
    const first = page.locator('main button:not([disabled])').first();
    if ((await first.count()) === 0) return null;
    await first.click();
    await page.waitForTimeout(300);
    return 'after the first tap';
  }
  return null;
}

const browser = await chromium.launch();
const findings = new Map();
let screens = 0;
const note = (where, items) => {
  for (const item of items) {
    const key = `${item.what} "${item.text}" ${item.size}`;
    findings.set(key, (findings.get(key) ?? new Set()).add(where));
  }
};

for (const [who, paths] of [
  [null, PATHS],
  ['student', SIGNED_IN],
  ['teacher', SIGNED_IN],
  ['admin', SIGNED_IN],
]) {
  for (const language of ['de', 'ar']) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 780 },
      hasTouch: true,
      isMobile: true,
      serviceWorkers: 'block',
    });
    const page = await context.newPage();
    await page.addInitScript((chosen) => {
      localStorage.setItem('arda.language', chosen);
    }, language);
    await page.route(/\/api\/v1\//, (route) => answer(route, who, language));
    for (const path of paths) {
      const where = `${path.replace(HALAQA, ':id')} (${who ?? 'signed out'}, ${language})`;
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      note(where, await page.evaluate(tooSmall, MIN));
      screens += 1;
      const state = await behindATap(page, path);
      if (state) {
        note(`${where}, ${state}`, await page.evaluate(tooSmall, MIN));
        screens += 1;
      }
    }
    await context.close();
  }
}
await browser.close();

for (const [what, where] of [...findings.entries()].sort()) {
  const places = [...where];
  console.log(
    `${what}\n    on ${places.slice(0, 3).join('; ')}` +
      (places.length > 3 ? ` and ${places.length - 3} more` : '')
  );
}
for (const question of [...unanswered].sort()) {
  console.log(`no sample answer: ${question}`);
}
console.log(
  findings.size === 0
    ? `No target under ${MIN} px in ${screens} screens and states.`
    : `${findings.size} kinds of target under ${MIN} px in ${screens} screens and states.`
);
process.exit(findings.size === 0 && unanswered.size === 0 ? 0 : 1);
