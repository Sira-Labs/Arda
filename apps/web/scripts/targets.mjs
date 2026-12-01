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
// and Arabic, with an api that knows one ḥalaqa and nothing else, and a few states behind a
// tap (a word's sheet, a game in play). What a screen shows only with data of its own
// (assignments, recordings, the log) is not opened; those links and buttons get their size
// from the same rules.
//
// Exempt, as in WCAG 2.5.8: a link inside a sentence, and a word of the muṣḥaf, which is a
// word in a line of text. Exits 1 when it finds anything else.

// The functions handed to the page run in the browser.
/* global document, getComputedStyle, localStorage */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const base = process.argv[2] ?? 'http://localhost:4173';
const MIN = 44;
const HALAQA = '22222222-2222-4222-8222-222222222222';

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

const halaqa = {
  role: 'teacher',
  halaqa: {
    id: HALAQA,
    name: 'Juzʾ ʿAmma',
    oneToOne: false,
    teacherName: 'Person',
    createdAt: '2026-10-03T12:00:00Z',
  },
  members: ['active', 'pending'].map((status, i) => ({
    userId: `s${i}`,
    name: `Student ${i}`,
    email: `s${i}@example.org`,
    role: 'student',
    status,
    joinedAt: '2026-10-03T12:00:00Z',
  })),
};

/** An api that knows who is signed in and one ḥalaqa; everything else is empty or missing. */
function answer(route, who, language) {
  const path = new URL(route.request().url()).pathname;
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
  if (path === `/api/v1/halaqat/${HALAQA}`) return json(halaqa);
  if (path === `/api/v1/halaqat/${HALAQA}/assignments`)
    return json({ role: 'teacher', assignments: [], more: false });
  if (/\/recordings$/.test(path)) return json({ recordings: [], more: false });
  if (/\/arda-log\/summary$/.test(path)) return json({ summary: [] });
  if (/\/rules$/.test(path)) return json({ since: '2026-07-12', struggles: [] });
  return json({ error: 'not_found' }, 404);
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
console.log(
  findings.size === 0
    ? `No target under ${MIN} px in ${screens} screens and states.`
    : `${findings.size} kinds of target under ${MIN} px in ${screens} screens and states.`
);
process.exit(findings.size === 0 ? 0 : 1);
