import { isActivityEvent, type ActivityEvent } from '@arda/engagement';
import { PAGE_LAYOUTS, isAyaRange, isPageRun, type PageLayout } from '@arda/quran';
import { logger } from '@/services/logger';
import { isMemorised, type Memorised } from '@/hifz/schedule';
import { BOXES, type ReviewCard } from './leitner';

const log = logger.child('review');

/** An activity event on the device; `seq` once the account has stored it (ADR-0023). */
export type LoggedEvent = ActivityEvent & { seq?: number };

/** The muṣḥaf scripts a reading place is kept for (ADR-0017). */
export const READING_SCRIPTS = ['indopak', 'uthmani'] as const;
export type ReadingScript = (typeof READING_SCRIPTS)[number];

/** Where someone last read in a script: the page as it prints them, and when. */
export interface ReadingPlace {
  page: number;
  /** Epoch milliseconds; the later one wins. */
  at: number;
}

/** What a study note is about: something to learn, to revise, or something that was hard. */
export const NOTE_KINDS = ['learn', 'review', 'difficulty'] as const;
export type NoteKind = (typeof NOTE_KINDS)[number];

/** The longest note: a plan or a difficulty, not a diary. */
export const NOTE_MAX_LENGTH = 500;

/**
 * A note in "Mein Lernplan" (ADR-0022 update 2026-10-10), only ever its writer's. A deleted
 * note stays as a tombstone without its text, so an older device cannot bring it back.
 */
export interface StudyNote {
  id: string;
  kind: NoteKind;
  text: string;
  /** Āyāt of one sūra it is about, if any. */
  range: { sura: number; from: number; to: number } | null;
  /** Or pages of a printed muṣḥaf. */
  pages: { layout: PageLayout; from: number; to: number } | null;
  done: boolean;
  deleted: boolean;
  /** Epoch milliseconds. */
  createdAt: number;
  /** Epoch milliseconds; the later one wins. */
  updatedAt: number;
}

/**
 * The review deck and the best times of the timed games (ADR-0021), and the activity log that
 * XP and the streak come from (ADR-0023). A deck saved before the log existed has neither
 * `activity` nor `cursor`.
 */
export interface ReviewState {
  cards: Record<string, ReviewCard>;
  /** Best time per game in milliseconds. */
  bestTimes: Record<string, number>;
  /** Events by id; they are only ever added. */
  activity?: Record<string, LoggedEvent>;
  /** The highest sequence number the account has sent this device. */
  cursor?: number;
  /** The page last read per muṣḥaf script ("Weiterlesen", ADR-0022 update 2026-10-07). */
  places?: Partial<Record<ReadingScript, ReadingPlace>>;
  /** The student's own study notes by id, deleted ones as tombstones ("Mein Lernplan"). */
  notes?: Record<string, StudyNote>;
  /** What the student knows by heart, by passage id (ADR-0028), removed ones included. */
  passages?: Record<string, Memorised>;
}

/** Where the deck lives on the device; `useProgressSync` keeps it in step with the account. */
export interface ReviewStore {
  load(): ReviewState;
  /** Saves the deck and returns what is stored now: it may hold changes made elsewhere. */
  save(state: ReviewState): ReviewState;
  /** Stores exactly `state`, dropping what was there (another account's deck, ADR-0022). */
  replace(state: ReviewState): ReviewState;
  /** Whose deck the device holds now; `null` for a guest's (ADR-0022). */
  owner(): string | null;
  /**
   * Binds the deck to the account signing in. A guest's deck joins it; another account's deck
   * is replaced by an empty one (`replaced`), never merged.
   */
  claim(userId: string): { state: ReviewState; replaced: boolean };
  /**
   * Calls `listener` when the deck changes elsewhere (another tab); `replaced` when it changed
   * hands there, so this tab drops its copy instead of merging it. Returns the unsubscribe.
   */
  subscribe?(listener: (state: ReviewState, replaced: boolean) => void): () => void;
}

export const emptyState = (): ReviewState => ({ cards: {}, bestTimes: {} });

/**
 * Two decks as one (ADR-0021: last write wins per card): for each card the more recently
 * updated one, for each game the better time. Used when another tab has saved meanwhile.
 */
export function mergeStates(a: ReviewState, b: ReviewState): ReviewState {
  const cards = { ...a.cards };
  for (const [id, card] of Object.entries(b.cards)) {
    const other = cards[id];
    if (!other || card.updatedAt >= other.updatedAt) cards[id] = card;
  }
  const bestTimes = { ...a.bestTimes };
  for (const [game, ms] of Object.entries(b.bestTimes)) {
    const other = bestTimes[game];
    if (other === undefined || ms < other) bestTimes[game] = ms;
  }
  const merged: ReviewState = { cards, bestTimes };
  if (a.activity || b.activity) {
    // The union of both logs; an event the account has numbered beats the device's copy.
    const activity = { ...a.activity };
    for (const [id, event] of Object.entries(b.activity ?? {})) {
      const other = activity[id];
      if (!other || (event.seq !== undefined && other.seq === undefined))
        activity[id] = event;
    }
    merged.activity = activity;
  }
  if (a.cursor !== undefined || b.cursor !== undefined) {
    merged.cursor = Math.max(a.cursor ?? 0, b.cursor ?? 0);
  }
  if (a.places || b.places) {
    const places = { ...a.places };
    for (const script of READING_SCRIPTS) {
      const place = b.places?.[script];
      const other = places[script];
      if (place && (!other || place.at >= other.at)) places[script] = place;
    }
    merged.places = places;
  }
  if (a.notes || b.notes) {
    const notes = { ...a.notes };
    for (const [id, note] of Object.entries(b.notes ?? {})) {
      const other = notes[id];
      if (!other || note.updatedAt >= other.updatedAt) notes[id] = note;
    }
    merged.notes = notes;
  }
  if (a.passages || b.passages) {
    const passages = { ...a.passages };
    for (const [id, passage] of Object.entries(b.passages ?? {})) {
      const other = passages[id];
      if (!other || passage.updatedAt >= other.updatedAt) passages[id] = passage;
    }
    merged.passages = passages;
  }
  return merged;
}

/** Events the account has not confirmed yet, oldest first. */
export function unsentEvents(state: ReviewState): ActivityEvent[] {
  return Object.values(state.activity ?? {})
    .filter((event) => event.seq === undefined)
    .sort((a, b) => a.at - b.at)
    .map(({ seq: _seq, ...event }) => event);
}

/** Do both hold the same activity log, numbered alike, and the same cursor? */
function sameActivity(a: ReviewState, b: ReviewState): boolean {
  const x = a.activity ?? {};
  const y = b.activity ?? {};
  const ids = Object.keys(x);
  return (
    (a.cursor ?? 0) === (b.cursor ?? 0) &&
    ids.length === Object.keys(y).length &&
    ids.every((id) => y[id] !== undefined && y[id]!.seq === x[id]!.seq)
  );
}

/** Both decks and both logs alike: nothing to save. */
export function sameState(a: ReviewState, b: ReviewState): boolean {
  return sameDeck(a, b) && sameActivity(a, b);
}

/** Do both decks hold the same cards in the same boxes and the same times? */
export function sameDeck(a: ReviewState, b: ReviewState): boolean {
  const ids = Object.keys(a.cards);
  const games = Object.keys(a.bestTimes);
  if (ids.length !== Object.keys(b.cards).length) return false;
  if (games.length !== Object.keys(b.bestTimes).length) return false;
  return (
    ids.every((id) => {
      const x = a.cards[id]!;
      const y = b.cards[id];
      return (
        y !== undefined &&
        x.updatedAt === y.updatedAt &&
        x.box === y.box &&
        x.due === y.due &&
        x.lapses === y.lapses
      );
    }) &&
    games.every((game) => a.bestTimes[game] === b.bestTimes[game]) &&
    sameVersions(a.notes ?? {}, b.notes ?? {}) &&
    sameVersions(a.passages ?? {}, b.passages ?? {}) &&
    READING_SCRIPTS.every(
      (script) =>
        a.places?.[script]?.page === b.places?.[script]?.page &&
        a.places?.[script]?.at === b.places?.[script]?.at
    )
  );
}

/** The same notes or passages in the same versions. */
function sameVersions(
  a: Record<string, { updatedAt: number }>,
  b: Record<string, { updatedAt: number }>
): boolean {
  const ids = Object.keys(a);
  return (
    ids.length === Object.keys(b).length &&
    ids.every((id) => b[id] !== undefined && b[id]!.updatedAt === a[id]!.updatedAt)
  );
}

/** In memory: for tests, and the fallback when the browser blocks storage. */
export class MemoryReviewStore implements ReviewStore {
  private state: ReviewState;
  constructor(
    initial: ReviewState = emptyState(),
    private ownerId: string | null = null
  ) {
    this.state = structuredClone(initial);
  }
  load(): ReviewState {
    return structuredClone(this.state);
  }
  save(state: ReviewState): ReviewState {
    this.state = structuredClone(state);
    return this.load();
  }
  replace(state: ReviewState): ReviewState {
    return this.save(state);
  }
  owner(): string | null {
    return this.ownerId;
  }
  claim(userId: string): { state: ReviewState; replaced: boolean } {
    const replaced = this.ownerId !== null && this.ownerId !== userId;
    this.ownerId = userId;
    return { state: replaced ? this.replace(emptyState()) : this.load(), replaced };
  }
}

export const STORAGE_KEY = 'arda.review.v1';
/** Whose deck `STORAGE_KEY` holds (ADR-0022); missing for a guest's. */
export const OWNER_KEY = 'arda.review.owner';

export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

const CARD_KINDS: ReadonlySet<unknown> = new Set([
  'which-rule',
  'sort-letter',
  'qalqala-letter',
  'madd-length',
  'weight',
  'stop',
  'start',
  'sign',
  'riwaya-change',
  'riwaya-hear',
]);
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function isCard(id: string, value: unknown): value is ReviewCard {
  if (!isRecord(value)) return false;
  return (
    value.id === id &&
    CARD_KINDS.has(value.kind) &&
    typeof value.prompt === 'string' &&
    typeof value.answer === 'string' &&
    Number.isInteger(value.box) &&
    (value.box as number) >= 1 &&
    (value.box as number) <= BOXES &&
    Number.isFinite(value.due) &&
    Number.isInteger(value.lapses) &&
    (value.lapses as number) >= 0 &&
    Number.isFinite(value.updatedAt)
  );
}

/**
 * The deck from a stored document, or `undefined` for a foreign one. Damaged entries (an
 * edited or half-written document) are dropped one by one, so one bad card never costs the
 * whole deck or breaks the app.
 */
export function parseState(value: unknown): ReviewState | undefined {
  if (!isRecord(value) || !isRecord(value.cards) || !isRecord(value.bestTimes))
    return undefined;
  const cards = Object.fromEntries(
    Object.entries(value.cards).filter(([id, card]) => isCard(id, card))
  ) as Record<string, ReviewCard>;
  const bestTimes = Object.fromEntries(
    Object.entries(value.bestTimes).filter(
      ([, ms]) => typeof ms === 'number' && Number.isFinite(ms) && ms > 0
    )
  ) as Record<string, number>;
  const state: ReviewState = { cards, bestTimes };
  let dropped =
    Object.keys(value.cards).length -
    Object.keys(cards).length +
    Object.keys(value.bestTimes).length -
    Object.keys(bestTimes).length;
  let activityDropped = 0;
  if (isRecord(value.activity)) {
    const entries = Object.entries(value.activity);
    state.activity = Object.fromEntries(
      entries.filter(([id, event]) => isLogged(id, event))
    ) as Record<string, LoggedEvent>;
    activityDropped = entries.length - Object.keys(state.activity).length;
    dropped += activityDropped;
  }
  if (isRecord(value.places)) {
    const places: Partial<Record<ReadingScript, ReadingPlace>> = {};
    for (const script of READING_SCRIPTS) {
      const place = value.places[script];
      if (isPlace(place)) places[script] = { page: place.page, at: place.at };
      else if (place !== undefined) dropped += 1;
    }
    state.places = places;
  }
  if (isRecord(value.notes)) {
    const entries = Object.entries(value.notes);
    state.notes = Object.fromEntries(
      entries.filter(([id, note]) => isNote(id, note))
    ) as Record<string, StudyNote>;
    dropped += entries.length - Object.keys(state.notes).length;
  }
  if (isRecord(value.passages)) {
    const entries = Object.entries(value.passages);
    state.passages = Object.fromEntries(
      entries.filter(([id, passage]) => isMemorised(id, passage))
    ) as Record<string, Memorised>;
    dropped += entries.length - Object.keys(state.passages).length;
  }
  if (Number.isSafeInteger(value.cursor) && (value.cursor as number) >= 0) {
    // A dropped event may lie behind the cursor: start over, the account sends it again.
    state.cursor = activityDropped > 0 ? 0 : (value.cursor as number);
  }
  if (dropped > 0) log.warn('review deck: damaged entries dropped', { dropped });
  return state;
}

function isPlace(value: unknown): value is ReadingPlace {
  return (
    isRecord(value) &&
    Number.isInteger(value.page) &&
    (value.page as number) >= 1 &&
    (value.page as number) <= 1000 &&
    Number.isSafeInteger(value.at) &&
    (value.at as number) >= 0
  );
}

const NOTE_KIND_SET: ReadonlySet<unknown> = new Set(NOTE_KINDS);
const LAYOUTS: ReadonlySet<unknown> = new Set(PAGE_LAYOUTS);
const isTime = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;

function isNote(id: string, value: unknown): value is StudyNote {
  if (!isRecord(value) || value.id !== id || !NOTE_KIND_SET.has(value.kind)) return false;
  const { range, pages } = value;
  const rangeOk =
    range === null ||
    (isRecord(range) && isAyaRange(range as { sura: number; from: number; to: number }));
  const pagesOk =
    pages === null ||
    (isRecord(pages) &&
      LAYOUTS.has(pages.layout) &&
      isPageRun(pages as { layout: PageLayout; from: number; to: number }));
  return (
    typeof value.text === 'string' &&
    value.text.length <= NOTE_MAX_LENGTH &&
    rangeOk &&
    pagesOk &&
    typeof value.done === 'boolean' &&
    typeof value.deleted === 'boolean' &&
    isTime(value.createdAt) &&
    isTime(value.updatedAt)
  );
}

function isLogged(id: string, value: unknown): value is LoggedEvent {
  if (!isActivityEvent(value) || value.id !== id) return false;
  const seq = (value as LoggedEvent).seq;
  return seq === undefined || (Number.isSafeInteger(seq) && seq > 0);
}

/**
 * One versioned JSON document in localStorage. A missing, unreadable or foreign document
 * starts an empty deck; blocked or full storage keeps the deck in memory for the session.
 */
export class LocalReviewStore implements ReviewStore {
  /** Always the latest deck saved through this store, whether storage took it or not. */
  private readonly memory = new MemoryReviewStore();
  /** Set while the last write failed: the memory copy is newer than what storage holds. */
  private memoryIsNewer = false;
  /** The owner when storage is blocked. */
  private memoryOwner: string | null = null;
  /**
   * The owner of the deck this tab holds. When another tab hands the deck to a different
   * account, this tab's copy is stale and must never be merged back (ADR-0022).
   */
  private known: string | null | undefined;

  /** `storage` is injected in tests; the browser's is looked up on use (see `backend`). */
  constructor(private readonly storage?: KeyValueStorage) {}

  /** Resolved lazily: in a browser that blocks storage, even reading `localStorage` throws. */
  private backend(): KeyValueStorage {
    return this.storage ?? window.localStorage;
  }

  load(): ReviewState {
    this.known = this.owner();
    if (this.memoryIsNewer) return this.memory.load();
    return this.readStored() ?? this.memory.load();
  }

  owner(): string | null {
    try {
      return this.backend().getItem(OWNER_KEY) ?? null;
    } catch (error) {
      log.debug('review storage unavailable', { name: (error as Error).name });
      return this.memoryOwner;
    }
  }

  claim(userId: string): { state: ReviewState; replaced: boolean } {
    const previous = this.owner();
    this.memoryOwner = userId;
    try {
      this.backend().setItem(OWNER_KEY, userId);
    } catch (error) {
      log.debug('review storage unavailable', { name: (error as Error).name });
    }
    this.known = userId;
    const replaced = previous !== null && previous !== userId;
    return { state: replaced ? this.replace(emptyState()) : this.load(), replaced };
  }

  /** Another tab gave the deck to a different account since this tab last read it. */
  private changedHands(): boolean {
    const current = this.owner();
    const changed = this.known != null && current !== this.known;
    this.known = current;
    return changed;
  }

  /** The stored deck; empty for a missing or foreign document, `undefined` if unreadable. */
  private readStored(): ReviewState | undefined {
    try {
      const raw = this.backend().getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      const parsed = parseState(JSON.parse(raw));
      if (parsed) return parsed;
      log.warn('review deck ignored: unknown shape');
      return emptyState();
    } catch (error) {
      if (error instanceof SyntaxError) {
        log.warn('review deck ignored: not JSON');
        return emptyState();
      }
      log.debug('review storage unavailable', { name: (error as Error).name });
      return undefined;
    }
  }

  save(state: ReviewState): ReviewState {
    if (this.changedHands()) {
      // This tab's deck is the previous account's: keep the stored one, drop this copy.
      log.info('review deck changed hands in another tab; this copy is dropped');
      return this.load();
    }
    // Another tab may have saved since this one loaded: merge instead of overwriting it.
    const stored = this.memoryIsNewer ? undefined : this.readStored();
    return this.write(mergeStates(stored ?? this.memory.load(), state));
  }

  replace(state: ReviewState): ReviewState {
    return this.write(state);
  }

  private write(state: ReviewState): ReviewState {
    this.memory.save(state);
    try {
      this.backend().setItem(STORAGE_KEY, JSON.stringify(state));
      this.memoryIsNewer = false;
    } catch (error) {
      // Quota or blocked storage: keep practising, the deck lives for this session.
      log.debug('review storage unavailable', { name: (error as Error).name });
      this.memoryIsNewer = true;
    }
    return this.memory.load();
  }

  subscribe(listener: (state: ReviewState, replaced: boolean) => void): () => void {
    // `storage` events fire in the other tabs of this origin, never in the writing one.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== OWNER_KEY && event.key !== null)
        return;
      const replaced = this.changedHands();
      listener(this.load(), replaced);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }
}
