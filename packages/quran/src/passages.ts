import { juzOf } from './juz';
import { madinaPage } from './pages';
import type { AyaRange } from './range';
import { SURAS, sura } from './suras';
import { wordCount } from './words';

/**
 * A passage to revise from memory (ADR-0028): the āyāt of one sūra on one page of the Madīna
 * print. A short sūra is one passage, a long one is as many as it has pages. The cuts are the
 * print's own, so nobody decides here where the text may be divided.
 */
export interface Passage extends AyaRange {
  /** `sura:from-to`, e.g. `78:1-30`. */
  id: string;
}

export const passageId = ({ sura: s, from, to }: AyaRange): string =>
  `${s}:${from}-${to}`;

/** The passages of a sūra in reading order; none for a sūra that does not exist. */
export function passagesOf(number: number): Passage[] {
  const meta = sura(number);
  if (!meta) return [];
  const passages: Passage[] = [];
  let from = 1;
  for (let aya = 1; aya <= meta.ayas; aya++) {
    const last = aya === meta.ayas;
    if (!last && madinaPage(number, aya + 1) === madinaPage(number, aya)) continue;
    const range = { sura: number, from, to: aya };
    passages.push({ id: passageId(range), ...range });
    from = aya + 1;
  }
  return passages;
}

/** The passages of a juzʾ: those whose first āya belongs to it. */
export function juzPassages(juz: number): Passage[] {
  return SURAS.flatMap((s) => passagesOf(s.number)).filter(
    (p) => juzOf(p.sura, p.from) === juz
  );
}

const wordsIn = ({ sura: s, from, to }: AyaRange): number => {
  let words = 0;
  for (let aya = from; aya <= to; aya++) words += wordCount(s, aya) ?? 0;
  return words;
};

let perPage: Map<number, number> | undefined;
/** Words on each Madīna page, counted once. */
function wordsPerPage(): Map<number, number> {
  if (perPage) return perPage;
  perPage = new Map();
  for (const s of SURAS) {
    for (const p of passagesOf(s.number)) {
      const page = madinaPage(p.sura, p.from);
      perPage.set(page, (perPage.get(page) ?? 0) + wordsIn(p));
    }
  }
  return perPage;
}

/** How much of its page a passage fills, by words: 1 for a whole page. */
export function passageSize(passage: AyaRange): number {
  const page = wordsPerPage().get(madinaPage(passage.sura, passage.from));
  return page ? wordsIn(passage) / page : 0;
}
