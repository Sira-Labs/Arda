import { IZHAR_EXCEPTIONS, SHEET_EXAMPLES, waqfSignOf } from '@arda/tajweed';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SIGN_IDS, UNIT2_CARDS, cardName } from '@/content/units';
import {
  CHANGE_POOL,
  HEAR_POOL,
  MADD_POOL,
  SIGN_POOL,
  START_POOL,
  STOP_POOL,
  UNIT3_POOL,
  WEIGHT_POOL,
  WORD_POOL,
  changeRound,
  hearRound,
  letterQuestion,
  maddRound,
  signsRound,
  stopStartRound,
  weightRound,
  optionsOf,
  qalqalaQuestion,
  qalqalaRound,
  questionOf,
  shuffle,
  sortRound,
  unit3Round,
  unitTest,
  whichRuleRound,
} from '@/games/questions';
import { HafsOrWarsh } from '@/modules/games/HafsOrWarsh';
import { HeavyOrLight } from '@/modules/games/HeavyOrLight';
import { WarshChanges } from '@/modules/games/WarshChanges';
import type { Timings } from '@/modules/mushaf/timings';
import { PlayerContext, type PlayerDeps } from '@/modules/mushaf/usePlayer';
import { MaddLength } from '@/modules/games/MaddLength';
import { StopAndStart } from '@/modules/games/StopAndStart';
import { WaqfSigns } from '@/modules/games/WaqfSigns';
import { SIGN_EXAMPLES } from '@/content/signs';
import { QalqalaLetters } from '@/modules/games/QalqalaLetters';
import { WhichRule3 } from '@/modules/games/WhichRule3';
import { ReviewSession } from '@/modules/games/ReviewSession';
import { SortLetters } from '@/modules/games/SortLetters';
import { UnitTest } from '@/modules/games/UnitTest';
import { WhichRule } from '@/modules/games/WhichRule';
import { Path } from '@/modules/path/Path';
import { DUE_REFRESH_MS, ReviewProvider } from '@/review/ReviewProvider';
import { LocalReviewStore, MemoryReviewStore, STORAGE_KEY } from '@/review/store';
import { isQalqalaLetter, type Letter } from '@arda/tajweed';
import { fakeApi, Providers } from './render';

/** A small seeded generator, so rounds are the same in every run. */
function seeded(seed = 7) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('question pools', () => {
  it('ask every nūn sākina word of the sheet and the four exceptions, but never give iqlāb away', () => {
    const nun = new Set(['izhar', 'idgham-ghunna', 'idgham-no-ghunna', 'iqlab', 'ikhfa']);
    const texts = [...SHEET_EXAMPLES, ...IZHAR_EXCEPTIONS]
      .filter((e) => nun.has(e.expectedRule))
      .map((e) => e.text)
      .filter((text) => !text.includes('ۢ'));
    expect(WORD_POOL.map((q) => q.prompt).sort()).toEqual(texts.sort());
    expect(WORD_POOL.find((q) => q.prompt === 'صِنْوَانٌ')?.answer).toBe('izhar');
    expect(WORD_POOL.find((q) => q.prompt === 'غَفُورٌ رَحِيمٌ')?.answer).toBe('idgham');
  });

  it('play ten different words a round', () => {
    const round = whichRuleRound(seeded());
    expect(new Set(round.map((q) => q.id)).size).toBe(10);
  });

  it('sort all 28 letters, 6 + 6 + 1 + 15', () => {
    const round = sortRound(seeded());
    expect(new Set(round.map((q) => q.prompt)).size).toBe(28);
    const count = (card: string) => round.filter((q) => q.answer === card).length;
    expect(UNIT2_CARDS.map(count)).toEqual([6, 6, 1, 15]);
  });

  it('shuffle deterministically with an injected random source', () => {
    expect(shuffle([1, 2, 3, 4, 5], seeded(1))).toEqual(
      shuffle([1, 2, 3, 4, 5], seeded(1))
    );
  });

  it('turn stored cards back into questions, and drop cards whose content is gone', () => {
    expect(questionOf(letterQuestion('ب'))?.answer).toBe('iqlab');
    expect(questionOf(WORD_POOL[0]!)?.prompt).toBe(WORD_POOL[0]!.prompt);
    expect(
      questionOf({
        id: 'which-rule:gone',
        kind: 'which-rule',
        prompt: 'gone',
        answer: 'izhar',
      })
    ).toBeUndefined();
  });
});

describe('the games of units 3 and 4 (S5.1)', () => {
  it('ask ten words of unit 3, every one with the four cards of unit 3 to choose from', () => {
    expect(UNIT3_POOL).toHaveLength(10);
    expect(new Set(UNIT3_POOL.map((q) => q.answer))).toEqual(
      new Set(['ghunna', 'ikhfa-shafawi', 'idgham-shafawi', 'izhar-shafawi'])
    );
    expect(unit3Round(seeded())).toHaveLength(10);
    for (const question of UNIT3_POOL) {
      expect(optionsOf(question)).toEqual([
        'ghunna',
        'ikhfa-shafawi',
        'idgham-shafawi',
        'izhar-shafawi',
      ]);
    }
    // Unit 2 keeps its own words.
    expect(WORD_POOL.some((q) => q.unit !== 2)).toBe(false);
  });

  it('sort all 28 letters into quṭbu jadd and the rest', () => {
    const round = qalqalaRound(seeded());
    expect(round).toHaveLength(28);
    expect(
      round
        .filter((q) => q.answer === 'qalqala')
        .map((q) => q.prompt)
        .sort()
    ).toEqual(['ب', 'ج', 'د', 'ط', 'ق'].sort());
    expect(optionsOf(round[0]!)).toEqual(['qalqala', 'no-qalqala']);
  });

  it('turn their stored cards back into questions', () => {
    expect(questionOf(qalqalaQuestion('ق'))?.answer).toBe('qalqala');
    expect(questionOf(qalqalaQuestion('س'))?.answer).toBe('no-qalqala');
    expect(questionOf(UNIT3_POOL[0]!)).toMatchObject({ kind: 'which-rule', unit: 3 });
  });
});

function renderGame(path: string, store: MemoryReviewStore, children: ReactNode) {
  const { client } = fakeApi({});
  return render(
    <Providers client={client}>
      <ReviewProvider store={store}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path={path} element={children} />
            <Route path="/pfad" element={<Path />} />
            <Route path="/pfad/wiederholen" element={<ReviewSession />} />
          </Routes>
        </MemoryRouter>
      </ReviewProvider>
    </Providers>
  );
}

describe('Which rule?', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('turns a mistake into a review card that the review session asks again', async () => {
    const store = new MemoryReviewStore();
    const random = seeded(3);
    const first = whichRuleRound(seeded(3))[0]!;
    renderGame('/pfad/2/spiel/welche-regel', store, <WhichRule random={random} />);

    // The question does not give the rule away: one neutral focus, no colour.
    expect(document.querySelectorAll('.tj-focus')).toHaveLength(1);
    expect(document.querySelectorAll('.tj[data-rule]')).toHaveLength(0);

    const wrong = UNIT2_CARDS.find((card) => card !== first.answer)!;
    await userEvent.click(screen.getByRole('button', { name: cardName(wrong, 'de') }));
    expect(screen.getByText('prüfen')).toBeInTheDocument();
    expect(screen.getByText('Kommt in deine Wiederholung.')).toBeInTheDocument();
    expect(store.load().cards[first.id]).toMatchObject({ box: 1, answer: first.answer });

    // Answer the other nine right, then open the review from the results.
    const round = whichRuleRound(seeded(3));
    for (const question of round) {
      if (question !== round[0]) {
        await userEvent.click(
          screen.getByRole('button', { name: cardName(question.answer, 'de') })
        );
        expect(screen.getByText('gut')).toBeInTheDocument();
      }
      await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
    }
    expect(screen.getByRole('heading', { name: '9 von 10 richtig' })).toBeInTheDocument();
    expect(screen.getByText('1 Karte kommt in deine Wiederholung.')).toBeInTheDocument();
    // The round goes into the activity log (ADR-0023): 9 × 2 + 5 XP.
    expect(screen.getByText('+23 XP')).toBeInTheDocument();
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'which-rule', ref: '', right: 9, total: 10 }),
    ]);

    await userEvent.click(screen.getByRole('link', { name: '1 Karte wiederholen' }));
    expect(screen.getByRole('heading', { name: 'Wiederholen' })).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: cardName(first.answer, 'de') })
    );
    expect(store.load().cards[first.id]).toMatchObject({ box: 2 });
  });
});

describe('Sort the 28', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('moves on after each right answer and keeps the best time', async () => {
    const store = new MemoryReviewStore();
    let now = 0;
    const clock = () => now;
    renderGame(
      '/pfad/2/spiel/sortieren',
      store,
      <SortLetters random={seeded(5)} clock={clock} />
    );
    for (let i = 0; i < 28; i++) {
      const letter = document.querySelector('.paper .quran')!.textContent as Letter;
      now += 1500;
      await userEvent.click(
        screen.getByRole('button', {
          name: cardName(letterQuestion(letter).answer, 'de'),
        })
      );
    }
    expect(
      screen.getByRole('heading', { name: '28 von 28 richtig' })
    ).toBeInTheDocument();
    expect(screen.getByText(/Neue Bestzeit!/)).toBeInTheDocument();
    expect(store.load().bestTimes['sort-28']).toBe(42_000);
    expect(store.load().cards).toEqual({});
    // A perfect round: 28 × 2 + 5 + 5 XP.
    expect(screen.getByText('+66 XP')).toBeInTheDocument();
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'sort-28', right: 28, total: 28 }),
    ]);
  });
});

describe('Which rule? of unit 3', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('offers the four cards of unit 3 and logs the round', async () => {
    const store = new MemoryReviewStore();
    renderGame('/pfad/3/spiel/welche-regel', store, <WhichRule3 random={seeded(2)} />);
    expect(screen.getByText('Einheit 3 · Üben')).toBeInTheDocument();
    expect(
      screen.getByText('Welche Regel gilt für das markierte Mīm oder Nūn?')
    ).toBeInTheDocument();
    const options = screen.getByRole('group', { name: 'Regeln' });
    expect(
      Array.from(options.querySelectorAll('button')).map((b) => b.textContent)
    ).toEqual(['Ghunna', 'Ikhfāʾ shafawī', 'Idghām shafawī', 'Iẓhār shafawī']);
    for (const question of unit3Round(seeded(2))) {
      await userEvent.click(
        screen.getByRole('button', { name: cardName(question.answer, 'de') })
      );
      // A shadda says why, the mīm says which letter follows.
      expect(
        screen.getByText(
          question.answer === 'ghunna' ? /Nūn oder Mīm mit Shadda/ : /es folgt/
        )
      ).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
    }
    expect(
      screen.getByRole('heading', { name: '10 von 10 richtig' })
    ).toBeInTheDocument();
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'which-rule-3', right: 10, total: 10 }),
    ]);
  });
});

describe('the qalqala letters', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('asks every letter and turns a mistake into a review card', async () => {
    const store = new MemoryReviewStore();
    renderGame('/pfad/4/spiel/buchstaben', store, <QalqalaLetters random={seeded(4)} />);
    const round = qalqalaRound(seeded(4));
    for (const [i, question] of round.entries()) {
      // The first letter is answered wrongly on purpose.
      const right = question.answer === 'qalqala' ? 'Qalqala' : 'keine Qalqala';
      const wrong = right === 'Qalqala' ? 'keine Qalqala' : 'Qalqala';
      await userEvent.click(
        screen.getByRole('button', { name: i === 0 ? wrong : right })
      );
      if (i === 0) {
        expect(
          screen.getByText(
            question.answer === 'qalqala'
              ? /gehört zu quṭbu jadd/
              : /gehört nicht zu quṭbu jadd/
          )
        ).toBeInTheDocument();
      }
      await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
    }
    expect(
      screen.getByRole('heading', { name: '27 von 28 richtig' })
    ).toBeInTheDocument();
    expect(store.load().cards[`qalqala:${round[0]!.prompt}`]).toMatchObject({
      kind: 'qalqala-letter',
      answer: round[0]!.answer,
      box: 1,
    });
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'qalqala-letters', right: 27, total: 28 }),
    ]);
  });
});

describe('How long? (unit 5)', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('asks four words of each madd, with three lengths to choose from', () => {
    expect(MADD_POOL).toHaveLength(16);
    for (const card of ['madd-tabii', 'madd-muttasil', 'madd-munfasil', 'madd-lazim']) {
      expect(
        MADD_POOL.filter((q) => q.card === card),
        card
      ).toHaveLength(4);
    }
    expect(optionsOf(MADD_POOL[0]!)).toEqual(['two-counts', 'four-counts', 'six-counts']);
    const round = maddRound(seeded());
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.id)).size).toBe(10);
    // The question marks the madd letter itself.
    const lazim = MADD_POOL.find((q) => q.card === 'madd-lazim')!;
    expect(lazim.prompt.slice(lazim.focus.start, lazim.focus.carrierEnd)).toBe('ا\u0653');
    expect(questionOf(lazim)).toEqual(lazim);
  });

  it('says why after an answer and turns a mistake into a review card', async () => {
    const store = new MemoryReviewStore();
    renderGame('/pfad/5/spiel/wie-lang', store, <MaddLength random={seeded(4)} />);
    expect(screen.getByRole('heading', { name: 'Wie lang?' })).toBeInTheDocument();
    expect(
      screen.getByText('Wie lange dehnst du den markierten Buchstaben?')
    ).toBeInTheDocument();
    const round = maddRound(seeded(4));
    const names = {
      'two-counts': '2 Zählzeiten',
      'four-counts': '4–5 Zählzeiten',
      'six-counts': '6 Zählzeiten',
    } as const;
    const why = {
      'madd-tabii': 'Madd ṭabīʿī: danach kein Hamza, keine Shadda, kein Sukūn',
      'madd-muttasil': 'Madd muttaṣil: Hamza im selben Wort',
      'madd-munfasil': 'Madd munfaṣil: Hamza am Anfang des nächsten Wortes',
      'madd-lazim': 'Madd lāzim: Shadda oder Sukūn im selben Wort',
    } as const;
    for (const [i, question] of round.entries()) {
      // The first word is answered wrongly on purpose.
      const wrong = question.answer === 'six-counts' ? 'two-counts' : 'six-counts';
      await userEvent.click(
        screen.getByRole('button', { name: names[i === 0 ? wrong : question.answer] })
      );
      expect(screen.getByRole('status')).toHaveTextContent(why[question.card]);
      await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
    }
    expect(screen.getByRole('heading', { name: '9 von 10 richtig' })).toBeInTheDocument();
    expect(store.load().cards[round[0]!.id]).toMatchObject({
      kind: 'madd-length',
      answer: round[0]!.answer,
      box: 1,
    });
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'madd-length', right: 9, total: 10 }),
    ]);
  });
});

describe('Heavy or light? (unit 6)', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('asks four words of each weight, for rāʾ and the lām of Allāh', () => {
    expect(WEIGHT_POOL).toHaveLength(16);
    for (const card of ['ra', 'lam-jalala'] as const) {
      for (const weight of ['heavy', 'light'] as const) {
        expect(
          WEIGHT_POOL.filter((q) => q.card === card && q.answer === weight),
          `${card} ${weight}`
        ).toHaveLength(4);
      }
    }
    expect(optionsOf(WEIGHT_POOL[0]!)).toEqual(['heavy', 'light']);
    const round = weightRound(seeded());
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.id)).size).toBe(10);
    // The question marks the rāʾ or the lām itself.
    const mirsad = WEIGHT_POOL.find((q) => q.reason === 'before-heavy')!;
    expect(mirsad.prompt.slice(mirsad.focus.start, mirsad.focus.carrierEnd)).toBe('رْ');
    expect(questionOf(mirsad)).toEqual(mirsad);
  });

  it('says why after an answer and turns a mistake into a review card', async () => {
    const store = new MemoryReviewStore();
    renderGame(
      '/pfad/6/spiel/schwer-oder-leicht',
      store,
      <HeavyOrLight random={seeded(4)} />
    );
    expect(
      screen.getByRole('heading', { name: 'Schwer oder leicht?' })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Sprichst du den markierten Buchstaben schwer oder leicht?')
    ).toBeInTheDocument();
    const round = weightRound(seeded(4));
    const why = {
      'بِسْمِ اللَّهِ': 'Lām von Allāh nach Kasra',
      'نَصْرُ اللَّهِ': 'Lām von Allāh nach Ḍamma',
      'اللَّهُ الصَّمَدُ': 'Lām von Allāh am Anfang der Lesung',
      مِرْصَادًا: 'Rāʾ sākin vor einem schweren Buchstaben',
      ارْجِعِي: 'Rāʾ sākin nach dem Verbindungs-Hamza',
      فِرْعَوْنَ: 'Rāʾ sākin nach Kasra',
      رِزْقًا: 'Rāʾ mit Kasra',
    } as Record<string, string>;
    for (const [i, question] of round.entries()) {
      // The first word is answered wrongly on purpose.
      const right = question.answer === 'heavy' ? 'schwer' : 'leicht';
      const wrong = right === 'schwer' ? 'leicht' : 'schwer';
      await userEvent.click(
        screen.getByRole('button', { name: i === 0 ? wrong : right })
      );
      const reason = why[question.prompt];
      if (reason) expect(screen.getByRole('status')).toHaveTextContent(reason);
      await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
    }
    expect(screen.getByRole('heading', { name: '9 von 10 richtig' })).toBeInTheDocument();
    expect(store.load().cards[round[0]!.id]).toMatchObject({
      kind: 'weight',
      answer: round[0]!.answer,
      box: 1,
    });
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'heavy-or-light', right: 9, total: 10 }),
    ]);
  });
});

/** The German names of unit 7's answers, as the buttons show them. */
const STOP_START_NAMES: Record<string, string> = {
  'stop-sukun': 'mit Sukūn',
  'stop-alif': 'mit langem ā',
  'stop-ha': 'mit Hāʾ',
  'start-fatha': 'mit Fatḥa',
  'start-damma': 'mit Ḍamma',
  'start-kasra': 'mit Kasra',
};
const SIGN_NAMES: Record<string, string> = {
  lazim: 'Anhalten Pflicht',
  mamnu: 'Nicht anhalten',
  jaiz: 'Anhalten erlaubt',
  'wasl-awla': 'Weiterlesen besser',
  'waqf-awla': 'Anhalten besser',
  muanaqa: 'An einer von zwei Stellen',
  sakta: 'Sakta',
};

describe('Stop and start, and the signs (unit 7)', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('ask how twelve words end and how eleven begin, and all seven signs', () => {
    expect(STOP_POOL).toHaveLength(12);
    expect(START_POOL).toHaveLength(11);
    expect(SIGN_POOL.map((q) => q.answer)).toEqual(SIGN_IDS);
    expect(optionsOf(STOP_POOL[0]!)).toEqual(['stop-sukun', 'stop-alif', 'stop-ha']);
    expect(optionsOf(START_POOL[0]!)).toEqual([
      'start-fatha',
      'start-damma',
      'start-kasra',
    ]);
    expect(optionsOf(SIGN_POOL[0]!)).toEqual(SIGN_IDS);
    const round = stopStartRound(seeded());
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.id)).size).toBe(10);
    // A stop question marks the last letter; a start question the alif waṣla.
    const ha = STOP_POOL.find((q) => q.answer === 'stop-ha')!;
    expect(ha.prompt.slice(ha.focus.start, ha.focus.carrierEnd)).toMatch(/^ة/);
    const start = START_POOL[0]!;
    expect(start.prompt.slice(start.focus.start, start.focus.start + 1)).toBe('ا');
    for (const q of [ha, start, SIGN_POOL[3]!]) expect(questionOf(q)).toEqual(q);
  });

  it('show each sign in an example that carries no other sign', () => {
    for (const id of SIGN_IDS) {
      const signs = [...SIGN_EXAMPLES[id].text].flatMap((c) => waqfSignOf(c)?.id ?? []);
      expect(new Set(signs)).toEqual(new Set([id]));
    }
  });

  it('says why after each answer and logs the round', async () => {
    const store = new MemoryReviewStore();
    renderGame('/pfad/7/spiel/anhalten', store, <StopAndStart random={seeded(4)} />);
    expect(
      screen.getByRole('heading', { name: 'Anhalten und Anfangen' })
    ).toBeInTheDocument();
    const round = stopStartRound(seeded(4));
    for (const [i, question] of round.entries()) {
      const right = STOP_START_NAMES[question.answer]!;
      const options = question.kind === 'stop' ? STOP_ENDING_NAMES : START_VOWEL_NAMES;
      const wrong = options.find((name) => name !== right)!;
      await userEvent.click(
        screen.getByRole('button', { name: i === 0 ? wrong : right })
      );
      expect(screen.getByRole('status')).toHaveTextContent(
        question.kind === 'stop'
          ? /letzte Vokal|Fatḥatān|Tāʾ marbūṭa/
          : /Artikel|dritte Buchstabe/
      );
      await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
    }
    expect(screen.getByRole('heading', { name: '9 von 10 richtig' })).toBeInTheDocument();
    expect(store.load().cards[round[0]!.id]).toMatchObject({
      kind: round[0]!.kind,
      box: 1,
    });
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'stop-and-start', right: 9, total: 10 }),
    ]);
  });

  it('asks what each sign means, showing it where the muṣḥaf writes it', async () => {
    const store = new MemoryReviewStore();
    renderGame('/pfad/7/spiel/zeichen', store, <WaqfSigns random={seeded(4)} />);
    const round = signsRound(seeded(4));
    for (const question of round) {
      expect(document.querySelector('.paper .quran')).toHaveTextContent(
        SIGN_EXAMPLES[question.answer].text
      );
      await userEvent.click(
        screen.getByRole('button', { name: SIGN_NAMES[question.answer]! })
      );
      await userEvent.click(screen.getByRole('button', { name: /^(Weiter|Auswerten)$/ }));
    }
    expect(screen.getByRole('heading', { name: '7 von 7 richtig' })).toBeInTheDocument();
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'waqf-signs', right: 7, total: 7 }),
    ]);
  });
});

const STOP_ENDING_NAMES = ['mit Sukūn', 'mit langem ā', 'mit Hāʾ'];
const START_VOWEL_NAMES = ['mit Fatḥa', 'mit Ḍamma', 'mit Kasra'];

describe('unit tests (ADR-0024)', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('ask ten questions from what each unit taught', () => {
    const two = unitTest(2, seeded());
    expect(two).toHaveLength(10);
    expect(two.filter((q) => q.kind === 'which-rule')).toHaveLength(6);
    expect(two.filter((q) => q.kind === 'sort-letter')).toHaveLength(4);
    expect(new Set(two.map((q) => q.id)).size).toBe(10);
    const three = unitTest(3, seeded());
    expect(three).toHaveLength(10);
    expect(three.every((q) => q.kind === 'which-rule' && q.unit === 3)).toBe(true);
    const four = unitTest(4, seeded());
    expect(four).toHaveLength(10);
    // All five quṭbu jadd letters, among five others: "qalqala" every time cannot pass.
    expect(four.filter((q) => q.answer === 'qalqala')).toHaveLength(5);
    expect(new Set(four.map((q) => q.prompt)).size).toBe(10);
    const five = unitTest(5, seeded());
    expect(five).toHaveLength(10);
    expect(new Set(five.map((q) => q.id)).size).toBe(10);
    // Three of two counts, four of four to five, three of six: no single length passes.
    const lengths = five.map((q) => q.answer);
    expect(lengths.filter((a) => a === 'two-counts')).toHaveLength(3);
    expect(lengths.filter((a) => a === 'four-counts')).toHaveLength(4);
    expect(lengths.filter((a) => a === 'six-counts')).toHaveLength(3);
    const six = unitTest(6, seeded());
    expect(six).toHaveLength(10);
    expect(new Set(six.map((q) => q.id)).size).toBe(10);
    // Five heavy and five light, three rāʾ and two lām of Allāh of each.
    const weights = six.flatMap((q) =>
      q.kind === 'weight' ? [`${q.card} ${q.answer}`] : []
    );
    expect(weights.sort()).toEqual([
      ...Array(2).fill('lam-jalala heavy'),
      ...Array(2).fill('lam-jalala light'),
      ...Array(3).fill('ra heavy'),
      ...Array(3).fill('ra light'),
    ]);
    // One word for each way to stop and to start, and four different signs.
    const seven = unitTest(7, seeded());
    expect(seven).toHaveLength(10);
    expect(seven.map((q) => q.answer).sort()).toEqual(
      expect.arrayContaining([
        'start-damma',
        'start-fatha',
        'start-kasra',
        'stop-alif',
        'stop-ha',
        'stop-sukun',
      ])
    );
    expect(
      new Set(seven.filter((q) => q.kind === 'sign').map((q) => q.answer)).size
    ).toBe(4);
    // Three Warsh madds, three of the hamza, two sounds and two words: no single group passes.
    const eight = unitTest(8, seeded());
    expect(new Set(eight.map((q) => q.id)).size).toBe(10);
    expect(eight.map((q) => q.answer).sort()).toEqual([
      ...Array(2).fill('other-words'),
      ...Array(3).fill('warsh-hamza'),
      ...Array(3).fill('warsh-madd'),
      ...Array(2).fill('warsh-sounds'),
    ]);
  });

  /** Answers the current letter question, rightly or not. */
  const answerLetter = async (right: boolean) => {
    const letter = document.querySelector('.paper .quran')!.textContent as Letter;
    const bounces = isQalqalaLetter(letter);
    await userEvent.click(
      screen.getByRole('button', {
        name: bounces === right ? 'Qalqala' : 'keine Qalqala',
      })
    );
    await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
  };

  it('is passed with eight of ten, logged for its unit and marked on the path', async () => {
    const store = new MemoryReviewStore();
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={store}>
          <MemoryRouter initialEntries={['/pfad/4/test']}>
            <Routes>
              <Route path="/pfad/:unit/test" element={<UnitTest random={seeded(4)} />} />
              <Route path="/pfad" element={<Path />} />
            </Routes>
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    expect(screen.getByRole('heading', { name: 'Einheitentest' })).toBeInTheDocument();
    // Seven of ten: not yet.
    for (let i = 0; i < 10; i++) await answerLetter(i >= 3);
    expect(
      screen.getByText(/Noch nicht bestanden: Es braucht 8 von 10/)
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Nochmal' }));
    for (let i = 0; i < 10; i++) await answerLetter(i >= 2);
    // Unit 4 passed: unit 5 comes next.
    expect(screen.getByText('Bestanden – weiter mit Einheit 5.')).toBeInTheDocument();
    expect(
      Object.values(store.load().activity ?? {}).map((e) => [e.kind, e.ref, e.right])
    ).toEqual([
      ['unit-test', 'unit-4', 7],
      ['unit-test', 'unit-4', 8],
    ]);
    await userEvent.click(screen.getByRole('link', { name: 'Zur Einheit' }));
    expect(
      screen.getByRole('heading', { name: /Einheit 4 · Qalqala/ })
    ).toHaveTextContent('✓ Bestanden');
    // Unit 3 is still open and recommended after unit 2's test; nothing is locked.
    expect(
      screen.getByText('Empfohlen nach dem Test von Einheit 2.')
    ).toBeInTheDocument();
    expect(document.querySelector('a[href="/pfad/3/ghunna"]')).not.toBeNull();
  });

  /** Answers the current "How long?" question rightly, from the word it shows. */
  const answerMadd = async () => {
    const word = document.querySelector('.paper .quran')!.textContent;
    const question = MADD_POOL.find((q) => q.prompt === word)!;
    const name = { 'two-counts': '2', 'four-counts': '4–5', 'six-counts': '6' }[
      question.answer
    ];
    await userEvent.click(screen.getByRole('button', { name: `${name} Zählzeiten` }));
    await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
  };

  /** Answers the current "Heavy or light?" question rightly, from the word it shows. */
  const answerWeight = async () => {
    const word = document.querySelector('.paper .quran')!.textContent;
    const question = WEIGHT_POOL.find((q) => q.prompt === word)!;
    const name = question.answer === 'heavy' ? 'schwer' : 'leicht';
    await userEvent.click(screen.getByRole('button', { name }));
    await userEvent.click(screen.getByRole('button', { name: /Weiter|Auswerten/ }));
  };

  it('leads from unit 5 to unit 6', async () => {
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={new MemoryReviewStore()}>
          <MemoryRouter initialEntries={['/pfad/5/test']}>
            <Routes>
              <Route path="/pfad/:unit/test" element={<UnitTest random={seeded(4)} />} />
            </Routes>
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    for (let i = 0; i < 10; i++) await answerMadd();
    expect(screen.getByText('Bestanden – weiter mit Einheit 6.')).toBeInTheDocument();
  });

  /** Answers the current question of unit 7 rightly: a word to stop on or start with, or a sign. */
  const answerWaqf = async () => {
    const text = document.querySelector('.paper .quran')!.textContent;
    const word = [...STOP_POOL, ...START_POOL].find((q) => q.prompt === text);
    const sign = SIGN_IDS.find((id) => SIGN_EXAMPLES[id].text === text);
    const name = word ? STOP_START_NAMES[word.answer] : SIGN_NAMES[sign!];
    await userEvent.click(screen.getByRole('button', { name }));
    await userEvent.click(screen.getByRole('button', { name: /^(Weiter|Auswerten)$/ }));
  };

  it('leads from unit 6 to unit 7', async () => {
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={new MemoryReviewStore()}>
          <MemoryRouter initialEntries={['/pfad/6/test']}>
            <Routes>
              <Route path="/pfad/:unit/test" element={<UnitTest random={seeded(4)} />} />
            </Routes>
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    for (let i = 0; i < 10; i++) await answerWeight();
    expect(screen.getByText('Bestanden – weiter mit Einheit 7.')).toBeInTheDocument();
  });

  it('leads from unit 7 to unit 8', async () => {
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={new MemoryReviewStore()}>
          <MemoryRouter initialEntries={['/pfad/7/test']}>
            <Routes>
              <Route path="/pfad/:unit/test" element={<UnitTest random={seeded(4)} />} />
            </Routes>
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    for (let i = 0; i < 10; i++) await answerWaqf();
    expect(screen.getByText('Bestanden – weiter mit Einheit 8.')).toBeInTheDocument();
  });

  /** Answers the current question of unit 8 rightly, from the Ḥafṣ word it shows. */
  const answerChange = async () => {
    const text = document.querySelector('.paper .quran')!.textContent;
    const question = CHANGE_POOL.find((q) => q.prompt === text)!;
    await userEvent.click(
      screen.getByRole('button', { name: cardName(question.answer, 'de') })
    );
    await userEvent.click(screen.getByRole('button', { name: /^(Weiter|Auswerten)$/ }));
  };

  it('says every unit is done only when the other tests are passed too', async () => {
    const passed = (unit: number, n: number) => ({
      id: `00000000-0000-4000-8000-00000000000${n}`,
      kind: 'unit-test' as const,
      ref: `unit-${unit}`,
      at: Date.now() - 1000,
      right: 9,
      total: 10,
    });
    const store = new MemoryReviewStore({
      cards: {},
      bestTimes: {},
      activity: {
        [passed(1, 3).id]: passed(1, 3),
        [passed(2, 1).id]: passed(2, 1),
        [passed(3, 2).id]: passed(3, 2),
        [passed(4, 4).id]: passed(4, 4),
        [passed(5, 5).id]: passed(5, 5),
        [passed(6, 6).id]: passed(6, 6),
        [passed(7, 7).id]: passed(7, 7),
      },
    });
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={store}>
          <MemoryRouter initialEntries={['/pfad/8/test']}>
            <Routes>
              <Route path="/pfad/:unit/test" element={<UnitTest random={seeded(4)} />} />
            </Routes>
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    for (let i = 0; i < 10; i++) await answerChange();
    expect(screen.getByText('Bestanden – alle Einheiten geschafft.')).toBeInTheDocument();
  });

  it('sends an unknown unit back to the path', () => {
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <MemoryRouter initialEntries={['/pfad/9/test']}>
          <Routes>
            <Route path="/pfad/:unit/test" element={<UnitTest />} />
            <Route path="/pfad" element={<p>Pfad</p>} />
          </Routes>
        </MemoryRouter>
      </Providers>
    );
    expect(screen.getByText('Pfad')).toBeInTheDocument();
  });
});

describe('the review session', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('starts again with what is still due, from its own results', async () => {
    const store = new MemoryReviewStore();
    const card = letterQuestion('ب');
    store.save({
      cards: { [card.id]: { ...card, box: 1, due: 0, lapses: 1, updatedAt: 0 } },
      bestTimes: {},
    });
    renderGame('/pfad/wiederholen', store, <ReviewSession />);
    await userEvent.click(screen.getByRole('button', { name: 'Ikhfāʾ' }));
    await userEvent.click(screen.getByRole('button', { name: 'Auswerten' }));
    expect(screen.getByRole('heading', { name: '0 von 1 richtig' })).toBeInTheDocument();
    // Inside the review the results offer "again", not a link to the page itself.
    expect(screen.queryByRole('link', { name: /wiederholen/ })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Nochmal' }));
    expect(screen.getByText('ب')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Iqlāb' }));
    expect(store.load().cards[card.id]).toMatchObject({ box: 2 });
  });
});

describe('the due list', () => {
  afterEach(() => vi.useRealTimers());

  it('follows the clock while the app stays open', () => {
    vi.useFakeTimers();
    localStorage.setItem('arda.language', 'de');
    let now = 0;
    const store = new MemoryReviewStore();
    const card = letterQuestion('ب');
    store.save({
      cards: { [card.id]: { ...card, box: 2, due: 1000, lapses: 1, updatedAt: 0 } },
      bestTimes: {},
    });
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={store} now={() => now}>
          <MemoryRouter initialEntries={['/pfad']}>
            <Path />
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    expect(screen.getByText('Gerade ist nichts fällig. Gut so!')).toBeInTheDocument();
    now = 2000;
    act(() => vi.advanceTimersByTime(DUE_REFRESH_MS));
    expect(screen.getByRole('link', { name: '1 Karte wiederholen' })).toBeInTheDocument();
  });
});

describe('an empty review session', () => {
  afterEach(() => vi.useRealTimers());

  it('says nothing is due when the only due card has no question any more', () => {
    localStorage.setItem('arda.language', 'de');
    const store = new MemoryReviewStore();
    // A card kept from content that has since changed: its id names no question.
    const card = {
      ...letterQuestion('ب'),
      kind: 'madd-length' as const,
      id: 'madd-length:no-longer-there',
    };
    store.save({
      cards: { [card.id]: { ...card, box: 2, due: 0, lapses: 1, updatedAt: 0 } },
      bestTimes: {},
    });
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={store} now={() => 1000}>
          <MemoryRouter initialEntries={['/pfad/wiederholen']}>
            <ReviewSession />
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    expect(screen.getByText('Gerade ist nichts fällig. Gut so!')).toBeInTheDocument();
  });

  it('starts once a card falls due, without leaving the page', () => {
    vi.useFakeTimers();
    localStorage.setItem('arda.language', 'de');
    let now = 0;
    const store = new MemoryReviewStore();
    const card = letterQuestion('ب');
    store.save({
      cards: { [card.id]: { ...card, box: 2, due: 1000, lapses: 1, updatedAt: 0 } },
      bestTimes: {},
    });
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={store} now={() => now}>
          <MemoryRouter initialEntries={['/pfad/wiederholen']}>
            <ReviewSession />
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    expect(screen.getByText('Gerade ist nichts fällig. Gut so!')).toBeInTheDocument();
    now = 2000;
    act(() => vi.advanceTimersByTime(DUE_REFRESH_MS));
    expect(screen.getByText('ب')).toBeInTheDocument();
    expect(screen.getByText('1 / 1')).toBeInTheDocument();
  });
});

describe('two tabs', () => {
  it('show what the other tab practised', () => {
    localStorage.setItem('arda.language', 'de');
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
    };
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <ReviewProvider store={new LocalReviewStore(storage)}>
          <MemoryRouter initialEntries={['/pfad']}>
            <Path />
          </MemoryRouter>
        </ReviewProvider>
      </Providers>
    );
    expect(screen.getByText('Gerade ist nichts fällig. Gut so!')).toBeInTheDocument();
    // The other tab saves a mistake; this tab hears of it through the storage event.
    const card = letterQuestion('ب');
    data.set(
      STORAGE_KEY,
      JSON.stringify({
        cards: { [card.id]: { ...card, box: 1, due: 0, lapses: 1, updatedAt: 1 } },
        bestTimes: {},
      })
    );
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
    });
    expect(screen.getByRole('link', { name: '1 Karte wiederholen' })).toBeInTheDocument();
  });
});

/** An audio element that records what it is asked to play. */
class FakeAudio extends EventTarget {
  src = '';
  played: string[] = [];
  play() {
    this.played.push(this.src);
    return Promise.resolve();
  }
  pause() {}
}

describe('What Warsh changes, and Ḥafṣ or Warsh (unit 8)', () => {
  beforeEach(() => localStorage.setItem('arda.language', 'de'));

  it('ask every Warsh word, four of each group, and every heard āya in both riwāyāt', () => {
    expect(CHANGE_POOL).toHaveLength(16);
    expect(new Set(CHANGE_POOL.map((q) => q.id)).size).toBe(16);
    for (const card of ['warsh-madd', 'warsh-hamza', 'warsh-sounds', 'other-words']) {
      expect(
        CHANGE_POOL.filter((q) => q.answer === card),
        card
      ).toHaveLength(4);
    }
    expect(optionsOf(CHANGE_POOL[0]!)).toEqual([
      'warsh-madd',
      'warsh-hamza',
      'warsh-sounds',
      'other-words',
    ]);
    expect(HEAR_POOL).toHaveLength(28);
    expect(optionsOf(HEAR_POOL[0]!)).toEqual(['hafs', 'warsh']);
    // A round hears ten different āyāt, each in one of the two.
    const round = hearRound(seeded());
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.example.wordKey)).size).toBe(10);
    expect(changeRound(seeded())).toHaveLength(10);
    for (const q of [CHANGE_POOL[4]!, HEAR_POOL[3]!]) expect(questionOf(q)).toEqual(q);
  });

  it('says what Warsh changes and how he says it, and logs the round', async () => {
    const store = new MemoryReviewStore();
    renderGame(
      '/pfad/8/spiel/was-aendert-warsh',
      store,
      <WarshChanges random={seeded(4)} />
    );
    expect(
      screen.getByRole('heading', { name: 'Was ändert Warsh?' })
    ).toBeInTheDocument();
    const round = changeRound(seeded(4));
    for (const [i, question] of round.entries()) {
      const right = cardName(question.answer, 'de');
      const wrong = cardName(
        question.answer === 'warsh-madd' ? 'warsh-hamza' : 'warsh-madd',
        'de'
      );
      await userEvent.click(
        screen.getByRole('button', { name: i === 0 ? wrong : right })
      );
      const status = screen.getByRole('status');
      if (question.example.spoken)
        expect(status).toHaveTextContent(question.example.spoken);
      await userEvent.click(screen.getByRole('button', { name: /^(Weiter|Auswerten)$/ }));
    }
    expect(screen.getByRole('heading', { name: '9 von 10 richtig' })).toBeInTheDocument();
    expect(store.load().cards[round[0]!.id]).toMatchObject({
      kind: 'riwaya-change',
      box: 1,
    });
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'warsh-changes', right: 9, total: 10 }),
    ]);
  });

  it('plays each āya in the riwāya it asks about, and logs the round', async () => {
    const audio = new FakeAudio();
    const deps: PlayerDeps = {
      createAudio: () => audio as unknown as HTMLAudioElement,
      fetchTimings: async () => ({ ayat: {} }) as unknown as Timings,
    };
    const store = new MemoryReviewStore();
    const { client } = fakeApi({});
    render(
      <Providers client={client}>
        <PlayerContext.Provider value={deps}>
          <ReviewProvider store={store}>
            <MemoryRouter>
              <HafsOrWarsh random={seeded(4)} />
            </MemoryRouter>
          </ReviewProvider>
        </PlayerContext.Provider>
      </Providers>
    );
    const round = hearRound(seeded(4));
    for (const question of round) {
      await userEvent.click(screen.getByRole('button', { name: /Anhören/ }));
      expect(audio.played.at(-1)).toContain(
        question.answer === 'warsh'
          ? '/warsh/warsh_Abdul_Basit_128kbps/'
          : '/Abdul_Basit_Murattal_192kbps/'
      );
      await userEvent.click(
        screen.getByRole('button', {
          name: question.answer === 'warsh' ? 'Warsh' : 'Ḥafṣ',
        })
      );
      expect(screen.getByRole('status')).toHaveTextContent(
        question.answer === 'warsh' ? 'Das war Warsh:' : 'Das war Ḥafṣ; bei Warsh:'
      );
      await userEvent.click(screen.getByRole('button', { name: /^(Weiter|Auswerten)$/ }));
    }
    expect(
      screen.getByRole('heading', { name: '10 von 10 richtig' })
    ).toBeInTheDocument();
    expect(Object.values(store.load().activity ?? {})).toEqual([
      expect.objectContaining({ kind: 'hafs-or-warsh', right: 10, total: 10 }),
    ]);
  });
});
