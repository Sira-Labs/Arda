import { createContext, useContext, useEffect, useState } from 'react';
import type { PackIndexEntry } from '@arda/quran';
import {
  browserDeps,
  loadPack,
  type PackLoaderDeps,
  type PackResult,
} from '@/content/packs';

/** How packs are fetched, kept and checked: the browser's, or a test's. */
export const PackLoaderContext = createContext<PackLoaderDeps>(browserDeps);

/** Loads once per pack, loader and page life: the checksum is checked once, not per screen. */
const loaded = new WeakMap<PackLoaderDeps, Map<string, Promise<PackResult>>>();

/** The pack, loaded once; a failed load is forgotten, so that the next asker tries again. */
export function packOnce(
  entry: PackIndexEntry,
  deps: PackLoaderDeps
): Promise<PackResult> {
  const key = keyOf(entry);
  let cache = loaded.get(deps);
  if (!cache) loaded.set(deps, (cache = new Map()));
  const running = cache.get(key);
  if (running) return running;
  const promise = loadPack(entry, deps)
    // A failure nobody foresaw still ends the loading.
    .catch((): PackResult => ({ ok: false, failure: 'offline' }))
    .then((result) => {
      if (!result.ok) cache.delete(key);
      return result;
    });
  cache.set(key, promise);
  return promise;
}

/**
 * Whether the pack is kept for offline use. With `again`, one that was readable but found no room
 * is fetched once more; it stays readable from memory whatever comes of that.
 */
export async function packKept(
  entry: PackIndexEntry,
  deps: PackLoaderDeps,
  again: boolean
): Promise<boolean> {
  const first = await packOnce(entry, deps);
  if (!first.ok || first.stored || !again) return first.ok && first.stored;
  // Every screen that asks at the same time waits for one and the same try.
  let retry = retries.get(first);
  if (!retry) {
    retry = loadPack(entry, deps)
      .catch((): PackResult => ({ ok: false, failure: 'offline' }))
      .then((second) => {
        retries.delete(first);
        if (!second.ok || !second.stored) return false;
        loaded.get(deps)?.set(keyOf(entry), Promise.resolve(second));
        return true;
      });
    retries.set(first, retry);
  }
  return retry;
}

/** Running tries to keep a pack, by the unkept result they would replace. */
const retries = new WeakMap<PackResult, Promise<boolean>>();

const keyOf = (entry: PackIndexEntry) => `${entry.id}@${entry.version}`;

/** The pack, `null` while it loads; a failed load is tried again on the next mount. */
export function usePack(entry: PackIndexEntry | undefined): PackResult | null {
  const deps = useContext(PackLoaderContext);
  const key = entry ? keyOf(entry) : '';
  // The result with the pack it belongs to: another pack (a script switched) starts loading.
  const [state, setState] = useState<{ key: string; result: PackResult } | null>(null);
  useEffect(() => {
    if (!entry) return;
    let current = true;
    void packOnce(entry, deps).then((value) => {
      if (current) setState({ key, result: value });
    });
    return () => {
      current = false;
    };
  }, [entry, key, deps]);
  if (!entry) return { ok: false, failure: 'missing' };
  return state?.key === key ? state.result : null;
}
