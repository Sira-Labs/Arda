import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { juzPassages, passageSize, passagesOf, type PackIndex } from '@arda/quran';
import { routes } from '@/App';
import type { PackLoaderDeps } from '@/content/packs';
import {
  INTERVAL_DAYS,
  isMemorised,
  memorise,
  pagesPerDay,
  portionOf,
  rate,
  type Memorised,
  type Rating,
} from '@/hifz/schedule';
import { resetDailyPagesForTests } from '@/modules/hifz/usePortion';
import { chooseScript, resetScriptForTests } from '@/modules/mushaf/script';
import { PackLoaderContext } from '@/modules/mushaf/usePack';
import { ReviewProvider } from '@/review/ReviewProvider';
import { MemoryReviewStore, mergeStates, parseState, sameDeck } from '@/review/store';
import { fakeApi, Providers } from './render';

const ZONE = 'Europe/Berlin';
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.UTC(2027, 0, 2, 12);
const JUZ = juzPassages(30).map((p) => memorise(p, NOW));
const byId = (passages: readonly Memorised[]) =>
  Object.fromEntries(passages.map((p) => [p.id, p]));
const sizeOf = (passages: readonly Memorised[]) =>
  passages.reduce((sum, p) => sum + passageSize(p), 0);

describe('the schedule (ADR-0028)', () => {
  const nas = memorise(passagesOf(114)[0]!, NOW);

  it('brings back the weak tomorrow and the firm after two weeks at most', () => {
    expect(rate(nas, 'lost', [], NOW, ZONE).box).toBe(1);
    expect(rate(nas, 'shaky', [], NOW, ZONE).box).toBe(2);
    let passage = nas;
    for (let i = 0; i < 6; i++) passage = rate(passage, 'firm', [], NOW + i * DAY, ZONE);
    expect(passage.box).toBe(5);
    expect(Math.max(...INTERVAL_DAYS)).toBe(14);
  });

  it('does not make a passage firm by repeating it on the same day', () => {
    const lost = rate(nas, 'lost', [2], NOW, ZONE);
    const again = rate(lost, 'firm', [], NOW + 1000, ZONE);
    expect(again.box).toBe(1);
    expect(again.stuck).toEqual([]);
    // A worse second recital still counts.
    expect(rate(rate(nas, 'firm', [], NOW, ZONE), 'lost', [], NOW + 1, ZONE).box).toBe(1);
  });

  it('keeps only stuck āyāt of the passage, each once and in order', () => {
    expect(rate(nas, 'shaky', [4, 2, 4, 9], NOW, ZONE).stuck).toEqual([2, 4]);
  });

  it('holds the day to its pages, however many days were missed', () => {
    for (const limit of ['1', '2', '3', '5'] as const) {
      for (const missed of [0, 1, 10, 200]) {
        const { passages } = portionOf(JUZ, limit, NOW + missed * DAY, ZONE);
        expect(passages.length).toBeGreaterThan(0);
        expect(sizeOf(passages)).toBeLessThanOrEqual(Number(limit) + 1e-9);
      }
    }
  });

  /** Four whole pages, all weak since yesterday, beside others that are due. */
  const pages = passagesOf(2)
    .filter((p) => passageSize(p) === 1)
    .map((p) => memorise(p, NOW - DAY));
  const weakPages = pages.slice(0, 4).map((p) => rate(p, 'lost', [], NOW - DAY, ZONE));
  const isWeak = (p: Memorised) => weakPages.some((w) => w.id === p.id);

  it('gives the weak no more than half of the day while anything else is due', () => {
    const known = [...weakPages, ...pages.slice(4, 10)];
    for (const limit of ['2', '5', '10'] as const) {
      const { passages } = portionOf(known, limit, NOW, ZONE);
      const weak = passages.filter(isWeak);
      expect(weak.length).toBeGreaterThan(0);
      // At ten pages everything fits, the weak included.
      if (limit !== '10') expect(sizeOf(weak)).toBeLessThanOrEqual(Number(limit) / 2);
    }
    // Nothing else due: the day is theirs.
    expect(portionOf(weakPages, '3', NOW, ZONE).passages).toHaveLength(3);
  });

  it('leaves the half to the others when one of them still waits', () => {
    const full = passagesOf(78)[0]!;
    const weak = (p: typeof full) =>
      rate(memorise(p, NOW - DAY), 'lost', [], NOW - DAY, ZONE);
    const half = passagesOf(97)[0]!;
    // A weak page and a short weak one, a short other (longer due) and another page.
    const known = [
      weakPages[0]!,
      weak(half),
      memorise(passagesOf(112)[0]!, NOW - 3 * DAY),
      memorise(full, NOW - 2 * DAY),
      memorise(pages[5]!, NOW - DAY),
    ];
    const { passages } = portionOf(known, '2', NOW, ZONE);
    const held = passages.filter((p) => p.id === weakPages[0]!.id || p.id === half.id);
    expect(sizeOf(held)).toBeLessThanOrEqual(1);
  });

  it('never leaves a weak page out for good beside a short one that stays weak', () => {
    // At one page a day only one of the two fits.
    let known = [
      rate(memorise(passagesOf(78)[0]!, NOW - DAY), 'lost', [], NOW - DAY, ZONE),
      rate(memorise(passagesOf(112)[0]!, NOW - DAY), 'lost', [], NOW - DAY, ZONE),
    ];
    const seen = new Map<string, number>();
    for (let day = 0; day < 20; day++) {
      for (const passage of portionOf(known, '1', NOW + day * DAY, ZONE).open) {
        seen.set(passage.id, (seen.get(passage.id) ?? 0) + 1);
        known = known.map((k) =>
          k.id === passage.id ? rate(k, 'lost', [], NOW + day * DAY, ZONE) : k
        );
      }
    }
    expect(Math.min(...known.map((p) => seen.get(p.id) ?? 0))).toBeGreaterThanOrEqual(9);
  });

  it('does not add a short passage’s page on top of a full one', () => {
    const short = memorise(passagesOf(112)[0]!, NOW - DAY);
    const full = memorise(passagesOf(78)[0]!, NOW);
    expect(portionOf([short, full], '1', NOW, ZONE).passages).toEqual([short]);
    // The next day the full page has moved up.
    const after = [rate(short, 'firm', [], NOW, ZONE), full];
    expect(portionOf(after, '1', NOW + DAY, ZONE).passages).toEqual([full]);
  });

  it('stays the same while it is recited, whatever the ratings', () => {
    const before = portionOf(JUZ, '3', NOW, ZONE);
    let known = [...JUZ];
    const ratings: Rating[] = ['lost', 'firm', 'shaky'];
    before.passages.forEach((p, i) => {
      known = known.map((k) =>
        k.id === p.id ? rate(k, ratings[i % 3]!, [], NOW + i, ZONE) : k
      );
      const now = portionOf(known, '3', NOW + i, ZONE);
      expect(now.passages.map((x) => x.id)).toEqual(before.passages.map((x) => x.id));
      expect(now.open).toHaveLength(before.passages.length - i - 1);
    });
  });

  /** A student who recites each day's portion; `of` says how it goes. */
  function practise(
    days: number,
    pages: '1' | '3',
    of: (p: Memorised, day: number) => Rating
  ) {
    let known = [...JUZ];
    const seen = new Map<string, number[]>();
    for (let day = 0; day < days; day++) {
      const at = NOW + day * DAY;
      for (const passage of portionOf(known, pages, at, ZONE).open) {
        seen.set(passage.id, [...(seen.get(passage.id) ?? []), day]);
        known = known.map((k) =>
          k.id === passage.id ? rate(k, of(passage, day), [], at, ZONE) : k
        );
      }
    }
    return seen;
  }

  it('lets nothing rest for long: at three pages a day a juzʾ keeps coming round', () => {
    const seen = practise(120, '3', () => 'firm');
    for (const passage of JUZ) {
      const days = [...seen.get(passage.id)!, 120];
      const longest = Math.max(...days.map((d, i) => d - (days[i - 1] ?? 0)));
      expect(longest, passage.id).toBeLessThanOrEqual(16);
    }
  });

  it('brings weak passages back sooner without letting them push out the rest', () => {
    const weak = new Set(JUZ.slice(0, 6).map((p) => p.id));
    for (const pages of ['1', '3'] as const) {
      const seen = practise(120, pages, (p) => (weak.has(p.id) ? 'lost' : 'firm'));
      // Even when the weak never get better, no passage is left out for long.
      for (const passage of JUZ) {
        const days = [...(seen.get(passage.id) ?? []), 120];
        const longest = Math.max(...days.map((d, i) => d - (days[i - 1] ?? 0)));
        expect(longest, `${passage.id} at ${pages}`).toBeLessThanOrEqual(
          pages === '1' ? 60 : 20
        );
      }
      const often = (ids: string[]) =>
        ids.reduce((sum, id) => sum + (seen.get(id)?.length ?? 0), 0) / ids.length;
      expect(seen.size).toBe(JUZ.length);
      expect(often([...weak])).toBeGreaterThan(
        2 * often(JUZ.filter((p) => !weak.has(p.id)).map((p) => p.id))
      );
    }
  });

  it('picks the pages from how much is known, until the student does', () => {
    expect(pagesPerDay([nas], 'auto')).toBe(1);
    expect(pagesPerDay(JUZ, 'auto')).toBe(3);
    expect(pagesPerDay(JUZ, '10')).toBe(10);
    expect(portionOf(JUZ, 'auto', NOW, ZONE).roundDays).toBe(8);
  });
});

describe('memorised passages in the deck', () => {
  const nas = memorise(passagesOf(114)[0]!, NOW);
  const deck = (...passages: Memorised[]) => ({
    cards: {},
    bestTimes: {},
    passages: byId(passages),
  });

  it('keeps the later version of each and notices a difference', () => {
    const rated = rate(nas, 'lost', [2], NOW + 1000, ZONE);
    expect(mergeStates(deck(rated), deck(nas)).passages).toEqual(byId([rated]));
    expect(mergeStates(deck(nas), deck(rated)).passages).toEqual(byId([rated]));
    expect(sameDeck(deck(nas), deck(rated))).toBe(false);
    expect(sameDeck(deck(nas), deck(nas))).toBe(true);
  });

  it('drops damaged entries one by one', () => {
    const wrong = { ...nas, id: '112:1-9', sura: 112, to: 9 };
    const parsed = parseState(JSON.parse(JSON.stringify(deck(nas, wrong))));
    expect(parsed?.passages).toEqual(byId([nas]));
    expect(isMemorised(nas.id, { ...nas, stuck: [7] })).toBe(false);
    expect(isMemorised(nas.id, { ...nas, morning: null })).toBe(false);
    expect(isMemorised(nas.id, null)).toBe(false);
  });
});

const PACKS = resolve(__dirname, '../public/packs');
const packs: PackLoaderDeps = {
  index: JSON.parse(readFileSync(resolve(PACKS, 'index.json'), 'utf8')) as PackIndex,
  fetch: async (url) =>
    new Response(
      new Uint8Array(readFileSync(resolve(PACKS, url.replace('/packs/', ''))))
    ),
  cache: async () => null,
  sha256: async (data) => createHash('sha256').update(new Uint8Array(data)).digest('hex'),
};

function open(path: string, known: readonly Memorised[] = []) {
  const store = new MemoryReviewStore({
    cards: {},
    bestTimes: {},
    passages: byId(known),
  });
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const view = render(
    <Providers client={fakeApi({}).client}>
      <ReviewProvider store={store} now={() => NOW}>
        <PackLoaderContext.Provider value={packs}>
          <RouterProvider router={router} />
        </PackLoaderContext.Provider>
      </ReviewProvider>
    </Providers>
  );
  return { store, router, user: userEvent.setup(), ...view };
}

describe('the screens (ADR-0028)', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('arda.language', 'de');
    resetDailyPagesForTests();
    resetScriptForTests();
  });

  it('asks what is known, by juzʾ or sūra, and starts with a portion of it', async () => {
    const { store, router, user } = open('/hifz');
    // Nothing chosen yet: straight to the choice.
    const juz = await screen.findByRole('checkbox', { name: 'Ganzer Juzʾ 30' });
    await user.click(juz);
    expect(juz).toBeChecked();
    expect(Object.keys(store.load().passages!)).toHaveLength(JUZ.length);
    const nas = screen.getByRole('checkbox', { name: /^Sūra 114/ });
    expect(nas).toBeChecked();
    await user.click(nas);
    expect(juz).not.toBeChecked();
    expect((juz as HTMLInputElement).indeterminate).toBe(true);
    expect(store.load().passages!['114:1-6']).toMatchObject({ removed: true });
    await user.click(screen.getAllByRole('link', { name: 'Fertig' })[0]!);
    expect(router.state.location.pathname).toBe('/hifz');
    expect(await screen.findByText(/Stellen für heute · etwa/)).toBeInTheDocument();
    expect(screen.getByText(/Damit bist du in etwa 8 Tagen einmal durch/)).toBeVisible();
    // A ceiling of one page makes the day shorter.
    const portion = screen.getByRole('region', { name: 'Heute' });
    const before = within(portion).getAllByRole('listitem').length;
    await user.selectOptions(screen.getByRole('combobox'), '1');
    expect(within(portion).getAllByRole('listitem').length).toBeLessThan(before);
  });

  it('hides the text, shows an āya on tap, and writes down how it went', async () => {
    const known = [112, 114].map((n) => memorise(passagesOf(n)[0]!, NOW - DAY));
    const { store, router, user } = open('/hifz', known);
    await user.click(await screen.findByRole('link', { name: 'Anfangen' }));
    const show = await screen.findByRole('button', { name: 'Āya 2 zeigen' });
    const words = () => document.querySelectorAll('.hifz-ayat .quran');
    expect(words()).toHaveLength(0);
    await user.click(show);
    expect(words()).toHaveLength(1);
    // Verbatim from the pack.
    const pack = JSON.parse(
      readFileSync(resolve(PACKS, 'indopak-hafs-juz30.v1.json'), 'utf8')
    );
    const aya = pack.suras.find((s: { sura: number }) => s.sura === 112).ayat[1];
    for (const word of aya.words) expect(words()[0]).toHaveTextContent(word.t);
    expect(words()[0]).toHaveAttribute('lang', 'ar');
    expect(show).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Gehakt (Āya 2)' }));
    await user.click(screen.getByRole('button', { name: 'Mit Stocken' }));
    expect(store.load().passages!['112:1-4']).toMatchObject({
      box: 2,
      stuck: [2],
      last: NOW,
    });
    // On to the next one, hidden again.
    expect(router.state.location.pathname).toContain('114');
    await screen.findByRole('button', { name: 'Āya 6 zeigen' });
    expect(words()).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Sicher' }));
    expect(await screen.findByText(/Für heute geschafft/)).toBeInTheDocument();
  });

  it('says where it got stuck the last time, and what comes before', async () => {
    const second = rate(
      memorise(passagesOf(78)[1]!, NOW),
      'shaky',
      [33],
      NOW - DAY,
      ZONE
    );
    chooseScript('uthmani');
    open(`/hifz/${second.id}`, [second]);
    expect(await screen.findByText('Letztes Mal gehakt: Āya 33')).toBeInTheDocument();
    expect(await screen.findByText('Davor steht:')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Āya 31 zeigen' })).toBeInTheDocument();
  });

  it('shows the day on Today', async () => {
    const { user, router } = open('/', [memorise(passagesOf(114)[0]!, NOW)]);
    const card = (
      await screen.findByRole('heading', { name: 'Ḥifẓ wiederholen' })
    ).closest('section')!;
    expect(within(card).getByText('1 Stelle für heute')).toBeInTheDocument();
    await user.click(within(card).getByRole('link', { name: 'Heute wiederholen' }));
    expect(router.state.location.pathname).toBe('/hifz');
  });

  for (const language of ['de', 'ar']) {
    it(`passes axe with a juzʾ known and an āya shown (${language})`, async () => {
      localStorage.setItem('arda.language', language);
      const find = async (container: HTMLElement) =>
        (
          await axe.run(container, { rules: { 'color-contrast': { enabled: false } } })
        ).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`);
      const list = open('/hifz', JUZ);
      await screen.findAllByRole('listitem');
      expect(await find(list.container)).toEqual([]);
      list.unmount();
      const recital = open('/hifz/114:1-6', JUZ);
      const hidden = await screen.findAllByRole('button', { expanded: false });
      await recital.user.click(hidden[0]!);
      expect(await find(recital.container)).toEqual([]);
    });
  }
});
