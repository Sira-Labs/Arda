import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { juzPassages, passagesOf, sura, type Passage } from '@arda/quran';
import { builtIndex } from '@/content/packs';
import { useI18n } from '@/i18n/I18nProvider';
import { useReview } from '@/review/ReviewProvider';
import { useTopOfPage } from './useTopOfPage';

/** The sūras the app has as muṣḥaf text: only what can be shown can be revised here. */
const SHIPPED = [
  ...new Set(
    builtIndex.packs.flatMap(({ suras: [first, last] }) =>
      Array.from({ length: last - first + 1 }, (_, i) => first + i)
    )
  ),
].sort((a, b) => a - b);
const shipped = new Set(SHIPPED);

/** The ajzāʾ whose text is there from beginning to end, the last first: it is learnt first. */
const AJZA = Array.from({ length: 30 }, (_, i) => 30 - i)
  .map((juz) => ({ juz, passages: juzPassages(juz) }))
  .filter(({ passages }) => passages.every((p) => shipped.has(p.sura)));

/** `/hifz/auswahl` (ADR-0028): what the student knows by heart, a whole juzʾ or single sūras. */
export function HifzChoice() {
  const { m } = useI18n();
  const { passages, setMemorised } = useReview();
  const known = new Set(passages.map((p) => p.id));
  useTopOfPage();
  const ready = (
    <Link className="btn btn-primary hifz-ready" to={passages.length > 0 ? '/hifz' : '/'}>
      {m.hifz.ready}
    </Link>
  );
  return (
    <div className="stack" style={{ gap: 20, maxWidth: 720 }}>
      <header className="stack" style={{ gap: 6 }}>
        <p className="eyebrow">{m.hifz.eyebrow}</p>
        <h1>{m.hifz.chooseTitle}</h1>
        <p className="muted">{m.hifz.intro}</p>
        <p className="muted">{m.hifz.chooseIntro}</p>
      </header>
      <ul className="card hifz-choice">
        {AJZA.map(({ juz, passages: all }) => (
          <li key={juz}>
            <Choice all={all} known={known} onChange={setMemorised}>
              {m.hifz.juz(juz)}
            </Choice>
          </li>
        ))}
      </ul>
      {/* Here for a whole juzʾ, and again below the long list of sūras. */}
      {passages.length > 0 && ready}
      <section className="card stack" aria-labelledby="hifz-suras">
        <h2 className="h-small" id="hifz-suras">
          {m.hifz.suras}
        </h2>
        <ul className="hifz-choice">
          {SHIPPED.map((n) => (
            <li key={n}>
              <Choice all={passagesOf(n)} known={known} onChange={setMemorised}>
                <span className="muted">{m.mushaf.sura(n)}</span>{' '}
                <span className="sura-name" lang="ar" dir="rtl">
                  {sura(n)!.name}
                </span>
              </Choice>
            </li>
          ))}
        </ul>
      </section>
      {ready}
    </div>
  );
}

/** One box for several passages: ticked when all are known, half when some are. */
function Choice({
  all,
  known,
  onChange,
  children,
}: {
  all: readonly Passage[];
  known: ReadonlySet<string>;
  onChange: (passages: readonly Passage[], known: boolean) => void;
  children: React.ReactNode;
}) {
  const { m } = useI18n();
  const box = useRef<HTMLInputElement>(null);
  const count = all.filter((p) => known.has(p.id)).length;
  const some = count > 0 && count < all.length;
  useEffect(() => {
    if (box.current) box.current.indeterminate = some;
  }, [some]);
  return (
    <label>
      <input
        ref={box}
        type="checkbox"
        checked={count === all.length}
        onChange={(event) => onChange(all, event.target.checked)}
      />
      <span>
        {children}
        {some && <span className="muted"> ({m.hifz.partly})</span>}
      </span>
    </label>
  );
}
