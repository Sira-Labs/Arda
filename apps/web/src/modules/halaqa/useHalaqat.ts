import { useCallback, useEffect, useState } from 'react';
import type { ApiResult } from '@/services/api/request';
import type { HalaqaSummary } from '@/services/auth';
import { useSession } from '@/state/session';

type Failure = Extract<ApiResult<unknown>, { ok: false }>;

/** What was loaded, and for whom: another account never sees it. */
interface Held {
  owner: string;
  halaqat: HalaqaSummary[] | null;
  failure: Failure | null;
}

/**
 * The signed-in person's ḥalaqāt: `null` while loading or when nobody is signed in. A failed
 * load sets `failure` and keeps the last list; `reload` tries again.
 */
export function useHalaqat(): {
  halaqat: HalaqaSummary[] | null;
  failure: Failure | null;
  reload: () => void;
} {
  const { me, client } = useSession();
  const [held, setHeld] = useState<Held | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!me) return;
    const owner = me.id;
    let current = true;
    void client.halaqat().then((result) => {
      if (!current) return;
      setHeld((before) =>
        result.ok
          ? { owner, halaqat: result.value.halaqat, failure: null }
          : {
              owner,
              halaqat: before?.owner === owner ? before.halaqat : null,
              failure: result,
            }
      );
    });
    return () => {
      current = false;
    };
  }, [client, me, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  // Signed out, or signed in as someone else since: nothing of it is shown.
  const mine = me && held?.owner === me.id ? held : null;
  return { halaqat: mine?.halaqat ?? null, failure: mine?.failure ?? null, reload };
}
