# 02 — Technical Specification

- Status: draft v1 · 2026-10-03
- Related: [01 product](01-product-spec.md), ADR-0002 to ADR-0019

## 1. Architecture

```mermaid
flowchart LR
  subgraph Device
    PWA["arda-web PWA<br/>React, offline-first<br/>IndexedDB: packs, outbox"]
    App["iOS / Android<br/>(Capacitor, later)"]
  end
  subgraph CapRover
    Web["arda-web<br/>Caddy: PWA, /api, /media"]
    API["arda-api<br/>Hono, Better Auth"]
    Worker["arda-worker<br/>(later: alignment, checks)"]
    Speech["arda-speech<br/>Quran Muʿallim (later)"]
    DB[("arda-db<br/>Postgres 17")]
    S3[("rustfs (shared)<br/>arda-recordings, arda-content")]
    Backup["arda-backup<br/>nightly pg_dump"]
    LK["LiveKit (later)"]
  end
  Reciters["Reciter audio<br/>(streamed with credit)"]
  PWA -- same origin --> Web
  App -- bearer token --> Web
  Web --> API
  Web -- /media presigned --> S3
  API --> DB
  Worker --> DB
  Worker --> Speech
  Worker --> S3
  Backup --> DB
  Backup --> S3
  PWA -. streams .-> Reciters
  PWA -. live .-> LK
```

## 2. Repository layout

```
apps/api        Hono API: auth, account, admin, ḥalaqāt, assignments, health, migrations
                (TypeScript, raw pg); built as one ESM bundle that inlines the packages
apps/web        React + Vite PWA: shell, sign-in, design tokens, (next) units, muṣḥaf
packages/       tajweed: rule taxonomy, letter classes, detection; (next) mapping, lookup
                quran: the sūras and āya ranges (Tanzil metadata); (next) word keys
                (both pure TS, consumed as source: Vite for the web, esbuild for the api)
infra/          Dockerfiles, Caddyfile, CapRover captain-definitions and one-click templates,
                backup scripts
docs/           specs, ADRs, plan, ops, security
tools/          content import: Tanzil text and cpfair rules into checksummed packs;
                (next) IndoPak alignment, word timings
```

## 3. Stack

| Concern    | Choice                                            | Notes                                                   |
| ---------- | ------------------------------------------------- | ------------------------------------------------------- |
| Runtime    | Node 22 (22.22.2 or later), TypeScript 6, ESM     | npm workspaces, one lockfile                            |
| API        | Hono 5 on `@hono/node-server`                     | dependency-injected routes, testable without a DB       |
| Auth       | Better Auth 1.7.7 + `@better-auth/passkey`        | ADR-0004; `@better-auth/core` pinned                    |
| DB         | Postgres 17, raw `pg`, plain SQL migrations       | advisory-locked runner, `schema_migrations`             |
| Validation | zod 4                                             | env config and request bodies                           |
| Build      | tsc (types), esbuild (api), Vite (web)            | the api bundle inlines `@arda/*`; npm packages external |
| Logging    | pino (api), small structured logger (web)         | JSON lines; never links, codes or addresses on failures |
| Web        | React 19, react-router 7, Vite 8, vite-plugin-pwa | offline shell; IndexedDB for packs (next)               |
| Tests      | Vitest (unit, jsdom), Postgres integration suites | `ARDA_TEST_DATABASE_URL`                                |
| Edge       | Caddy 2 behind CapRover's nginx                   | same-origin proxy, CSP, HSTS, X-Real-IP                 |

## 4. Data model

Built (migration `0001_users_and_auth`):

| Table           | Purpose                                                                        |
| --------------- | ------------------------------------------------------------------------------ |
| `users`         | id (uuid), email, role (`student`, `teacher`, `admin`), time zone, disabled_at |
| `sessions`      | Better Auth sessions; `second_factor_at` for admins                            |
| `accounts`      | kept for later sign-in methods (OIDC); no passwords                            |
| `verifications` | magic links and codes, hashed                                                  |
| `rate_limits`   | Better Auth rate-limit counters                                                |
| `passkeys`      | WebAuthn credentials                                                           |
| `user_totp`     | sealed TOTP secret, last step, failures, lock                                  |
| `audit_log`     | append-only record of privileged changes                                       |

Built (migration `0002_languages_and_translations`, ADR-0020):

| Table / column             | Purpose                                                                                                                                                                |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users.language`           | `de`, `en`, `fr`, `ar` or null: interface, sign-in mail, translation target                                                                                            |
| `translations`             | cached machine translations of written remarks per text and target language; author for the daily limit and the export                                                 |
| `translation_reservations` | a place held in a person's daily translation limit while the translator is asked (migration `0020`); becomes the translation or is given back; stale after ten minutes |

Built (migration `0003_halaqat`, spec T1, ADR-0005):

| Table            | Purpose                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| `halaqat`        | name, one-to-one flag, the teacher who opened it (cascades with the teacher's account)                 |
| `halaqa_members` | ḥalaqa role (`teacher`, `student`) and status (`pending` until the teacher approves, `active`)         |
| `halaqa_invites` | SHA-256 of a 192-bit token, 14 days, revoked when a new link is made; the token itself is never stored |

Built (migration `0004_assignments`, spec T2, ADR-0014):

| Table                    | Purpose                                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| `assignments`            | ḥalaqa, one student or all (`student_id` null), kind, sūra and āyāt, focus rule, repetitions, note, due day, who gave it |
| `assignment_completions` | who marked which assignment done, and when; what returns to the teacher                                                  |

Migration `0005_assignment_words` adds `word_from` and `word_to`: an assignment may start and
end at a word of its first and last āya (S3.2), the word keys `hafs:sura:aya:n`.
Migration `0009_assignment_pages` adds `page_layout` (`indopak-15` or `madina`), `page_from`
and `page_to`: an assignment may name pages of the printed muṣḥaf instead of āyāt (ADR-0014
update 2026-10-07); reading and reciting need one or the other, never both.

Both point at the student's membership (`halaqa_id, student_id` → `halaqa_members`): when a
student leaves, is removed or deletes the account, their own assignments and their completions
go too. The range is checked against the muṣḥaf (`@arda/quran`) and the rule against
`@arda/tajweed` by the API; the database keeps the shape (read and recite need āyāt, learn and
practise a rule). Word keys replace the sūra and āya columns when the content packs arrive.

Built (migrations `0006_recordings`, `0011_recording_marks` and `0012_recording_voice_notes`,
spec F7 and T3, ADR-0012):

| Table                      | Purpose                                                                                                                                                                                                                                                                           |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recordings`               | one take: the client's id (a retried upload lands once), ḥalaqa, student, the assignment it answers, sūra and āyāt, format, size, length, the teacher's verdict (`good`/`again`), quick remark, note and the language it was written in (migration `0019`), who answered and when |
| `recording_audio`          | the sound, apart from the list so a list never reads it; until the bucket `arda-recordings` exists (ADR-0012 update 2026-10-06)                                                                                                                                                   |
| `recording_marks`          | the words the teacher marked in the answer (āya and word of the recited sūra, as the packs count words), each with the rule it was about if he said (migration `0015`, ADR-0026 update); written and replaced with the answer                                                     |
| `recording_voice_notes`    | the teacher's spoken answer, one per recording: who recorded it, format, size, length (≤ 2 min, 2.5 MB) and the sound; dropped when another teacher answers anew                                                                                                                  |
| `recording_checks`         | the speech check's work list (migration `0017`, ADR-0013 update 2026-11-15): per recording `pending` (a lease), `done` with the model, or `failed` with the reason and the attempts                                                                                               |
| `recording_hints`          | what the speech check said, per word and topic: `good` or `check`; read only for the teachers' queue                                                                                                                                                                              |
| `speech_evaluation_optins` | a student's revocable opt-in to let their recitations count in measuring the speech check (migration `0018`, ADR-0013 update 2026-11-16); a row is the opt-in                                                                                                                     |

All of them cascade with the student's membership, so leaving, being removed or deleting the
account deletes the student's recordings; a voice note goes with its teacher's account too. The
export lists them without the sound.

Built (migration `0007_progress`, S5.2, ADR-0022):

| Table          | Purpose                                                                                                                            |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `review_cards` | per person and card id (from the content): kind, prompt, expected rule card, box, due, lapses, `updated_at` (epoch ms; later wins) |
| `best_times`   | per person and timed game: the best time in milliseconds (better wins)                                                             |

Both cascade with the account and are in the export (`progress`).

Built (migration `0008_activity`, S5.2, ADR-0023):

| Table             | Purpose                                                                                                                           |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `activity_events` | per person: the device's event id, the server's sequence number, kind (round or rule card), ref, time (epoch ms), right and total |

XP, levels and the streak are computed from it by `packages/engagement` (pure, shared by the
app and the API); it cascades with the account and is in the export (`activity`).

Migration `0013_arda_log` adds `arda_log` (T4, ADR-0025): per ḥalaqa and student the sūra and
āyāt recited, the day, verdict, quick remark, note, marked words, whether it came from a
recording (one entry per recording, written with the answer and kept when the take is deleted)
or face to face, and who wrote it. It outlives the student's membership (migration
`0016`, ADR-0025 update 2026-10-10) and goes with the student's account and the ḥalaqa; the
writer's name goes with their account. The export lists the entries about and by a person.

Migration `0010_reading_places` adds `reading_places`: per person and muṣḥaf script the page
last read and when ("Weiterlesen", ADR-0022 update 2026-10-07); the later one wins, it cascades
with the account and is in the export (`progress.places`).

Migration `0014_study_notes` adds `study_notes` ("Mein Lernplan", ADR-0022 update 2026-10-10): per
person and note id the kind (`learn`, `review`, `difficulty`), the text, optionally āyāt or
printed pages, done, deleted (a tombstone without text or place) and when it was written and
changed; the later version wins. Private to the person: synced and exported only to them, it
cascades with the account (`progress.notes`).

Migration `0021_hifz_passages` adds `hifz_passages` (ḥifẓ revision, ADR-0028): per person and
passage (sūra, first and last āya) the box, when it was last recited from memory, box and time as
they stood before that day, the āyāt where the person got stuck, removed, and when it was marked
and changed; the later version wins. Private to the person: synced and exported only to them, it
cascades with the account (`progress.passages`).

Next (one migration per story, each cascading on user deletion and added to the export):

| Table              | Story    | Key fields                                                                                  |
| ------------------ | -------- | ------------------------------------------------------------------------------------------- |
| `recitation_marks` | T3       | recording, word key, second, rule, remark, voice note key, by teacher                       |
| `check_results`    | ADR-0013 | recitation, word key, rule, `good`/`check`, model version                                   |
| `flags`            | ADR-0016 | recitation, word key, rule, source (`teacher`/`ai`), status (`open`/`confirmed`/`rejected`) |

Content (Qurʾān text layers, rule spans, timings) lives in **content packs**, not in Postgres
(ADR-0010); Postgres stores only word keys that point into them.

## 5. API surface

Built:

| Method and path                                                        | Auth                                                | Purpose                                                                                                                                                        |
| ---------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /healthz`, `GET /api/healthz`                                     | —                                                   | status, version, schema revision, auth on/off (503 when degraded)                                                                                              |
| `GET /api/version`                                                     | —                                                   | name, version, schema revision                                                                                                                                 |
| `POST /api/v1/auth/sign-in/magic-link`                                 | —                                                   | send link and code (rate-limited)                                                                                                                              |
| `GET /api/v1/auth/magic-link/verify`                                   | —                                                   | open the link                                                                                                                                                  |
| `POST /api/v1/auth/sign-in/email-otp`                                  | —                                                   | sign in with the code                                                                                                                                          |
| `GET                                                                   | POST /api/v1/auth/passkey/*` (4 ceremony endpoints) | — / session                                                                                                                                                    | passkey sign-in and registration |
| `POST /api/v1/auth/sign-out`                                           | session                                             | sign out                                                                                                                                                       |
| `GET /api/v1/me`                                                       | `profile:read`                                      | id, email, name, role, time zone                                                                                                                               |
| `GET /api/v1/account/sessions`, `DELETE …/:id`, `POST …/revoke-others` | `profile:*`                                         | devices                                                                                                                                                        |
| `PATCH /api/v1/account/settings`                                       | `profile:write`                                     | time zone                                                                                                                                                      |
| `GET /api/v1/account/passkeys`, `DELETE …/:id`                         | `profile:*`                                         | passkeys, no key material                                                                                                                                      |
| `GET /api/v1/account/2fa`, `POST …/setup`, `POST …/confirm`            | `profile:*`                                         | TOTP                                                                                                                                                           |
| `GET /api/v1/account/export`, `DELETE /api/v1/account`                 | `profile:*`                                         | GDPR                                                                                                                                                           |
| `GET /api/v1/admin/users`, `PATCH …/:id`, `GET /api/v1/admin/audit`    | `admin:*` + 2FA                                     | admin area; an audit entry carries the actor's address, the address of the person it is about (`subjectEmail`) and the ḥalaqa's name, each `null` once deleted |
| `POST /api/v1/translations` `{ text, from?, to }`                      | `feedback:translate` (teacher, admin)               | a written remark in a student's language: `original`, `translated` or `unavailable` (ADR-0020)                                                                 |

Built for T1 (`/api/v1/halaqat`, every route checked against every kind of caller in
`halaqat.routes.test.ts`):

| Method and path                                                    | Action                    | Purpose                                                    |
| ------------------------------------------------------------------ | ------------------------- | ---------------------------------------------------------- |
| `GET /`, `POST /` `{ name, oneToOne }`                             | `halaqa:join`, `:create`  | my ḥalaqāt (pending ones included); open one               |
| `POST /invites/preview`, `POST /join` `{ token }`                  | `halaqa:join`             | where a link leads; join as pending (token only in bodies) |
| `GET /:id`                                                         | `halaqa:read` (active)    | the ḥalaqa; its teacher also sees members and the link     |
| `POST /:id/invites`, `DELETE /:id/invites`                         | `halaqa:manage` (teacher) | a new link (shown once), or revoke it                      |
| `POST /:id/members/:userId/approve`, `DELETE /:id/members/:userId` | `halaqa:manage`           | approve or remove a student (audit-logged)                 |
| `DELETE /:id/membership`                                           | `halaqa:join`             | a student leaves                                           |

Built for T2 (mounted at `/api/v1`, every route checked against every kind of caller in
`assignments.routes.test.ts`):

| Method and path                                    | Action                    | Purpose                                                                                  |
| -------------------------------------------------- | ------------------------- | ---------------------------------------------------------------------------------------- |
| `GET /assignments`                                 | `halaqa:join`             | what I still have to do across my active ḥalaqāt, soonest due first                      |
| `GET /halaqat/:id/assignments?before=`             | `halaqa:read` (active)    | 50 at a time, latest due first; the teacher also sees who is done                        |
| `POST /halaqat/:id/assignments`                    | `halaqa:manage` (teacher) | give one: kind, student or all, range (and words) or pages, rule, repetitions, note, due |
| `DELETE /halaqat/:id/assignments/:aid`             | `halaqa:manage`           | take it back                                                                             |
| `PUT`, `DELETE /halaqat/:id/assignments/:aid/done` | `halaqa:study` (student)  | mark it done, or take the mark back                                                      |

Built for F7 and T3 (mounted at `/api/v1`, every route checked against every kind of caller
in `recordings.routes.test.ts`; sound answered with byte ranges, which Safari needs, and
`Cache-Control: private, no-store`):

| Method and path                                           | Action                    | Purpose                                                                                                                                                                                                                                                                     |
| --------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /halaqat/:id/recordings?clientId=…`                 | `halaqa:study` (student)  | send a take: the body is the sound (WebM, Ogg, MP4), the query what it recites; ≤ 6 MB, 10 min, 500 per student                                                                                                                                                             |
| `GET /halaqat/:id/recordings?before=`                     | `halaqa:review` (teacher) | the queue, 50 at a time: waiting first, oldest first, then answered                                                                                                                                                                                                         |
| `GET /halaqat/:id/recordings/:rid/audio`                  | `halaqa:review`           | hear it                                                                                                                                                                                                                                                                     |
| `PUT /halaqat/:id/recordings/:rid/review`                 | `halaqa:review`           | answer `{ verdict, remark?, note?, marks? }`; again replaces it; ≤ 100 marks, each a word of the recited āyāt with an optional `topic`                                                                                                                                      |
| `PUT /halaqat/:id/recordings/:rid/voice-note?durationMs=` | `halaqa:review`           | answer aloud: the body is the sound; only with one's own answer (else 409); ≤ 2.5 MB, 2 min; again replaces it                                                                                                                                                              |
| `GET`, `DELETE /halaqat/:id/recordings/:rid/voice-note`   | `halaqa:review`           | hear the voice note, or take it back                                                                                                                                                                                                                                        |
| `GET /recordings?before=`                                 | `recitation:own`          | my recordings and their answers, newest first                                                                                                                                                                                                                               |
| `GET /recordings/:rid/audio`, `DELETE /recordings/:rid`   | `recitation:own`          | hear or delete my own                                                                                                                                                                                                                                                       |
| `GET /recordings/:rid/voice-note`                         | `recitation:own`          | hear the teacher's voice note on my own                                                                                                                                                                                                                                     |
| `POST /recordings/:rid/note-translation` `{ to? }`        | `recitation:own`          | the teacher's written remark on my own in the language I read (`to`, else my stored one): `translated` with the text, `original`, or `unavailable` with the reason, each with the answer's `reviewedAt`; the text never comes from the request (ADR-0020 update 2026-11-19) |

Built for T4 (ADR-0025, every route against every kind of caller in `ardaLog.routes.test.ts`):

| Method and path                              | Action           | Purpose                                                                                                                                                     |
| -------------------------------------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /halaqat/:id/arda-log/summary`          | `halaqa:review`  | per student and sūra: how often, the last day, the latest verdict                                                                                           |
| `GET /halaqat/:id/arda-log?student=&before=` | `halaqa:review`  | the entries, 50 at a time, newest recitation first                                                                                                          |
| `POST /halaqat/:id/arda-log`                 | `halaqa:review`  | write a recitation heard face to face `{ studentId, range, recitedOn, verdict, remark?, note? }`; an active student; not in the future; ≤ 2,000 per student |
| `DELETE /halaqat/:id/arda-log/:eid`          | `halaqa:review`  | remove an entry                                                                                                                                             |
| `GET /arda-log/summary`                      | `recitation:own` | my own, per ḥalaqa and sūra                                                                                                                                 |

Built for T5 (ADR-0026, every kind of caller in `rules.routes.test.ts`):

| Method and path                        | Action          | Purpose                                                                                                                                                                                                            |
| -------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /halaqat/:id/rules`               | `halaqa:rules`  | T5 (ADR-0026): per active student and topic the practice cards still in box 1–2, their lapses, the teachers' `again` remarks and the words they marked for it in the last 90 days; only topics with something open |
| `GET /speech/evaluation`               | `profile:read`  | S6.2 (ADR-0013 update 2026-11-16): `{ available, optedIn, since }`, my opt-in for measuring the speech check                                                                                                       |
| `PUT /speech/evaluation` `{ optedIn }` | `profile:write` | give it or take it back; audited; giving it answers 409 where no speech check is configured                                                                                                                        |
| `GET /halaqat/:id/speech/agreement`    | `halaqa:review` | per model and topic the words the check and the teacher agree on, false alarms, misses, what was not compared, the share and whether it reaches the gate; counts only                                              |

Built for S5.2 (ADR-0022, every kind of caller in `progress.routes.test.ts`):

| Method and path                                                                               | Action         | Purpose                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/progress/sync` `{ userId, cards, bestTimes, places?, notes?, events?, since? }` | `progress:own` | merge this device's deck, reading places and study notes into the account's and answer with the result; store the activity events it sends (once per id) and answer with the events after `since`, 1,000 at a time (`more`); 409 `other_account` when the session is no longer `userId`'s; ≤ 5,000 cards, 100 games, 1,000 notes, 500 events per request, 100,000 events per person, 2 MB (413) |

Next: `/api/v1/arda-log/*` (T4). Every route names one policy action (ADR-0005) and is
added to the route-by-role matrix test.

## 6. Configuration (`ARDA_*`)

| Variable                                                                                     | Required              | Meaning                                                                                                          |
| -------------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `ARDA_ENV`                                                                                   | — (`dev`)             | `dev`, `test` or `prod`; prod enforces secrets                                                                   |
| `ARDA_PORT`                                                                                  | — (8000)              | HTTP port                                                                                                        |
| `ARDA_DATABASE_URL`                                                                          | yes                   | `postgres://…`; in prod with a generated password ≥ 16 chars                                                     |
| `ARDA_DB_POOL_MAX`                                                                           | — (10)                | connection pool size                                                                                             |
| `ARDA_AUTH_SECRET`                                                                           | prod                  | ≥ 32 random chars; signs sessions, seals TOTP secrets                                                            |
| `ARDA_PUBLIC_URL`                                                                            | prod                  | e.g. `https://arda-stg.siralabs.org`; links in mails, passkey relying party                                      |
| `ARDA_TRUSTED_ORIGINS`                                                                       | —                     | more web origins (while moving domains)                                                                          |
| `ARDA_APP_ORIGINS`                                                                           | —                     | native app origins (bearer tokens, CORS without credentials)                                                     |
| `ARDA_SMTP_HOST`, `ARDA_SMTP_PORT`, `ARDA_SMTP_USER`, `ARDA_SMTP_PASSWORD`, `ARDA_MAIL_FROM` | for sign-in           | Google Workspace SMTP relay                                                                                      |
| `ARDA_MAIL_DIR`                                                                              | —                     | browser tests: links to files (never in prod)                                                                    |
| `ARDA_ANTHROPIC_API_KEY`                                                                     | —                     | Claude key for translating written remarks; translation is off without it (ADR-0020)                             |
| `ARDA_TRANSLATE_MODEL`                                                                       | — (`claude-opus-5-5`) | model for translations                                                                                           |
| `ARDA_TRANSLATE_DAILY_LIMIT`                                                                 | — (200)               | new translations per teacher and day; cache hits do not count                                                    |
| `ARDA_SPEECH_URL`, `ARDA_SPEECH_TOKEN`                                                       | —                     | the speech check's service inside our network and the token the api shows it (ADR-0013); off unless both are set |
| `ARDA_LOG_LEVEL`, `ARDA_VERSION`                                                             | —                     | logging; release tag reported by health                                                                          |

Web (`arda-web` container): `ARDA_API_UPSTREAM`, `ARDA_MEDIA_UPSTREAM`, `ARDA_VERSION`.
Backup: `ARDA_BACKUP_*` (runbook).

## 7. Open technical items

1. Speech service sizing: GPU host or CPU budget for Quran Muʿallim (ADR-0013).
2. IndoPak text source with a clear licence (ADR-0009 question 1).
3. Port Suffa's sync (outbox, last write wins) for progress (story L3) and its engagement
   package; decide when both move to shared packages (ADR-0002).
4. LiveKit on CapRover: TURN and UDP ports (ADR-0015).

## 8. First load

Spec 01 §6 asks for a first load within 2.5 s on a mid-range phone on 4G. A first visit has no
service worker yet, so it downloads what the page names; that is what is kept small.

- **The entry** holds the shell, Today, the path, a rule card, sign-in and the German catalog.
  Every other screen is a route with `lazy` in `apps/web/src/App.tsx` and arrives with its
  first visit.
- **Catalogs** (ADR-0020): German ships with the entry; English, French and Arabic are
  fetched when someone reads in them (`apps/web/src/i18n/catalogs.ts`). `main.tsx` fetches the
  reader's language before the first paint, so nothing is drawn in German and redrawn.
- **Offline** is unchanged: the service worker precaches every chunk after the first visit,
  so screens and languages not yet opened also work without a network. A chunk that cannot
  be fetched (offline before that, or replaced by a deploy) shows a page that says so and
  offers to load the app again.
- **The texts known by heart** are kept before they are opened: `KeepTexts`
  (`apps/web/src/modules/hifz/useKeptTexts.ts`) loads their packs into Cache Storage and repeats
  it on `online` (ADR-0010 update 2027-01-02). `watchInstall` in `main.tsx` holds the browser's
  offer to install from the start.
- **Budget:** `apps/web/scripts/budget.mjs` runs at the end of every build, in CI and in the
  release, and fails it when the entry script passes 185 kB gzip, the entry style 10 kB, a
  catalog 30 kB, or a catalog is back in the entry.

Measured on 2026-11-23 with Chromium on Lighthouse's mobile profile (1.6 Mbit/s down, 150 ms
round trip, CPU four times slower), gzip as staging serves it, no service worker, median of
five, largest contentful paint of `/` (`apps/web/scripts/measure.mjs` repeats it):

| Build                          | Entry script (gzip) | German | Arabic |
| ------------------------------ | ------------------- | ------ | ------ |
| before (one bundle)            | 283 kB              | 2.3 s  | 2.3 s  |
| catalogs and screens on demand | 167 kB              | 1.7 s  | 2.0 s  |

Arabic pays a second request for its catalog after the entry has run. The numbers are from a
desktop machine made slow, not from a phone in a ḥalaqa; they order the builds and are not a
promise. What is left in the entry is mostly the router and React (about half), the German
catalog and the review deck's words.

## 9. Page turn

Spec 01 §6 asks for a muṣḥaf page turn within 100 ms from a downloaded pack. Measured with
`apps/web/scripts/measure.mjs` (Chromium, CPU four times slower): from the arrow key until the
next page's number is on screen and two frames have passed (until 2026-11-30, see below),
twelve pages on and back again, median in milliseconds.

| Build (2026-11-24) | Script  | A page not seen before | A page seen before |
| ------------------ | ------- | ---------------------- | ------------------ |
| before             | IndoPak | 201–205                | 163–189            |
| before             | Madīna  | 97–98                  | 93–96              |
| now                | IndoPak | 102–125                | 87–104             |
| now                | Madīna  | 90–101                 | 88–105             |

"Now" is four runs each, two with a turn every 0.4 s (leafing) and two with one every 2 s
(reading); the two paces did not differ by more than the runs did among themselves, about
20 ms.

So the IndoPak page, the sheikh's and the default, took twice the target and is now close to
the Madīna page: around 100 ms on this profile, a quarter of that on the machine unslowed.
That is at the target, not safely under it, and single turns still take 150 to 190 ms. The
numbers are from a desktop machine made slow, not from a phone in a ḥalaqa.

Where the time went: a pack is fetched, checked and parsed once per visit (`usePack`), so a
turn only draws. But an IndoPak page is fitted to its column (`fit.ts`): laid out unjustified,
measured, laid out again at the fitted size, and all of that a second time for a font that
had long been loaded. Four layouts a turn. Now:

- A page is measured once. Its fit is a ratio of the font's own widths, so it holds for any
  column width and is kept by pack and page; a page seen before is laid out once.
- It is measured a second time only if a font was still loading when it was first measured,
  and such a fit is not kept.
- While nothing else happens the two neighbouring pages are drawn out of sight, in a copy
  exactly as wide as the page, and measured, the next first; turning to them is then one
  layout too. The copy stays until its fit is final, and is not drawn under another pack.

Checked in the browser: pages reached by turning have the same fit, to the third decimal, and
the same pixels as pages opened directly.

When the page's fit is known, what is left of a turn is one render of the page's words and
one layout. A page whose fit is not yet known (reached before it could be measured ahead) is
laid out twice: once unfitted, to measure it, and once fitted.

**Fewer elements, and words that are not drawn again (2026-11-30).** Two things made that
smaller without touching what a word is, a button with its rules coloured and named:

- Letters without a rule were each wrapped in an element of their own; they are plain text
  now, inside the word's button. A page has about 30 % fewer elements (434 → 312 on the first
  IndoPak page of juzʾ 30), and the same pixels, text and rule marks as before, checked in the
  browser on six pages in both scripts, light and dark.
- A word is remembered by what it is given (`Word.tsx`). Before, every word of the page was
  drawn again whenever anything about the page changed: a tapped word, the place being saved,
  a neighbour measured ahead, each word the reciter moves to. Now only the words whose marks
  change are (a tap: the word and its sheet, not every word of the page).

Tried and left: a word as a `span` with a button's role instead of a `button` saved about a
tenth of the layout and would have cost what the browser gives a real button.

**The measure was off for new pages.** It waited for two frames after the page's number
changed. Measuring a neighbour ahead starts as soon as the browser is idle, right after the
first frame, and so fell into the measured span although the page was already on screen. The
script now stops when the frame that finds the number changed is painted. Measured that way,
both builds, CPU four times slower, three sessions of 24 turns each from sūra 2 at reading
pace, median and the time nine in ten turns stay within, in milliseconds:

| Build (2026-11-30) | Script  | A page not seen before | A page seen before  |
| ------------------ | ------- | ---------------------- | ------------------- |
| before             | IndoPak | 83, nine in ten 143    | 85, nine in ten 140 |
| before             | Madīna  | 83, nine in ten 111    | 74, nine in ten 122 |
| now                | IndoPak | 78, nine in ten 102    | 68, nine in ten 84  |
| now                | Madīna  | 72, nine in ten 99     | 64, nine in ten 100 |

Sessions differ among themselves by about 15 ms on this machine, which is as much as the gain
in some rows; an earlier comparison of the same builds had the same order in all four cells (medians 61 to 69 ms now, 66 to 95 ms before).

Two full runs of `measure.mjs` on the build as merged (two scripts, two starting sūras,
leafing and reading, new and seen pages: sixteen rows each) gave medians of 58 to 94 ms; nine
in ten turns within 66 to 125 ms, in one row 137 ms; single turns up to about 180 ms. The
slowest row was leafing through new IndoPak pages, a turn every 0.4 s. That was first put down
to pages reached before they could be measured ahead and so laid out twice; checked on
2026-12-01 by logging every measurement, it is not so: even at a turn every 0.25 s each page
had been measured ahead before it was turned to, and only the page a visit opens on is
measured in place. The row was the spread between sessions. So the median turn is under the
target in both scripts; one turn in ten is around it or over, and a single turn can take
nearly twice as long. The table of 2026-11-24 above is in the old measure and reads higher
for new pages than they were shown.

Tests hold the reasons, not the seconds, which flap in CI: a turn within a pack shows the
next page in the same turn of the event loop, never "loading", and downloads and checks
nothing again, a tap draws the tapped word and not the page, and only the letters of a rule
have an element of their own (`apps/web/tests/mushaf.test.tsx`); a page is measured once, reused from
memory, and measured again after a font load (`apps/web/tests/fit.test.tsx`); the copy
measured ahead is hidden, marked `aria-hidden`, and gone once measured.
