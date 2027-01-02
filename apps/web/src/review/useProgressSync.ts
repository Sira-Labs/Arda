/**
 * Keeps the review deck in step with the account (ADR-0022). Signed out, the deck stays on the
 * device. Signed in, the device sends its deck and merges the account's answer into it: after
 * sign-in, a few seconds after a change (one request per game, not per answer), when the
 * device comes back online and when the app is shown again. Both sides merge per card by time,
 * so a lost answer or a retry never loses progress, and no outbox is needed.
 *
 * The store remembers whose deck it holds (`claim`). A guest's deck joins the first account that
 * signs in; another account's deck is dropped, not merged, so progress never moves between
 * people, also not through a second tab still showing the previous account (`owns`).
 */
import { useEffect, useRef } from 'react';
import type { AuthClient, ProgressPayload } from '@/services/auth';
import { logger } from '@/services/logger';
import type { Review } from './ReviewProvider';
import {
  emptyState,
  parseState,
  sameDeck,
  unsentEvents,
  type ReviewState,
} from './store';

const log = logger.child('progress-sync');

/** How long after a change the deck is sent: the rest of a game's answers go along. */
export const SYNC_DELAY_MS = 3000;

/** Events one request carries at most (the API's limit); the rest go in the next one. */
export const EVENTS_PER_REQUEST = 500;

const byId = (items: unknown[] | undefined) =>
  Object.fromEntries((items ?? []).map((item) => [(item as { id?: unknown })?.id, item]));

/**
 * The account's deck and the new part of its log from the answer, damaged entries dropped like
 * a stored deck's.
 */
function fromPayload(payload: ProgressPayload): ReviewState | undefined {
  if (
    !Array.isArray(payload?.cards) ||
    (payload.events && !Array.isArray(payload.events))
  ) {
    return undefined;
  }
  const state = parseState({
    cards: byId(payload.cards),
    bestTimes: payload.bestTimes,
    activity: byId(payload.events),
    notes: byId(payload.notes),
    passages: byId(payload.passages),
    places: Object.fromEntries(
      (Array.isArray(payload.places) ? payload.places : []).map((place) => [
        (place as { script?: unknown })?.script,
        place,
      ])
    ),
  });
  if (!state) return undefined;
  // The cursor follows every event received, also one this version cannot read (a newer kind):
  // it is skipped, not asked for again and again.
  const seqs = (payload.events ?? [])
    .map((event) => (event as { seq?: unknown })?.seq)
    .filter((seq): seq is number => Number.isSafeInteger(seq) && (seq as number) > 0);
  if (seqs.length > 0) state.cursor = Math.max(...seqs);
  return state;
}

export function useProgressSync(
  client: AuthClient,
  review: Pick<Review, 'deck' | 'receive' | 'claim' | 'owns'>,
  userId: string | null
) {
  // The latest deck and receiver, read by the timers without restarting them.
  // Set after each render and before the effects below, which are the first to read it.
  const latest = useRef(review);
  useEffect(() => {
    latest.current = review;
  });
  // What the account held after the last sync: an equal deck is not sent again.
  const synced = useRef<ReviewState | null>(null);
  // Sends the deck after a short pause; set while an account is signed in.
  const schedule = useRef<(() => void) | null>(null);

  useEffect(() => {
    synced.current = null;
    if (!userId) return;
    // Whose deck: another account's is dropped before anything is sent. Until the deck that
    // replaces it has arrived here, the one at hand is still the other account's: it is
    // remembered, and no request is built from it, however many go out meanwhile.
    const before = latest.current.deck;
    let others: ReviewState | null = latest.current.claim(userId) ? before : null;
    if (others)
      log.info("another account signed in: the previous account's deck was dropped");

    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let running: Promise<void> | null = null;
    let again = false;
    // The highest sequence number received and the events the account confirmed, ahead of
    // the deck until it has rendered: the next request never repeats them.
    let seen = 0;
    const confirmed = new Set<string>();

    const syncOnce = async () => {
      // Another tab signed a different account in: this tab's deck and session are stale.
      if (!latest.current.owns(userId)) {
        log.info('progress sync skipped: the deck belongs to another account now');
        return;
      }
      if (latest.current.deck !== others) others = null;
      const deck = others ? emptyState() : latest.current.deck;
      const waiting = unsentEvents(deck).filter((event) => !confirmed.has(event.id));
      const payload: ProgressPayload = {
        cards: Object.values(deck.cards),
        bestTimes: deck.bestTimes,
        places: Object.entries(deck.places ?? {}).map(([script, place]) => ({
          script,
          ...place,
        })),
        notes: Object.values(deck.notes ?? {}),
        passages: Object.values(deck.passages ?? {}),
        events: waiting.slice(0, EVENTS_PER_REQUEST),
        since: Math.max(deck.cursor ?? 0, seen),
      };
      const result = await client.syncProgress(payload, userId);
      if (stopped) return;
      if (!result.ok) {
        // Offline waits for the `online` event; anything else is tried at the next change.
        if (result.code === 'other_account') {
          // Another tab signed someone else in; that tab's account gets its own deck.
          log.info('progress sync refused: the session belongs to another account now');
        } else if (result.code !== 'offline') {
          log.warn('progress sync failed', { status: result.status, code: result.code });
        }
        return;
      }
      const incoming = fromPayload(result.value);
      if (!incoming) {
        log.warn('progress sync: unknown answer');
        return;
      }
      synced.current = incoming;
      seen = Math.max(seen, incoming.cursor ?? 0);
      for (const id of Object.keys(incoming.activity ?? {})) confirmed.add(id);
      latest.current.receive(incoming, userId);
      if (result.value.more && (incoming.cursor ?? 0) <= (payload.since ?? 0)) {
        // A page that does not move on would be asked for forever.
        log.warn('progress sync: the log did not advance', { since: payload.since });
        return;
      }
      // Another page of the log, or events left over for the next request: go on at once.
      if (result.value.more || waiting.length > EVENTS_PER_REQUEST) again = true;
    };

    const sync = () => {
      clearTimeout(timer);
      timer = undefined;
      // One request at a time; a change meanwhile is sent right after it.
      if (running) {
        again = true;
        return;
      }
      running = syncOnce().finally(() => {
        running = null;
        if (again && !stopped) {
          again = false;
          sync();
        }
      });
    };

    const onVisibility = () => {
      // Shown again: fetch what other devices did. Hidden: send what waits, the app may close.
      if (document.visibilityState === 'visible' || timer !== undefined) sync();
    };
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', onVisibility);
    schedule.current = () => {
      clearTimeout(timer);
      timer = setTimeout(sync, SYNC_DELAY_MS);
    };
    sync();
    return () => {
      stopped = true;
      clearTimeout(timer);
      schedule.current = null;
      window.removeEventListener('online', sync);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [client, userId]);

  // A change to the deck (an answer, a best time) is sent after a short pause.
  const deck = review.deck;
  const seen = useRef(deck);
  useEffect(() => {
    if (deck === seen.current) return;
    seen.current = deck;
    // The account's own answer coming back is no change to send; a new event always is.
    if (
      synced.current &&
      sameDeck(deck, synced.current) &&
      unsentEvents(deck).length === 0
    ) {
      return;
    }
    schedule.current?.();
  }, [deck]);
}
