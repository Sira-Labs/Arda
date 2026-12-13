import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { errorMessage, useI18n } from '@/i18n/I18nProvider';
import { formatMoment } from '@/modules/assignments/format';
import { Soon } from '@/modules/Soon';
import type { ApiResult } from '@/services/api/request';
import type { AdminUser, Role } from '@/services/auth';
import { useSession } from '@/state/session';
import { AuditLog } from './AuditLog';
import { SecondFactor } from './SecondFactor';

type Failure = Extract<ApiResult<unknown>, { ok: false }>;

const ROLES: readonly Role[] = ['student', 'teacher', 'admin'];

type Change = { role?: Role; disabled?: boolean };

/**
 * `/verwaltung` (ADR-0005): an admin finds people and changes their role (a sheikh becomes a
 * teacher) or blocks them. The api checks the role and the confirmed second factor and logs
 * every change; here a missing confirmation shows the code form first. Below the people, the
 * audit log shows what was changed (spec A4).
 */
export function Admin() {
  const { me, loading, client } = useSession();
  const { m, language } = useI18n();
  const t = m.admin;
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  // The search the list (and its next page) belongs to; the field may already say more.
  const [query, setQuery] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  // Counts the changes made here: the audit log below reloads to show the new entry.
  const [changes, setChanges] = useState(0);
  const askForCode = useCallback(() => setNeedsCode(true), []);
  // Only the latest list request may set the list: an older search or page is dropped.
  const latest = useRef(0);
  // A change the api refused for want of the second factor, made once it is confirmed.
  const pending = useRef<{ user: AdminUser; update: Change } | null>(null);

  const load = useCallback(
    (text: string, cursor?: string) => {
      const request = ++latest.current;
      return client.adminUsers(text, cursor).then((result) => {
        if (request !== latest.current) return;
        if (!result.ok) {
          if (result.code === 'second_factor_required') setNeedsCode(true);
          else setFailure(result);
          return;
        }
        setNeedsCode(false);
        setFailure(null);
        setNext(result.value.next);
        setUsers((list) =>
          cursor ? [...(list ?? []), ...result.value.users] : result.value.users
        );
      });
    },
    [client]
  );

  const isAdmin = me?.role === 'admin';
  useEffect(() => {
    if (isAdmin) void load('');
  }, [isAdmin, load]);

  if (!loading && !me) return <Navigate to="/anmelden?zurueck=/verwaltung" replace />;
  if (!me) return null;
  // Not an admin: the page does not exist for them.
  if (!isAdmin) return <Soon page="notFound" />;

  const find = (event: FormEvent) => {
    event.preventDefault();
    setQuery(search);
    void load(search);
  };

  const change = async (user: AdminUser, update: Change) => {
    setBusy(user.id);
    setNotice(null);
    try {
      const result = await client.updateUser(user.id, update);
      if (!result.ok) {
        if (result.code === 'second_factor_required') {
          pending.current = { user, update };
          setNeedsCode(true);
        } else setFailure(result);
        return;
      }
      setFailure(null);
      setUsers((list) => list?.map((u) => (u.id === user.id ? result.value : u)) ?? null);
      setNotice(t.saved(result.value.name ?? result.value.email ?? ''));
      setChanges((n) => n + 1);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="stack" style={{ gap: 20, maxWidth: 820 }}>
      <header className="stack" style={{ gap: 6 }}>
        <p className="eyebrow">{t.eyebrow}</p>
        <h1>{t.title}</h1>
        <p className="muted">{t.intro}</p>
      </header>

      {needsCode ? (
        <SecondFactor
          onConfirmed={() => {
            const waiting = pending.current;
            pending.current = null;
            if (!waiting) return void load(query);
            setNeedsCode(false);
            void change(waiting.user, waiting.update);
          }}
        />
      ) : (
        <section className="card stack" aria-label={t.title}>
          <form
            className="row"
            style={{ gap: 8, alignItems: 'flex-end' }}
            onSubmit={find}
          >
            <label className="stack" style={{ gap: 4, flex: 1, minWidth: 200 }}>
              <span>{t.search}</span>
              <input
                className="input"
                type="search"
                maxLength={200}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <button className="btn" type="submit">
              {t.searchButton}
            </button>
          </form>
          {notice && <p role="status">{notice}</p>}
          {users?.length === 0 && <p className="muted">{t.none}</p>}
          <ul className="stack" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
            {users?.map((user) => {
              const self = user.id === me.id;
              return (
                <li key={user.id} className="member-row">
                  <span className="stack" style={{ gap: 2 }}>
                    <strong>
                      {user.name ?? user.email}
                      {self && <span className="muted"> · {t.you}</span>}
                      {user.disabled && (
                        <span className="chip chip-quiet"> {t.blocked}</span>
                      )}
                    </strong>
                    {user.name && user.email && (
                      <span className="muted" dir="ltr">
                        {user.email}
                      </span>
                    )}
                    <span className="muted">
                      {formatMoment(user.createdAt, language)}
                      {!user.emailVerified && ` · ${t.unverified}`}
                    </span>
                  </span>
                  <span className="row" style={{ gap: 8 }}>
                    <label className="stack" style={{ gap: 2 }}>
                      <span className="muted">{t.role}</span>
                      <select
                        className="input"
                        value={user.role}
                        // Nobody changes their own role or locks themselves out (api rule).
                        disabled={self || busy === user.id}
                        onChange={(event) =>
                          void change(user, { role: event.target.value as Role })
                        }
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {m.account.roles[role]}
                          </option>
                        ))}
                      </select>
                    </label>
                    {!self && (
                      <button
                        className="btn"
                        type="button"
                        disabled={busy === user.id}
                        onClick={() => void change(user, { disabled: !user.disabled })}
                      >
                        {user.disabled ? t.unblock : t.block}
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
          {next && (
            <button
              className="btn"
              type="button"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => void load(query, next)}
            >
              {t.more}
            </button>
          )}
        </section>
      )}
      {!needsCode && users && <AuditLog version={changes} onNeedsCode={askForCode} />}
      {failure && <p role="alert">{errorMessage(m, failure)}</p>}
    </div>
  );
}
