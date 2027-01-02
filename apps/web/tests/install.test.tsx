import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '@/App';
import { resetInstallHintForTests } from '@/modules/install/InstallCard';
import { installWay, watchInstall } from '@/services/install';
import { fakeApi, Providers } from './render';

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
const CARD = 'ʿArḍa als App installieren';

let stop: () => void;
beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('arda.language', 'de');
  resetInstallHintForTests();
  stop = watchInstall();
});
afterEach(() => {
  stop();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function open(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Providers client={fakeApi({}).client}>
      <RouterProvider router={router} />
    </Providers>
  );
  return { router, user: userEvent.setup() };
}

/** What Chromium fires when the app can be installed. */
function offer() {
  const prompt = vi.fn(async () => undefined);
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt,
  });
  act(() => void window.dispatchEvent(event));
  return { prompt, event };
}
const userAgent = (value: string, touch = 5) => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(value);
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, { maxTouchPoints: { value: touch } })
  );
};
const standalone = () =>
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('standalone'),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

describe('installing from the browser (ADR-0010)', () => {
  it('offers nothing unasked where the browser cannot install', async () => {
    open('/');
    await screen.findByRole('heading', { name: 'Ḥifẓ wiederholen' });
    expect(screen.queryByRole('region', { name: CARD })).toBeNull();
  });

  it('opens the browser’s own dialog, once per offer', async () => {
    const { user } = open('/');
    const { prompt, event } = offer();
    expect(event.defaultPrevented).toBe(true);
    await user.click(await screen.findByRole('button', { name: 'Installieren' }));
    expect(prompt).toHaveBeenCalledOnce();
    expect(screen.queryByRole('region', { name: CARD })).toBeNull();
    act(() => void window.dispatchEvent(new Event('appinstalled')));
    expect(installWay()).toBe('installed');
  });

  it('stays away after "not now", and the page keeps the way', async () => {
    const { user, router } = open('/');
    offer();
    await user.click(await screen.findByRole('button', { name: 'Nicht jetzt' }));
    expect(screen.queryByRole('region', { name: CARD })).toBeNull();
    resetInstallHintForTests();
    expect(localStorage.getItem('arda.install.hint')).toBe('hidden');
    await act(() => router.navigate('/installieren'));
    expect(await screen.findByRole('button', { name: 'Installieren' })).toBeVisible();
  });

  it('tells an iPhone the steps, its own first', async () => {
    userAgent(IPHONE);
    const { user } = open('/');
    await user.click(await screen.findByRole('link', { name: 'So geht es' }));
    const guides = await screen.findAllByRole('heading', { level: 2 });
    expect(guides[0]).toHaveTextContent('iPhone und iPad');
    expect(screen.getByText(/„Home-Bildschirm“/)).toBeVisible();
  });

  it('knows an iPad that calls itself a Mac, and a Mac', () => {
    const mac =
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/26.0 Safari/605.1.15';
    userAgent(mac, 5);
    expect(installWay()).toBe('ios');
    vi.unstubAllGlobals();
    userAgent(mac, 0);
    expect(installWay()).toBe('none');
  });

  it('says nothing about installing in the installed app', async () => {
    userAgent(IPHONE);
    standalone();
    const { router } = open('/');
    await screen.findByRole('heading', { name: 'Ḥifẓ wiederholen' });
    expect(screen.queryByRole('region', { name: CARD })).toBeNull();
    await act(() => router.navigate('/installieren'));
    expect(await screen.findByText('Du hast ʿArḍa schon als App.')).toBeVisible();
  });
});
