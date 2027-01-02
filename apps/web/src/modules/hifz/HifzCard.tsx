import { Link } from 'react-router-dom';
import { useI18n } from '@/i18n/I18nProvider';
import { useReview } from '@/review/ReviewProvider';
import { usePortion } from './usePortion';

/** Ḥifẓ revision on Today: today's portion, or the way to say what one knows by heart. */
export function HifzCard() {
  const { m } = useI18n();
  const { passages } = useReview();
  const portion = usePortion();
  const none = passages.length === 0;
  return (
    <section className="card stack" aria-labelledby="hifz-today">
      <p className="eyebrow">{m.hifz.eyebrow}</p>
      <h2 id="hifz-today">{m.hifz.title}</h2>
      <p className="muted">
        {none
          ? m.hifz.todayEmpty
          : portion.passages.length === 0
            ? m.hifz.nothing
            : m.hifz.openCount(portion.open.length, portion.passages.length)}
      </p>
      <Link
        className={portion.open.length > 0 ? 'btn btn-primary' : 'btn'}
        to={none ? '/hifz/auswahl' : '/hifz'}
        style={{ alignSelf: 'flex-start' }}
      >
        {none ? m.hifz.start : portion.open.length > 0 ? m.hifz.open : m.hifz.back}
      </Link>
    </section>
  );
}
