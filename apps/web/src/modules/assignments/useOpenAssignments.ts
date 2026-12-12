import { useCallback, useEffect, useState } from 'react';
import type { ApiResult } from '@/services/api/request';
import type { StudentAssignment } from '@/services/auth';
import { useSession } from '@/state/session';

type Failure = Extract<ApiResult<unknown>, { ok: false }>;

/** What was loaded, and for whom: another account never sees it. */
interface Held {
  owner: string;
  assignments: StudentAssignment[] | null;
  failure: Failure | null;
}

/**
 * What the signed-in student still has to do, across their ḥalaqāt (spec T2): `null` while
 * loading or when nobody is signed in. Marking one done keeps it in the list, marked, until
 * the next load, so it can be taken back.
 */
export function useOpenAssignments() {
  const { me, client } = useSession();
  const [held, setHeld] = useState<Held | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!me) return;
    const owner = me.id;
    let current = true;
    void client.openAssignments().then((result) => {
      if (!current) return;
      setHeld((before) =>
        result.ok
          ? { owner, assignments: result.value.assignments, failure: null }
          : {
              owner,
              assignments: before?.owner === owner ? before.assignments : null,
              failure: result,
            }
      );
    });
    return () => {
      current = false;
    };
  }, [client, me]);

  const owner = me?.id;
  const mark = useCallback(
    async (assignment: StudentAssignment, done: boolean) => {
      // An answer that arrives after someone else signed in is not theirs to see.
      const own = (before: Held | null) => (before?.owner === owner ? before : null);
      setBusy(true);
      try {
        const result = await client.markAssignment(
          assignment.halaqaId,
          assignment.id,
          done
        );
        if (!result.ok) {
          setHeld((before) => (own(before) ? { ...before!, failure: result } : before));
          return;
        }
        const doneAt = done ? new Date().toISOString() : null;
        setHeld((before) =>
          own(before)
            ? {
                ...before!,
                failure: null,
                assignments:
                  before!.assignments?.map((a) =>
                    a.id === assignment.id ? { ...a, doneAt } : a
                  ) ?? null,
              }
            : before
        );
      } finally {
        setBusy(false);
      }
    },
    [client, owner]
  );

  // Signed out, or signed in as someone else since: nothing of it is shown.
  const mine = me && held?.owner === me.id ? held : null;
  return {
    assignments: mine?.assignments ?? null,
    failure: mine?.failure ?? null,
    busy,
    mark,
  };
}
