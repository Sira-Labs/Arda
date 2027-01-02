import { describe, expect, it } from 'vitest';
import {
  juzPassages,
  passageSize,
  passagesOf,
  pageAyat,
  SURAS,
  MADINA_PAGES,
} from '../src';

const all = SURAS.flatMap((s) => passagesOf(s.number));

describe('passages to revise (ADR-0028)', () => {
  it('keeps a short sūra whole and cuts a long one where the Madīna print turns the page', () => {
    expect(passagesOf(112)).toEqual([{ id: '112:1-4', sura: 112, from: 1, to: 4 }]);
    expect(passagesOf(78).map((p) => p.id)).toEqual(['78:1-30', '78:31-40']);
    expect(passagesOf(115)).toEqual([]);
  });

  it('covers every āya exactly once, in order', () => {
    for (const s of SURAS) {
      const passages = passagesOf(s.number);
      let next = 1;
      for (const p of passages) {
        expect(p.from).toBe(next);
        next = p.to + 1;
      }
      expect(next).toBe(s.ayas + 1);
    }
  });

  it('is what the print has on its pages', () => {
    const printed = Array.from({ length: MADINA_PAGES }, (_, i) =>
      pageAyat({ layout: 'madina', from: i + 1, to: i + 1 })
    ).flat();
    expect(all.map(({ sura, from, to }) => ({ sura, from, to }))).toEqual(printed);
  });

  it('puts every passage in one juzʾ', () => {
    const juz30 = juzPassages(30);
    expect(juz30[0]!.id).toBe('78:1-30');
    expect(juz30.at(-1)!.id).toBe('114:1-6');
    expect(Array.from({ length: 30 }, (_, i) => juzPassages(i + 1)).flat()).toEqual(all);
  });

  it('measures a passage by its share of the page', () => {
    // Page 604 holds the last three sūras.
    const last = [112, 113, 114].map((n) => passageSize(passagesOf(n)[0]!));
    expect(last.every((size) => size > 0.1 && size < 0.6)).toBe(true);
    expect(last.reduce((a, b) => a + b)).toBeCloseTo(1);
    expect(passageSize(passagesOf(78)[0]!)).toBe(1);
    expect(all.reduce((sum, p) => sum + passageSize(p), 0)).toBeCloseTo(MADINA_PAGES);
  });
});
