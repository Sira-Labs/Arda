import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import type { PackIndex } from '@arda/quran';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { routes } from '@/App';
import { de } from '@/i18n/messages/de';
import type { PackLoaderDeps } from '@/content/packs';
import { PackLoaderContext } from '@/modules/mushaf/usePack';
import type { Me } from '@/services/auth';
import sample from '../scripts/targets-data.json';
import { fakeApi, Providers } from './render';

/**
 * The sample answers `scripts/targets.mjs` measures the screens with (touch targets, spec 01
 * §6). The script runs by hand; this holds on every commit that the screens take those
 * answers and show what is in them, so a change to what the api answers cannot leave the
 * script measuring empty screens. While they are filled, the screens are also checked as the
 * accessibility test checks them empty.
 */
type Role = 'student' | 'teacher' | 'admin';

const PACKS = resolve(__dirname, '../public/packs');
const shippedPacks: PackLoaderDeps = {
  index: JSON.parse(readFileSync(resolve(PACKS, 'index.json'), 'utf8')) as PackIndex,
  fetch: async (url) =>
    new Response(
      new Uint8Array(readFileSync(resolve(PACKS, url.replace('/packs/', ''))))
    ),
  cache: async () => null,
  sha256: async (data) => createHash('sha256').update(new Uint8Array(data)).digest('hex'),
};

const answersOf = (role: Role) =>
  Object.fromEntries(
    Object.entries({ ...sample.everyone, ...sample[role] }).map(([key, body]) => [
      key,
      () => Response.json(body),
    ])
  );

const person = (role: Role): Me => ({
  id: '11111111-1111-4111-8111-111111111111',
  email: 'person@example.org',
  name: 'Person',
  role,
  timeZone: null,
  language: null,
});

const HALAQA = `/halaqa/${sample.halaqa}`;

/** Per role and screen: what of the sample must be on it, and what only a look can tell. */
const SHOWN: [Role, string, string[], (() => Promise<void>)?][] = [
  ['student', '/', ['Langsam, mit Ghunna.', 'Juzʾ ʿAmma']],
  ['student', '/sheikh', ['Juzʾ ʿAmma']],
  ['student', HALAQA, ['Langsam, mit Ghunna.']],
  ['student', '/konto', ['Firefox']],
  [
    'teacher',
    HALAQA,
    [
      'Amina',
      'yusuf@example.org',
      'Langsam, mit Ghunna.',
      'Die Ghunna zwei Zählzeiten halten.',
    ],
    // The student's name is in the members' answer too, so it shows nothing about these.
    async () => {
      // Rule by rule: the rule of the sample, with the way to its card.
      const rules = document.getElementById('rules-title')!.closest('section')!;
      await waitFor(() =>
        expect(rules.querySelector('a[href="/pfad/2/ikhfa"]')).not.toBeNull()
      );
      expect(rules).not.toHaveTextContent(de.struggles.none);
      // The agreement report: the one rule it compared.
      await waitFor(() =>
        expect(document.querySelectorAll('.agreement-table tbody tr')).toHaveLength(1)
      );
      // The ʿarḍ log: the student's sūras, and her entries once they are opened.
      fireEvent.click(await screen.findByRole('button', { name: de.arda.history }));
      expect(
        await screen.findByText('Noch einmal bis Āya 5.', { exact: false })
      ).toBeVisible();
    },
  ],
  ['teacher', '/sheikh', ['Juzʾ ʿAmma']],
  ['admin', '/verwaltung', ['Amina', 'yusuf@example.org', '203.0.113.7']],
];

describe('the sample answers of the touch-target script', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('arda.language', 'de');
  });
  afterEach(cleanup);

  for (const [role, path, texts, look] of SHOWN) {
    it(`${path.replace(sample.halaqa, ':id')} as ${role} shows them`, async () => {
      const router = createMemoryRouter(routes, { initialEntries: [path] });
      const { container } = render(
        <Providers client={fakeApi(answersOf(role), person(role)).client}>
          <PackLoaderContext.Provider value={shippedPacks}>
            <RouterProvider router={router} />
          </PackLoaderContext.Provider>
        </Providers>
      );
      for (const text of texts) {
        await waitFor(() =>
          expect(screen.getAllByText(text, { exact: false }).length).toBeGreaterThan(0)
        );
      }
      await look?.();
      const results = await axe.run(container, {
        runOnly: [
          'wcag2a',
          'wcag2aa',
          'wcag21a',
          'wcag21aa',
          'wcag22aa',
          'best-practice',
        ],
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`
        )
      ).toEqual([]);
    });
  }

  it('leaves the home screen of nobody asking in vain', async () => {
    // What the home screen asks of everyone must be answered for every role, or the script
    // measures an error state there.
    for (const role of ['student', 'teacher', 'admin'] as const) {
      const api = fakeApi(answersOf(role), person(role));
      const router = createMemoryRouter(routes, { initialEntries: ['/'] });
      render(
        <Providers client={api.client}>
          <PackLoaderContext.Provider value={shippedPacks}>
            <RouterProvider router={router} />
          </PackLoaderContext.Provider>
        </Providers>
      );
      await screen.findByRole('heading', { level: 1 });
      await waitFor(() => {
        const asked = api.calls
          .filter((call) => call.method === 'GET' && call.path !== '/api/v1/me')
          .map((call) => `GET ${call.path.split('?')[0]}`);
        expect(asked.length, role).toBeGreaterThan(0);
      });
      const known = { ...sample.everyone, ...sample[role] } as Record<string, unknown>;
      const unanswered = api.calls
        .filter((call) => call.method === 'GET' && call.path !== '/api/v1/me')
        .map((call) => `GET ${call.path.split('?')[0]}`)
        .filter((key) => !(key in known));
      expect(unanswered, role).toEqual([]);
      expect(screen.queryAllByRole('alert'), role).toEqual([]);
      cleanup();
    }
  });

  it('answers every role with a ḥalaqa of its own view', () => {
    const view = (role: Role) =>
      (sample[role] as Record<string, { role?: string }>)[
        `GET /api/v1/halaqat/${sample.halaqa}`
      ]?.role;
    expect([view('student'), view('teacher'), view('admin')]).toEqual([
      'student',
      'teacher',
      'teacher',
    ]);
  });
});
