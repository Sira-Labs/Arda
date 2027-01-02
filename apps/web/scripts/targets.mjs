// Looks for touch targets under 44 px (spec 01 §6, design system §9), by hand, against a build
// that is being served:
//
//   npm run build -w @arda/web && npm run preview -w @arda/web -- --port 4173
//
// and, in a second terminal once the preview says it is listening:
//
//   NODE_PATH=$(npm root -g) node apps/web/scripts/targets.mjs http://localhost:4173
//
// With TARGETS_LIST=1 before it, it names every screen and state it measured: a state that is
// missing from that list was not reached (a button that is not offered there, for one).
//
// It needs Playwright with Chromium, which the repository does not depend on, so it is not run
// in CI: jsdom lays nothing out and cannot measure. CI holds the reasons instead
// (tests/targets.test.ts): the rules that give links, buttons, fields and checkbox labels
// their size.
//
// It opens every screen on a phone, signed out and as student, teacher and admin, in German
// and Arabic, and the states behind a tap (a word's sheet, a game in play, what a screen
// folds away, a recitation and a spoken note being recorded with a microphone the browser
// makes up). Signed in, the api answers with sample data (targets-data.json): a ḥalaqa with
// members, assignments, recordings with and without a review, the ʿarḍ log, the rules a
// student struggles with, the admin's people and audit log, so the screens are measured with
// what they show in use. tests/targetsData.test.tsx holds that the screens take those answers.
//
// Exempt, as in WCAG 2.5.8: a link inside a sentence, and a word of the muṣḥaf, which is a
// word in a line of text. Exits 1 when it finds anything else.

// The functions handed to the page run in the browser.
/* global document, getComputedStyle */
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
  '/installieren',
  '/hifz',
  '/hifz/auswahl',
  '/hifz/78:31-40',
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

/** A deck with three passages known by heart, one of them weak. */
const KNOWN = {
  cards: {},
  bestTimes: {},
  passages: Object.fromEntries(
    [
      [78, 31, 40, 3],
      [112, 1, 4, 1],
      [114, 1, 6, 5],
    ].map(([sura, from, to, box]) => {
      const id = `${sura}:${from}-${to}`;
      const standing = { box, last: 0 };
      const times = { addedAt: 1, updatedAt: 1 };
      const rest = { stuck: [], removed: false, morning: standing };
      return [id, { id, sura, from, to, ...standing, ...rest, ...times }];
    })
  ),
};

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
    'a[href], button, input:not([type=hidden]), select, textarea, summary, audio[controls], ' +
    '[role=button], ' +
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

/**
 * States behind a tap, one after the other: after each `yield` the screen is measured again
 * under the name given.
 */
async function* behindTaps(page, path, who) {
  if (path === '/mushaf/78') {
    // A word of an āya: the basmala before a sūra has a sheet too, but is not recited to send.
    await page.locator('[data-word^="hafs:"] > .mushaf-word').first().click();
    await page.getByRole('dialog').waitFor();
    yield 'a word’s sheet';
    // Signed in, the sheet offers to recite the āya: consent, recording, the take to send.
    // The browser is given a microphone that hears a test tone (see the launch below).
    const record = page.locator('.word-sheet button:has(.record-dot)');
    if (who && (await record.count()) > 0) {
      await record.click();
      const panel = page.locator('.record-panel');
      await panel.waitFor();
      // The panel first asks whose ḥalaqa the take could go to; what it shows settles then.
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(300);
      yield 'before recording';
      // Consent is asked once per device; then the button that starts is the same one.
      const consent = panel.locator('button.btn-primary:not(.record-button)');
      if ((await consent.count()) > 0) {
        await consent.click();
        await page.waitForTimeout(250);
        yield 'ready to record';
      }
      // Who has no ḥalaqa to recite to is told so, and has nothing to record.
      if ((await panel.locator('.record-button').count()) === 0) return;
      await panel.locator('.record-button').click();
      await panel.locator('.recording-now').waitFor();
      yield 'recording';
      await page.waitForTimeout(1200);
      await panel.locator('.btn-primary').click();
      await panel.locator('audio').waitFor();
      yield 'a take to send';
    }
    return;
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
  if (opened > 0) yield 'everything unfolded';
  // A teacher's spoken note on a recitation: while it records, and the note to keep or drop.
  const voiceNote = page.locator('main [role="group"] > .record-button').first();
  if (path.startsWith('/halaqa/') && (await voiceNote.count()) > 0) {
    // The recorder that is started, by the label it is named by: the recitation it belongs
    // to has a player of its own, and a recitation reviewed before can have a note already.
    const named = await voiceNote.locator('xpath=..').getAttribute('aria-labelledby');
    const recorder = page.locator(`main [role="group"][aria-labelledby="${named}"]`);
    await voiceNote.click();
    await recorder.locator('.recording-now').waitFor();
    yield 'a spoken note recording';
    await page.waitForTimeout(1200);
    await recorder.locator('.recording-now + .btn-primary').click();
    await recorder.locator('audio').waitFor();
    yield 'a spoken note recorded';
  }
  if (path.includes('/spiel/') || path.endsWith('/test') || path.endsWith('/quiz')) {
    // The first thing a game offers: its start, or its first answer.
    const first = page.locator('main button:not([disabled])').first();
    if ((await first.count()) === 0) return;
    await first.click();
    await page.waitForTimeout(300);
    yield 'after the first tap';
  }
}

// A microphone without one: Chromium hears a test tone and grants the page's request itself.
const browser = await chromium.launch({
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
});
const findings = new Map();
let screens = 0;
// With TARGETS_LIST set, every screen and state measured is named, to see what was reached.
const list = Boolean(process.env.TARGETS_LIST);
const note = (where, items) => {
  if (list) console.log(`measured: ${where}`);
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
    await page.addInitScript(
      ([chosen, deck]) => {
        localStorage.setItem('arda.language', chosen);
        // Something known by heart (ADR-0028), so its screens have something to show.
        localStorage.setItem('arda.review.v1', deck);
      },
      [language, JSON.stringify(KNOWN)]
    );
    await page.route(/\/api\/v1\//, (route) => answer(route, who, language));
    for (const path of paths) {
      const where = `${path.replace(HALAQA, ':id')} (${who ?? 'signed out'}, ${language})`;
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      note(where, await page.evaluate(tooSmall, MIN));
      screens += 1;
      for await (const state of behindTaps(page, path, who)) {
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
