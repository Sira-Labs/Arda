import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { passagesOf } from '@arda/quran';
import { builtIndex, type PackCache, type PackLoaderDeps } from '@/content/packs';
import { memorise } from '@/hifz/schedule';
import { KeepTexts, useKeptTexts } from '@/modules/hifz/useKeptTexts';
import { chooseScript, resetScriptForTests } from '@/modules/mushaf/script';
import { PackLoaderContext } from '@/modules/mushaf/usePack';
import { ReviewProvider } from '@/review/ReviewProvider';
import { MemoryReviewStore } from '@/review/store';

const PACKS = resolve(__dirname, '../public/packs');
const NAS = memorise(passagesOf(114)[0]!, Date.UTC(2027, 0, 2));

function device({ online = true, room = true } = {}) {
  const kept = new Map<string, Response>();
  const state = { online, room, fetched: 0 };
  const cache: PackCache = {
    match: async (url) => kept.get(url)?.clone(),
    put: async (url, response) => {
      if (!state.room) throw new DOMException('full', 'QuotaExceededError');
      kept.set(url, response);
    },
    delete: async (url) => kept.delete(url),
  };
  const deps: PackLoaderDeps = {
    index: builtIndex,
    fetch: async (url) => {
      if (!state.online) throw new TypeError('offline');
      state.fetched += 1;
      return new Response(
        new Uint8Array(readFileSync(resolve(PACKS, url.replace('/packs/', ''))))
      );
    },
    cache: async () => cache,
    sha256: async (data) =>
      createHash('sha256').update(new Uint8Array(data)).digest('hex'),
  };
  return { deps, kept, state };
}

const State = () => <output>{useKeptTexts()}</output>;
function show(deps: PackLoaderDeps, known = true) {
  const passages = known ? { [NAS.id]: NAS } : {};
  render(
    <ReviewProvider store={new MemoryReviewStore({ cards: {}, bestTimes: {}, passages })}>
      <PackLoaderContext.Provider value={deps}>
        <KeepTexts />
        <State />
      </PackLoaderContext.Provider>
    </ReviewProvider>
  );
}
const browser = (extra: Record<string, unknown>) =>
  vi.stubGlobal(
    'navigator',
    Object.create(
      navigator,
      Object.fromEntries(Object.entries(extra).map(([k, value]) => [k, { value }]))
    )
  );

describe('the texts for flight mode (ADR-0010)', () => {
  beforeEach(() => {
    localStorage.clear();
    resetScriptForTests();
    browser({ serviceWorker: { ready: Promise.resolve({}) } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('keeps what is known by heart before any passage is opened', async () => {
    const { deps, kept } = device();
    show(deps);
    expect(await screen.findByText('ready')).toBeInTheDocument();
    expect([...kept.keys()]).toEqual(['/packs/indopak-hafs-juz30.v1.json']);
    // Another script is another text.
    act(() => chooseScript('uthmani'));
    expect(await screen.findByText('saving')).toBeInTheDocument();
    expect(await screen.findByText('ready')).toBeInTheDocument();
    expect(kept.size).toBe(2);
  });

  it('downloads nothing while nothing is known', async () => {
    const { deps, kept } = device();
    show(deps, false);
    await act(async () => undefined);
    expect(kept.size).toBe(0);
  });

  it('says what is missing and fetches it when the network returns', async () => {
    const { deps, state } = device({ online: false });
    show(deps);
    expect(await screen.findByText('missing')).toBeInTheDocument();
    state.online = true;
    act(() => void window.dispatchEvent(new Event('online')));
    expect(await screen.findByText('ready')).toBeInTheDocument();
  });

  it('does not promise flight mode when the text or the app was not kept', async () => {
    const { deps, state, kept } = device({ room: false });
    show(deps);
    expect(await screen.findByText('missing')).toBeInTheDocument();
    // There is room again: the next try keeps it.
    state.room = true;
    act(() => void window.dispatchEvent(new Event('online')));
    expect(await screen.findByText('ready')).toBeInTheDocument();
    expect(kept.size).toBe(1);
    // Two screens asked; one download each time.
    expect(state.fetched).toBe(2);
  });

  it('nor while the app itself is not kept', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      browser({ serviceWorker: { ready: new Promise(() => undefined) } });
      show(device().deps);
      expect(screen.getByText('saving')).toBeInTheDocument();
      await act(async () => vi.advanceTimersByTime(30_000));
      expect(screen.getByText('missing')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('asks the browser to keep the storage only in the installed app', async () => {
    const persist = vi.fn(async () => true);
    const extra = {
      serviceWorker: { ready: Promise.resolve({}) },
      storage: { persist },
    };
    browser(extra);
    show(device().deps);
    await screen.findByText('ready');
    expect(persist).not.toHaveBeenCalled();
    browser({ ...extra, standalone: true });
    show(device().deps);
    expect(persist).toHaveBeenCalledOnce();
  });
});
