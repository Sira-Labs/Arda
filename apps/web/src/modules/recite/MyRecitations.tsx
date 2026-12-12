import { useCallback, useEffect, useRef, useState } from 'react';
import { errorMessage, useI18n } from '@/i18n/I18nProvider';
import { formatMoment } from '@/modules/assignments/format';
import type { ApiResult } from '@/services/api/request';
import type { OwnRecitation } from '@/services/auth';
import { useSession } from '@/state/session';
import { useOutboxWaiting } from './outbox';
import { RecitedWords } from './RecitedWords';
import { TeacherNote } from './TeacherNote';

type Failure = Extract<ApiResult<unknown>, { ok: false }>;

/** How many recitations Today lists. */
const SHOWN = 5;

/**
 * "Deine Rezitationen" on Today (spec F7): what the student sent, whether the sheikh has
 * answered and what he said, in writing or aloud, to hear again or delete; and how many takes still wait for a
 * connection. Nothing is shown before the first recitation.
 */
export function MyRecitations() {
  const { m, language } = useI18n();
  const { me, client } = useSession();
  const waiting = useOutboxWaiting();
  // What was loaded, and for whom: another account never sees it.
  const [held, setHeld] = useState<{
    owner: string;
    list: OwnRecitation[] | null;
    failure: Failure | null;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const owner = me?.id ?? null;

  // Only the latest request may set the list: one asked for earlier (the first load, while
  // a stale remark already asks for a fresh list) must not put older answers back.
  const requests = useRef({ latest: 0 });

  /** Asks for the list; `null` when a later request has been made meanwhile. */
  const ask = useCallback(async () => {
    const request = ++requests.current.latest;
    const result = await client.myRecitations();
    return request === requests.current.latest ? result : null;
  }, [client]);
  type Answer = NonNullable<Awaited<ReturnType<typeof ask>>>;
  const take = useCallback((owner: string, result: Answer) => {
    setHeld((before) =>
      result.ok
        ? { owner, list: result.value.recordings, failure: null }
        : { owner, list: before?.owner === owner ? before.list : null, failure: result }
    );
  }, []);
  // Who is signed in now, for answers that arrive later: asked for by one account, they are
  // not kept once another has signed in (the request went out with that one's session).
  const signedIn = useRef(owner);
  useEffect(() => {
    signedIn.current = owner;
  }, [owner]);
  const load = useCallback(async () => {
    if (!owner || signedIn.current !== owner) return;
    const result = await ask();
    if (result && signedIn.current === owner) take(owner, result);
  }, [owner, ask, take]);

  useEffect(() => {
    if (!owner) return;
    void ask().then((result) => {
      if (result) take(owner, result);
    });
    // Also when the profile was read again, and when a sent outbox take shows up here.
  }, [owner, me, ask, take, waiting]);

  const remove = async (id: string) => {
    setBusy(true);
    try {
      const result = await client.deleteRecitation(id);
      // An answer that arrives after someone else signed in is not theirs to see.
      setHeld((before) =>
        before?.owner !== owner
          ? before
          : result.ok
            ? { ...before, list: before.list?.filter((r) => r.id !== id) ?? null }
            : { ...before, failure: result }
      );
    } finally {
      setBusy(false);
    }
  };

  // Signed out, or signed in as someone else since: nothing of it is shown.
  const mine = owner && held?.owner === owner ? held : null;
  const list = mine?.list ?? null;
  const failure = mine?.failure ?? null;
  if (!me || (!list?.length && waiting === 0 && !failure)) return null;
  return (
    <section className="card stack" aria-labelledby="my-recitations">
      <h2 className="h-small" id="my-recitations">
        {m.recite.mine}
      </h2>
      {waiting > 0 && (
        <p className="muted" role="status">
          {m.recite.pending(waiting)}
        </p>
      )}
      {failure && <p role="alert">{errorMessage(m, failure)}</p>}
      <ul className="stack" style={{ margin: 0, padding: 0, listStyle: 'none', gap: 16 }}>
        {(list ?? []).slice(0, SHOWN).map((r) => {
          const { sura, from, to } = r.range;
          return (
            <li key={r.id} className="stack recording-row" style={{ gap: 6 }}>
              <span className="row" style={{ justifyContent: 'space-between', gap: 8 }}>
                <strong>{m.recite.range(sura, from, to)}</strong>
                {r.review ? (
                  <span className="chip" data-verdict={r.review.verdict}>
                    {m.recite.verdicts[r.review.verdict]}
                  </span>
                ) : (
                  <span className="muted">{m.recite.waiting}</span>
                )}
              </span>
              <span className="muted">
                {formatMoment(r.createdAt, language)} · {r.halaqaName}
              </span>
              {r.review &&
                (r.review.remark ||
                  r.review.note ||
                  r.review.marks.length > 0 ||
                  r.review.voiceNote) && (
                  <div className="stack recitation-answer" style={{ gap: 4 }}>
                    <span className="muted">{m.recite.from(r.review.reviewerName)}</span>
                    {r.review.remark && <span>{m.remarks[r.review.remark]}</span>}
                    {/* The sheikh's own words, translated when he wrote another language. */}
                    {r.review.note && (
                      <TeacherNote
                        recordingId={r.id}
                        note={r.review.note}
                        noteLanguage={r.review.noteLanguage ?? null}
                        reviewedAt={r.review.reviewedAt}
                        onStale={load}
                      />
                    )}
                    {r.review.marks.length > 0 && (
                      <>
                        <span>{m.recite.marksCount(r.review.marks.length)}</span>
                        <RecitedWords range={r.range} marks={r.review.marks} />
                      </>
                    )}
                    {r.review.voiceNote && (
                      <>
                        <span>{m.recite.voiceFrom(r.review.reviewerName)}</span>
                        <audio
                          key={r.review.reviewedAt}
                          controls
                          preload="none"
                          src={client.ownVoiceNote(r.id)}
                          aria-label={m.recite.voiceFrom(r.review.reviewerName)}
                        />
                      </>
                    )}
                  </div>
                )}
              <audio
                controls
                preload="none"
                src={client.ownRecitationAudio(r.id)}
                aria-label={m.recite.range(sura, from, to)}
              />
              <button
                className="btn btn-quiet"
                type="button"
                style={{ alignSelf: 'flex-start' }}
                disabled={busy}
                onClick={() => void remove(r.id)}
              >
                {m.recite.delete}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
