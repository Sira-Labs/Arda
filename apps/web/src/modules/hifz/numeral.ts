import type { Language } from '@/i18n/languages';

/** A number as the interface writes it: Arabic-Indic digits in Arabic, as in the catalogs. */
export const numeral = (value: number, language: Language): string =>
  value.toLocaleString(language === 'ar' ? 'ar-EG' : language);
