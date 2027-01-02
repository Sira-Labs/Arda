import { DAILY_PAGES, portionOf, type DailyPages, type Portion } from '@/hifz/schedule';
import { storedChoice } from '@/modules/mushaf/storedChoice';
import { deviceTimeZone, useReview } from '@/review/ReviewProvider';

const dailyPages = storedChoice<DailyPages>('arda.hifz.pages', 'auto', DAILY_PAGES);
/** The most pages a day this device gives, a choice of the device (ADR-0028). */
export const useDailyPages = dailyPages.use;
export const chooseDailyPages = dailyPages.choose;
export const resetDailyPagesForTests = dailyPages.resetForTests;

/** Today's portion of what is known by heart. */
export function usePortion(): Portion {
  const { passages, at } = useReview();
  return portionOf(passages, useDailyPages(), at, deviceTimeZone());
}
