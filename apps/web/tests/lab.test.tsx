import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import type { Pack, PackIndex } from '@arda/quran';
import { Lab } from '@/modules/lab/Lab';
import { UnitTest } from '@/modules/games/UnitTest';
import { LabQuizPage } from '@/modules/lab/LabQuiz';
import { LetterPage } from '@/modules/lab/LetterPage';
import { QUIZ_LETTERS } from '@/modules/lab/letters';
import { QUIZ_KINDS, answersOf, labRound, labUnitTest } from '@/modules/lab/quiz';
import { LAB_LETTERS } from '@/modules/lab/types';
import { LAB_CLIPS } from '@/modules/lab/clips';
import { clipOf } from '@/modules/lab/useWordPlayer';
import { LAB_PAIRS, LAB_WORDS } from '@/modules/lab/words';
import { resetSpeedForTests } from '@/modules/mushaf/reciters';
import { chooseScript, resetScriptForTests } from '@/modules/mushaf/script';
import { Path } from '@/modules/path/Path';
import type { Timings } from '@/modules/mushaf/timings';
import { PlayerContext, type PlayerDeps } from '@/modules/mushaf/usePlayer';
import { fakeApi, Providers } from './render';

const PUBLIC = resolve(__dirname, '../public');
const index = JSON.parse(
  readFileSync(resolve(PUBLIC, 'packs/index.json'), 'utf8')
) as PackIndex;
const packs = index.packs.map(
  (entry) =>
    JSON.parse(readFileSync(resolve(PUBLIC, 'packs', entry.file), 'utf8')) as Pack
);
const timings = JSON.parse(
  readFileSync(resolve(PUBLIC, 'audio/timings/husary-muallim.json'), 'utf8')
) as Timings;

/** An audio element that records what it is asked to do. */
class FakeAudio extends EventTarget {
  src = '';
  currentTime = 0;
  readyState = 4;
  playbackRate = 1;
  defaultPlaybackRate = 1;
  paused = true;
  played: string[] = [];
  play() {
    this.paused = false;
    this.played.push(this.src);
    return Promise.resolve();
  }
  pause() {
    this.paused = true;
  }
  /** The recording reaches `seconds`, as the browser reports it. */
  at(seconds: number) {
    this.currentTime = seconds;
    act(() => {
      this.dispatchEvent(new Event('timeupdate'));
    });
  }
}

/** The lab's player over a fake audio element and the shipped timings. */
function fakePlayer() {
  const audio = new FakeAudio();
  const deps: PlayerDeps = {
    createAudio: () => audio as unknown as HTMLAudioElement,
    fetchTimings: async () => timings,
  };
  return { audio, deps };
}

const MUALLIM = 'https://everyayah.com/data/Husary_Muallim_128kbps/';

function renderAt(path: string, player: PlayerDeps = fakePlayer().deps) {
  const api = fakeApi({});
  render(
    <Providers client={api.client}>
      <PlayerContext.Provider value={player}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/labor" element={<Lab />} />
            <Route path="/labor/:letter" element={<LetterPage />} />
            <Route
              path="/labor/:letter/quiz"
              element={<LabQuizPage random={() => 0} />}
            />
            <Route path="/pfad/:unit/test" element={<UnitTest random={() => 0} />} />
            <Route path="/pfad" element={<Path />} />
          </Routes>
        </MemoryRouter>
      </PlayerContext.Provider>
    </Providers>
  );
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('arda.language', 'de');
  resetSpeedForTests();
  resetScriptForTests();
});

describe('the lab’s words (generated from the packs)', () => {
  const wordAt = (key: string, script: Pack['script']) => {
    const [, sura, aya, n] = key.split(':').map(Number);
    return packs
      .filter((p) => p.script === script)
      .flatMap((p) => p.suras)
      .find((s) => s.sura === sura)
      ?.ayat.find((a) => a.aya === aya)?.words[n! - 1]?.t;
  };
  const all = [...LAB_WORDS, ...LAB_PAIRS.flatMap((p) => p.words)];

  it('exist in the packs, in both scripts, as written there', () => {
    for (const word of all) {
      expect(wordAt(word.key, 'uthmani'), word.key).toBe(word.uthmani);
      // IndoPak without the pause signs written into the word (a word alone is no stop).
      const indopak = wordAt(word.key, 'indopak') ?? '';
      expect(indopak.startsWith(word.indopak), word.key).toBe(true);
      expect(indopak.slice(word.indopak.length), word.key).toMatch(
        /^(?:[\u0615\u0617\u06D6-\u06DB\u08D5\u08D7\u08DD-\u08DF\u08E2]|\u034F)*$/u
      );
    }
  });

  it('are each timed as a word of their own in the teaching recitation', () => {
    for (const word of all) {
      const [, sura, aya, n] = word.key.split(':').map(Number);
      const segments = timings.ayat[`${sura}:${aya}`] ?? [];
      expect(
        segments.some(([from, to]) => from === n! - 1 && to === n),
        word.key
      ).toBe(true);
    }
  });

  it('give every letter eight words or more', () => {
    for (const letter of LAB_LETTERS) {
      expect(LAB_WORDS.filter((w) => w.letter === letter).length).toBeGreaterThanOrEqual(
        8
      );
    }
  });

  it('make a round of ten: the letter’s own and the two it is mixed up with', () => {
    const round = labRound('sin', () => 0);
    expect(round).toHaveLength(10);
    expect(new Set(round.map((q) => q.answer))).toEqual(new Set(['sin', 'zay', 'sad']));
    const ra = labRound('ra', () => 0.5);
    expect(ra.filter((q) => q.answer === 'heavy')).toHaveLength(5);
    expect(ra.filter((q) => q.answer === 'light')).toHaveLength(5);
  });

  it('hear each letter of the throat against the ones it is mixed up with', () => {
    const count = (id: string, round: ReturnType<typeof labRound>) =>
      round.filter((q) => q.answer === id).length;
    const ha = labRound('ha', () => 0.3);
    expect([count('ha', ha), count('hha', ha), count('kha', ha)]).toEqual([4, 3, 3]);
    const ayn = labRound('ayn', () => 0.3);
    expect([count('ayn', ayn), count('hamza', ayn)]).toEqual([5, 5]);
    const ghayn = labRound('ghayn', () => 0.3);
    expect([count('ghayn', ghayn), count('kha', ghayn)]).toEqual([5, 5]);
    // The tongue: qāf against kāf, and the middle three against each other.
    const kaf = labRound('kaf', () => 0.3);
    expect([count('kaf', kaf), count('qaf', kaf)]).toEqual([5, 5]);
    const shin = labRound('shin', () => 0.3);
    expect([count('jim', shin), count('shin', shin), count('ya', shin)]).toEqual([
      3, 4, 3,
    ]);
    // Ḍād against dāl; ṭāʾ, dāl and tāʾ, made at one point, against each other.
    const dad = labRound('dad', () => 0.3);
    expect([count('dad', dad), count('dal', dad)]).toEqual([5, 5]);
    const dal = labRound('dal', () => 0.3);
    expect([count('tta', dal), count('dal', dal), count('ta', dal)]).toEqual([3, 4, 3]);
    // The three at the teeth against each other; lām against nūn.
    const zza = labRound('zza', () => 0.3);
    expect([count('tha', zza), count('dha', zza), count('zza', zza)]).toEqual([3, 3, 4]);
    const nun = labRound('nun', () => 0.3);
    expect([count('lam', nun), count('nun', nun)]).toEqual([5, 5]);
    // Fāʾ against thāʾ; bāʾ, mīm and wāw, all from both lips, against each other.
    const fa = labRound('fa', () => 0.3);
    expect([count('fa', fa), count('tha', fa)]).toEqual([5, 5]);
    const mim = labRound('mim', () => 0.3);
    expect([count('ba', mim), count('mim', mim), count('waw', mim)]).toEqual([3, 4, 3]);
    // A word holds no other letter of its quiz, so every question has one answer.
    const forms: Record<string, string> = { hamza: 'أإءؤئ' };
    const signs: Record<string, string> = {
      ha: 'ه',
      ayn: 'ع',
      hha: 'ح',
      ghayn: 'غ',
      kha: 'خ',
      qaf: 'ق',
      kaf: 'ك',
      jim: 'ج',
      shin: 'ش',
      // The dotless yāʾ is a yāʾ too (شَىْءٍ).
      ya: 'يى',
      dad: 'ض',
      tta: 'ط',
      dal: 'د',
      // The tied tāʾ is a tāʾ when the reciter goes on.
      ta: 'تة',
      tha: 'ث',
      dha: 'ذ',
      zza: 'ظ',
      lam: 'ل',
      nun: 'ن',
      fa: 'ف',
      ba: 'ب',
      mim: 'م',
      waw: 'و',
    };
    for (const letters of Object.values(QUIZ_LETTERS)) {
      for (const word of LAB_WORDS.filter((w) => letters.includes(w.letter as never))) {
        const others = letters.filter((id) => id !== word.letter);
        for (const other of others) {
          const chars = forms[other] ?? signs[other] ?? '';
          if (!chars) continue;
          expect(
            [...word.uthmani].some((c) => chars.includes(c)),
            word.key
          ).toBe(false);
        }
      }
    }
  });
});

describe('the letter lab (F5)', () => {
  it('shows the head with its five areas named, and the four letters', () => {
    renderAt('/labor');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Buchstaben-Labor'
    );
    expect(
      screen.getByRole('img', { name: /Der Kopf von der Seite/ })
    ).toBeInTheDocument();
    const legend = screen.getByRole('list', { name: 'Die fünf Bereiche' });
    expect(
      within(legend)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual([
      '1Jawf · Mund- und Rachenraum: die Dehnungslaute',
      '2Ḥalq · Kehle: sechs Buchstaben',
      '3Lisān · Zunge: achtzehn Buchstaben',
      '4Shafatān · Lippen: vier Buchstaben',
      '5Khayshūm · Nasenraum: die Ghunna',
    ]);
    for (const [name, href] of [
      ['Sīn', '/labor/sin'],
      ['Zāy', '/labor/zay'],
      ['Ṣād', '/labor/sad'],
      ['Rāʾ', '/labor/ra'],
    ]) {
      expect(screen.getByRole('link', { name: new RegExp(name!) })).toHaveAttribute(
        'href',
        href
      );
    }
    expect(screen.getByText('Entwurf – der Sheikh prüft noch')).toBeInTheDocument();
    // The throat, the second set, from the deepest letter up.
    const throat = screen.getByRole('region', { name: /Die Kehle/ });
    expect(
      within(throat)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
    ).toEqual([
      '/labor/hamza',
      '/labor/ha',
      '/labor/ayn',
      '/labor/hha',
      '/labor/ghayn',
      '/labor/kha',
    ]);
    // The back and the middle of the tongue, the third set.
    const tongue = screen.getByRole('region', { name: /Hinterzunge und Zungenmitte/ });
    expect(
      within(tongue)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
    ).toEqual(['/labor/qaf', '/labor/kaf', '/labor/jim', '/labor/shin', '/labor/ya']);
    // Ḍād and the tip of the tongue, the fourth set.
    const tip = screen.getByRole('region', { name: /Ḍād und die Zungenspitze/ });
    expect(
      within(tip)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
    ).toEqual(['/labor/dad', '/labor/tta', '/labor/dal', '/labor/ta']);
    // The teeth, lām and nūn, the fifth set.
    const teeth = screen.getByRole('region', { name: /Zähne, Lām und Nūn/ });
    expect(
      within(teeth)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
    ).toEqual(['/labor/tha', '/labor/dha', '/labor/zza', '/labor/lam', '/labor/nun']);
    // The lips, the last set: all 28 letters.
    const lips = screen.getByRole('region', { name: /Die Lippen/ });
    expect(
      within(lips)
        .getAllByRole('link')
        .map((a) => a.getAttribute('href'))
    ).toEqual(['/labor/fa', '/labor/ba', '/labor/mim', '/labor/waw']);
    expect(document.querySelectorAll('.lab-card')).toHaveLength(28);
    expect(screen.getByText(/Alle 28 Buchstaben sind da/)).toBeInTheDocument();
  });

  it('shows wāw on the lips, heard against bāʾ and mīm', () => {
    renderAt('/labor/waw');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Wāw');
    expect(screen.getByRole('img', { name: /Beide – Lippen/ })).toBeVisible();
    expect(
      screen.getByRole('heading', { name: 'Bāʾ, Mīm oder Wāw?' })
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Typische Fehler' })).toHaveTextContent(
      'Nicht wie das deutsche w'
    );
    // baladan / waladan, lam / law and am / aw differ in that one letter only.
    expect(screen.getAllByText('Nur dieser Laut ist anders.').length).toBe(3);
  });

  it('shows nūn with its ghunna, heard against lām', () => {
    renderAt('/labor/nun');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Nūn');
    expect(screen.getByRole('img', { name: /Zungenspitze – vor dem Lām/ })).toBeVisible();
    const sifat = screen.getByRole('region', { name: 'Ṣifāt · seine Eigenschaften' });
    expect(within(sifat).getByText('Ghunna')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Lām oder Nūn?' })).toBeInTheDocument();
    // illā / innā and alā / anā differ in that one letter only.
    expect(screen.getAllByText('Nur dieser Laut ist anders.').length).toBe(2);
  });

  it('shows ḍād at the edge of the tongue, heard against dāl', () => {
    renderAt('/labor/dad');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Ḍād');
    expect(
      screen.getByRole('img', { name: /Zungenrand – an Backenzähnen/ })
    ).toBeVisible();
    const sifat = screen.getByRole('region', { name: 'Ṣifāt · seine Eigenschaften' });
    expect(within(sifat).getByText('Istiṭāla')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ḍād oder Dāl?' })).toBeInTheDocument();
    // baʿḍa / baʿda: only this sound differs.
    expect(screen.getAllByText('Nur dieser Laut ist anders.').length).toBe(1);
  });

  it('shows a letter of the tongue: its point, qalqala and its pairs', () => {
    renderAt('/labor/qaf');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Qāf');
    expect(
      screen.getByRole('img', { name: /Hinterste Zunge – weicher Gaumen/ })
    ).toBeVisible();
    const sifat = screen.getByRole('region', { name: 'Ṣifāt · seine Eigenschaften' });
    expect(
      within(sifat)
        .getAllByRole('listitem')
        .map((li) => li.querySelector('.chip')?.textContent)
    ).toEqual(['Jahr', 'Shidda', 'Istiʿlāʾ', 'Infitāḥ', 'Iṣmāt', 'Qalqala']);
    expect(within(sifat).getByText(/Nachfedern/)).toBeInTheDocument();
    // Arabic inside a German text is marked as Arabic, its letters kept in one run.
    expect(within(sifat).getByText('ق ط ب ج د')).toHaveAttribute('dir', 'rtl');
    const mistakes = screen.getByRole('region', { name: 'Typische Fehler' });
    expect(within(mistakes).getByText('قَدْحًا')).toHaveAttribute('lang', 'ar');
    expect(screen.getByRole('heading', { name: 'Qāf oder Kāf?' })).toBeInTheDocument();
    // qadḥan / kadḥan differ in that one letter; qāla / kāna in more.
    expect(screen.getAllByText('Nur dieser Laut ist anders.').length).toBe(1);
    expect(screen.getAllByText(/^Ähnlich/).length).toBe(1);
  });

  it('shows a letter of the throat: its point, its ṣifāt and the pairs to hear', () => {
    renderAt('/labor/ayn');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ʿAyn');
    expect(screen.getByRole('img', { name: /Mitte – der Kehle/ })).toBeVisible();
    const sifat = screen.getByRole('region', { name: 'Ṣifāt · seine Eigenschaften' });
    expect(
      within(sifat)
        .getAllByRole('listitem')
        .map((li) => li.querySelector('.chip')?.textContent)
    ).toEqual(['Jahr', 'Tawassuṭ (Bayniyya)', 'Istifāl', 'Infitāḥ', 'Iṣmāt']);
    expect(screen.getByRole('region', { name: 'Typische Fehler' })).toHaveTextContent(
      'Knacklaut'
    );
    // Its quiz is heard against hamza; its pairs differ in that one letter only.
    expect(screen.getByRole('heading', { name: 'Hamza oder ʿAyn?' })).toBeInTheDocument();
    expect(screen.getAllByText('Nur dieser Laut ist anders.').length).toBe(3);
  });

  it('shows a letter in Arabic, its point and its ṣifāt with their names', async () => {
    renderAt('/labor/sin');
    const letter = screen.getByText('س');
    expect(letter).toHaveAttribute('lang', 'ar');
    expect(letter).toHaveAttribute('dir', 'rtl');
    expect(
      screen.getByRole('img', { name: /Zungenspitze – Schneidezähne/ })
    ).toBeVisible();
    const sifat = screen.getByRole('region', { name: 'Ṣifāt · seine Eigenschaften' });
    const chips = within(sifat)
      .getAllByRole('listitem')
      .map((li) => li.querySelector('.chip')?.textContent);
    expect(chips).toEqual(['Hams', 'Rakhāwa', 'Istifāl', 'Infitāḥ', 'Iṣmāt', 'Ṣafīr']);
    expect(within(sifat).getByText(/Flüstern/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Typische Fehler' })).toHaveTextContent(
      'So wird aus Sīn schnell Zāy.'
    );
  });

  it('records an āya with the letter for the sheikh', async () => {
    renderAt('/labor/sin');
    const user = userEvent.setup();
    const self = screen.getByRole('region', { name: 'Selbst üben' });
    const aya = within(self).getByRole('combobox', { name: 'Āya' });
    const first = within(aya).getAllByRole('option')[0]!;
    await user.click(within(self).getByRole('button', { name: 'Diese Āya aufnehmen' }));
    const panel = screen.getByRole('dialog');
    const [sura, ayaNumber] = (first.getAttribute('value') ?? '').split(':');
    expect(panel).toHaveTextContent(`Sūra ${sura} · Āya ${ayaNumber} aufnehmen`);
  });

  it('labels the point in Arabic right to left', () => {
    localStorage.setItem('arda.language', 'ar');
    renderAt('/labor/sin');
    const labels = [...document.querySelectorAll('.lab-tag-text')];
    expect(labels.length).toBe(2);
    for (const label of labels) {
      expect(label).toHaveAttribute('lang', 'ar');
      expect(label).toHaveAttribute('dir', 'rtl');
    }
  });

  it('says the rāʾ rules are a summary the sheikh still checks', () => {
    renderAt('/labor/ra');
    const rules = screen.getByRole('region', { name: 'Rāʾ: schwer oder leicht' });
    expect(rules).toHaveTextContent('Mit Kasra ist Rāʾ leicht');
    expect(rules).toHaveTextContent('Entwurf – der Sheikh prüft noch');
    expect(screen.getByText('Takrīr').closest('li')).toHaveTextContent('vermeiden');
  });

  it('cuts a word at its timing, and at its measured bounds where the lab hands them in', () => {
    // The rule cards share the player without the lab's word list (first load, spec 01 §6).
    const [, , timedStart, timedEnd] = timings.ayat['87:1']![0]!;
    const [start, end] = LAB_WORDS.find((w) => w.key === 'hafs:87:1:1')!.clip;
    expect(clipOf('hafs:87:1:1', timings)).toMatchObject({
      start: timedStart,
      end: timedEnd,
    });
    expect(clipOf('hafs:87:1:1', timings, LAB_CLIPS)).toMatchObject({ start, end });
    expect(LAB_CLIPS.size).toBeGreaterThanOrEqual(LAB_WORDS.length);
  });

  it('plays one word of the āya’s recording, from its start to its end, slowly', async () => {
    const { audio, deps } = fakePlayer();
    renderAt('/labor/sin', deps);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: '0.5×' }));
    const word = await screen.findByRole('button', {
      name: 'Anhören: Sūra 87, Āya 1, Wort 1',
    });
    await user.click(word);
    // sabbiḥ: the first word of al-Aʿlā 1 in al-Ḥuṣarī's teaching recitation, from its
    // measured start (the sīn's hiss before the timed start at its first vowel).
    const [, , timedStart] = timings.ayat['87:1']![0]!;
    const [start, end] = LAB_WORDS.find((w) => w.key === 'hafs:87:1:1')!.clip;
    expect(start).toBeLessThan(timedStart);
    expect(audio.played).toEqual([`${MUALLIM}087001.mp3`]);
    expect(audio.currentTime).toBe(start / 1000);
    expect(audio.playbackRate).toBe(0.5);
    expect(word).toHaveAttribute('data-playing', 'true');
    audio.at((end - 10) / 1000);
    expect(audio.paused).toBe(false);
    audio.at(end / 1000);
    expect(audio.paused).toBe(true);
    expect(word).not.toHaveAttribute('data-playing');
  });

  it('shows the words in the chosen muṣḥaf script, the letter marked', async () => {
    chooseScript('uthmani');
    renderAt('/labor/sad');
    const word = await screen.findByRole('button', {
      name: 'Anhören: Sūra 1, Āya 6, Wort 2',
    });
    const text = word.querySelector('[lang="ar"]')!;
    expect(text).toHaveAttribute('dir', 'rtl');
    expect(text).toHaveAttribute('data-script', 'madina');
    expect(text.textContent).toBe(LAB_WORDS.find((w) => w.key === 'hafs:1:6:2')?.uthmani);
    expect(text.querySelector('.lab-focus')).toHaveAttribute('title', 'Ṣād');
  });

  it('plays a pair one word after the other', async () => {
    const { audio, deps } = fakePlayer();
    renderAt('/labor/sin', deps);
    const user = userEvent.setup({ advanceTimers: () => undefined });
    const pairs = screen.getByRole('region', { name: 'Paare vergleichen' });
    expect(pairs).toHaveTextContent('Nur dieser Laut ist anders.');
    const both = await within(pairs).findAllByRole('button', { name: /Beide hören/ });
    await user.click(both[0]!);
    // wa-ʿasā (al-Baqara 216), then wa-ʿaṣā (an-Nāziʿāt 21).
    expect(audio.played).toEqual([`${MUALLIM}002216.mp3`]);
    const [, end] = LAB_PAIRS[0]!.words[0].clip;
    audio.at(end / 1000);
    await act(() => new Promise((done) => setTimeout(done, 800)));
    expect(audio.played).toEqual([`${MUALLIM}002216.mp3`, `${MUALLIM}079021.mp3`]);
  });
});

describe('Welcher Buchstabe? (the listening quiz)', () => {
  it('plays a word, then shows it with the answer and moves on', async () => {
    const { audio, deps } = fakePlayer();
    renderAt('/labor/sin/quiz', deps);
    const user = userEvent.setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Welcher Buchstabe?'
    );
    expect(screen.getByText('1 / 10')).toBeInTheDocument();
    // Heard, not seen: no Arabic word before the answer.
    expect(document.querySelector('.paper [lang="ar"]')).toBeNull();
    await user.click(await screen.findByRole('button', { name: /Anhören/ }));
    expect(audio.played).toHaveLength(1);

    const first = labRound('sin', () => 0)[0]!;
    const options = screen.getByRole('group', { name: 'Antworten' });
    const wrong = first.answer === 'sad' ? /Zāy/ : /Ṣād/;
    await user.click(within(options).getByRole('button', { name: wrong }));
    const feedback = screen.getByRole('status');
    expect(feedback).toHaveTextContent('prüfen');
    expect(feedback).not.toHaveTextContent('falsch');
    expect(feedback).toHaveTextContent('Richtig ist');
    const shown = document.querySelector('.paper [lang="ar"]');
    expect(shown?.textContent).toBe(first.word.indopak);

    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(screen.getByText('2 / 10')).toBeInTheDocument();
    // The next word plays at once.
    expect(audio.played).toHaveLength(2);
    expect(screen.queryByRole('status')).toBeNull();
    // The focus stays in the quiz: on the next word's listen button.
    expect(screen.getByRole('button', { name: /Anhören|Nochmal hören/ })).toHaveFocus();
  });

  it('keeps the focus in the quiz up to its end', async () => {
    renderAt('/labor/ra/quiz');
    const user = userEvent.setup();
    for (let i = 0; i < 10; i++) {
      const options = screen.getByRole('group', { name: 'Antworten' });
      await user.click(within(options).getByRole('button', { name: 'schwer' }));
      await user.click(
        screen.getByRole('button', { name: i === 9 ? 'Auswerten' : 'Weiter' })
      );
    }
    expect(screen.getByRole('button', { name: 'Nochmal' })).toHaveFocus();
    // A finished round earns XP (ADR-0023): at least the 5 for finishing it.
    expect(screen.getByText(/^\+\d+ XP$/)).toBeInTheDocument();
  });

  it('asks heavy or light for rāʾ', async () => {
    renderAt('/labor/ra/quiz');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Schwer oder leicht?'
    );
    const options = screen.getByRole('group', { name: 'Antworten' });
    expect(
      within(options)
        .getAllByRole('button')
        .map((b) => b.textContent)
    ).toEqual(['schwer', 'leicht']);
    const user = userEvent.setup();
    const first = labRound('ra', () => 0)[0]!;
    await user.click(
      within(options).getByRole('button', {
        name: first.answer === 'heavy' ? 'schwer' : 'leicht',
      })
    );
    expect(screen.getByRole('status')).toHaveTextContent('gut');
  });
});

describe('unit 1’s test (ADR-0024)', () => {
  it('asks ten words from ten different quizzes across the lab', () => {
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let run = 0; run < 20; run++) {
      const test = labUnitTest(random);
      expect(test).toHaveLength(10);
      expect(new Set(test.map((q) => q.kind)).size).toBe(10);
      for (const question of test) {
        expect(QUIZ_KINDS).toContain(question.kind);
        expect(answersOf(question.kind)).toContain(question.answer);
        expect(
          question.kind === 'weight'
            ? question.word.letter === 'ra' && question.word.weight === question.answer
            : question.word.letter === question.answer
        ).toBe(true);
      }
    }
  });

  it('is passed with eight of ten and marks unit 1 on the path', async () => {
    renderAt('/pfad/1/test');
    const user = userEvent.setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Einheitentest');
    expect(screen.getByText(/Zehn Wörter quer durch das Labor/)).toBeInTheDocument();
    const test = labUnitTest(() => 0);
    for (const [i, question] of test.entries()) {
      // Each word names the letters it is heard against.
      expect(
        screen.getByText(question.kind === 'weight' ? 'Schwer oder leicht?' : /\?$/, {
          selector: '.paper p',
        })
      ).toBeInTheDocument();
      const options = within(
        screen.getByRole('group', { name: 'Antworten' })
      ).getAllByRole('button');
      const answers = answersOf(question.kind);
      const right = answers.indexOf(question.answer);
      // Two answered wrongly: eight of ten still pass.
      await user.click(options[i < 2 ? (right + 1) % answers.length : right]!);
      await user.click(
        screen.getByRole('button', { name: i === 9 ? 'Auswerten' : 'Weiter' })
      );
    }
    expect(screen.getByText('8 von 10 richtig')).toBeInTheDocument();
    expect(screen.getByText('Bestanden – weiter mit Einheit 2.')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Zur Einheit' }));
    expect(
      screen.getByRole('heading', { name: /Einheit 1 · Makhārij/ })
    ).toHaveTextContent('✓ Bestanden');
    // Unit 2 is no longer waiting for unit 1's test.
    expect(screen.queryByText('Empfohlen nach dem Test von Einheit 1.')).toBeNull();
  });
});
