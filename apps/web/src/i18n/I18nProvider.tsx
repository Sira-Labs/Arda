/**
 * The interface language (ADR-0020). Order: the signed-in person's stored language, else the
 * one chosen on this device, else the browser's, else German. Changing it updates the
 * document (`lang`, `dir`), this device, and — when signed in — the account, so mails and the
 * teacher's translated words follow.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { logger } from '@/services/logger';
import { useSession } from '@/state/session';
import {
  DEFAULT_LANGUAGE,
  directionOf,
  fromBrowser,
  isLanguage,
  type Language,
} from './languages';
import { catalogOf, loadCatalog } from './catalogs';
import type { Messages } from './messages/de';

const log = logger.child('i18n');
const STORAGE_KEY = 'arda.language';

export interface I18nState {
  language: Language;
  dir: 'ltr' | 'rtl';
  /** The catalog of the current language. */
  m: Messages;
  setLanguage(language: Language): void;
}

const I18nContext = createContext<I18nState | null>(null);

function readStored(): Language | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isLanguage(value) ? value : null;
  } catch (error) {
    log.debug('language storage unavailable', { name: (error as Error).name });
    return null;
  }
}

function store(language: Language): void {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch (error) {
    log.debug('language storage unavailable', { name: (error as Error).name });
  }
}

export function initialLanguage(): Language {
  return (
    readStored() ??
    fromBrowser(typeof navigator === 'undefined' ? [] : navigator.languages) ??
    DEFAULT_LANGUAGE
  );
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const { me, client } = useSession();
  // The language shown: the wanted one once its catalog is here (`main.tsx` fetches the
  // first before anything is drawn), German until then.
  const [language, setShown] = useState<Language>(() => {
    const wanted = initialLanguage();
    return catalogOf(wanted) ? wanted : DEFAULT_LANGUAGE;
  });
  // The latest language asked for; `null` once it could not be fetched, which leaves the
  // language as it is. Only this one is ever shown next: the catalog of an earlier choice
  // that arrives late changes nothing.
  const [wanted, setWanted] = useState<Language | null>(initialLanguage);
  // Counts the catalogs that arrived, to look again at what can be shown.
  const [, setArrived] = useState(0);

  // The account's language wins once known. Taken while rendering when the profile changes,
  // also when it is the language shown already: a choice still on its way must not arrive
  // after the account has spoken.
  const account = me ? `${me.id}\u0000${me.language ?? ''}` : null;
  const [heard, setHeard] = useState<string | null>(null);
  if (account !== heard) {
    setHeard(account);
    if (me?.language) setWanted(me.language);
  }
  if (wanted && wanted !== language && catalogOf(wanted)) setShown(wanted);

  useEffect(() => {
    if (!wanted || catalogOf(wanted)) return;
    void loadCatalog(wanted).then(
      () => setArrived((count) => count + 1),
      // A catalog that cannot be fetched leaves the language as it is (logged by the loader).
      () => setWanted((current) => (current === wanted ? null : current))
    );
  }, [wanted]);

  // The account's language is kept on this device; a first sign-in adopts this device's
  // choice.
  useEffect(() => {
    if (!me) return;
    if (me.language) {
      store(me.language);
    } else {
      // What this device chose, which may still be loading, not what is shown meanwhile.
      void client.saveLanguage(initialLanguage());
    }
    // Only when the profile changes; a local choice is saved by setLanguage below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id, me?.language]);

  // With the text, not after it: a layout effect, so no frame is painted in a new language
  // with the old direction.
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = directionOf(language);
  }, [language]);

  const setLanguage = useCallback(
    (next: Language) => {
      setWanted(next);
      store(next);
      if (me) {
        void client.saveLanguage(next).then((result) => {
          if (!result.ok) log.warn('language not saved', { code: result.code });
        });
      }
    },
    [client, me]
  );

  const value = useMemo(
    () => ({
      language,
      dir: directionOf(language),
      // The language shown always has its catalog; German is the floor.
      m: catalogOf(language) ?? catalogOf(DEFAULT_LANGUAGE)!,
      setLanguage,
    }),
    [language, setLanguage]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Another language's catalog: its messages once here, or that it could not be fetched. */
export interface OtherCatalog {
  messages: Messages | undefined;
  failed: boolean;
  /** Asks for it again after a failure. */
  retry(): void;
}

/**
 * The catalog of another language than the one shown (the sheikh previews his remark in the
 * student's), fetched when first asked for.
 */
export function useCatalog(language: Language): OtherCatalog {
  // What the last fetch of which language came to; a new language starts afresh.
  const [outcome, setOutcome] = useState<{ language: Language; failed: boolean } | null>(
    null
  );
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (catalogOf(language)) return;
    let current = true;
    void loadCatalog(language).then(
      () => current && setOutcome({ language, failed: false }),
      () => current && setOutcome({ language, failed: true })
    );
    return () => {
      current = false;
    };
  }, [language, attempt]);
  const retry = useCallback(() => {
    setOutcome(null);
    setAttempt((n) => n + 1);
  }, []);
  const messages = catalogOf(language);
  return {
    messages,
    failed: !messages && outcome?.language === language && outcome.failed,
    retry,
  };
}

export function useI18n(): I18nState {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n needs an I18nProvider');
  return value;
}

/** A failed request's code in the reader's language. */
export function errorMessage(
  m: Messages,
  failure: { status: number; code: string }
): string {
  const known = (m.errors as Record<string, unknown>)[failure.code];
  return typeof known === 'string' ? known : m.errors.generic(failure.status);
}
