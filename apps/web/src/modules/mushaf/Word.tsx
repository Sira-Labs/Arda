import { memo, useMemo } from 'react';
import { TajweedSpans } from '@/components/TajweedText';
import { useI18n } from '@/i18n/I18nProvider';
import type { PageWord, Place } from './pageModel';
import { wordSegments, type MushafWord } from './words';

export interface WordTap {
  key: string;
  word: MushafWord;
  label: string;
  place?: Place;
}

/**
 * The āya-end marker of an IndoPak text as shown: the source's U+202E, a layout aid of
 * DigitalKhatt's own renderer, is left out so it cannot turn the rest of the line around.
 */
const shownAfter = (after: string) => after.replace(/\u202E/g, '');

/**
 * One word: a button with its rules coloured, and what follows it: a pause sign (ʿUthmānī),
 * the āya-end marker as printed (IndoPak), or the āya's number the app prints (ʿUthmānī).
 *
 * Remembered by what it is given (technical spec §9): a full page has well over a hundred of them, and the
 * page draws again whenever a neighbour is measured, the place is saved or the reciter moves
 * on; a word whose marks did not change is then not drawn again. So everything it is given is
 * a value or stays the same object between draws: the page's own word, not a tap built for it.
 */
export const Word = memo(function Word({
  of,
  className,
  pressed,
  onTap,
  indopak = false,
  playing = false,
  chosen = false,
}: {
  of: PageWord;
  className?: string;
  pressed: boolean;
  onTap: (tap: WordTap, indopak: boolean) => void;
  indopak?: boolean;
  /** The reciter is reciting this word (or its āya, without word timings). */
  playing?: boolean;
  /** Its āya is the one chosen to play or repeat. */
  chosen?: boolean;
}) {
  const { m } = useI18n();
  const { key, word, place, ayaEnd } = of;
  const segments = useMemo(() => wordSegments(word), [word]);
  const after = word.a;
  const tap = (): WordTap => ({
    key,
    word,
    label:
      place.aya === 0
        ? m.mushaf.sura(place.sura)
        : m.mushaf.word(place.sura, place.aya, place.n),
    place,
  });
  return (
    <span
      className={className}
      data-word={key}
      data-playing={playing ? 'true' : undefined}
      data-chosen={chosen ? 'true' : undefined}
    >
      <button
        type="button"
        className="mushaf-word"
        aria-pressed={pressed}
        onClick={() => onTap(tap(), indopak)}
      >
        <TajweedSpans segments={segments} />
      </button>
      {after &&
        (indopak ? (
          <span className="aya-end">{shownAfter(after)}</span>
        ) : (
          <span className="pause-mark">{after}</span>
        ))}
      {ayaEnd !== undefined && (
        <>
          {' '}
          <span className="aya-end" aria-label={`${ayaEnd}`}>
            {/* The muṣḥaf numbers its āyāt in Arabic-Indic digits in every language. */}
            {'\u06DD'}
            {ayaEnd.toLocaleString('ar-EG')}
          </span>
        </>
      )}{' '}
    </span>
  );
});
