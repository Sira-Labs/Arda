import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import type { PackIndex } from '@arda/quran';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { routes } from '@/App';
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

/** Per role and screen: what of the sample must be on it. */
const SHOWN: [Role, string, string[]][] = [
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

  for (const [role, path, texts] of SHOWN) {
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
