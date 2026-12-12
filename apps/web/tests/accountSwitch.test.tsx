import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useOpenAssignments } from '@/modules/assignments/useOpenAssignments';
import { useHalaqat } from '@/modules/halaqa/useHalaqat';
import { MyRecitations } from '@/modules/recite/MyRecitations';
import { AuthClient, type Me } from '@/services/auth';
import { useSession } from '@/state/session';
import { Providers } from './render';

const AMINA = {
  id: 'u-amina',
  email: 'amina@example.org',
  name: 'Amina',
  role: 'student',
} as Me;
const YUSUF = {
  ...AMINA,
  id: 'u-yusuf',
  email: 'yusuf@example.org',
  name: 'Yusuf',
} as Me;

/** What the api holds for one account: a ḥalaqa, an assignment and a recitation, by name. */
const held = (who: string) => ({
  '/api/v1/halaqat': { halaqat: [{ id: `h-${who}`, name: `Kreis von ${who}` }] },
  '/api/v1/assignments': {
    assignments: [{ id: `a-${who}`, halaqaName: `Kreis von ${who}` }],
  },
  '/api/v1/recordings': {
    recordings: [
      {
        id: `r-${who}`,
        halaqaId: `h-${who}`,
        halaqaName: `Aufnahmen von ${who}`,
        assignmentId: null,
        range: { sura: 112, from: 1, to: 4 },
        mime: 'audio/webm',
        bytes: 4,
        durationMs: 4200,
        createdAt: '2026-10-06T10:00:00Z',
        review: null,
      },
    ],
    more: false,
  },
});

/**
 * An api whose session can change hands, as when someone else signs in on this device: it
 * answers for whoever is signed in, and can hold its answers back.
 */
function switchingApi() {
  let me: Me | null = AMINA;
  let gate: Promise<void> = Promise.resolve();
  let open = () => {};
  const fetchImpl = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = String(input).split('?')[0]!;
    if (path === '/api/v1/me') {
      return me
        ? Response.json(me)
        : Response.json({ error: 'unauthorized' }, { status: 401 });
    }
    if (path === '/api/v1/auth/sign-out') {
      me = null;
      return Response.json({ ok: true });
    }
    const asked = me;
    await gate;
    const answers = asked ? held(asked.name!) : undefined;
    const answer =
      (init?.method ?? 'GET') === 'GET' && answers?.[path as keyof typeof answers];
    return answer
      ? Response.json(answer)
      : Response.json({ error: 'not_found' }, { status: 404 });
  }) as typeof fetch;
  return {
    client: new AuthClient(fetchImpl),
    signIn: (next: Me) => (me = next),
    /** Holds every list back until `release` is called. */
    hold: () => {
      gate = new Promise((resolve) => (open = resolve));
    },
    release: () => open(),
  };
}

/** The lists of the signed-in person, as the screens read them. */
function Lists() {
  const { refresh, signOut } = useSession();
  const { halaqat } = useHalaqat();
  const { assignments } = useOpenAssignments();
  return (
    <>
      <ul aria-label="halaqat">
        {halaqat?.map((h) => (
          <li key={h.id}>{h.name}</li>
        ))}
      </ul>
      <ul aria-label="assignments">
        {assignments?.map((a) => (
          <li key={a.id}>Aufgabe: {a.halaqaName}</li>
        ))}
      </ul>
      <MyRecitations />
      <button onClick={() => void refresh()}>refresh</button>
      <button onClick={() => void signOut()}>sign out</button>
    </>
  );
}

describe('what one account loaded', () => {
  beforeEach(() => localStorage.clear());

  const mount = (api: ReturnType<typeof switchingApi>) =>
    render(
      <Providers client={api.client}>
        <MemoryRouter>
          <Lists />
        </MemoryRouter>
      </Providers>
    );
  const aminas = () => screen.queryAllByText(/von Amina/);

  it('is not shown to another account, not even while that account’s lists load', async () => {
    const api = switchingApi();
    mount(api);
    await waitFor(() => expect(aminas()).toHaveLength(3));
    expect(screen.getByText('Kreis von Amina')).toBeInTheDocument();
    expect(screen.getByText('Aufgabe: Kreis von Amina')).toBeInTheDocument();
    expect(screen.getByText(/Aufnahmen von Amina/)).toBeInTheDocument();

    // Yusuf signs in on this device; his lists are still on their way.
    api.signIn(YUSUF);
    api.hold();
    fireEvent.click(screen.getByRole('button', { name: 'refresh' }));
    await waitFor(() => expect(aminas()).toHaveLength(0));
    expect(screen.queryAllByText(/von Yusuf/)).toHaveLength(0);

    await act(async () => api.release());
    await waitFor(() => expect(screen.getAllByText(/von Yusuf/)).toHaveLength(3));
    expect(aminas()).toHaveLength(0);
  });

  it('is gone when the account signs out', async () => {
    const api = switchingApi();
    mount(api);
    await waitFor(() => expect(aminas()).toHaveLength(3));
    fireEvent.click(screen.getByRole('button', { name: 'sign out' }));
    await waitFor(() => expect(aminas()).toHaveLength(0));
  });
});
