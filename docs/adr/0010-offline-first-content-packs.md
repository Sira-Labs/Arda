# ADR-0010: Offline-first, with content packs

- Status: accepted
- Date: 2026-10-03
- Source: Suffa ADR-0002 (sync, last write wins), ADR-0014 and ADR-0023 (packs)

## Context

Students practise on the train, in the masjid, abroad. The muṣḥaf, the rules and the games
must work without a connection; only the teacher's queue and recordings need the server.

## Decision

- The PWA precaches its shell and fonts (vite-plugin-pwa, Workbox).
- **Content packs**: versioned, checksummed bundles (text layer, rule spans, word timings,
  unit texts) downloaded once into IndexedDB, e.g. `indopak-hafs-juz30@1`. Packs live in the
  `arda-content` bucket and are served same-origin under `/media/`.
- Learning progress (spaced-repetition cards, unit results, XP) is local-first and synced to
  the API with Suffa's outbox and last-write-wins protocol when it is ported (spec story L3).
- Recordings are made offline too and uploaded from the outbox when a connection returns.
- The last known profile is cached so the right screens render offline; role-gated actions are
  always enforced by the API.

## Consequences

Content updates are pack releases with a changelog; the app shows when a newer pack exists.

## Update 2026-10-04: where the first pack lives

Until packs are released apart from the app, they are built into `apps/web/public/packs/` and
served same-origin under `/packs/`, with an `index.json` naming each file, its size and its
SHA-256. They are not precached with the shell: the app downloads a pack when it is first
needed, checks its SHA-256 and keeps it for offline use (S2.3). The index is part of the app
build, so the checksum a pack must match ships with the app itself (threat T6). Packs are kept
in Cache Storage (`arda-packs-v1`), which holds whole files as they were served; IndexedDB is
for data the app changes, such as progress.

## Update 2027-01-02: on the home screen, and the words known by heart (story H2)

- **Installing** is the browser's (spec F11): the manifest has an identity of its own (`id`), and
  a shortcut to the day's portion. Chromium offers its dialog through `beforeinstallprompt`; the
  app holds the offer back and shows one quiet card on Today. iOS has no such event, so the card
  leads to the steps on `/installieren`. "Not now" is remembered on the device; the page stays
  linked from `/hifz` and the account.
- **Texts are kept before they are needed.** Until now a pack was downloaded when a passage was
  first opened, so a juzʾ chosen just before a flight had no text on the plane. Now the packs of
  everything known by heart, in the chosen script, are downloaded and checked as soon as it is
  chosen or arrives from the account, and again when the network returns. Other packs still wait
  until they are opened.
- `/hifz` says whether it works in flight mode: only when the service worker has the app and its
  fonts and every text needed is in Cache Storage.
- **Storage** may be cleared by the browser when space runs short or a site is not used for a
  while. The installed app asks for persistent storage (`navigator.storage.persist()`), which
  WebKit grants a home-screen app by its own heuristics. A browser tab does not ask, because some
  browsers show a dialog.
- **An installed app can have storage of its own** (web.dev, "Installation"), so a guest's progress
  may not come along. The page says so and recommends signing in, with the code from the mail: the
  link opens the browser, not the app.

Not covered: recitations are streamed and need a network (ADR-0011).
