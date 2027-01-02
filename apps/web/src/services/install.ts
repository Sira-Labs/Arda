import { useSyncExternalStore } from 'react';

/**
 * Installing the app from the browser (ADR-0010 update 2027-01-02). Chromium offers its own
 * dialog through `beforeinstallprompt`; iOS has no such event, there the student is told the
 * steps. Where neither is known, nothing is offered unasked.
 */
export type InstallWay = 'installed' | 'prompt' | 'ios' | 'none';

/** Chromium's event, not in the DOM types: kept until the student asks to install. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

let offered: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((listener) => listener());

const onOffer = (event: Event) => {
  // The browser's own bar would come on top of the card on Today.
  event.preventDefault();
  offered = event as InstallPromptEvent;
  changed();
};
const onInstalled = () => {
  offered = null;
  installed = true;
  changed();
};

/** Listens from the start: the browser fires its offer once, before most screens exist. */
export function watchInstall(target: Window = window): () => void {
  target.addEventListener('beforeinstallprompt', onOffer);
  target.addEventListener('appinstalled', onInstalled);
  return () => {
    target.removeEventListener('beforeinstallprompt', onOffer);
    target.removeEventListener('appinstalled', onInstalled);
    offered = null;
    installed = false;
  };
}

/** Whether this window is the installed app, not a browser tab. */
export function runsInstalled(): boolean {
  const ios = (navigator as { standalone?: boolean }).standalone === true;
  return ios || (window.matchMedia?.('(display-mode: standalone)').matches ?? false);
}

/** iPhone and iPad; an iPad calls itself a Mac, but no Mac has a touch screen. */
export const isIos = () =>
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export function installWay(): InstallWay {
  if (installed || runsInstalled()) return 'installed';
  if (offered) return 'prompt';
  return isIos() ? 'ios' : 'none';
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const useInstallWay = () =>
  useSyncExternalStore(subscribe, installWay, () => 'none' as const);

/** Opens the browser's dialog. An offer works once; the browser makes a new one if it likes. */
export function askToInstall(): void {
  const event = offered;
  offered = null;
  changed();
  // A refused or withdrawn dialog changes nothing: the steps stay on the page.
  void event?.prompt().catch(() => undefined);
}
