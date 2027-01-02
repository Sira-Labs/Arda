/**
 * Revising what is known by heart (ADR-0028). Pure functions; clock and time zone are passed in.
 *
 * Each passage stands in one of five boxes, as review cards do (ADR-0021), but with shorter
 * waits: nothing rests longer than two weeks, because what is not recited is forgotten. A day's
 * portion has a ceiling in pages. What does not fit waits and moves up, so days that were
 * missed never add up to a portion nobody can manage.
 *
 * The rating is the student's own. It decides when a passage comes back and nothing else; how
 * well it is recited is the sheikh's to say.
 */
import { addDays, dayKey } from '@arda/engagement';
import { isAyaRange, passageId, passageSize, type Passage } from '@arda/quran';

export const BOXES = 5;
/** Days until a passage in box n (index n - 1) comes back. */
export const INTERVAL_DAYS = [1, 2, 4, 7, 14] as const;
/** Where a passage starts: known by heart, but not tried here yet. */
const START_BOX = 3;

/** How it went: without help, with hesitation or help, or not from memory. */
export const RATINGS = ['firm', 'shaky', 'lost'] as const;
export type Rating = (typeof RATINGS)[number];

export interface Memorised extends Passage {
  /** 1 (weak) to 5 (firm). */
  box: number;
  /** Epoch milliseconds of the last recital from memory; 0: none yet. */
  last: number;
  /**
   * `box` and `last` as they stood before the day of `last`. The day's portion is worked out
   * from these, so it stays the same while it is being recited, on every device.
   */
  morning: { box: number; last: number };
  /** The āyāt where the student got stuck the last time. */
  stuck: number[];
  /** No longer kept; stays as a tombstone so an older device cannot bring it back. */
  removed: boolean;
  /** Epoch milliseconds: when it was marked as known by heart. */
  addedAt: number;
  /** Epoch milliseconds; the later version wins. */
  updatedAt: number;
}

export function memorise(passage: Passage, now: number): Memorised {
  const { id, sura, from, to } = passage;
  const box = START_BOX;
  const morning = { box, last: 0 };
  return {
    id,
    sura,
    from,
    to,
    box,
    last: 0,
    morning,
    stuck: [],
    removed: false,
    addedAt: now,
    updatedAt: now,
  };
}

const moved = (box: number, rating: Rating): number =>
  rating === 'firm'
    ? Math.min(BOXES, box + 1)
    : rating === 'shaky'
      ? Math.max(1, box - 1)
      : 1;

/**
 * The passage after a recital. A second one on the same day is rated against how the day began
 * and can only lower it: repeating a passage until it works does not make it firm.
 */
export function rate(
  passage: Memorised,
  rating: Rating,
  stuck: readonly number[],
  now: number,
  timeZone: string
): Memorised {
  const again =
    passage.last > 0 && dayKey(passage.last, timeZone) === dayKey(now, timeZone);
  const morning = again ? passage.morning : { box: passage.box, last: passage.last };
  const box = moved(morning.box, rating);
  const inPassage = stuck.filter((aya) => aya >= passage.from && aya <= passage.to);
  return {
    ...passage,
    box: again ? Math.min(passage.box, box) : box,
    last: now,
    morning,
    stuck: [...new Set(inPassage)].sort((a, b) => a - b),
    updatedAt: Math.max(now, passage.updatedAt + 1),
  };
}

const DAY = 24 * 60 * 60 * 1000;
const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** The pages a day can have at most; `auto` picks one from how much is known. */
export const DAILY_PAGES = ['auto', '1', '2', '3', '5', '10', '20'] as const;
export type DailyPages = (typeof DAILY_PAGES)[number];
/** What `auto` aims for: everything once in this many days. */
const AUTO_ROUND_DAYS = 10;

const sizeOf = (passages: readonly Memorised[]): number =>
  passages.reduce((sum, p) => sum + passageSize(p), 0);

export function pagesPerDay(passages: readonly Memorised[], choice: DailyPages): number {
  if (choice !== 'auto') return Number(choice);
  const steps = DAILY_PAGES.slice(1).map(Number);
  const needed = sizeOf(passages) / AUTO_ROUND_DAYS;
  return steps.find((pages) => pages >= needed) ?? steps.at(-1)!;
}

export interface Portion {
  /** Today's passages in the order of the muṣḥaf, those already recited included. */
  passages: Memorised[];
  /** Of these, the ones still to recite. */
  open: Memorised[];
  /** Pages of today's portion, rounded to halves, at least a half. */
  pages: number;
  /** Everything known by heart comes round in about this many days. */
  roundDays: number;
}

/** Sizes are sums of fractions: a full page must not fail to fit by a rounding error. */
const ROUNDING = 1e-9;

/** A passage that is due, with its share of a page and how pressing it is. */
interface Due {
  passage: Memorised;
  size: number;
  weak: boolean;
  /** Days waited over the days of its interval: 1 when it has just fallen due. */
  urgency: number;
}

/**
 * Today's portion, never more than the day's pages: first the most urgent passage; then the
 * weak ones (box 1), up to half of the day while anything else is due, so that they come back
 * soon without pushing out the rest; then the others, the most urgent first. What does not fit
 * waits and moves up.
 */
export function portionOf(
  known: readonly Memorised[],
  choice: DailyPages,
  now: number,
  timeZone: string
): Portion {
  const today = dayKey(now, timeZone);
  const isToday = (at: number) => at > 0 && dayKey(at, timeZone) === today;
  const limit = pagesPerDay(known, choice);

  const due = known.flatMap((passage): Due[] => {
    // As the day began, so the portion does not change while it is recited.
    const { box, last } = isToday(passage.last) ? passage.morning : passage;
    const interval = INTERVAL_DAYS[box - 1]!;
    const size = passageSize(passage);
    if (last === 0) {
      // Never tried here: due at once, and the more so the longer ago it was marked.
      const waited = Math.max(0, daysBetween(dayKey(passage.addedAt, timeZone), today));
      return [{ passage, size, weak: false, urgency: (interval + waited) / interval }];
    }
    const waited = daysBetween(dayKey(last, timeZone), today);
    if (waited < interval) return [];
    return [{ passage, size, weak: box === 1, urgency: waited / interval }];
  });
  due.sort(
    (a, b) =>
      b.urgency - a.urgency ||
      a.passage.sura - b.passage.sura ||
      a.passage.from - b.passage.from
  );

  const chosen = new Set<Memorised>();
  let used = 0;
  let usedByWeak = 0;
  const fits = ({ size }: Due) => used + size <= limit + ROUNDING;
  const take = ({ passage, size, weak }: Due) => {
    chosen.add(passage);
    used += size;
    if (weak) usedByWeak += size;
  };
  const weak = due.filter((d) => d.weak);
  const others = due.filter((d) => !d.weak);
  const [hard, other] = [weak[0], others[0]];
  // The most urgent of all comes whatever its size (a passage is a page at most, and so is the
  // smallest day): what waits grows more urgent, so nothing is left out for good.
  const first = hard && (!other || hard.urgency > other.urgency) ? hard : other;
  if (first) take(first);
  const half = others.length > 0 ? limit / 2 : limit;
  for (const d of weak) {
    if (!chosen.has(d.passage) && usedByWeak + d.size <= half + ROUNDING && fits(d))
      take(d);
  }
  for (const d of others) if (!chosen.has(d.passage) && fits(d)) take(d);
  // Everything else that was due has found its place: what is left of the day is for the weak.
  if (others.every((d) => chosen.has(d.passage))) {
    for (const d of weak) if (!chosen.has(d.passage) && fits(d)) take(d);
  }
  // Recited today without being asked (added later, or once more): it counts as done too.
  for (const passage of known) if (isToday(passage.last)) chosen.add(passage);

  const passages = [...chosen].sort((a, b) => a.sura - b.sura || a.from - b.from);
  return {
    passages,
    open: passages.filter((p) => !isToday(p.last)),
    pages: Math.max(0.5, Math.round(sizeOf(passages) * 2) / 2),
    roundDays: Math.max(1, Math.ceil(sizeOf(known) / limit)),
  };
}

/** The local day a passage comes back on, for showing. */
export function dueDay(passage: Memorised, timeZone: string): string | null {
  return passage.last === 0
    ? null
    : addDays(dayKey(passage.last, timeZone), INTERVAL_DAYS[passage.box - 1]!);
}

const isBox = (value: unknown) =>
  Number.isInteger(value) && (value as number) >= 1 && (value as number) <= BOXES;
const isTime = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;

/** Whether a stored or synced entry is a passage this version can read. */
export function isMemorised(id: string, value: unknown): value is Memorised {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Partial<Memorised>;
  return (
    p.id === id &&
    isAyaRange(p as Memorised) &&
    passageId(p as Memorised) === id &&
    isBox(p.box) &&
    isTime(p.last) &&
    typeof p.morning === 'object' &&
    p.morning !== null &&
    isBox(p.morning.box) &&
    isTime(p.morning.last) &&
    Array.isArray(p.stuck) &&
    p.stuck.every((aya) => Number.isInteger(aya) && aya >= p.from! && aya <= p.to!) &&
    typeof p.removed === 'boolean' &&
    isTime(p.addedAt) &&
    isTime(p.updatedAt)
  );
}
