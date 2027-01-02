import { Link, Navigate } from 'react-router-dom';
import { dayKey } from '@arda/engagement';
import { sura } from '@arda/quran';
import {
  DAILY_PAGES,
  pagesPerDay,
  type DailyPages,
  type Memorised,
} from '@/hifz/schedule';
import { useI18n } from '@/i18n/I18nProvider';
import { deviceTimeZone, useReview } from '@/review/ReviewProvider';
import { useInstallWay } from '@/services/install';
import { chooseDailyPages, useDailyPages, usePortion } from './usePortion';
import { useKeptTexts } from './useKeptTexts';
import { numeral } from './numeral';
import { useTopOfPage } from './useTopOfPage';

/** Where a passage is recited. */
export const recitalPath = (id: string) => `/hifz/${encodeURIComponent(id)}`;

/**
 * `/hifz` (ADR-0028): today's portion of what the student knows by heart, how much a day may
 * hold, and everything they know with how firmly it stands by their own rating.
 */
export function Hifz() {
  const { m, language } = useI18n();
  const { passages } = useReview();
  const choice = useDailyPages();
  const portion = usePortion();
  const kept = useKeptTexts();
  const way = useInstallWay();
  useTopOfPage();
  if (passages.length === 0) return <Navigate replace to="/hifz/auswahl" />;
  const started = portion.open.length < portion.passages.length;
  const inPortion = new Set(portion.passages.map((p) => p.id));
  const rest = passages.filter((p) => !inPortion.has(p.id));
  return (
    <div className="stack" style={{ gap: 20, maxWidth: 720 }}>
      <header className="stack" style={{ gap: 6 }}>
        <p className="eyebrow">{m.hifz.eyebrow}</p>
        <h1>{m.hifz.title}</h1>
      </header>

      <section className="card stack" aria-labelledby="hifz-portion">
        <h2 className="h-small" id="hifz-portion">
          {m.hifz.today}
        </h2>
        <p role="status">
          {portion.passages.length === 0
            ? m.hifz.nothing
            : portion.open.length === 0
              ? m.hifz.done
              : `${m.hifz.openCount(portion.open.length, portion.passages.length)} · ${m.hifz.size(
                  numeral(portion.pages, language)
                )}`}
        </p>
        {portion.open[0] && (
          <Link
            className="btn btn-primary"
            to={recitalPath(portion.open[0].id)}
            style={{ alignSelf: 'flex-start' }}
          >
            {started ? m.hifz.goOn : m.hifz.begin}
          </Link>
        )}
        <PassageList passages={portion.passages} />
        <p className="muted">
          {m.hifz.kept[kept]}
          {way !== 'installed' && (
            <>
              {' '}
              <Link to="/installieren">{m.install.title}</Link>
            </>
          )}
        </p>
      </section>

      <section className="card stack">
        <label className="stack" style={{ gap: 6 }}>
          <span>{m.hifz.pages}</span>
          <select
            className="input"
            value={choice}
            onChange={(event) => chooseDailyPages(event.target.value as DailyPages)}
          >
            {DAILY_PAGES.map((pages) => (
              <option key={pages} value={pages}>
                {pages === 'auto'
                  ? m.hifz.pagesAuto(pagesPerDay(passages, 'auto'))
                  : numeral(Number(pages), language)}
              </option>
            ))}
          </select>
        </label>
        <p className="muted">{m.hifz.round(portion.roundDays)}</p>
      </section>

      <section className="card stack" aria-labelledby="hifz-all">
        <h2 className="h-small" id="hifz-all">
          {m.hifz.all}
        </h2>
        <p className="muted">{m.hifz.ownView}</p>
        <PassageList passages={rest} />
        <Link className="btn" to="/hifz/auswahl" style={{ alignSelf: 'flex-start' }}>
          {m.hifz.choose}
        </Link>
      </section>
    </div>
  );
}

/** Passages with how they stand; each opens for reciting, also when it is not due. */
function PassageList({ passages }: { passages: readonly Memorised[] }) {
  const { m } = useI18n();
  const { at } = useReview();
  const zone = deviceTimeZone();
  const today = dayKey(at, zone);
  if (passages.length === 0) return null;
  return (
    <ul className="hifz-list">
      {passages.map((passage) => {
        const recited = passage.last > 0 && dayKey(passage.last, zone) === today;
        return (
          <li key={passage.id}>
            <Link to={recitalPath(passage.id)}>
              <span className="stack" style={{ gap: 2 }}>
                <span className="sura-name" lang="ar" dir="rtl">
                  {sura(passage.sura)!.name}
                </span>
                <span className="muted">
                  {m.assignments.range(passage.sura, passage.from, passage.to)}
                </span>
              </span>
              <span className={recited ? 'chip chip-done' : 'chip chip-quiet'}>
                {recited && '✓ '}
                {passage.last === 0 ? m.hifz.untried : m.hifz.boxes[passage.box]}
                {recited && <span className="sr-only"> ({m.hifz.rated})</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
