# 01 — Product Specification: **ʿArḍa** (العَرْضة)

- Status: draft v1 · 2026-10-03 · Owner: product owner (Sira Labs)
- Related: deck "ʿArḍa — Tajweed" (21 slides, 2 October 2026), the sheikh's sheet "Tajweed –
  Regeln zum Ausdrucken", ADR-0001 to ADR-0019, [02 technical](02-technical-spec.md),
  [03 content and tajwīd](03-content-and-tajweed-spec.md), [04 design](04-design-system.md)

## 1. Name

**ʿArḍa** — each Ramaḍān Jibrīl reviewed the whole Qurʾān with the Prophet ﷺ; in his last year
twice, _al-ʿarḍa al-akhīra_. _ʿArḍ_ is still how the Qurʾān is passed on: the student recites,
the teacher corrects. Everything in the app prepares that moment (ADR-0001).

## 2. Vision

> **Recite, be heard, be corrected. Tajwīd, learned the way it was always taught.**

A tajwīd student has three things, never together: **the rule on paper** (precise but silent:
a sheet cannot say a ghunna out loud), **the sound without feedback** (a hundred reciters online,
nobody says whether your ghunna lasted two counts), and **the teacher once a week** (the best
correction, but late, so mistakes settle in between lessons). ʿArḍa puts the rule, the sound and
the teacher **on the same āya**.

### What exists today (checked 2 October 2026)

| App                      | Strong at                           | Missing                            |
| ------------------------ | ----------------------------------- | ---------------------------------- |
| Tarteel                  | hears word and ḥaraka mistakes      | no tajwīd checks yet (its own FAQ) |
| Muʿallim al-Qurʾān       | free colour-coded tajwīd, audio     | no practice loop, no teacher       |
| Learn Quran Tajwid       | lessons, makhārij pictures, quizzes | paid; no feedback on your voice    |
| Quranic, Quran Companion | games, streaks, vocabulary, ḥifẓ    | not built for tajwīd               |

None combines practice rule by rule, feedback per letter, a teacher who listens, riwāyāt beyond
Ḥafṣ, and open source you can host yourself. That is ʿArḍa's place.

### Goals (first 6 months)

1. The sheikh assigns work on the page and hears his students' recitations in one queue.
2. Units 2–4 (from his sheet) are playable, with games, in the IndoPak muṣḥaf.
3. Juzʾ ʿAmma in IndoPak with tajwīd colours and word-by-word reciter audio.
4. A pilot ḥalaqa uses it weekly; the automatic check is measured against the sheikh.
5. Someone who knows part of the Qurʾān by heart opens the app each day and keeps it (F11;
   owner, 2027-01-02).

### Non-goals

- Issuing an ijāza or grading a student's recitation as final. The app never replaces the
  teacher.
- Translation and tafsīr. _(Ḥifẓ tracking was listed here until 2027-01-02; the owner made it a
  goal: F11, ADR-0028.)_
- Hosting third-party audio or text we have no right to redistribute (ADR-0009).

## 3. Personas and roles

| Persona                                         | Role          | Needs                                                                                                                     |
| ----------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **The student** (adult or youth, reads IndoPak) | `student`     | Understand a rule, hear it, practise it, recite and get corrected between lessons; works offline                          |
| **The sheikh**                                  | `teacher`     | Point at the page, hear recitations in one place, answer with his voice, see who struggles with which rule; little typing |
| **A parent** (for young students)               | — (v2)        | See assignments and progress; gives consent for recordings                                                                |
| **The admin** (Sira Labs)                       | `admin` + 2FA | Make a sheikh a teacher, manage users, read the audit log                                                                 |

Platform roles and ḥalaqa scope: ADR-0005.

## 4. The learning loop

One rule, five steps, every time:

1. **Understand** — a rule card in your language, written from your sheikh's material.
2. **See** — the rule coloured in the muṣḥaf; tap any letter to see why.
3. **Hear** — a reciter word by word: slowed down, looped, compared.
4. **Locate** — where the sound comes from: the makhraj, drawn and animated.
5. **Recite** — record it, get a first check, send it to your teacher.

**Then it comes back:** every mistake, from you or your teacher, becomes a spaced-repetition
card, so the rule returns until it holds.

### The path: eight units, from letter to riwāya

| Unit  | Topic                                                                       | Source                         |
| ----- | --------------------------------------------------------------------------- | ------------------------------ |
| 1     | Makhārij & ṣifāt: five areas, seventeen points                              | classical order (al-Jazariyya) |
| **2** | **Nūn sākina & tanwīn**: iẓhār, idghām, iqlāb, ikhfāʾ (6 + 6 + 1 + 15 = 28) | **the sheikh's sheet**         |
| **3** | **Ghunna & mīm sākina**: always two counts; the three shafawī rules         | **the sheikh's sheet**         |
| **4** | **Qalqala**: ق ط ب ج د with sukūn, _quṭbu jadd_                             | **the sheikh's sheet**         |
| 5     | Madd: natural, joined, separated, necessary                                 | classical order                |
| 6     | Tafkhīm & tarqīq: heavy and light letters, the lām of Allāh, the rāʾ        | classical order                |
| 7     | Waqf & ibtidāʾ: where to stop and start; the signs of your muṣḥaf           | classical order                |
| 8     | Riwāyāt: what changes in Warsh, Qālūn, Shuʿba and others                    | ash-Shāṭibiyya (ADR-0027)      |

Every unit has stations and ends with a unit test (Suffa's structure). A passed test marks the
unit on the path and recommends the next one; nothing is locked (ADR-0024). Units 2–7 test
their rules; unit 1, the letter lab, tests the ear with ten words from across the lab. Every
text is
a draft until the sheikh has reviewed it.

## 5. Feature specification

Priorities: _Must_ (pilot), _Should_ (first year), _Could_.

### A — Accounts and sign-in _(Must, built)_

Suffa's sign-in, ported (ADR-0004).

- **A1 Sign in by link or code.** Email → one mail with a link and a six-digit code; both valid
  15 minutes, once. **Acceptance:** link signs in this browser; code signs in another; wrong
  code 5× locks it; a link cannot redirect off-site; 5 mails / 10 min per client.
- **A2 Passkeys.** Add one on the account page (fresh session), then one-tap sign-in.
  **Acceptance:** sign-in without typing an email; a passkey without user verification is
  refused; listing never shows key material.
- **A3 Devices.** List sessions, end one or all others. **Acceptance:** an ended session fails
  on its next request; another user's session can never be ended.
- **A4 Admin.** Users list and search, change role, disable (ends all sessions), audit log;
  every admin action needs TOTP confirmed in this session. **Acceptance:** without 2FA → 403
  `second_factor_required`; a used code works once; every change is in the audit log. _(Web
  built (owner, 2026-10-06): the second factor set up and confirmed on the account page with a
  QR code; `/verwaltung` lists and searches people, changes a role (a sheikh becomes a teacher)
  and blocks or unblocks; one's own role is never offered. The audit log on the page
  (2026-11-17): below the people, newest first, read-only: what was done, when, by whom, about
  whom or which ḥalaqa, from which address; a role change with both roles; a deleted account
  or ḥalaqa is said to be deleted; an action the page has no words for is shown as recorded.
  It reloads after a change made on the page.)_
- **A5 Privacy.** Export everything as JSON; delete the account by typing the own address.
  **Acceptance:** export contains no tokens or keys; deletion cascades and is audited without
  the person.

### F1 — The path and units _(Must)_

Units with stations (rule card, muṣḥaf, hear, letter lab, games, recite) and a unit test.
XP, daily quests, streak with shields from Suffa's engagement rules. **Acceptance:** unit 2 is
playable end to end offline; passing its test marks it and recommends unit 3 (ADR-0024).

Learning needs no account (ADR-0022): a guest practises the path, the games and the lab offline
and is asked, in one quiet card on Today and the path, to sign in so the progress is kept.
_(Built (owner, 2026-10-07): signed in, the review deck and the best times sync with the
account across devices; a guest's deck joins the account at the first sign-in, another
account's deck on the same device is replaced, never merged.)_
_(Built (owner, 2026-10-07, ADR-0023): every finished round and every rule card read to its
end goes into an activity log synced with the account; Today shows level, XP, the streak and
its shields, the end of a round its XP.)_
_(Built (2026-11-14, ADR-0023 update): "Für heute" on Today has three daily quests (a round,
20 right answers, two kinds of practice), 10 XP each; ten badges for deeds (first round, first
rule card, a round without a mistake, all 28 letters, unit tests, 7 and 30 days in a row,
levels 5 and 10) at `/abzeichen`.)_
_(Built (owner, 2026-10-07, S5.1): the path shows units 1–4. Unit 1 leads to the letter lab
(sīn, zāy, ṣād, rāʾ so far); unit 3 has four cards (ghunna of a shadda and the three mīm
sākina rules) and its "Which rule?", unit 4 the qalqala card and the qalqala letters.)_
_(Built (owner, 2026-10-07, ADR-0024): units 2–4 end with a test of ten questions; eight right
pass it, which marks the unit on the path and recommends the next one, without locking it.)_
_(Built (owner, 2026-10-09, ADR-0024 update): unit 1's test, once the lab had all 28 letters –
ten words, each from a different listening quiz of the lab, answered against the letters it is
heard against ("Qāf oder Kāf?"), rāʾ's heavy or light among them.)_
_(Built (owner, 2026-10-10): unit 5, madd, ahead of the pilot. Four cards (ṭabīʿī 2 counts,
muttaṣil and munfaṣil 4–5, lāzim 6), each with four real words of the Qurʾān heard in the
teaching recitation, the madd letter coloured and the hamza or shadda that decides underlined;
the game "Wie lang?" (2, 4–5 or 6 counts?) and a test of three, four and three words of each
length, so no single answer passes it. Ḥafṣ by way of ash-Shāṭibiyya; the ʿāriḍ at a stop and
the opening letters of sūras are mentioned, not asked (spec 03 §4b).)_
_(Built (owner, 2026-10-11): unit 6, tafkhīm and tarqīq. Three cards: the seven heavy letters
(one word each), the lām of Allāh (heavy after fatḥa or ḍamma and at the start, light after
kasra) and the rāʾ (by its vowel; sākina by the vowel before it, heavy after hamzat al-waṣl and
before a heavy letter), every example heard and its reason under it; heavy in violet, light
left clear. The game "Schwer oder leicht?" and a test of five heavy and five light words, so
guessing one answer cannot pass. The rāʾ at a stop is left to unit 7 (spec 03 §4c).)_
_(Built (owner, 2026-10-11): unit 7, waqf and ibtidāʾ. Four cards: how a word ends at a stop
(sukūn, fatḥatān as a long ā, tāʾ marbūṭa as hāʾ), madd ʿāriḍ and līn (2, 4 or 6), the seven
signs of the Madīna muṣḥaf with a real place for each, and the start on alif waṣla (fatḥa,
ḍamma, kasra); the stop examples are heard where an āya ends, the starts where one begins. Two
games, "Anhalten und Anfangen" and "Die Zeichen", and a test of one word for each way to stop
and to start and four signs. IndoPak's own signs follow (spec 03 §4d).)_
_(Built (owner, 2026-10-16): unit 8, riwāyāt, by contrast with Ḥafṣ (ADR-0027). Five cards:
the five riwāyāt (Ḥafṣ and Shuʿba ʿan ʿĀṣim, Warsh and Qālūn ʿan Nāfiʿ, ad-Dūrī ʿan Abī ʿAmr)
with where each is read; Warsh's madds, hamza and sounds; other words, with Qālūn's ṣila and
ad-Dūrī's imāla. Every example is a Ḥafṣ word with the place marked, who reads it otherwise and
how; where ʿAbd al-Bāsiṭ recited the āya in both, it is heard in Ḥafṣ and in Warsh. Two games,
"Was ändert Warsh?" and "Ḥafṣ oder Warsh?" (by ear), and a test of three Warsh madds, three of
the hamza, two sounds and two words (spec 03 §4e).)_

### F2 — Rule cards _(Must)_

"The sheet, made audible": each rule as the sheikh wrote it, each example playable, three
cases where they exist (inside a word, across words, after tanwīn), "Ask al-Muʿallim" answers
from the card only, and **"where sources differ, we say so"** (iqlāb with ghunna; the sheikh
can add his note). **Acceptance:** every example on the sheet appears on a card with audio;
the rule taxonomy test passes (03 §3).
_(Built (owner, 2026-10-09): each example is heard in al-Ḥuṣarī's teaching recitation where
the Qurʾān says it – found by its letters in the whole Tanzil text, kept only where the engine
reads the card's rule there and no nūn or mīm sākin runs into it, timed with quran-align and
measured in the sound like the lab's words (`npm run card-audio`). The āya's file streams from
EveryAyah, also for sūras the app does not ship. Where the reciter's vowels differ from the
sheet's spelling, the card shows the Qurʾān's wording under the example (مِنْ تَابَ is مَن تَابَ in
Maryam 60). 40 of 41 examples are heard; the sheet's عَلَيْهِمْ سَلَامٌ is a phrase the Qurʾān
does not have as written and stays silent – a question for the sheikh.)_

### F3 — The muṣḥaf with tajwīd colours _(Must)_

IndoPak 15-line pages (the sheikh's edition, §8) in DigitalKhatt IndoPak; rule colours with labels; tap a coloured letter
→ rule, reciter audio, "practise 5 more". Script switch (IndoPak, Madīna, later Warsh).
**Acceptance:** Juzʾ ʿAmma renders with every cpfair rule mapped onto the IndoPak word; colour
is never the only signal. _(Built: al-Fātiḥa, al-Baqara and Juzʾ ʿAmma in IndoPak (the sheikh's
15-line pages, his page numbers) and in the Madīna script (its 604 pages), every cpfair rule
labelled, tap a word for its rules, plain ink on request, framed and ruled like the print,
turn the pages by swiping (never while zoomed), offline after the first visit; audio next,
ADR-0017 updates.)_

### F4 — Hear: reciter player _(Must)_

Word, āya or range; 0.5×–1×; loop with pause; "yours vs reciter". Default al-Ḥuṣarī
muʿallim (ADR-0011). **Acceptance:** word highlighting follows the timings within 100 ms.
_(Built: the page, or a tapped word's āya played on or repeated, a docked player that stays
in reach, al-Ḥuṣarī muʿallim and murattal marked word by word,
Māhir al-Muʿayqilī too, 0.5×–1×, repeat with a pause; "yours vs reciter" comes with
recording, F7.)_

### F5 — Letter lab (makhārij) _(Should)_

Side view of the head with the five areas (jawf, ḥalq, lisān, shafatān, khayshūm); tap a
letter → its point lights up, slow audio, tongue or lips move. The sheet's rule becomes a
picture: all six iẓhār letters come from the throat. **Acceptance:** 28 letters mapped; SVGs
reviewed by the sheikh. _(Built: the first set (owner, 2026-10-06), the three whistling letters
س ز ص and ر, at `/labor` and `/labor/:letter`: our own head drawing with the five areas
numbered and named, the letter's point pulsing with a label, makhraj in plain words, ṣifāt with
a one-line meaning each, typical mistakes of German speakers, real words from the packs played
word by word from al-Ḥuṣarī's teaching recitation (0.5×–1×), the listening quiz "Welcher
Buchstabe?" (rāʾ: heavy or light), pairs to compare, all marked draft for the sheikh; an āya with
the letter recorded and sent to him (F7).)_
_(Built (2026-11-21): tongue and lips move. Opening a letter, the mouth goes once from rest to
the letter's point, and again on "Bewegung zeigen": the tip to the place the point names, or the
part of the tongue the point names up to the palate (jīm, shīn, yāʾ, kāf and qāf meet it,
as their texts say; ḍād's edge only rises, the molars being out of a side view), the lips together (bāʾ, mīm), rounded
forward and open (wāw), or the lower lip to the upper incisors (fāʾ). Each pose shows what the
point's label and the letter's makhraj text already say and nothing further: no heaviness, no
nasal passage, no air; the throat's six letters move nothing, since a side view shows nothing
of them. With reduced motion the mouth stands at the point and moves only when asked. Like the
drawing, the movement is a draft until the sheikh has checked it, and says so beneath it.)_
_(Built (owner, 2026-10-07): the throat, ء ه ع ح غ خ, with its three points (deepest, middle,
nearest the mouth), ten words each and the pairs that differ in that letter only (ʿalīm / alīm,
ʿammā / ammā, ʿayna / ayna, uḥilla / uhilla, khayra / ghayra, yakhshā / yaghshā). Each letter is
heard against the ones it is mixed up with: hamza or ʿayn; hāʾ, ḥāʾ or khāʾ; khāʾ or ghayn.)_
_(Built (2026-10-09): the back and middle of the tongue, ق ك ج ش ي, with three points on the
drawn tongue (qāf where it meets the soft palate, kāf just before it, the middle three under the
hard palate), ten words each, the exact pairs qadḥan / kadḥan, jāʾa / shāʾa, sujjirat / suyyirat
and the near pair qāla / kāna; heard as qāf or kāf, and jīm, shīn or yāʾ.)_
_(Built (2026-10-09): ḍād on the edge of the tongue at the molars and ṭāʾ, dāl, tāʾ at its tip,
ten words each, the exact pairs baʿḍa / baʿda, ṭaḥāhā / daḥāhā, hātū / hādū and the near pair
ṭaḥāhā / talāhā; heard as ḍād or dāl, and ṭāʾ, dāl or tāʾ. No lab word follows a nūn sākin or
tanwīn: the reciter carries the nūn into it and its clip would start in the ghunna.)_
_(Built (2026-10-09): thāʾ, dhāl and ẓāʾ at the edges of the upper incisors, lām and nūn at the
gum ridge, ten words each; ghunna as a ṣifa. Exact pairs of the three at the teeth do not occur
in these sūras, so wathāqahu / ʿadhābahu, dhikraka / ẓahraka and athīm / ʿaẓīm are near pairs;
illā / innā and alā / anā are exact. Heard as thāʾ, dhāl or ẓāʾ, and lām or nūn.)_
_(Built (2026-10-09): the lips – fāʾ with the lower lip at the upper incisors, bāʾ, mīm and wāw
with both lips – ten words each, the exact pairs baladan / waladan, lam / law, am / aw and the
near pairs yunfiqu / yūthiqu, balā / matā; heard as fāʾ or thāʾ, and bāʾ, mīm or wāw. No lab
word follows a mīm sākin before bāʾ or mīm either. With these, all 28 letters are in the lab,
each marked draft until the sheikh has checked it.)_

### F6 — Games _(Must)_

"Which rule?" (ten real words, then hear each), "Sort the 28" (drag every letter to its rule
against the clock), "Hold the ghunna" (hum with the beat: two counts, not one, not three).
**Acceptance:** each game drills one rule and feeds mistakes into spaced repetition.
_(Built (2026-11-20): "Halte die Ghunna" in unit 3, the last of the three. A checked word of
the ghunna card with its nūn or mīm mushaddad marked, a practice beat in bars of four, and a
button held while the learner hums: two counts is `gut`, nearer one or three is `prüfen` with
what was held said in words and shown on a line. Six tries, the first three at a calm beat,
the last three brisker: the two counts are counts of the beat, not seconds. Nothing is
recorded and the microphone is not used. The beat can be muted; tapping twice replaces
holding; space or enter work as the button. A missed word goes to the review as a "which
rule?" card. The texts are drafts for the sheikh like the unit's cards.)_

### F7 — Recite and be heard twice _(Must)_

Record a word, āya or range; the app's first check (when switched on for that rule, ADR-0013)
marks words `good` / `check` with the rule; one tap sends it to the sheikh; he marks words and
can answer with his voice. Recordings stay private (ADR-0012). _(Built: record an āya from a
tapped word or an assignment's range, consent asked once, listen back, send to a chosen
ḥalaqa; takes recorded offline wait in the outbox and go when the device is online; "Deine
Rezitationen" on Today with the answer. Next: the first check, ADR-0013.)_ **Acceptance:**
recording and upload work offline-first; only teachers of the ḥalaqa can play it.

### T — Teacher and student _(Must)_

- **T1 Ḥalaqāt.** One-to-one or a circle; invite by link or QR code; the teacher approves.
- **T2 Assignments on the page** (ADR-0014): select āyāt or a word, pick _Lernen, Lesen,
  Nochmal rezitieren, Üben_ or a voice note, due date, reminder; "Von meinem Sheikh" comes
  first on Today; done goes back to him. _(Also by page of his printed muṣḥaf: "Seiten 8–9"
  of the 15-line IndoPak copy or the Madīna print, owner 2026-10-07.)_
- **T3 Listening queue.** Recordings waiting for him, the pre-check beside each; tap a word to
  mark it; reply by voice. _(Built: "Zum Abhören" on the ḥalaqa page, play, `good`/`again`, a
  quick remark (sīn, zāy and rāʾ among them) and his own words; while listening he taps the
  words that need work, and the student sees them underlined in the āyāt under his answer
  (owner, 2026-10-10); he can also answer aloud with a voice note of up to two minutes, heard
  before sending, recorded again or removed, which the student plays under the answer
  (2026-10-10). Next: the pre-check.)_
  _(Built (2026-11-15, ADR-0013 update): the pre-check's place in the queue. When `arda-speech`
  runs, the words it would have him hear again are ringed and listed with their rules as hints
  of an automatic check, for him only; they mark nothing. The service itself waits for its host.)_
- **T4 The ʿarḍ log.** Which sūras each student recited, when, and his verdict: the notebook of
  the chain, kept for him. _(Built, ADR-0025: the "ʿArḍ-Heft" on the ḥalaqa page, per student
  and sūra how often, when last and with what verdict; each student's entries one by one;
  answered recordings enter it by themselves, what is recited face to face he writes in; the
  student sees "Dein ʿArḍ" on the ḥalaqa page (2026-10-10). Entries stay when a student
  leaves the ḥalaqa, under "Frühere Schüler·innen" (owner, 2026-10-10).)_
- **T5 Rule by rule.** Who still struggles with which rule. _(Built, ADR-0026: "Regel für
  Regel" on the ḥalaqa page, per rule the students with game mistakes not yet mastered and his
  own quick remarks of the last 90 days, the rule most students struggle with first; only
  counts; the student is told on the ḥalaqa page (2026-10-10). A marked word can be named for
  its rule, chosen for him when the word carries one, and counts here too; the student sees the
  rule under the answer.)_
- **T6 In the student's language** (ADR-0020). The sheikh writes or speaks in his language;
  each student reads in theirs. Quick remarks are exact translations from the catalogs;
  written remarks are machine-translated with tajwīd terms and āyāt unchanged, labelled
  "maschinell übersetzt", the original one tap away; voice notes stay his voice, with a
  transcript and its translation underneath. _(Built: quick remarks, the preview of written
  remarks for teachers, the translation service, quick remarks delivered with T3.)_
  _(Built (2026-11-19, ADR-0020 update): written remarks translated on delivery. Under a
  recitation the student reads the sheikh's remark in the language the app is shown in,
  labelled "maschinell übersetzt", his own words one tap away; without a translation his
  words stand with "Übersetzung nicht verfügbar". The remark keeps the language it was written
  in. Next: the voice note's transcript. The notes of the ʿarḍ log are not shown to students
  today ("Dein ʿArḍ" is the summary per sūra), so there is nothing of them to translate
  until the owner decides whether students read them (sprint plan, "Waiting on the owner").)_
  **Acceptance:** the sheikh can assign and review entirely on a phone; a student never sees
  another student's recordings; a student reading German, French or Arabic understands a
  remark written in English, and can always see the original.

### P — Mein Lernplan _(Should, built, owner 2026-10-10, ADR-0022 update)_

The student's own notes: what to learn next ("zwei Seiten al-Baqara"), what to revise, and what
was hard, each optionally with āyāt or pages that open in the muṣḥaf, ticked off when done.
Today shows the open plans. Only the student reads them; they work offline and without an
account and follow the account to every device. **Acceptance:** a note written on the phone is
on the laptop after signing in; a note deleted on one device stays deleted on all; nobody else
can read them.

### L — Languages _(Must, built, ADR-0020)_

German (default), English, French and Arabic for the interface and the sign-in mail; Arabic
runs right to left. The language is chosen on the sign-in page or the account page and stored
on the account. **Acceptance:** every message exists in all four catalogs (typecheck and
test); switching to Arabic mirrors the layout; the first mail arrives in the language chosen on
the sign-in page.

### F8 — Live lessons _(Could, ADR-0015)_ and F9 — teacher-confirmed AI flags _(Should, ADR-0016)_

As described in their ADRs; only confirmed flags reach the student.

### F11 — Ḥifẓ revision _(Must, first cut built, owner 2027-01-02, ADR-0028)_

The student says what they know by heart, a whole juzʾ or single sūras, and gets a portion to
revise every day. Weak places come back sooner; the portion has a ceiling in pages, so missed
days never pile up. They recite from memory with the text hidden, show it āya by āya on tap, mark
where they got stuck and say how it went. Today shows the day's portion. It works offline and
without an account and follows the account to every device. The rating is the student's own and
never stands for the sheikh's judgement. **Acceptance:** with a juzʾ known, every passage comes
back within about two weeks at the suggested ceiling; after any number of missed days the portion
is no larger; a passage that could not be recited is back the next day, if the ceiling has room for it; the day's portion can be
done in flight mode, also when no passage was opened before; `/hifz` says whether the texts are on the
device. The app can be installed from the browser on iOS and Android, and `/installieren` says how
(ADR-0010, 2027-01-02). Next: reciter audio for the portion, a daily reminder, progress over the
whole juzʾ, single passages of a long sūra.

### F10 — Apps for iOS and Android _(Could, ADR-0019)_

## 6. Non-functional requirements

- **Offline-first:** units, muṣḥaf pages of downloaded packs, games and recording work offline.
- **Languages:** interface in German (default and source text, the sheet is German),
  English, French and Arabic (RTL) (ADR-0020); Qurʾān text always right to left with full
  tashkīl; repository content in English.
- **Accessibility:** WCAG 2.2 AA; touch targets ≥ 44 px; colour never the only signal; reduced
  motion respected; adjustable Qurʾān text size. _(Checked by test on every commit since
  2026-11-22: structure, names and roles of every screen, and the contrast of the colour
  tokens. Touch targets measured in a browser on every screen, since 2026-12-05 with sample
  data on the screens that need some: links standing alone and the labels of checkboxes were
  23 to 26 px high, the words a sheikh taps to mark them 28 to 37 px wide; all are 44 px now.
  What needs a layout stays a check by hand, with a script for the targets, design system §9.)_
- **Privacy:** recordings never leave our servers; no tracking; GDPR export and deletion.
- **Security:** threat model in `docs/security/threat-model.md`; auth hardening from Suffa's
  review; secrets only in environment variables.
- **Performance:** first load ≤ 2.5 s on a mid-range phone on 4G; muṣḥaf page turn ≤ 100 ms
  from a downloaded pack. _(First load measured and held by a budget since 2026-11-23,
  technical spec §8: 1.7 s in German, 2.0 s in Arabic on a throttled phone profile; it was
  2.3 s. Page turn measured on 2026-11-30, technical spec §9, on the same
  profile: 58 to 94 ms at the median in both scripts, nine in ten turns within about 65 to
  125 ms; it was about 200 ms for the IndoPak page. Under the target at the median, not for
  every turn.)_
- **Self-hostable:** CapRover, Postgres, RustFS; no third-party cloud for user data.

## 7. Plan (summary; details in `docs/plan/`)

| When                  | Milestone                                                                     |
| --------------------- | ----------------------------------------------------------------------------- |
| Sep 28 – Oct 4 (done) | Foundation; unit 2 from the sheet with its games; ḥalaqāt; the sheikh assigns |
| Oct 5 – Oct 18        | IndoPak muṣḥaf: coloured pages, tap for the rule, reciter word by word        |
| Oct 19 – Nov 1        | Recording, his listening queue and voice notes; letter lab; units 1, 3, 4     |
| Nov 2 – Nov 29        | Pilot ḥalaqa; the speech check measured against the sheikh                    |
| Then                  | Live lessons, AI flags he confirms, madd to waqf, Madīna muṣḥaf, Warsh        |

Dates depend on the portfolio capacity decision in the roadmap.
Each step ships to staging and is usable on its own.

## 8. Questions for the sheikh (they decide the first content pack)

1. **Iqlāb:** we teach it with ghunna, as the sheet does. Does he confirm?
2. **His muṣḥaf:** which IndoPak edition, 13, 15 or 16 lines? _Answered 2026-10-04: 15 lines,
   the edition with Urdu word meanings (al-Bayān fī maʿānī kalimāt al-Qurʾān al-Karīm bil-lugha
   al-Urdiyya); ADR-0017 update._
3. **Reference voice:** which reciter should students imitate?
4. **His lessons:** one-to-one or a ḥalqa, how often live, and will he review the rule texts
   (or record short examples himself)?
5. **The name:** is ʿArḍa right for this?
