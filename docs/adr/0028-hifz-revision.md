# ADR-0028: Ḥifẓ revision: a daily portion with a ceiling, rated by the student

- Status: accepted
- Date: 2027-01-02
- Related: ADR-0010 (offline-first), ADR-0021 (review cards), ADR-0022 (progress follows the
  account), ADR-0025 (ʿarḍ log), spec 01 F11

## Context

Spec 01 named ḥifẓ tracking beyond the ʿarḍ log as a non-goal. The owner changed that
(2027-01-02): what someone has memorised needs revision every day, and the app should give it.
Translation and tafsīr stay non-goals.

The review deck (ADR-0021) brings back mistakes: a card exists because something went wrong, and
rests up to thirty days once it holds. Memorised text is the other way round: all of it has to
come back, for good, whether or not anything went wrong. And a day of revision is work of a
known size. If every missed day adds to the next, the pile soon frightens people away.

## Decision

- **What is revised: passages.** A passage is the part of one sūra on one page of the Madīna
  print: a short sūra whole, a long one page by page (`packages/quran/src/passages.ts`). The cuts
  are the print's, from Tanzil's page data, not ours. Its id is `sura:from-to`. What can be
  chosen is what the app ships as text; whole ajzāʾ are offered when all of their text is there.
- **Five boxes, shorter waits than the cards:** 1, 2, 4, 7 and 14 days. "Sicher" moves a passage
  up one box, "Mit Stocken" down one, "Nicht gekonnt" to box 1. A passage starts in box 3.
  Repeating it on the same day can lower the result but not raise it.
- **The day has a ceiling in pages**, measured by words. The student chooses it, or the app picks
  the smallest that brings everything round in about ten days. What does not fit waits.
  - The most urgent passage comes first: the one that has waited longest, measured by its own
    interval. Then the weak ones (box 1), up to half of the day while anything else is due; then
    the others. The ceiling is kept strictly. A passage is a page at most, so the most urgent
    one always fits, and as waiting makes a passage more urgent, none is left out for good.
  - **Missed days do not add up.** After a week away the portion is as large as ever; only the
    order changes. The page says how many days one round takes, so the cost of a small ceiling
    is plain.
  - The portion is worked out from how things stood in the morning (`morning` on each passage),
    so it does not change while it is recited, and is the same on every device with the same
    ceiling. The ceiling is a choice of the device, as script and speed are.
- **Reciting:** the āyāt are hidden and shown one at a time on tap, in plain ink. The student
  marks where they got stuck and says how it went; the places are shown before the next time.
- **The rating is the student's own view.** It decides when a passage comes back, nothing else.
  The app says so on the page. It does not enter the ʿarḍ log, earns no XP and is not shown to
  the sheikh; his verdict stays in the log (ADR-0025) and is not overwritten by it.
- **Part of the progress, like study notes** (ADR-0022): on the device first, without an account
  and offline; signed in, on the account (`hifz_passages`, migration `0021`) and every device.
  Per passage the later version wins; a passage no longer kept stays as `removed`. Private to
  the person; in the export, and deleted with the account.

## Alternatives

- **Cards in the review deck:** one mechanism for both, but thirty days is too long for
  memorised text, and "everything due" has no ceiling.
- **A fixed rotation** (one seventh a day, as in the classical manāzil): simple and proven, but
  weak places come back no sooner than firm ones. With a ceiling of a seventh this model is
  close to it.
- **SM-2 or FSRS:** better intervals for single facts; here the student should be able to say why
  a passage is there today. The reasons of ADR-0021 hold.
- **The half-page or the rubʿ as unit:** closer to how some teachers assign, but the page is what
  a memoriser sees before them, and its data is already here.
- **Showing it to the sheikh:** useful later, as the student's choice; it can be added without
  changing how passages merge.

## Consequences

- Someone who knows part of a long sūra can so far choose only the whole sūra or a juzʾ of it.
  Choosing single passages is the next step.
- If another edition's pages were ever used, ids would change; passages already rated keep their
  āyāt and stay readable.
- The daily reminder needs an app or push notifications (ADR-0019).
