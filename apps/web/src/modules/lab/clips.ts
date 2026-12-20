import type { MeasuredClips } from './useWordPlayer';
import { LAB_PAIRS, LAB_WORDS } from './words';

/** The lab's words by key, with where each really sounds. */
export const LAB_CLIPS: MeasuredClips = new Map(
  [...LAB_WORDS, ...LAB_PAIRS.flatMap((pair) => pair.words)].map((w) => [w.key, w.clip])
);
