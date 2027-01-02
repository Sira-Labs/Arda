import { useContext, useEffect, useState } from 'react';
import type { PackIndexEntry } from '@arda/quran';
import { entryFor } from '@/content/packs';
import { useMushafScript } from '@/modules/mushaf/script';
import { PackLoaderContext, packOnce } from '@/modules/mushaf/usePack';
import { useReview } from '@/review/ReviewProvider';
import { runsInstalled } from '@/services/install';

/** Whether everything known by heart can be recited without a network. */
export type KeptTexts = 'saving' | 'ready' | 'missing';

/** So long the app itself may take to be kept before the screen says it is not yet. */
const PATIENCE_MS = 30_000;

/** Resolves once the service worker has the app and its fonts; it precaches before it is ready. */
const appKept = async () =>
  'serviceWorker' in navigator && Boolean(await navigator.serviceWorker.ready);

/**
 * Downloads and keeps the text of all that is known by heart as soon as it is chosen (or
 * arrives from the account), not when a passage is first opened: a student who chooses a juzʾ
 * and boards the plane has the words with them. Tries again when the network returns.
 */
export function useKeptTexts(): KeptTexts {
  const deps = useContext(PackLoaderContext);
  const { passages } = useReview();
  const script = useMushafScript();
  const entries = new Map<string, PackIndexEntry>();
  for (const { sura } of passages) {
    const entry = entryFor(sura, script, deps.index);
    if (entry) entries.set(entry.file, entry);
  }
  const files = [...entries.keys()].sort().join(' ');
  const [state, setState] = useState<{ files: string; kept: KeptTexts } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const retry = () => setAttempt((n) => n + 1);
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, []);

  useEffect(() => {
    if (!files) return;
    let current = true;
    const settle = (kept: KeptTexts) => {
      if (current) setState({ files, kept });
    };
    const wanted = deps.index.packs.filter((p) => files.split(' ').includes(p.file));
    const patience = setTimeout(() => settle('missing'), PATIENCE_MS);
    void Promise.all(wanted.map((entry) => packOnce(entry, deps))).then(
      async (results) => {
        const texts = results.every((result) => result.ok && result.stored);
        settle(texts && (await appKept()) ? 'ready' : 'missing');
        clearTimeout(patience);
      }
    );
    return () => {
      current = false;
      clearTimeout(patience);
    };
  }, [files, deps, attempt]);

  return state?.files === files ? state.kept : 'saving';
}

/**
 * Keeps the texts from every screen. In the installed app it also asks the browser not to
 * clear them when space runs short; a tab does not ask, since some browsers show a dialog.
 */
export function KeepTexts() {
  useKeptTexts();
  const some = useReview().passages.length > 0;
  useEffect(() => {
    if (some && runsInstalled())
      void navigator.storage?.persist?.().catch(() => undefined);
  }, [some]);
  return null;
}
