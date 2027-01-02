/** English (ADR-0020); typed against the German source catalog. */
import type { Messages } from './de';

export const en: Messages = {
  nav: {
    brand: 'ʿArḍa',
    label: 'Main navigation',
    today: 'Today',
    path: 'Path',
    mushaf: 'Muṣḥaf',
    lab: 'Lab',
    plan: 'Plan',
    sheikh: 'Sheikh',
  },
  brand: {
    tagline: 'Recite, be heard, be corrected.',
  },
  language: { label: 'Language' },
  today: {
    eyebrow: 'Today',
    greeting: (name) => (name ? `Assalāmu ʿalaikum, ${name}` : 'Assalāmu ʿalaikum'),
    account: 'Account',
    signIn: 'Sign in',
    offline: 'Offline – keep learning; your sheikh sees it the next time you connect.',
    fromSheikh: 'From my sheikh',
    noTasks: 'No assignments yet',
    noTasksHint:
      'As soon as he marks a passage in the muṣḥaf for you, it appears here at the top, with a due date.',
    connect: 'Connect with your sheikh',
    connectHint: 'Sign in and join his ḥalaqa by link or QR code.',
    nextUnit: 'Next on the path · Unit 2',
    openCard: 'Open the rule card',
    legend: 'Colours in the muṣḥaf',
    saveProgress: 'Keep your progress',
    saveProgressHint:
      'You can practise without an account. Sign in so your progress is saved and the same on all your devices.',
    saveProgressAction: 'Sign in to keep it',
  },
  engagement: {
    title: 'Your progress',
    level: (level) => `Level ${level}`,
    xp: (points) => `${points} XP`,
    toNext: (left) => `${left} XP to the next level`,
    today: (points) => `+${points} XP today`,
    streak: (days) => (days === 1 ? '1 day in a row' : `${days} days in a row`),
    streakStart: 'Practise today to start a streak.',
    streakToday: 'Practised today.',
    streakOpen: 'Practise today to keep your streak.',
    shields: (count) => (count === 1 ? '1 streak shield' : `${count} streak shields`),
    shieldHint:
      'Every 7 days of practice earn a streak shield (at most 2). It covers a missed day.',
    quests: {
      title: 'For today',
      hint: 'Three small goals, the same every day.',
      names: {
        round: (goal) => (goal === 1 ? 'Finish a round' : `Finish ${goal} rounds`),
        'right-answers': (goal) => `${goal} right answers`,
        variety: (goal) => `Practise in ${goal} different ways`,
      },
      progress: (progress, goal) => `${progress} / ${goal}`,
      done: 'done',
      bonus: (points) => `+${points} XP`,
      allDone: 'All three done for today.',
    },
    badges: {
      title: 'Badges',
      intro: 'What you have done so far. Each badge is earned once.',
      count: (earned, total) => `${earned} of ${total} badges`,
      open: 'See the badges',
      back: 'Back to Today',
      earned: 'earned',
      pending: 'still open',
      names: {
        'first-round': { name: 'First round', hint: 'Finished a round.' },
        'first-card': { name: 'First rule', hint: 'Read a rule card to its end.' },
        'perfect-round': {
          name: 'No mistakes',
          hint: 'A round of at least ten questions without a mistake.',
        },
        'all-letters': { name: 'All 28', hint: 'Sorted all 28 letters right.' },
        'first-unit': { name: 'First test', hint: 'Passed the test of a unit.' },
        'all-units': { name: 'The whole path', hint: 'Passed the test of every unit.' },
        'streak-7': { name: 'A week', hint: 'Practised 7 days in a row.' },
        'streak-30': { name: 'A month', hint: 'Practised 30 days in a row.' },
        'level-5': { name: 'Level 5', hint: 'Reached level 5.' },
        'level-10': { name: 'Level 10', hint: 'Reached level 10.' },
      },
    },
  },
  rules: {
    ghunna: { name: 'Ghunna', hint: 'nasal sound, 2 counts (ikhfāʾ, idghām, iqlāb)' },
    qalqala: { name: 'Qalqala', hint: 'echo of ق ط ب ج د with sukūn' },
    silent: { name: 'Silent', hint: 'written, not pronounced' },
    'madd-2': { name: 'Madd 2', hint: 'natural lengthening, 2 counts' },
    'madd-4': { name: 'Madd 4–5', hint: 'joined or separated lengthening' },
    'madd-6': { name: 'Madd 6', hint: 'necessary lengthening, 6 counts' },
    tafkhim: { name: 'Tafkhīm', hint: 'heavy, the tongue raised' },
  },
  path: {
    eyebrow: 'Path',
    units: {
      1: {
        title: 'Unit 1 · Makhārij and ṣifāt',
        intro:
          'Where each letter is made: five areas, seventeen points, all 28 letters in the lab. At the end you hear ten words from across the lab.',
      },
      2: {
        title: 'Unit 2 · Nūn sākina and tanwīn',
        intro:
          'The letter after nūn sākina or tanwīn decides how you say it: 28 letters, four rules – 6 + 6 + 1 + 15.',
      },
      3: {
        title: 'Unit 3 · Ghunna and mīm sākina',
        intro:
          'Ghunna always lasts 2 counts. With mīm sākina the next letter decides: bāʾ, mīm or any other.',
      },
      4: {
        title: 'Unit 4 · Qalqala',
        intro: 'Five letters bounce back when they rest: ق ط ب ج د – quṭbu jadd.',
      },
      5: {
        title: 'Unit 5 · Madd',
        intro:
          'How long a long vowel sounds: 2 counts by nature, 4–5 before a hamza, 6 before a shadda or sukūn.',
      },
      6: {
        title: 'Unit 6 · Tafkhīm and tarqīq',
        intro:
          'Heavy or light: seven letters are always heavy; the lām of Allāh and the rāʾ follow the vowel.',
      },
      7: {
        title: 'Unit 7 · Waqf and ibtidāʾ',
        intro: 'How to stop and start again – and what the signs in your muṣḥaf say.',
      },
      8: {
        title: 'Unit 8 · Riwāyāt',
        intro:
          'What other riwāyāt read differently from Ḥafṣ – above all Warsh, recited in both by the same voice.',
      },
    },
    lab: 'Open the letter lab',
    letters: (count) => (count === 1 ? '1 letter' : `${count} letters`),
    next: 'These are all eight units. Review them until they hold.',
  },
  ruleCard: {
    shellProgress: 'Progress',
    play: (sura, aya) => `Listen: sūra ${sura}, āya ${aya}`,
    inQuran: 'In the Qurʾān:',
    eyebrow: (unit) => `Unit ${unit} · Understand`,
    close: 'Close',
    progress: (index, total) => `Card ${index} of ${total}`,
    draft: 'Draft',
    draftHint: 'Not yet reviewed by your sheikh.',
    letters: 'When one of these letters follows',
    examples: 'Examples',
    lettersShadda: 'These letters with shadda',
    lettersSukun: 'These letters with sukūn',
    allOtherLetters: 'Every letter except bāʾ and mīm',
    decides: 'decides the rule',
    followerKey: 'underlined = the letter that decides',
    clear: 'no colour = said clearly',
    colourKey: (colour, name, hint) => `${colour} = ${name}, ${hint}`,
    colours: {
      ghunna: 'green',
      qalqala: 'blue',
      silent: 'grey',
      'madd-2': 'light red',
      'madd-4': 'red',
      'madd-6': 'dark red',
      tafkhim: 'violet',
    },
    cases: {
      inside: 'inside a word',
      across: 'across two words',
      tanwin: 'after tanwīn',
    },
    withGhunna: 'with ghunna',
    withoutGhunna: 'without ghunna',
    exceptions: 'Exception: inside one word it stays clear (Iẓhār)',
    sourcesDiffer: 'Sources differ',
    sources: {
      iqlabGhunna:
        'One source teaches iqlāb without ghunna. We teach it with ghunna, like your sheet.',
    },
    teacherNote: 'Your sheikh’s note: none yet.',
    counts: (min, max) => (min === max ? `${min} counts` : `${min}–${max} counts`),
    maddLetters: 'The madd letters: alif after fatḥa, wāw after ḍamma, yāʾ after kasra',
    thenHamza: 'Then comes a hamza:',
    weights: { heavy: 'heavy (tafkhīm)', light: 'light (tarqīq)' },
    lettersAlways: 'These seven letters are always heavy',
    when: {
      'lam-heavy': 'After fatḥa or ḍamma – and when the recitation starts with it',
      'lam-light': 'After kasra, also after tanwīn',
      'ra-heavy':
        'With fatḥa or ḍamma; sākin after fatḥa or ḍamma, after hamzat al-waṣl or before a heavy letter',
      'ra-light': 'With kasra; sākin after kasra',
    },
    lightKey: 'no colour = light (tarqīq)',
    twoFourSix: '2, 4 or 6 counts',
    waqfWhen: {
      'waqf-sukun':
        'The last vowel falls away and the letter rests (sukūn) – also after ḍammatān and kasratān.',
      'madd-iwad': 'Fatḥatān becomes a long ā: 2 counts.',
      'waqf-ha': 'Tāʾ marbūṭa (ة) becomes a resting hāʾ (هْ).',
      'madd-arid': 'A madd letter before the last letter becomes ʿāriḍ when you stop.',
      'madd-lin': 'Wāw or yāʾ sākina after fatḥa before the last letter: līn.',
      'ibtida-fatha': 'In the article “al-” you begin with fatḥa.',
      'ibtida-damma': 'If the third letter has an original ḍamma, you begin with ḍamma.',
      'ibtida-kasra': 'Otherwise you begin with kasra – also in اسْم, ابْن, امْرَأَة.',
    },
    waqfKey: 'no colour = the place in question',
    signs: 'Signs in the muṣḥaf',
    previous: 'Back',
    next: 'Next',
    done: 'To the unit',
  },
  cards: {
    izhar: {
      title: 'Say it clearly before the six throat letters',
      steps: [
        'Spot nūn sākina or tanwīn.',
        'Is the next letter one of the six throat letters? Then it is iẓhār.',
        'Say the nūn clearly: no ghunna, no merging.',
        'Move straight on to the throat letter, without a pause.',
      ],
      tip: 'It is called iẓhār ḥalqī because all six letters come from the throat (ḥalq).',
    },
    idgham: {
      title: 'Nūn merges into the next word',
      steps: [
        'Spot nūn sākina or tanwīn at the end of a word.',
        'If the next word starts with one of the six letters, the nūn merges into it.',
        'With yanmū a ghunna of 2 counts remains; with lām and rāʾ it falls away.',
        'Only across two words: inside one word it stays clear (see the exception).',
      ],
      tip: 'Memory word: yarmalūn – its letters are the six.',
    },
    iqlab: {
      title: 'Nūn becomes mīm before bāʾ',
      steps: [
        'Spot nūn sākina or tanwīn before bāʾ',
        'Turn the “n” into an “m”',
        'Close the lips and hold the ghunna for 2 counts',
        'Open the lips into the bāʾ',
      ],
      tip: 'The muṣḥaf often writes a small mīm over the nūn or tanwīn.',
    },
    ikhfa: {
      title: 'Nūn is hidden, with ghunna',
      steps: [
        'Spot nūn sākina or tanwīn before one of the 15 letters.',
        'The tongue does not press: the nūn is hidden, not said.',
        'Hold the ghunna for 2 counts, the mouth already set for the next letter.',
        'Then say the letter.',
      ],
      tip: 'Memory aid: the first letters of “ṣif dhā thanā kam jāda shakhṣun qad samā / dum ṭayyiban zid fī tuqan ḍaʿ ẓālimā”.',
    },
    ghunna: {
      title: 'Nūn and mīm with shadda: always ghunna',
      steps: [
        'Spot a nūn or mīm with shadda (نّ مّ).',
        'Ghunna is a nasal sound from the khayshūm: hold it for 2 counts.',
        'Check yourself: if you hold your nose, the sound stops.',
        'Strength of the ghunna: shadda → ikhfāʾ and iqlāb → idghām → plain nūn or mīm.',
      ],
      tip: 'Ghunna belongs to nūn and mīm themselves: even without a rule it sounds softly.',
    },
    'ikhfa-shafawi': {
      title: 'Mīm sākina before bāʾ: hidden, with ghunna',
      steps: [
        'Spot a mīm sākina (مْ) at the end of a word.',
        'If the next word starts with bāʾ, it is ikhfāʾ shafawī.',
        'Close the lips lightly, without pressing, and hold the ghunna for 2 counts.',
        'Then open into the bāʾ.',
      ],
      tip: '“Shafawī” means “of the lips”: mīm and bāʾ both come from the lips.',
    },
    'idgham-shafawi': {
      title: 'Mīm sākina before mīm: merged, with ghunna',
      steps: [
        'Spot a mīm sākina before a mīm.',
        'The two mīms merge into one mīm with shadda.',
        'Hold the ghunna for 2 counts.',
      ],
      tip: 'It is also called idghām mithlayn ṣaghīr: two identical letters, the first resting.',
    },
    'izhar-shafawi': {
      title: 'Mīm sākina before all other letters: clear',
      steps: [
        'Spot a mīm sākina before any letter but bāʾ and mīm.',
        'Say the mīm clearly, without ghunna and without merging.',
        'Especially before wāw and fāʾ: do not close the lips too early and hide nothing.',
      ],
      tip: 'Iẓhār shafawī applies before 26 letters: all but bāʾ and mīm.',
    },
    qalqala: {
      title: 'The bounce of ق ط ب ج د with sukūn',
      steps: [
        'Spot one of the five letters ق ط ب ج د (quṭbu jadd) with sukūn.',
        'Touch the point of articulation and release it quickly: a short bounce.',
        'The bounce is not a vowel: add no “a”, “i” or “u”.',
        'When stopping at the end of a word (e.g. أَحَدْ), the bounce is strongest.',
      ],
      tip: 'Mnemonic: quṭbu jadd (قُطْبُ جَدٍّ) – its letters are the five.',
    },
    'madd-tabii': {
      title: 'The natural madd: 2 counts',
      steps: [
        'Spot a madd letter: alif after fatḥa, wāw sākina after ḍamma, yāʾ sākina after kasra – or the small alif.',
        'If no hamza and no shadda or sukūn follows, it is madd ṭabīʿī.',
        'Hold the vowel exactly 2 counts – no shorter, no longer.',
      ],
      tip: 'One count (ḥaraka) is about as long as bending a finger. Every longer madd builds on these 2.',
    },
    'madd-muttasil': {
      title: 'A hamza in the same word: 4–5 counts',
      steps: [
        'Spot a madd letter with the madda sign ( ٓ ).',
        'If the hamza is in the same word, it is madd muttaṣil (joined) – it is obligatory (wājib).',
        'Hold it 4 or 5 counts and keep the same length throughout one recitation.',
      ],
      tip: 'Typical words: جَآءَ, السَّمَآءُ, شَآءَ – the hamza follows within the word.',
    },
    'madd-munfasil': {
      title: 'A hamza in the next word: 4–5 counts',
      steps: [
        'Spot a madd letter at the end of a word.',
        'If the next word starts with a hamza, it is madd munfaṣil (separated).',
        'Hold it 4 or 5 counts, as long as madd muttaṣil in the same recitation.',
        'If you stop after the first word, it stays at 2 counts.',
      ],
      tip: 'يَٰٓأَيُّهَا and هَٰٓؤُلَآءِ belong here too: “yā” and “hā” are words of their own, only written together.',
    },
    'madd-lazim': {
      title: 'A shadda or sukūn after it: 6 counts',
      steps: [
        'Spot a madd letter with the madda sign.',
        'If a letter with shadda (or sukūn) follows in the same word, it is madd lāzim (necessary).',
        'Always hold the full 6 counts, even when reading fast.',
      ],
      tip: 'The letters at the start of some sūras are held the same way, e.g. الٓمٓ: “lām” and “mīm” 6 counts each.',
    },
    tafkhim: {
      title: 'The seven heavy letters',
      steps: [
        'Spot one of the seven letters خ ص ض غ ط ق ظ – mnemonic: خُصَّ ضَغْطٍ قِظْ.',
        'Raise the back of the tongue towards the palate: the sound becomes full and dark.',
        'These letters are always heavy, with every vowel and with sukūn.',
        'All other letters are light – except the lām of Allāh and the rāʾ, which the next cards teach.',
      ],
      tip: 'An alif after a heavy letter sounds heavy with it (قَالَ), after a light one light (كَانَ).',
    },
    'lam-jalala': {
      title: 'The lām in the name Allāh',
      steps: [
        'Spot the doubled lām in the name Allāh (اللَّه), also with a prefix: وَاللَّهِ, بِاللَّهِ, لِلَّهِ.',
        'Look at the vowel before it: after fatḥa or ḍamma the lām is heavy.',
        'After kasra it is light – also after a tanwīn, which becomes “-ni” before hamzat al-waṣl.',
        'If you start your recitation with Allāh, it is heavy.',
      ],
      tip: 'Every other lām is light, also in لَعَلَّهُمْ or اللَّهْوِ.',
    },
    ra: {
      title: 'Rāʾ: heavy or light',
      steps: [
        'With fatḥa or ḍamma the rāʾ is heavy; with kasra it is light.',
        'When the rāʾ rests (sukūn), the vowel before it decides: heavy after fatḥa or ḍamma, light after kasra.',
        'Exceptions: after hamzat al-waṣl (ارْجِعِي) and before a heavy letter in the same word (مِرْصَادًا) it stays heavy.',
        'Do not roll the rāʾ: one tap of the tongue tip is enough.',
      ],
      tip: 'How the rāʾ sounds when you stop is taught in unit 7.',
    },
    waqf: {
      title: 'How to stop at the end of a word',
      steps: [
        'Stop at the end of a word, never in the middle.',
        'The last vowel falls away and the letter rests: أَحَدٌ → أَحَدْ.',
        'Fatḥatān becomes a long ā: عَلِيمًا → عَلِيمَا.',
        'Tāʾ marbūṭa becomes hāʾ: رَحْمَةٌ → رَحْمَهْ.',
        'If the word ends in a long vowel, it stays as it is: قَالُوا.',
      ],
      tip: 'A qalqala letter at the end bounces most when you stop on it (الْفَلَقْ).',
    },
    'madd-arid': {
      title: 'Madd when stopping: 2, 4 or 6',
      steps: [
        'If a madd letter stands before the last letter, the letter after it rests when you stop.',
        'This madd is called ʿāriḍ (passing): you may hold it 2, 4 or 6 counts.',
        'Wāw or yāʾ sākina after fatḥa (قُرَيْشْ, خَوْفْ) are called līn: also 2, 4 or 6.',
        'Keep the same length throughout one recitation.',
      ],
      tip: 'If you read on without stopping, ʿāriḍ becomes a natural madd of 2 counts, and the wāw or yāʾ of līn is not lengthened at all.',
    },
    'waqf-signs': {
      title: 'The signs in the muṣḥaf',
      steps: [
        'The small signs above the text tell you whether you may, should or must stop.',
        'A sign belongs to the word it follows.',
        'At the end of an āya you may always stop.',
      ],
      tip: 'Your IndoPak muṣḥaf has further signs (ط, ز, ص, قف); they follow.',
    },
    ibtida: {
      title: 'Beginning with hamzat al-waṣl',
      steps: [
        'You say hamzat al-waṣl (ٱ) only when you begin with the word.',
        'In the article “al-” you begin with fatḥa: الْحَمْدُ.',
        'If the third letter has an original ḍamma, you begin with ḍamma: ادْعُ.',
        'Otherwise you begin with kasra: اقْرَأْ, اهْدِنَا.',
      ],
      tip: 'If you read on from the word before, hamzat al-waṣl falls away.',
    },
    riwayat: {
      title: 'What is a riwāya?',
      steps: [
        'The Qurʾān has come down in ten recognised readings (qirāʾāt), each from an imām.',
        'Each imām has two narrators; what one of them passes on is called a riwāya.',
        'You read Ḥafṣ ʿan ʿĀṣim. Every riwāya is Qurʾān; none is better than another.',
        'They differ in pronunciation and in some words; all of them are soundly transmitted.',
      ],
      tip: 'If your imām reads differently from you, it is no mistake: he likely reads another riwāya.',
    },
    'warsh-madd': {
      title: 'Held longer',
      steps: [
        'Warsh holds the separated madd 6 counts.',
        'A madd after a hamza (ءَامَنُوا) he may hold 2, 4 or 6 counts: badal.',
        'Listen to ʿAbd al-Bāsiṭ: the same āya in Ḥafṣ and in Warsh.',
      ],
      tip: 'You keep reading Ḥafṣ: 4 to 5 counts in the separated madd, 2 in badal.',
    },
    'warsh-hamza': {
      title: 'Carried over or replaced',
      steps: [
        'Naql: when a hamza follows a resting letter at the end of a word, it falls away and its vowel moves to the letter before: qada-flaḥa.',
        'Ibdāl: a resting hamza at the start of the root becomes the long vowel: mākūl.',
      ],
      tip: 'The Warsh muṣḥaf writes these places with signs of its own; here you see them marked in the Ḥafṣ text.',
    },
    'warsh-sounds': {
      title: 'Lighter, heavier, between a and i',
      steps: [
        'Taqlīl: at the āya ends of eleven sūras, aḍ-Ḍuḥā among them, the alif maqṣūra sounds between a and i.',
        'Rāʾ: after kasra or a resting yāʾ Warsh reads the rāʾ light, even with fatḥa: baṣīran.',
        'Lām: after ṣād, ṭāʾ or ẓāʾ he reads a lām with fatḥa heavy: ṣalātihim.',
      ],
      tip: 'Warsh reads the lām of Allāh as Ḥafṣ does.',
    },
    'other-words': {
      title: 'Other words, other riwāyāt',
      steps: [
        'Other riwāyāt read some words differently: Warsh, Qālūn and ad-Dūrī read مَلِكِ for مَٰلِكِ.',
        'Only Ḥafṣ reads كُفُوًا with wāw; Shuʿba, Warsh, Qālūn and ad-Dūrī read it with hamza: كُفُؤًا.',
        'Qālūn may say عَلَيْهِمُو; ad-Dūrī leans the ā of النَّاسِ towards e.',
      ],
      tip: 'Both readings are transmitted; both are Qurʾān.',
    },
  },
  riwayat: {
    hafs: {
      name: 'Ḥafṣ ʿan ʿĀṣim',
      short: 'Ḥafṣ',
      where: 'Your riwāya; most Muslims read it.',
    },
    shuba: {
      name: 'Shuʿba ʿan ʿĀṣim',
      short: 'Shuʿba',
      where: 'ʿĀṣim’s second narrator; rarely read today.',
    },
    warsh: {
      name: 'Warsh ʿan Nāfiʿ',
      short: 'Warsh',
      where: 'Read in Morocco, Algeria, Mauritania and West Africa.',
    },
    qalun: {
      name: 'Qālūn ʿan Nāfiʿ',
      short: 'Qālūn',
      where: 'Read above all in Libya and Tunisia.',
    },
    duri: {
      name: 'ad-Dūrī ʿan Abī ʿAmr',
      short: 'ad-Dūrī',
      where: 'Read above all in Sudan and Chad.',
    },
  },
  riwayaCard: {
    list: 'The riwāyāt',
    hafs: 'Ḥafṣ',
    source:
      'Recitation: ʿAbd al-Bāsiṭ ʿAbd aṣ-Ṣamad, murattal in Ḥafṣ and in Warsh, EveryAyah.com',
    play: (riwaya: string, sura: number, aya: number) =>
      `Listen to ${riwaya}: sūra ${sura}, āya ${aya}`,
    changes: {
      'madd-munfasil': {
        name: 'Separated madd',
        what: 'Warsh holds it 6 counts, Ḥafṣ 4 to 5.',
      },
      'madd-badal': {
        name: 'Madd after a hamza (badal)',
        what: 'Warsh may hold it 2, 4 or 6 counts, Ḥafṣ holds 2.',
      },
      naql: {
        name: 'Hamza carried over (naql)',
        what: 'The hamza falls away; its vowel moves to the resting letter before it.',
      },
      ibdal: {
        name: 'Hamza becomes a madd (ibdāl)',
        what: 'A resting hamza at the start of the root becomes the long vowel.',
      },
      taqlil: {
        name: 'Between a and i (taqlīl)',
        what: 'The alif at the end of these āyāt sounds between fatḥa and kasra.',
      },
      'ra-tarqiq': {
        name: 'Light rāʾ',
        what: 'After kasra or a resting yāʾ Warsh reads the rāʾ light, even with fatḥa.',
      },
      'lam-taghliz': {
        name: 'Heavy lām',
        what: 'After ṣād, ṭāʾ or ẓāʾ Warsh reads a lām with fatḥa heavy.',
      },
      word: {
        name: 'Another word',
        what: 'Other riwāyāt read another word or form here.',
      },
      sila: {
        name: 'Wāw after the mīm (ṣila)',
        what: 'Qālūn may join a wāw to the mīm of the plural.',
      },
      imala: {
        name: 'Leaning to e (imāla)',
        what: 'ad-Dūrī leans the ā of an-nās towards e when it has kasra.',
      },
    },
  },
  signs: {
    lazim: {
      name: 'Must stop',
      meaning: 'Stop here: reading on would change the meaning.',
    },
    mamnu: {
      name: 'Do not stop',
      meaning: 'Do not stop here; if you must, begin again a little before.',
    },
    jaiz: {
      name: 'Stopping allowed',
      meaning: 'Stopping and reading on are equally good.',
    },
    'wasl-awla': {
      name: 'Reading on is better',
      meaning: 'You may stop, but reading on is better.',
    },
    'waqf-awla': {
      name: 'Stopping is better',
      meaning: 'You may read on, but stopping is better.',
    },
    muanaqa: {
      name: 'At one of two places',
      meaning: 'The signs come in pairs: stop at one or the other, not at both.',
    },
    sakta: {
      name: 'Sakta',
      meaning: 'A short pause without breath, then on – in four places in Ḥafṣ.',
    },
  },
  games: {
    eyebrow: (unit) => `Unit ${unit} · Practise`,
    practise: 'Practise',
    progress: (index, total) => `${index} / ${total}`,
    seconds: (seconds) => `${seconds.toLocaleString('en')} s`,
    xp: (points) => `+${points} XP`,
    options: 'Rules',
    whichRule: {
      title: 'Which rule?',
      intro:
        'Ten real words from your sheet: look at the letter after nūn sākina or tanwīn.',
      question: 'Which rule applies to the marked nūn or tanwīn?',
    },
    sort: {
      title: 'Sort the 28',
      intro: 'Every letter belongs to exactly one rule. How fast can you sort all 28?',
      question: 'Nūn sākina before this letter – which rule?',
      best: (seconds) => `Best time: ${seconds.toLocaleString('en')} s`,
      newBest: 'New best time!',
    },
    review: {
      title: 'Review',
      intro: 'What you mixed up comes back – until it holds.',
      none: 'Nothing is due right now. Well done!',
      open: (count) => (count === 1 ? 'Review 1 card' : `Review ${count} cards`),
    },
    good: 'good',
    check: 'check',
    rightAnswer: 'Right is',
    follows: 'followed by',
    insideWord: 'inside one word, the exception',
    toReview: 'This goes into your review.',
    next: 'Next',
    finish: 'See results',
    score: (right, total) => `${right} of ${total} right`,
    newCards: (count) =>
      count === 0
        ? 'No new review cards.'
        : count === 1
          ? '1 card goes into your review.'
          : `${count} cards go into your review.`,
    again: 'Again',
    test: {
      title: 'Unit test',
      intro: 'Ten questions from the unit. Eight right answers pass it.',
      open: 'Take the test',
      passed: 'Passed',
      passedNext: (unit) => `Passed – on to unit ${unit}.`,
      passedLast: 'Passed – every unit done.',
      passedOpen: (unit) => `Passed – the test of unit ${unit} is still open.`,
      notYet: (need, total) =>
        `Not passed yet: it takes ${need} of ${total}. Review the cards and try again.`,
      recommended: (unit) => `Recommended after the test of unit ${unit}.`,
    },
    back: 'To the unit',
    hold: {
      title: 'Hold the ghunna',
      intro: 'Hum the ghunna with the beat: two counts, not one, not three.',
      how: 'You see a word with nūn or mīm with shadda and hear a beat. Hum the ghunna and keep the button down while you do: two whole beats, from one beat to the one after the next. Then let go.',
      noMicrophone:
        'Nothing is recorded: you hum for yourself, the button only measures how long.',
      start: 'Start',
      question: 'Hold the ghunna on the marked letter: 2 counts.',
      tempo: {
        calm: 'Calm tempo',
        brisk: 'A little brisker – two counts stay two counts.',
      },
      hold: 'Press, hold and hum',
      holding: 'Holding …',
      tapStart: 'Tap and hum',
      tapEnd: 'Tap to end',
      sound: 'Hear the beat',
      taps: 'Tap instead of holding',
      verdict: {
        good: 'Two counts.',
        short: 'Too short: hold for two whole beats.',
        long: 'Too long: let go after two whole beats.',
      },
      held: (counts) => `Held: about ${counts} counts.`,
    },
    unit3: {
      title: 'Which rule? · Unit 3',
      intro: 'Mīm sākina or shadda: ten words, four rules.',
      question: 'Which rule applies to the marked mīm or nūn?',
    },
    qalqala: {
      title: 'Qalqala letters',
      intro: 'Is the letter one of quṭbu jadd? All 28, one after another.',
      question: 'With a sukūn, does this letter bounce back?',
      yes: 'Qalqala',
      no: 'no qalqala',
      isOne: 'is one of quṭbu jadd',
      isNot: 'is not one of quṭbu jadd',
    },
    maddLength: {
      title: 'How long?',
      intro: 'Ten real words, one madd marked: 2, 4–5 or 6 counts?',
      question: 'How long do you hold the marked letter?',
      lengths: {
        'two-counts': '2 counts',
        'four-counts': '4–5 counts',
        'six-counts': '6 counts',
      },
      why: {
        'madd-tabii': 'no hamza, shadda or sukūn after it',
        'madd-muttasil': 'a hamza in the same word',
        'madd-munfasil': 'a hamza at the start of the next word',
        'madd-lazim': 'a shadda or sukūn in the same word',
      },
    },
    weight: {
      title: 'Heavy or light?',
      intro: 'Ten real words: is the marked rāʾ or lām of Allāh heavy or light?',
      question: 'Do you say the marked letter heavy or light?',
      answers: { heavy: 'heavy', light: 'light' },
      /** Why: the rāʾ or the lām of Allāh, sākin where a rāʾ rests, and the vowel. */
      why: (card, reason) => {
        const reasons = {
          fatha: 'with fatḥa',
          damma: 'with ḍamma',
          kasra: 'with kasra',
          'after-fatha': 'after fatḥa',
          'after-damma': 'after ḍamma',
          'after-kasra': 'after kasra',
          'after-wasla': 'after hamzat al-waṣl',
          'before-heavy': 'before a heavy letter',
          start: 'at the start of the recitation',
          'stop-after-fatha': 'at a stop, after fatḥa',
          'stop-after-damma': 'at a stop, after ḍamma',
          'stop-after-kasra': 'at a stop, after kasra',
          'stop-after-ya': 'at a stop, after yāʾ sākina',
        };
        // A rāʾ without a vowel of its own rests (sākin).
        const own = ['fatha', 'damma', 'kasra'].includes(reason);
        const sakin = card === 'ra' && !own ? 'sākin ' : '';
        return `${card === 'ra' ? 'Rāʾ' : 'Lām of Allāh'} ${sakin}${reasons[reason]}`;
      },
    },
    stopStart: {
      title: 'Stop and start',
      intro:
        'Ten real words: how does the word end when you stop, which vowel do you begin with?',
      questionStop: 'How does the word end when you stop on it?',
      questionStart: 'Which vowel do you begin the word with?',
      answers: {
        'stop-sukun': 'on sukūn',
        'stop-alif': 'on a long ā',
        'stop-ha': 'on hāʾ',
        'start-fatha': 'with fatḥa',
        'start-damma': 'with ḍamma',
        'start-kasra': 'with kasra',
      },
      why: {
        'waqf-sukun': 'the last vowel falls away',
        'madd-iwad': 'fatḥatān becomes ā',
        'waqf-ha': 'tāʾ marbūṭa becomes hāʾ',
        'madd-arid': 'a madd before the last letter',
        'madd-lin': 'līn before the last letter',
        'ibtida-fatha': 'the article al-',
        'ibtida-damma': 'the third letter has an original ḍamma',
        'ibtida-kasra': 'the third letter has no original ḍamma',
      },
    },
    signs: {
      title: 'The signs',
      intro: 'Seven signs of the muṣḥaf: what does each one ask of you?',
      question: 'What does the sign at the end tell you?',
    },
    warshChanges: {
      title: 'What does Warsh change?',
      intro: 'Ten words in Ḥafṣ: what does Warsh read differently at the marked place?',
      question: 'What does Warsh change at the marked place?',
    },
    hafsOrWarsh: {
      title: 'Ḥafṣ or Warsh?',
      intro:
        'ʿAbd al-Bāsiṭ recites each āya in one of the two riwāyāt. Can you hear which?',
      question: 'Which riwāya do you hear? Listen for the marked place.',
      play: 'Listen',
      hafs: 'That was Ḥafṣ; in Warsh:',
      warsh: 'That was Warsh:',
    },
    shadda: 'nūn or mīm with shadda',
  },
  halaqa: {
    mine: 'My ḥalaqāt',
    none: 'You are not in a ḥalaqa yet. Ask your sheikh for the invite link, or show him this page.',
    noneTeacher: 'You have not opened a ḥalaqa yet.',
    teacherOf: (name) => (name ? `with ${name}` : 'with your sheikh'),
    waiting: 'waiting for approval',
    oneToOne: 'One-to-one',
    students: (count) => (count === 1 ? '1 student' : `${count} students`),
    pending: (count) => (count === 1 ? '1 waiting' : `${count} waiting`),
    create: {
      title: 'New ḥalaqa',
      name: 'Name',
      placeholder: 'e.g. Juzʾ ʿAmma, Tuesdays',
      oneToOne: 'One-to-one (exactly one student)',
      submit: 'Open ḥalaqa',
    },
    invite: {
      title: 'Invite',
      hint: 'Share the link or show the QR code. Whoever joins waits until you approve.',
      create: 'Create invite link',
      renew: 'Create a new link',
      validUntil: (date) => `Valid until ${date}. A new link replaces this one.`,
      hidden: (date) =>
        `A link is active until ${date}. It is shown only when created; a new link replaces it.`,
      copy: 'Copy link',
      copied: 'Link copied.',
      share: 'Share',
      revoke: 'Withdraw link',
      revoked: 'The link no longer works.',
      qr: 'QR code to join',
    },
    waitingTitle: 'Waiting for approval',
    approve: 'Accept',
    reject: 'Decline',
    membersTitle: 'Students',
    remove: 'Remove',
    noMembers: 'Nobody yet. Share the invite link.',
    leave: 'Leave ḥalaqa',
    retry: 'Try again',
    back: 'To my ḥalaqāt',
    join: {
      heading: 'Join a ḥalaqa',
      eyebrow: 'Invitation',
      title: (name) => `Ḥalaqa “${name}”`,
      signIn: 'Sign in to join. You will come back here afterwards.',
      confirm: 'Join',
      pending:
        'Requested. As soon as your sheikh approves you, you see the ḥalaqa and his assignments.',
      active: 'You are already in this ḥalaqa.',
      missing: 'Open your sheikh’s invite link or scan his QR code.',
    },
  },
  assignments: {
    title: 'Assignments',
    kinds: {
      learn: 'Learn',
      read: 'Read',
      recite: 'Recite again',
      practise: 'Practise',
    },
    range: (sura, from, to) =>
      from === to ? `Sūra ${sura}, āya ${from}` : `Sūra ${sura}, āyāt ${from}–${to}`,
    times: (count) => (count === 1 ? 'once' : count === 2 ? 'twice' : `${count} times`),
    rangeWords: (sura, from, wordFrom, to, wordTo) =>
      from !== to
        ? `Sūra ${sura}, āya ${from} word ${wordFrom} to āya ${to} word ${wordTo}`
        : wordFrom === wordTo
          ? `Sūra ${sura}, āya ${from}, word ${wordFrom}`
          : `Sūra ${sura}, āya ${from}, words ${wordFrom}–${wordTo}`,
    focus: 'Focus on',
    variant: (rule) =>
      rule === 'idgham-ghunna'
        ? 'with ghunna'
        : rule === 'idgham-no-ghunna'
          ? 'without ghunna'
          : null,
    due: (date) => `by ${date}`,
    dueToday: 'due today',
    overdue: (date) => `overdue since ${date}`,
    from: (name, halaqa) => (name ? `from ${name} · ${halaqa}` : halaqa),
    markDone: 'Done',
    done: 'Done – your sheikh sees it.',
    doneOn: (date) => `done on ${date}`,
    undo: 'Not done after all',
    openCard: 'Open the rule card',
    play: 'Play the game',
    more: (count) => (count === 1 ? '1 more assignment' : `${count} more assignments`),
    none: 'No assignments in this ḥalaqa yet.',
    older: 'Show older',
    forAll: 'for everyone',
    forStudent: (name) => `for ${name}`,
    doneCount: (done, of) => `${done} of ${of} done`,
    doneBy: 'Done by',
    remove: 'Withdraw',
    /** Pages of a printed muṣḥaf (ADR-0014 update 2026-10-07). */
    pages: (from: number, to: number) =>
      from === to ? `Page ${from}` : `Pages ${from}–${to}`,
    layouts: {
      'indopak-15': 'IndoPak, 15 lines',
      madina: 'Madīna',
    },
    form: {
      title: 'Give an assignment',
      who: 'For',
      everyone: 'all students',
      kind: 'Kind',
      sura: 'Sūra',
      from: 'from āya',
      to: 'to āya',
      rule: 'Rule',
      noRule: 'none',
      repetitions: 'How often',
      due: 'Due on',
      note: 'Note (optional)',
      submit: 'Give assignment',
      given: 'Assignment given.',
      by: 'What',
      byAyat: 'Sūra and āyāt',
      byPages: 'Pages',
      layout: 'Muṣḥaf',
      pageFrom: 'from page',
      pageTo: 'to page',
      onPages: 'On these pages:',
    },
  },
  mushaf: {
    eyebrow: 'Muṣḥaf',
    packs: {
      'uthmani-hafs-fatiha-baqara': 'al-Fātiḥa and al-Baqara',
      'uthmani-hafs-juz30': 'Juzʾ ʿAmma',
      'indopak-hafs-fatiha-baqara': 'al-Fātiḥa and al-Baqara',
      'indopak-hafs-juz30': 'Juzʾ ʿAmma',
    },
    title: 'Muṣḥaf',
    scriptLabel: 'Script',
    scripts: {
      indopak: {
        name: 'IndoPak',
        note: "IndoPak script as in your sheikh's muṣḥaf (15 lines), riwāyat Ḥafṣ.",
      },
      uthmani: {
        name: 'Madīna',
        note: 'ʿUthmānī script as in the Madīna muṣḥaf, riwāyat Ḥafṣ.',
      },
    },
    sura: (number) => `Sūra ${number}`,
    ayat: (count) => (count === 1 ? '1 āya' : `${count} āyāt`),
    loading: 'Loading the muṣḥaf …',
    saved: 'Saved for offline use',
    notSaved: 'Online only: this device cannot keep it.',
    failure: {
      offline: 'Open the muṣḥaf once with a connection; after that it works offline too.',
      checksum: 'The muṣḥaf data arrived damaged. Please reload the page.',
      invalid: 'The muṣḥaf data arrived damaged. Please reload the page.',
      missing: 'This sūra is not in the muṣḥaf yet.',
      missingPage: 'This page is not in the muṣḥaf yet.',
    },
    tap: 'Tap a word to see its rules. Swipe to turn the page; zoom in with two fingers.',
    colours: 'Tajwīd colours',
    player: {
      label: 'Listen',
      playPage: 'Listen to the page',
      play: 'Play',
      stop: 'Stop',
      aya: (sura: number, aya: number) =>
        aya === 0 ? `Sūra ${sura} · Basmala` : `Sūra ${sura} · Āya ${aya}`,
      nowPlaying: 'Now playing',
      pause: 'Pause',
      resume: 'Go on',
      reciter: 'Reciter',
      speed: 'Speed',
      loop: 'Repeat',
      reciters: {
        'husary-muallim': 'al-Ḥuṣarī · teaching (muʿallim)',
        husary: 'al-Ḥuṣarī · murattal',
        maher: 'Māhir al-Muʿayqilī',
      },
      failed: 'The recitation does not load. Check your connection.',
      sourceAudio: 'Recitation: EveryAyah.com',
      sourceTimings: 'Word timings: quran-align (Collin Fair), CC BY 4.0',
      sourceQuranicAudio: 'Māhir al-Muʿayqilī’s recitation: QuranicAudio.com',
      sourceQua: 'Māhir al-Muʿayqilī’s word timings: Quranic Universal Audio, CC BY 4.0',
    },
    all: 'All sūras',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    page: (n: number) => `Page ${n}`,
    /** The page last read in this script, on Today and in the muṣḥaf list. */
    continue: 'Continue reading',
    range: (from, to) =>
      from === to
        ? `Your assignment: āya ${from}`
        : `Your assignment: āyāt ${from}–${to}`,
    word: (sura, aya, n) => `Sūra ${sura}, āya ${aya}, word ${n}`,
    noRule: 'No rule is marked here: read it clearly.',
    follows: (rule) => `decides the rule before it: ${rule}`,
    close: 'Close',
    open: 'Open in the muṣḥaf',
    assign: 'Give an assignment here',
    pick: 'Tap the first and then the last word of the assignment.',
    cancel: 'Cancel',
    halaqa: 'Ḥalaqa',
    sources: 'Sources',
    text: 'Text: Tanzil Project (CC BY 3.0)',
    textIndopak: 'IndoPak text: DigitalKhatt (MIT)',
    rules: 'Tajwīd rules: cpfair/quran-tajweed (CC BY 4.0)',
  },
  signIn: {
    eyebrow: 'Sign in',
    title: 'Welcome to ʿArḍa',
    intro:
      'Sign in so your sheikh can hear your recitations and give you assignments. No password: we send you a link and a code.',
    linkFailed: 'The link has expired or was already used. Just ask for a new one.',
    email: 'Email address',
    emailPlaceholder: 'you@example.com',
    sendLink: 'Send link',
    sentTo: (email) => `✓ Link sent to ${email}`,
    sentHint:
      'Open the email on this device and tap “Sign in to ʿArḍa”. The link and the code are valid for 15 minutes. Nothing arrived? Check your spam folder too.',
    codeLabel:
      'Does your mail app open the link in its own browser? Then enter the 6-digit code from the email here:',
    code: 'Sign-in code',
    confirm: 'Sign in',
    resend: 'Send again',
    otherEmail: 'Use another email address',
    sendFailed: 'The sign-in link could not be sent.',
    signInFailed: 'Signing in did not work.',
    passkey: 'Sign in with a passkey',
  },
  account: {
    eyebrow: 'Account',
    roles: { student: 'Student', teacher: 'Sheikh / teacher', admin: 'Admin' },
    devices: 'Signed-in devices',
    unknownDevice: 'Unknown device',
    thisDevice: 'this device',
    endOthers: 'Sign out other devices',
    endedOthers: (count) =>
      count === 1 ? '1 other device signed out.' : `${count} other devices signed out.`,
    addPasskey: 'Add a passkey',
    passkeyAdded: 'Passkey added.',
    signOut: 'Sign out',
    languageHint:
      'You see the app, receive emails and read your sheikh’s feedback in this language.',
  },
  twoFactor: {
    title: 'Two-factor sign-in',
    intro:
      'The admin area also needs a code from an authenticator app (for example Google Authenticator, Microsoft Authenticator or 1Password).',
    setUp: 'Set up',
    scan: 'Scan the QR code with your authenticator app, or type in the key.',
    qr: 'QR code for the authenticator app',
    secret: 'Key',
    code: 'Six-digit code',
    confirm: 'Confirm',
    confirmNeeded: 'Confirm this session with a code from your authenticator app.',
    confirmed: 'Confirmed for this session.',
  },
  admin: {
    eyebrow: 'Admin',
    title: 'People and roles',
    open: 'Open the admin area',
    intro:
      'Make a sheikh a teacher here. He has to have signed in once before. Every change is logged.',
    search: 'Search (e-mail or name)',
    searchButton: 'Search',
    none: 'Nobody found.',
    role: 'Role',
    you: 'you',
    blocked: 'blocked',
    block: 'Block',
    unblock: 'Unblock',
    saved: (name) => `Saved: ${name}`,
    more: 'Load more',
    unverified: 'e-mail not confirmed',
    audit: {
      title: 'Audit log',
      intro: 'Who changed what – newest entries first. The log cannot be edited.',
      none: 'No entries yet.',
      when: 'When',
      by: 'By',
      about: 'About',
      halaqa: 'Ḥalaqa',
      ip: 'IP address',
      gone: 'deleted account',
      goneHalaqa: 'deleted ḥalaqa',
      retry: 'Try again',
      roleChange: (from, to) => `${from} → ${to}`,
      actions: {
        'user.role_changed': 'Role changed',
        'user.disabled': 'Account blocked',
        'user.enabled': 'Account unblocked',
        'account.deleted': 'Account deleted',
        'account.2fa_enabled': 'Second factor set up',
        'halaqa.invite_created': 'Invitation created',
        'halaqa.invites_revoked': 'Invitations revoked',
        'halaqa.member_approved': 'Member approved',
        'halaqa.member_removed': 'Member removed',
        'speech.evaluation_opted_in': 'Evaluation of pronunciation hints allowed',
        'speech.evaluation_opted_out': 'Evaluation of pronunciation hints withdrawn',
      },
    },
  },
  passkey: {
    'already-added': 'This device already has a passkey for ʿArḍa.',
    'stale-session':
      'For your safety: sign in again (link or code), then you can add a passkey.',
    'unknown-passkey':
      'ʿArḍa does not know this passkey (any more). Sign in with a link or code.',
    'not-verified': 'Please confirm with your face, fingerprint or your device PIN.',
    'rate-limited': 'Too many attempts – please try again in a few minutes.',
    offline: 'No connection – try again in a moment.',
    failed: 'That did not work. Try again, or use a link or code.',
  },
  install: {
    title: 'Install ʿArḍa as an app',
    intro:
      'With its own icon and full screen, without a store. What you know by heart then works in flight mode too.',
    install: 'Install',
    how: 'How to do it',
    notNow: 'Not now',
    installed: 'You already have ʿArḍa as an app.',
    ios: 'iPhone and iPad',
    iosSteps: [
      'Open this page in Safari.',
      'Tap “Share”. If you do not see it, it is in the page menu.',
      'Scroll down and choose “Add to Home Screen”.',
      'Leave “Open as Web App” on and tap “Add”.',
    ],
    android: 'Android',
    androidSteps: [
      'Open this page in Chrome.',
      'Tap the three-dot menu at the top.',
      'Choose “Install and create shortcut”, then “Install”.',
    ],
    progress: 'Your progress',
    progressHint:
      'The installed app may start empty, above all on an iPhone. Sign in here and in the app, and everything is there. In the app, type the code from the mail, because the link opens the browser. Then open the app once with a network before you use it in flight mode.',
  },
  hifz: {
    kept: {
      saving: 'Saving the texts for flight mode …',
      ready: 'Works in flight mode too: the texts are on this device.',
      missing: 'Not saved for flight mode yet. Open the app briefly with a network.',
    },
    eyebrow: 'By heart',
    title: 'Ḥifẓ revision',
    intro:
      'Say what you know by heart. Every day you get a portion to revise; what is weak comes back sooner.',
    today: 'Today',
    todayEmpty:
      'What do you already know by heart? Revise a part of it every day so that it stays.',
    start: 'Choose what I know',
    choose: 'Change the selection',
    open: 'Revise today',
    openCount: (open: number, all: number) =>
      open === 0
        ? 'Done for today.'
        : open === all
          ? all === 1
            ? '1 passage for today'
            : `${all} passages for today`
          : `${open} of ${all} passages left`,
    nothing: 'Nothing is due today. You can still revise any passage.',
    done: 'Done for today, mā shāʾ Allāh. Come back tomorrow.',
    begin: 'Start',
    goOn: 'Continue',
    pages: 'Pages a day, at most',
    pagesAuto: (pages: number) => `automatic (${pages})`,
    size: (pages: string) => `about ${pages} pages`,
    round: (days: number) =>
      days === 1
        ? 'This revises everything every day.'
        : `This takes you through everything in about ${days} days. Missed days do not make the portion bigger.`,
    all: 'Everything you know by heart',
    boxes: {
      1: 'weak',
      2: 'unsure',
      3: 'fair',
      4: 'good',
      5: 'firm',
    },
    untried: 'new',
    rated: 'revised today',
    chooseTitle: 'What do you know by heart?',
    chooseIntro:
      'Choose a whole juzʾ or single sūras. You can choose what the app has as muṣḥaf text.',
    juz: (n: number) => `Whole juzʾ ${n}`,
    suras: 'Single sūras',
    partly: 'in part',
    ready: 'Done',
    hint: 'Recite from memory. Show an āya only once you have said it or cannot go on.',
    before: 'Before it comes',
    lastStuck: (ayat: string) => `Stuck last time: āya ${ayat}`,
    show: (aya: number) => `Show āya ${aya}`,
    hide: (aya: number) => `Hide āya ${aya}`,
    showAll: 'Show all',
    hideAll: 'Hide all',
    stuck: (aya: number) => `Stuck (āya ${aya})`,
    how: 'How did it go?',
    ratings: { firm: 'Firm', shaky: 'With hesitation', lost: 'Could not' },
    ownView: 'This is your own view. How well you recite is for your sheikh to say.',
    backIn: (days: number) => (days === 1 ? 'back tomorrow' : `back in ${days} days`),
    back: 'To the overview',
    unknown: 'This passage is not in your selection.',
  },
  plan: {
    eyebrow: 'Just for you',
    title: 'My study plan',
    intro:
      'Note what you want to learn and revise, and what you found hard. Only you see these notes; with an account you have them on all your devices.',
    newNote: 'New note',
    kind: 'Kind of note',
    kinds: { learn: 'Learn', review: 'Revise', difficulty: 'Difficulties' },
    text: 'Note',
    placeholder: {
      learn: 'e.g. memorise two pages of al-Baqara',
      review: 'e.g. revise Sūra al-Mulk',
      difficulty: 'e.g. my ḍād still sounds like dāl',
    },
    where: 'Where in the Qurʾān (optional)',
    whereNone: 'no place',
    whereAyat: 'Āyāt of a sūra',
    wherePages: 'Pages of the muṣḥaf',
    add: 'Add note',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    remove: 'Delete',
    done: { learn: 'Learnt', review: 'Revised', difficulty: 'Solved' },
    empty: {
      learn: 'Nothing planned yet. What do you want to learn next?',
      review: 'Nothing to revise noted yet.',
      difficulty:
        'No difficulties noted. Write down what you find hard so you remember it.',
    },
    todayEmpty: 'Note what you want to learn and revise, and what you found hard.',
    more: (count) => `and ${count} more`,
    open: 'Open study plan',
  },
  speech: {
    optIn: {
      title: 'Measuring the automatic check',
      what: 'An automatic check listens to your recordings and gives your sheikh hints. Before it ever shows students anything, we measure how often it agrees with him. You can allow your recordings to be counted in that.',
      points: [
        'Only whether the check and your sheikh say the same of a word is counted. Nobody hears your recordings who could not before.',
        'Your recordings are not used for training and do not leave our servers.',
        'You can take this back at any time; your recordings then stop counting at once.',
      ],
      on: (day) => (day ? `Allowed since ${day}.` : 'Allowed.'),
      off: 'Not allowed.',
      give: 'Allow',
      revoke: 'Take back',
      loadFailed: 'Whether you allowed this could not be loaded just now.',
      retry: 'Load again',
    },
    agreement: {
      title: 'The automatic check and you',
      intro: (recordings, students) =>
        `How often the hints of the automatic check and your marks say the same of a word. From ${recordings} answered recordings of ${students} students who allowed it.`,
      rule: 'Rule',
      compared: 'Words',
      agree: 'agree',
      falseAlarms: 'hint only',
      misses: 'you only',
      percent: (value) => `${value}%`,
      gate: 'threshold reached',
      gateNote: (occurrences, percent) =>
        `A rule is shown to students at the earliest when at least ${occurrences} words are compared and you agree on ${percent}%. “Hint only”: the check hinted, you did not mark the word; “you only”: you marked it for this rule, the check found it good. The numbers here are a measure only – that is not decided automatically.`,
    },
  },
  struggles: {
    title: 'Rule by rule',
    intro:
      'Who still struggles with which rule: mistakes in the games that have not stuck yet, and quick remarks and marked words in the answers of the last 90 days.',
    none: 'Nobody is struggling with a rule right now, or nothing has been practised yet.',
    open: (count) =>
      count === 1 ? '1 game mistake open' : `${count} game mistakes open`,
    remarks: (count) => `noted ${count}×`,
    marks: (count) => (count === 1 ? '1 word marked' : `${count} words marked`),
    last: (day) => `last ${day}`,
    topics: { madd: 'Madd (lengthening)', makhraj: 'Pronouncing the letters (makhārij)' },
    card: 'Rule card',
    unnamed: 'no name',
    studentNote:
      'Your sheikh sees which tajwīd rules you still make mistakes on in the games: only how many, not your answers.',
  },
  arda: {
    title: 'ʿArḍ notebook',
    intro:
      'Who recited which sūra when, with your verdict. Answered recordings appear here by themselves; add what was recited in class.',
    none: 'Nothing recorded yet.',
    sura: (n) => `Sūra ${n}`,
    times: (count) => (count === 1 ? 'once' : count === 2 ? 'twice' : `${count} times`),
    last: (day) => `last ${day}`,
    history: 'History',
    hideHistory: 'Close history',
    fromRecording: 'Recording',
    inPerson: 'In class',
    formTitle: 'Add a recitation from class',
    student: 'Student',
    day: 'Day',
    verdict: 'Verdict',
    submit: 'Add',
    written: 'Added.',
    remove: 'Remove',
    former: 'Former students',
    mine: 'Your ʿarḍ',
    mineIntro: 'Which sūras you recited to your sheikh and how he found them.',
  },
  recite: {
    voiceNote: 'Voice note (optional, up to 2 minutes)',
    voiceRecord: 'Record a voice note',
    voiceRemove: 'Remove voice note',
    showOriginal: 'Show the original',
    hideOriginal: 'Hide the original',
    noTranslation: 'No translation available – these are your sheikh’s own words.',
    voiceFrom: (name) =>
      name ? `Voice note from ${name}` : 'Voice note from your sheikh',
    markedWords: 'Marked words',
    topicFor: (word) => `Rule for ${word}`,
    noTopic: '– no rule –',
    marksHint: 'While you listen, tap the words that are not right yet.',
    marked: 'marked',
    hinted: 'hint of the automatic check',
    hintsTitle: 'Hints of the automatic check',
    hintsNote:
      'For you only, not for the student. Listen closely at these places – you decide.',
    marksCount: (count) => (count === 1 ? '1 word marked' : `${count} words marked`),
    record: 'Record',
    title: (sura, from, to) =>
      from === to
        ? `Record sūra ${sura} · āya ${from}`
        : `Record sūra ${sura} · āyāt ${from}–${to}`,
    recordAssignment: 'Record the assignment',
    recordSection: 'Record this passage',
    /** One sūra's part of a page assignment that runs across sūras. */
    recordPart: (name: string, from: number, to: number) =>
      `Record ${name} ${from}–${to}`,
    consentTitle: 'Before you record',
    consentText:
      'Only you and the teachers of the ḥalaqa you send it to can hear your recording. It stays private until you delete it and is used for nothing else.',
    consentAgree: 'I agree',
    start: 'Start recording',
    stop: 'Stop',
    running: (time) => `Recording · ${time}`,
    again: 'Record again',
    send: 'Send to my sheikh',
    sendTo: 'Send to',
    sent: 'Sent. Your sheikh will listen to it.',
    queued: 'Saved. It will be sent as soon as you are online again.',
    noHalaqa: "Join your sheikh's ḥalaqa first; then you can send him recordings.",
    denied: 'The microphone is not allowed. Allow it in your browser settings.',
    unsupported: 'This browser cannot record.',
    close: 'Close',
    pending: (count) =>
      count === 1
        ? '1 recording is waiting for a connection.'
        : `${count} recordings are waiting for a connection.`,
    mine: 'Your recitations',
    waiting: 'waiting for your sheikh',
    verdicts: { good: 'good', again: 'again' },
    from: (name) => (name ? `${name} writes:` : 'Your sheikh writes:'),
    delete: 'Delete',
    queue: 'To listen to',
    queueEmpty: 'No recording is waiting right now.',
    answered: 'Answered',
    good: 'Good',
    againVerdict: 'Again',
    remark: 'Quick remark',
    noRemark: '– none –',
    note: 'Your own words (optional)',
    answer: 'Send answer',
    change: 'Change',
    older: 'Show older',
    seconds: (ms) => `${Math.max(1, Math.round(ms / 1000))} s`,
    range: (sura, from, to) =>
      from === to ? `Sūra ${sura} · āya ${from}` : `Sūra ${sura} · āyāt ${from}–${to}`,
  },
  errors: {
    second_factor_required: 'Confirm the two-factor sign-in first.',
    cannot_change_self: 'You cannot change your own role here.',
    invalid_code: 'The code is not right.',
    locked: 'Too many wrong codes. Wait 15 minutes.',
    already_enabled: 'Two-factor sign-in is already set up.',
    not_set_up: 'Set up two-factor sign-in first.',
    invalid_query: 'The search is not valid.',
    offline: 'No connection.',
    unauthorized: 'Please sign in.',
    forbidden: 'You are not allowed to do this.',
    not_found: 'Not found.',
    invalid_body: 'The input is not valid.',
    invalid_redirect: 'Invalid return address.',
    cross_origin: 'This request came from another site.',
    INVALID_OTP: 'The code is not correct.',
    OTP_EXPIRED: 'The code has expired – ask for a new link.',
    TOO_MANY_ATTEMPTS: 'Too many wrong attempts – ask for a new link.',
    invite_invalid:
      'This link has expired or is not valid. Ask your sheikh for a new one.',
    halaqa_full: 'This one-to-one ḥalaqa already has a student.',
    too_many_halaqat: 'You have reached the maximum number of ḥalaqāt.',
    too_many_assignments: 'This ḥalaqa has reached the maximum number of assignments.',
    too_many_recordings:
      'You have reached the maximum number of recordings. Delete older ones.',
    too_many_entries: 'This student already has a great many entries in the notebook.',
    too_large: 'The recording is too long.',
    unsupported_media_type: 'This recording format is not supported.',
    not_reviewed: 'Answer the recording first, then record the voice note.',
    generic: (status) => `Server error (${status}).`,
  },
  remarks: {
    ghunnaShort: 'Ghunna too short – hold it for 2 counts.',
    ghunnaLong: 'Ghunna too long – only 2 counts.',
    nunTooClear: 'Nūn too clear – it is hidden here (ikhfāʾ).',
    qalqalaMissing: 'Qalqala missing – let the sound bounce back briefly.',
    maddShort: 'Madd too short – lengthen it more.',
    good: 'Good, keep it like this.',
    sinVoiced: 'Your sīn buzzes – keep it voiceless and sharp, never like a z.',
    zayVoiceless: 'Zāy is voiced – let it buzz, but keep it thin.',
    raRolled: 'Rāʾ with the tip of the tongue, one light tap – do not roll it.',
  },
  feedback: {
    catalogFailed: 'This language will not load right now.',
    retry: 'Try again',
    eyebrow: 'For the sheikh',
    title: 'Feedback in your students’ language',
    intro:
      'Write in your language. Each student reads quick remarks in their own language; ʿArḍa translates free text, and tajwīd terms and āyāt stay unchanged.',
    quick: 'Quick remarks',
    write: 'Your own feedback',
    from: 'I write in',
    to: 'Student reads in',
    placeholder: 'e.g. Your ghunna on “min sharri” was too short.',
    preview: 'What your student reads',
    translate: 'Show translation',
    machine: 'machine-translated',
    original: 'Original',
    sameLanguage: 'Same language – no translation needed.',
    unavailable: {
      not_configured: 'Translation is not set up on this server.',
      limit: 'Daily translation limit reached – it continues tomorrow.',
      refused: 'Translation not available. Your student gets the original.',
      failed: 'Translation not possible right now. Your student gets the original.',
    },
  },
  lab: {
    eyebrow: 'Lab',
    title: 'Letter lab',
    intro:
      'Where does a sound come from? The head shows the five areas. Pick a letter: you see its point, hear real words and practise the difference.',
    sets: {
      first: {
        title: 'First set: Sīn, Zāy, Ṣād and Rāʾ',
        hint: 'The three whistling letters and Rāʾ – often the hardest for German speakers.',
      },
      throat: {
        title: 'The throat: Hamza, Hāʾ, ʿAyn, Ḥāʾ, Ghayn and Khāʾ',
        hint: 'Six sounds from the throat, from the deepest up. German has only the h and the glottal stop – the others are new.',
      },
      tongueBack: {
        title: 'Back and middle of the tongue: Qāf, Kāf, Jīm, Shīn and Yāʾ',
        hint: 'Five sounds from the body of the tongue. Qāf and Kāf sit close together – here you learn to keep them apart.',
      },
      tongueTip: {
        title: 'Ḍād and the tip of the tongue: Ḍād, Ṭāʾ, Dāl and Tāʾ',
        hint: 'Three sounds from the same place – heavy, voiced, breathed – and Ḍād, which only Arabic has. Here you hear what sets them apart.',
      },
      teeth: {
        title: 'The teeth, Lām and Nūn: Thāʾ, Dhāl, Ẓāʾ, Lām and Nūn',
        hint: 'Three sounds with the tip of the tongue at the upper front teeth – German speakers easily turn them into s and z –, and Lām and Nūn from the gum ridge.',
      },
      lips: {
        title: 'The lips: Fāʾ, Bāʾ, Mīm and Wāw',
        hint: 'Four sounds from the lips, almost all familiar. Here it is about the details: qalqala, ghunna and rounded lips.',
      },
    },
    more: 'All 28 letters are here. Your sheikh is still checking the drawing and the texts.',
    draft: 'Draft – the sheikh is still checking',
    back: 'To the lab',
    /** Unit 1's test, heard across the whole lab (ADR-0024). */
    unitTest:
      'Ten words from across the lab, by ear only. Each one says which letters it could be.',
    diagram: {
      title: 'The head from the side',
      description:
        'Side view of the head with five areas: Jawf (mouth space), Ḥalq (throat), Lisān (tongue), Shafatān (lips) and Khayshūm (nasal cavity).',
      legend: 'The five areas',
      play: 'Show the movement',
      licence:
        'Drawing and movement: ʿArḍa, CC BY 4.0 – a draft, your sheikh is still checking both.',
    },
    areas: {
      jawf: { name: 'Jawf', gloss: 'mouth and throat space: the long vowels' },
      halq: { name: 'Ḥalq', gloss: 'throat: six letters' },
      lisan: { name: 'Lisān', gloss: 'tongue: eighteen letters' },
      shafatan: { name: 'Shafatān', gloss: 'lips: four letters' },
      khayshum: { name: 'Khayshūm', gloss: 'nasal cavity: the ghunna' },
    },
    points: {
      whistle: { line1: 'Tongue tip', line2: 'front teeth' },
      ra: { line1: 'Tongue tip', line2: 'gum ridge' },
      halqDeep: { line1: 'Deepest part', line2: 'of the throat' },
      halqMid: { line1: 'Middle', line2: 'of the throat' },
      halqNear: { line1: 'Upper part', line2: 'of the throat' },
      tongueFar: { line1: 'Back of tongue', line2: 'soft palate' },
      tongueBack: { line1: 'Back of tongue', line2: 'just before Qāf' },
      tongueMid: { line1: 'Mid-tongue', line2: 'hard palate' },
      tongueSide: { line1: 'Edge of tongue', line2: 'upper molars' },
      tongueTip: { line1: 'Tip of tongue', line2: 'tooth roots' },
      teeth: { line1: 'Tip of tongue', line2: 'incisor edges' },
      lam: { line1: 'Front edges', line2: 'gum ridge' },
      nun: { line1: 'Tip of tongue', line2: 'before Lām' },
      lipTeeth: { line1: 'Lower lip', line2: 'upper teeth' },
      lips: { line1: 'Both', line2: 'lips' },
    },
    letters: {
      sin: {
        name: 'Sīn',
        short: 'light, sharp, voiceless',
        makhraj:
          'The tip of the tongue rests at the lower front teeth (some teach: the upper). A narrow gap stays open between tongue and upper teeth – the air whistles through it.',
        mistakes: [
          'German voices an s before a vowel: “Sonne” sounds like [z]. So Sīn easily becomes Zāy. Keep Sīn voiceless and sharp – no buzz.',
          'Do not make it heavy: Sīn is light. Raise the back of the tongue and it sounds like Ṣād.',
          'Do not lisp: the tongue stays behind the teeth. If it shows, it becomes Thāʾ.',
        ],
      },
      zay: {
        name: 'Zāy',
        short: 'light, buzzing',
        makhraj:
          'Like Sīn and Ṣād: the tip of the tongue rests at the lower front teeth (some teach: the upper), a narrow gap stays open, the air whistles through.',
        mistakes: [
          'Zāy is voiced: put your hand on your throat – you feel the buzz.',
          'It stays thin and light: never heavy like Ṣād, never like the German z (ts).',
          'Do not let it go voiceless before sukūn or at the end of a word, as German does (“Haus”). Otherwise it becomes Sīn.',
        ],
      },
      sad: {
        name: 'Ṣād',
        short: 'heavy, full',
        makhraj:
          'The same point as Sīn: the tip of the tongue at the front teeth, a narrow gap. On top, the back of the tongue rises and lies broadly against the palate.',
        mistakes: [
          'Ṣād is heavy: the back of the tongue rises to the palate (iṭbāq). The sound becomes full and dark.',
          'Sīn is light: the back of the tongue stays low. You also hear the difference in the vowel after it.',
          'Heavy does not mean voiced: Ṣād stays voiceless like Sīn, without a buzz.',
        ],
      },
      ra: {
        name: 'Rāʾ',
        short: 'one light tap of the tongue tip',
        makhraj:
          'The tip of the tongue, with a little of its back, taps the gum ridge behind the upper front teeth – slightly further back than for Nūn.',
        mistakes: [
          'With the tip of the tongue, not in the throat: no German throat r.',
          'One single light tap, not rolled. You learn takrīr in order to avoid it.',
          'Do not swallow it at the end of a word as in German “Vater”: the Rāʾ is pronounced.',
          'Heavy or light depends on the vowel: heavy with fatḥa or ḍamma, light with kasra.',
        ],
      },
      hamza: {
        name: 'Hamza',
        short: 'a clear onset of the voice',
        makhraj:
          'The deepest part of the throat, at the larynx: the glottis closes for a moment and opens with a jolt – the same place as Hāʾ.',
        mistakes: [
          'You know it from German: the glottal stop in “be-achten” or “Spiegel-ei”. That is how Hamza begins – clearly, not swallowed.',
          'Do not press: Hamza is a short, firm onset (Shidda). Pressed from the middle of the throat it becomes ʿAyn – أَلِيمٌ (“painful”) turns into عَلِيمٌ (“knowing”).',
          'Make it heard in the middle of a word and before sukūn too; do not skip it.',
        ],
      },
      ha: {
        name: 'Hāʾ',
        short: 'a soft breath',
        makhraj:
          'The deepest part of the throat, like Hamza: the air flows out freely, without friction.',
        mistakes: [
          'Hāʾ is the German h – but always heard: before sukūn and at the end of a word too, where German swallows it (“sehen”).',
          'Do not scrape or press: a narrow throat turns Hāʾ into Ḥāʾ – أُهِلَّ becomes أُحِلَّ, another word.',
          'Soft and whispered (Hams): no humming.',
        ],
      },
      ayn: {
        name: 'ʿAyn',
        short: 'pressed, from the middle of the throat, voiced',
        makhraj:
          'The middle of the throat: it narrows, and the voice goes on sounding. A full, pressed sound – German has nothing like it.',
        mistakes: [
          'Do not drop it or replace it with the glottal stop: عَلِيمٌ (“knowing”) would become أَلِيمٌ (“painful”).',
          'The voice keeps sounding (Tawassuṭ): no hard stop as with Hamza.',
          'Keep it light (Istifāl): the vowel after ʿAyn is not dark.',
        ],
      },
      hha: {
        name: 'Ḥāʾ',
        short: 'a strong breath from the narrowed throat',
        makhraj:
          'The middle of the throat, like ʿAyn: the throat narrows and the air rubs audibly – without voice.',
        mistakes: [
          'Not like the German h: without the narrowing أُحِلَّ (“was made lawful”) becomes أُهِلَّ (“was invoked”).',
          'Not like the ch in “Bach”: there the back of the tongue rubs the palate – that is Khāʾ. For Ḥāʾ the mouth stays free, only the throat narrows.',
          'Voiceless (Hams): if it hums, it becomes ʿAyn.',
        ],
      },
      ghayn: {
        name: 'Ghayn',
        short: 'heavy, voiced, a soft friction',
        makhraj:
          'The upper part of the throat, near the mouth, like Khāʾ: the air rubs at the back and the voice sounds with it.',
        mistakes: [
          'Close to the German uvular r in “rot”, but it does not rattle: Ghayn rubs softly and evenly.',
          'Voiced: without the hum it becomes Khāʾ – غَيْرَ (“except”) turns into خَيْرَ (“good”).',
          'Heavy (Istiʿlāʾ): the back of the tongue rises, the vowel after it sounds full.',
        ],
      },
      kha: {
        name: 'Khāʾ',
        short: 'heavy, voiceless, like the ch in “Bach”',
        makhraj:
          'The upper part of the throat, near the mouth, like Ghayn: the air rubs audibly, without voice.',
        mistakes: [
          'Like the ch in “Bach”, never like in “ich”: the light ch is too far forward.',
          'Heavy (Istiʿlāʾ): the vowel after it sounds dark and full – خَلَقَ, not light.',
          'Do not confuse it with Ḥāʾ: Khāʾ rubs higher up; for Ḥāʾ only the throat narrows.',
        ],
      },
      qaf: {
        name: 'Qāf',
        short: 'heavy, deep, with qalqala',
        makhraj:
          'The very back of the tongue rises to the soft palate above it and closes briefly – further back than Kāf.',
        mistakes: [
          'Not like the k in German or English: Qāf is made further back, at the soft palate – otherwise قَدْحًا (“striking sparks”) becomes كَدْحًا (“toil”).',
          'Heavy (Istiʿlāʾ): the back of the tongue rises, the vowel after it sounds full and dark.',
          'No breath after it: Qāf is voiced and firm. With sukūn it bounces briefly (qalqala) – ٱلْقَدْرِ.',
        ],
      },
      kaf: {
        name: 'Kāf',
        short: 'light, with a breath',
        makhraj:
          'The back of the tongue against the palate, a little further forward and lower than for Qāf.',
        mistakes: [
          'Stay light (Istifāl): the vowel after it sounds bright. A dark Kāf sounds like Qāf.',
          'With a soft breath (Hams), above all with sukūn – audible, but not overdone.',
          'Do not pull it back to Qāf: otherwise كَدْحًا (“toil”) becomes قَدْحًا (“striking sparks”).',
        ],
      },
      jim: {
        name: 'Jīm',
        short: 'firm, voiced, with qalqala',
        makhraj:
          'The middle of the tongue against the hard palate above it – the same place as Shīn and Yāʾ.',
        mistakes: [
          'Firm (Shidda): the tongue closes completely, like the j in “jungle” – not soft like the s in “measure”.',
          'Voiced: without voice and without the closure it becomes Shīn – جَآءَ (“he came”) becomes شَآءَ (“he willed”).',
          'With sukūn, Jīm bounces briefly (qalqala), without adding a vowel.',
        ],
      },
      shin: {
        name: 'Shīn',
        short: 'voiceless, the air spreads',
        makhraj:
          'The middle of the tongue towards the hard palate, like Jīm and Yāʾ – but not closed: the air flows through and spreads in the mouth (Tafashshī).',
        mistakes: [
          'Like the sh in “ship”, but without pushing the lips forward: they stay relaxed.',
          'Not like Sīn: for Shīn the middle of the tongue meets the palate, not the tip at the teeth; it does not whistle.',
          'Light (Istifāl) and voiceless (Hams): no buzz like the s in “measure”.',
        ],
      },
      ya: {
        name: 'Yāʾ',
        short: 'soft, voiced, like the y in “yes”',
        makhraj:
          'The middle of the tongue towards the hard palate, like Jīm and Shīn – with room between, the sound flows on.',
        mistakes: [
          'Like the y in “yes”: soft, without friction and without a stop.',
          'Do not let it become Jīm: the tongue does not press against the palate – otherwise سُيِّرَتْ (“set in motion”) becomes سُجِّرَتْ (“set ablaze”).',
          'A Yāʾ with a vowel is a consonant, not a long vowel: يَوْمِ begins with y, not with i.',
        ],
      },
      dad: {
        name: 'Ḍād',
        short: 'heavy, voiced, only in Arabic',
        makhraj:
          'One edge of the tongue – or both – rests against the upper molars, and the tongue rises broadly to the palate. The sound runs along the whole edge (Istiṭāla).',
        mistakes: [
          'Not like the d in German or English: Ḍād is heavy, the tongue lies broadly against the palate – otherwise بَعْضَ (“some”) becomes بَعْدَ (“after”).',
          'Not like Ẓāʾ: the tip of the tongue stays behind the teeth and does not show.',
          'No qalqala with sukūn: Ḍād is not one of ق ط ب ج د.',
        ],
      },
      tta: {
        name: 'Ṭāʾ',
        short: 'heavy, firm, with qalqala',
        makhraj:
          'The tip of the tongue at the roots of the upper front teeth, like Dāl and Tāʾ. The back of the tongue also lies broadly against the palate.',
        mistakes: [
          'Not like a plain t: Ṭāʾ is heavy (Iṭbāq), the vowel after it sounds full and dark.',
          'No breath (Jahr): the German or English t is aspirated, Ṭāʾ is not – the breath is held.',
          'With sukūn, Ṭāʾ bounces briefly (qalqala).',
        ],
      },
      dal: {
        name: 'Dāl',
        short: 'light, voiced, with qalqala',
        makhraj:
          'The tip of the tongue at the roots of the upper front teeth, like Ṭāʾ and Tāʾ.',
        mistakes: [
          'Do not let it turn into t at the end of a word or before sukūn, as German does (“Rad”): Dāl stays voiced and bounces (qalqala).',
          'Stay light: a heavy Dāl sounds like Ḍād – بَعْدَ (“after”) becomes بَعْضَ (“some”).',
          'Do not confuse it with Tāʾ: without voice, هَادُوا۟ (“those who are Jewish”) becomes هَاتُوا۟ (“bring!”).',
        ],
      },
      ta: {
        name: 'Tāʾ',
        short: 'light, with a breath',
        makhraj:
          'The tip of the tongue at the roots of the upper front teeth, like Ṭāʾ and Dāl.',
        mistakes: [
          'Stay light (Istifāl): the vowel after it sounds bright. A dark Tāʾ becomes Ṭāʾ.',
          'With a soft breath (Hams), above all with sukūn – like an ordinary t, but not overdone.',
          'Do not voice it: if it buzzes, it becomes Dāl – هَاتُوا۟ (“bring!”) becomes هَادُوا۟.',
        ],
      },
      tha: {
        name: 'Thāʾ',
        short: 'light, voiceless, like th in “think”',
        makhraj:
          'The tip of the tongue touches the edges of the upper front teeth – it shows a little.',
        mistakes: [
          'Not like s: the tongue has to reach the teeth. If it stays behind them, Thāʾ becomes Sīn.',
          'Voiceless (Hams): if it buzzes, it becomes Dhāl.',
          'Stay light (Istifāl): if the back of the tongue rises, it sounds heavy like Ẓāʾ.',
        ],
      },
      dha: {
        name: 'Dhāl',
        short: 'light, voiced, like th in “this”',
        makhraj:
          'The same place as Thāʾ: the tip of the tongue at the edges of the upper front teeth.',
        mistakes: [
          'Not like z: the tongue has to reach the teeth. If it stays behind them, Dhāl becomes Zāy.',
          'Voiced (Jahr): without voice it becomes Thāʾ.',
          'Stay light (Istifāl): a heavy Dhāl becomes Ẓāʾ.',
        ],
      },
      zza: {
        name: 'Ẓāʾ',
        short: 'heavy, voiced, the tongue at the teeth',
        makhraj:
          'The same place as Dhāl: the tip of the tongue at the edges of the upper front teeth. The back of the tongue also lies broadly against the palate.',
        mistakes: [
          'Not like z: the tongue has to reach the teeth, or it becomes a heavy Zāy.',
          'Heavy (Iṭbāq): the vowel after it sounds full and dark – otherwise it becomes Dhāl.',
          'Do not confuse it with Ḍād: for Ẓāʾ the tip of the tongue is at the teeth, for Ḍād the edge of the tongue is at the molars.',
        ],
      },
      lam: {
        name: 'Lām',
        short: 'light, like l in “leaf”',
        makhraj:
          'The front edges of the tongue with its tip at the gum ridge behind the upper front teeth.',
        mistakes: [
          'Bright like the l in “leaf”, not dark like in “full”: Lām is light by nature.',
          'Only the Lām in ٱللَّه becomes heavy after fatḥa or ḍamma; after kasra it stays light – لِلَّهِ.',
          'Keep it clear with sukūn, do not swallow it – لَمْ.',
        ],
      },
      nun: {
        name: 'Nūn',
        short: 'light, with ghunna',
        makhraj:
          'The tip of the tongue at the gum ridge, a little in front of Lām, nearer the tip. Part of the sound comes from the nasal cavity (ghunna).',
        mistakes: [
          'Like an ordinary n – but with shadda held clearly and nasalised (ghunna), about two beats long.',
          'Nūn sākin and tanwīn follow their own rules: clear, hidden or merged. You learn them on the path.',
          'Do not confuse it with Lām: for Nūn part of the air goes through the nose – otherwise إِنَّا (“we”) becomes إِلَّآ (“except”).',
        ],
      },
      fa: {
        name: 'Fāʾ',
        short: 'light, voiceless, like f',
        makhraj:
          'The inside of the lower lip against the edges of the upper front teeth.',
        mistakes: [
          'Like an ordinary f – but never let it become v: Fāʾ is always voiceless (Hams).',
          'Do not confuse it with Thāʾ: for Fāʾ the air rubs at the lip, for Thāʾ at the tongue between the teeth – يُنفِقُ (“he spends”), not يُوثِقُ (“he binds”).',
          'Stay light (Istifāl): the vowel after it sounds bright.',
        ],
      },
      ba: {
        name: 'Bāʾ',
        short: 'voiced, firm, with qalqala',
        makhraj: 'Both lips close firmly and open with a jolt.',
        mistakes: [
          'Do not let it turn into p at the end of a word or before sukūn, as German does (“ab”): Bāʾ stays voiced and bounces (qalqala).',
          'Firm (Shidda): the lips close completely and the sound stops.',
          'Do not confuse it with Wāw: for Bāʾ the lips close – بَلَدًا (“a land”), not وَلَدًا (“a child”).',
        ],
      },
      mim: {
        name: 'Mīm',
        short: 'lips closed, with ghunna',
        makhraj:
          'Both lips close, more lightly than for Bāʾ; the sound goes through the nose (ghunna).',
        mistakes: [
          'With shadda, hold the nasal sound clearly, about two beats – ثُمَّ.',
          'A mīm sākin is hidden before Bāʾ and merged before Mīm; before every other letter it stays clear.',
          'Do not confuse it with Wāw: for Mīm the lips close completely – لَمْ (“not”), not لَوْ (“if”).',
        ],
      },
      waw: {
        name: 'Wāw',
        short: 'soft, voiced, rounded lips',
        makhraj: 'Both lips round forward without closing.',
        mistakes: [
          'Not like the German w, where the teeth touch the lower lip: for Wāw only the lips round, as for the w in “water”.',
          'Do not let it become Bāʾ: the lips do not close – وَلَدًا (“a child”), not بَلَدًا (“a land”).',
          'A Wāw with a vowel is a consonant, not a long vowel: وُجُوهٌ begins with w, not with u.',
        ],
      },
    },
    makhraj: 'Makhraj · where it is made',
    sifat: 'Ṣifāt · its qualities',
    sifa: {
      shidda: {
        name: 'Shidda',
        meaning:
          'Firm: the sound is held back completely and stops – it does not flow on.',
      },
      hams: {
        name: 'Hams',
        meaning: 'Whisper: the breath flows on, the voice does not vibrate.',
      },
      jahr: {
        name: 'Jahr',
        meaning: 'Voiced: the breath is held back, the voice vibrates.',
      },
      rakhawa: {
        name: 'Rakhāwa',
        meaning: 'Soft: the sound flows on, it does not stop short.',
      },
      tawassut: {
        name: 'Tawassuṭ (Bayniyya)',
        meaning: 'In between: the sound flows only a little, neither firm nor soft.',
      },
      istifal: {
        name: 'Istifāl',
        meaning:
          'Low: the back of the tongue does not rise to the palate. Such letters sound light by nature; only rāʾ (and the lām of “Allāh”) can turn heavy, depending on its position.',
      },
      istila: {
        name: 'Istiʿlāʾ',
        meaning:
          'High: the back of the tongue rises to the palate, the sound becomes heavy.',
      },
      infitah: {
        name: 'Infitāḥ',
        meaning: 'Open: space stays between tongue and palate.',
      },
      itbaq: {
        name: 'Iṭbāq',
        meaning:
          'Covered: the tongue lies broadly against the palate, the sound becomes full.',
      },
      ismat: {
        name: 'Iṣmāt',
        meaning:
          'Restrained: the sound does not glide off the tongue easily (the opposite of idhlāq).',
      },
      idhlaq: {
        name: 'Idhlāq',
        meaning: 'Fluent: the sound glides easily off the tongue tip.',
      },
      safir: {
        name: 'Ṣafīr',
        meaning: 'Whistle: a fine tone as the air streams through the narrow gap.',
      },
      inhiraf: {
        name: 'Inḥirāf',
        meaning: 'Inclining: the sound leans a little away from its point.',
      },
      takrir: {
        name: 'Takrīr',
        meaning:
          'Repetition: the tongue tends to trill – you know it in order to avoid it.',
      },
      qalqala: {
        name: 'Qalqala',
        meaning:
          'Bounce: with sukūn the sound bounces briefly, like a small echo (ق ط ب ج د).',
      },
      tafashshi: {
        name: 'Tafashshī',
        meaning: 'Spreading: the air spreads through the whole mouth (Shīn only).',
      },
      istitala: {
        name: 'Istiṭāla',
        meaning:
          'Lengthening: the sound runs along the whole edge of the tongue, from the back to the tip (Ḍād only).',
      },
      ghunna: {
        name: 'Ghunna',
        meaning:
          'Nasal sound: a sound from the nasal cavity that belongs to Nūn and Mīm.',
      },
    },
    mistakesTitle: 'Typical mistakes',
    raRules: {
      title: 'Rāʾ: heavy or light',
      heavy: 'With fatḥa or ḍamma, Rāʾ is heavy (tafkhīm): a full, dark sound.',
      light: 'With kasra, Rāʾ is light (tarqīq): flat and bright.',
      pending:
        'Only the clear cases, as a summary. Rāʾ with sukūn and the other rules follow once your sheikh has checked them.',
    },
    listen: {
      title: 'Listen and repeat',
      intro:
        'al-Ḥuṣarī, teaching recitation, word by word. Tap a word, listen and repeat – slowly at first.',
      play: (sura, aya, n) => `Listen: sūra ${sura}, āya ${aya}, word ${n}`,
      where: (sura, aya) => `${sura}:${aya}`,
      speed: 'Speed',
      loading: 'Loading the word timings …',
      failed: 'The recitation does not load. Check your connection.',
      source:
        'Recitation: al-Ḥuṣarī (muʿallim), EveryAyah.com · Word timings: quran-align (Collin Fair), CC BY 4.0',
    },
    quiz: {
      whistling: {
        title: 'Which letter?',
        intro: 'Ten words, by ear only: do you hear Sīn, Zāy or Ṣād?',
        question: 'Which letter do you hear?',
      },
      hamzaAyn: {
        title: 'Hamza or ʿAyn?',
        intro:
          'Ten words, by ear only: a clear onset (Hamza) or a pressed sound from the throat (ʿAyn)?',
        question: 'Which letter do you hear?',
      },
      hSounds: {
        title: 'Hāʾ, Ḥāʾ or Khāʾ?',
        intro:
          'Ten words, by ear only: a soft breath, a strong one from the narrowed throat, or friction as in “Bach”?',
        question: 'Which letter do you hear?',
      },
      khGh: {
        title: 'Khāʾ or Ghayn?',
        intro:
          'Ten words, by ear only: does it rub without voice (Khāʾ) or with voice (Ghayn)?',
        question: 'Which letter do you hear?',
      },
      qafKaf: {
        title: 'Qāf or Kāf?',
        intro:
          'Ten words, by ear only: deep and heavy (Qāf) or further forward and light (Kāf)?',
        question: 'Which letter do you hear?',
      },
      middle: {
        title: 'Jīm, Shīn or Yāʾ?',
        intro:
          'Ten words, by ear only: firm with voice (Jīm), a wide rush of air (Shīn) or soft like the y in “yes” (Yāʾ)?',
        question: 'Which letter do you hear?',
      },
      dadDal: {
        title: 'Ḍād or Dāl?',
        intro:
          'Ten words, by ear only: heavy and full (Ḍād) or light like an ordinary d (Dāl)?',
        question: 'Which letter do you hear?',
      },
      tip: {
        title: 'Ṭāʾ, Dāl or Tāʾ?',
        intro:
          'Ten words, by ear only: heavy (Ṭāʾ), voiced (Dāl) or light with a breath (Tāʾ)?',
        question: 'Which letter do you hear?',
      },
      teeth: {
        title: 'Thāʾ, Dhāl or Ẓāʾ?',
        intro:
          'Ten words, by ear only: without voice (Thāʾ), with voice (Dhāl) or heavy with voice (Ẓāʾ)?',
        question: 'Which letter do you hear?',
      },
      lamNun: {
        title: 'Lām or Nūn?',
        intro:
          'Ten words, by ear only: does the sound flow along the edge of the tongue (Lām) or through the nose (Nūn)?',
        question: 'Which letter do you hear?',
      },
      faTha: {
        title: 'Fāʾ or Thāʾ?',
        intro:
          'Ten words, by ear only: does the air rub at the lip (Fāʾ) or at the tongue between the teeth (Thāʾ)?',
        question: 'Which letter do you hear?',
      },
      lips: {
        title: 'Bāʾ, Mīm or Wāw?',
        intro:
          'Ten words, by ear only: closed with a jolt (Bāʾ), closed through the nose (Mīm) or round and open (Wāw)?',
        question: 'Which letter do you hear?',
      },
      weight: {
        title: 'Heavy or light?',
        intro: 'Ten words with Rāʾ: does it sound heavy or light?',
        question: 'How does the Rāʾ sound?',
      },
      start: 'Start the quiz',
      listen: 'Listen',
      listenAgain: 'Listen again',
      options: 'Answers',
      weights: { heavy: 'heavy', light: 'light' },
      why: {
        hamza: 'Hamza: a short, firm onset – no pressing.',
        ha: 'Hāʾ: a soft, open breath.',
        ayn: 'ʿAyn: pressed from the middle of the throat, the voice sounds.',
        hha: 'Ḥāʾ: a strong breath from the narrowed throat, no friction above.',
        ghayn: 'Ghayn: a soft friction with voice.',
        kha: 'Khāʾ: friction without voice, as in “Bach”.',
        qaf: 'Qāf: deep and heavy, the vowel sounds dark.',
        kaf: 'Kāf: further forward, light, with a soft breath.',
        jim: 'Jīm: firm and voiced, like the j in “jungle”.',
        shin: 'Shīn: a wide rush of air without voice.',
        ya: 'Yāʾ: soft, like the y in “yes”.',
        dad: 'Ḍād: heavy, the tongue lies broadly against the palate.',
        tta: 'Ṭāʾ: heavy and firm, without a breath.',
        dal: 'Dāl: light and voiced.',
        ta: 'Tāʾ: light, with a soft breath.',
        tha: 'Thāʾ: at the teeth, without voice.',
        dha: 'Dhāl: at the teeth, with voice, light.',
        zza: 'Ẓāʾ: at the teeth, with voice, heavy.',
        lam: 'Lām: bright, the sound flows along the edge of the tongue.',
        nun: 'Nūn: part of the sound comes from the nose.',
        fa: 'Fāʾ: the air rubs at the lip.',
        ba: 'Bāʾ: the lips close completely, with voice.',
        mim: 'Mīm: the lips are closed, the sound goes through the nose.',
        waw: 'Wāw: rounded lips, not closed.',
        sin: 'Sīn: light, sharp and voiceless.',
        zay: 'Zāy: voiced – it buzzes – but thin.',
        sad: 'Ṣād: heavy, the back of the tongue rises.',
        heavy: 'Rāʾ with fatḥa or ḍamma: heavy.',
        light: 'Rāʾ with kasra: light.',
      },
      back: 'To the letter',
    },
    pairs: {
      title: 'Compare pairs',
      intro: 'Hear both words one after the other and listen only for the one sound.',
      playBoth: 'Hear both',
      exact: 'Only this sound differs.',
      near: 'Similar: a vowel or a sound next to it differs too.',
      rare: 'Exact pairs are rare in Juzʾ ʿAmma, al-Fātiḥa and al-Baqara, so most pairs here are near pairs.',
    },
    self: {
      title: 'Practise yourself',
      text: 'Repeat every word three times. Then record an āya with this letter and send it to your sheikh – he listens for exactly this sound.',
      pick: 'Āya',
      record: 'Record this āya',
    },
  },
  screenError: {
    title: 'This page will not load right now',
    text: 'You may be offline, or there is a new version. Load the app again.',
    reload: 'Reload',
  },
  soon: {
    eyebrow: 'In progress',
    notFound: { title: 'Not found', text: 'This page does not exist.' },
    mushaf: {
      title: 'The muṣḥaf',
      text: 'The IndoPak muṣḥaf with tajwīd colours: tap a letter, hear the reciter word by word, slowly and on a loop.',
    },
    sheikh: {
      title: 'My sheikh',
      text: 'Your ḥalaqa, his assignments on the page, your recitations in his listening queue and the ʿarḍ log.',
    },
  },
};
