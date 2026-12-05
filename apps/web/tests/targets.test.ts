import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Touch targets of at least 44 px (spec 01 §6, design system §9). jsdom lays nothing out, so
 * no test here can measure one; `scripts/targets.mjs` does that in a browser, by hand. This
 * holds the reasons the measured targets are large enough: the rules that give a link, a
 * button, a field and the label of a checkbox their size, and the size itself.
 */
const read = (name: string) =>
  readFileSync(resolve(__dirname, '../src/styles', name), 'utf8');
const tokens = read('tokens.css');
const css = read('global.css');

/** The declarations of the rule whose selector list is exactly `selector`. */
function rule(selector: string): string {
  const escaped = selector
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/,\s*/g, ',\\s*');
  const found = new RegExp(
    `(?:^|})\\s*(?:/\\*[^]*?\\*/\\s*)*${escaped}\\s*{([^}]*)}`
  ).exec(css);
  expect(found, `a rule for ${selector}`).not.toBeNull();
  return found![1]!;
}

describe('touch targets (spec 01 §6)', () => {
  it('sets the size of a target to at least 44 px', () => {
    const tap = /--tap:\s*(\d+)px/.exec(tokens);
    expect(tap).not.toBeNull();
    expect(Number(tap![1])).toBeGreaterThanOrEqual(44);
  });

  it.each([
    ['a link, wherever it stands', 'a'],
    ['a button', '.btn'],
    ['a field', '.input'],
    [
      'the label of a checkbox or radio button',
      "label:has(> input[type='checkbox']), label:has(> input[type='radio'])",
    ],
  ])('gives %s that height', (_what, selector) => {
    expect(rule(selector)).toMatch(/min-height:\s*var\(--tap\)/);
  });

  it('gives a word the sheikh taps to mark it that width', () => {
    // A word of the muṣḥaf page is read and may be as narrow as it is; this one is a control.
    expect(rule('button.recited-word')).toMatch(/min-inline-size:\s*var\(--tap\)/);
  });

  it('lets a link be a box, so the height holds', () => {
    // An inline box ignores min-height.
    expect(rule('a')).toMatch(/display:\s*inline-flex/);
  });

  it('exempts only a link inside a sentence, which says so itself', () => {
    expect(rule('a.in-text')).toMatch(/min-height:\s*0/);
    // Nothing else takes the height away from links again.
    const shrunk = [...css.matchAll(/([^{}]+){([^}]*)}/g)]
      .filter(([, selectors, body]) => {
        const onLinks = selectors!
          .split(',')
          .some((selector) => /(^|[\s>+~])a([.:[][^\s]*)?\s*$/.test(selector.trim()));
        return onLinks && /min-height:\s*0|display:\s*inline\s*;/.test(body!);
      })
      .map(([, selectors]) => selectors!.replace(/\/\*[^]*?\*\//g, '').trim());
    expect(shrunk).toEqual(['a.in-text']);
  });
});
