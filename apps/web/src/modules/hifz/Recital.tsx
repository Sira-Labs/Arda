import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { sura, type PackAya } from '@arda/quran';
import { entryFor, type MushafPack } from '@/content/packs';
import { RATINGS, type Memorised, type Rating } from '@/hifz/schedule';
import { useI18n } from '@/i18n/I18nProvider';
import { useMushafScript } from '@/modules/mushaf/script';
import { usePack } from '@/modules/mushaf/usePack';
import { useReview } from '@/review/ReviewProvider';
import { recitalPath } from './Hifz';
import { numeral } from './numeral';
import { usePortion } from './usePortion';
import { useTopOfPage } from './useTopOfPage';

/**
 * `/hifz/:passage` (ADR-0028): one passage recited from memory. Its āyāt are hidden and shown
 * one at a time on tap; the student marks where they got stuck and says how it went, and the
 * next passage of the day's portion follows.
 */
export function Recital() {
  const { passage: id = '' } = useParams();
  const { m } = useI18n();
  const { passages } = useReview();
  const passage = passages.find((p) => p.id === id);
  if (!passage) {
    return (
      <div className="stack">
        <Link to="/hifz">{m.hifz.back}</Link>
        <h1 className="h-small">{m.hifz.title}</h1>
        <p role="alert">{m.hifz.unknown}</p>
      </div>
    );
  }
  // A new passage starts hidden, with nothing marked.
  return <PassageRecital key={passage.id} passage={passage} />;
}

function PassageRecital({ passage }: { passage: Memorised }) {
  const { m, language } = useI18n();
  const script = useMushafScript();
  useTopOfPage();
  const result = usePack(entryFor(passage.sura, script));
  return (
    <div className="stack" style={{ gap: 20, maxWidth: 720 }}>
      <Link to="/hifz">{m.hifz.back}</Link>
      <header className="stack" style={{ gap: 6 }}>
        <p className="eyebrow">{m.hifz.title}</p>
        <h1>
          <span lang="ar" dir="rtl" className="arabic">
            {sura(passage.sura)!.name}
          </span>
        </h1>
        <p>{m.assignments.range(passage.sura, passage.from, passage.to)}</p>
        <p className="muted">{m.hifz.hint}</p>
        {passage.stuck.length > 0 && (
          <p>
            {m.hifz.lastStuck(
              passage.stuck.map((aya) => numeral(aya, language)).join(', ')
            )}
          </p>
        )}
      </header>
      {result === null ? (
        <p className="muted" role="status">
          {m.mushaf.loading}
        </p>
      ) : result.ok ? (
        <Ayat passage={passage} pack={result.pack} />
      ) : (
        <p role="alert">{m.mushaf.failure[result.failure]}</p>
      )}
    </div>
  );
}

function Ayat({ passage, pack }: { passage: Memorised; pack: MushafPack }) {
  const { m } = useI18n();
  const { rateRecital } = useReview();
  const { open } = usePortion();
  const navigate = useNavigate();
  const [shown, setShown] = useState<ReadonlySet<number>>(new Set());
  const [stuck, setStuck] = useState<ReadonlySet<number>>(new Set());
  const text = pack.suras.find((s) => s.sura === passage.sura)!;
  const ayat = text.ayat.slice(passage.from - 1, passage.to);
  const before = text.ayat[passage.from - 2];
  const all = shown.size === ayat.length;

  const toggle = (set: ReadonlySet<number>, aya: number) => {
    const next = new Set(set);
    if (!next.delete(aya)) next.add(aya);
    return next;
  };
  const finish = (rating: Rating) => {
    rateRecital(passage.id, rating, [...stuck]);
    const next = open.find((p) => p.id !== passage.id);
    void navigate(next ? recitalPath(next.id) : '/hifz');
  };

  return (
    <>
      {passage.from === 1 && text.basmala && (
        <p className="quran" lang="ar" dir="rtl" data-script={fontOf(pack.script)}>
          {text.basmala.map((word) => word.t).join(' ')}
        </p>
      )}
      {before && (
        <div className="stack muted" style={{ gap: 4 }}>
          <p>{m.hifz.before}:</p>
          <AyaText aya={before} script={pack.script} />
        </div>
      )}
      <button
        type="button"
        className="btn"
        style={{ alignSelf: 'flex-start' }}
        onClick={() => setShown(new Set(all ? [] : ayat.map((a) => a.aya)))}
      >
        {all ? m.hifz.hideAll : m.hifz.showAll}
      </button>
      <ul className="hifz-ayat">
        {ayat.map((aya) => {
          const visible = shown.has(aya.aya);
          return (
            <li key={aya.aya} data-stuck={stuck.has(aya.aya) ? 'true' : undefined}>
              {visible && <AyaText aya={aya} script={pack.script} />}
              <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                {/* The same button before and after, so the focus stays where it was. */}
                <button
                  type="button"
                  className={visible ? 'btn btn-quiet' : 'btn hifz-hidden'}
                  aria-expanded={visible}
                  onClick={() => setShown(toggle(shown, aya.aya))}
                >
                  {visible ? m.hifz.hide(aya.aya) : m.hifz.show(aya.aya)}
                </button>
                {visible && (
                  <button
                    type="button"
                    className="btn"
                    aria-pressed={stuck.has(aya.aya)}
                    onClick={() => setStuck(toggle(stuck, aya.aya))}
                  >
                    {m.hifz.stuck(aya.aya)}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <section className="card stack" aria-labelledby="hifz-how">
        <h2 className="h-small" id="hifz-how">
          {m.hifz.how}
        </h2>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
          {RATINGS.map((rating) => (
            <button
              key={rating}
              type="button"
              className="btn"
              onClick={() => finish(rating)}
            >
              {m.hifz.ratings[rating]}
            </button>
          ))}
        </div>
        <p className="muted">{m.hifz.ownView}</p>
      </section>
    </>
  );
}

/** The name the styles know a script's font by. */
const fontOf = (script: MushafPack['script']) =>
  script === 'indopak' ? 'indopak' : 'madina';

/**
 * An āya as the pack writes it, in plain ink: this is for checking one's memory, the muṣḥaf
 * shows the rules. The āya-end marker is the print's (IndoPak) or the app's (ʿUthmānī).
 */
function AyaText({ aya, script }: { aya: PackAya; script: MushafPack['script'] }) {
  return (
    <p className="quran" lang="ar" dir="rtl" data-script={fontOf(script)}>
      {aya.words.map((word, i) => (
        <span key={i}>
          {word.t}
          {word.a && (
            <span className={script === 'indopak' ? 'aya-end' : 'pause-mark'}>
              {word.a.replace(/\u202E/g, '')}
            </span>
          )}{' '}
        </span>
      ))}
      {script === 'uthmani' && (
        <span className="aya-end">
          {'\u06DD'}
          {aya.aya.toLocaleString('ar-EG')}
        </span>
      )}
    </p>
  );
}
