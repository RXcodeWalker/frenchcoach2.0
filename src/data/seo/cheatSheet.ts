/**
 * "10-Minute Prep & 3-Tense Cheat Sheet" (/igcse-french-speaking/cheat-sheet).
 *
 * Hand-written IGCSE French (0520) Paper 3 preparation guide:
 *  1. Minute-by-minute 10-minute role-play preparation checklist
 *  2. 10-word French question-word decoder
 *  3. 14 essential survival verbs across Présent, Passé composé, Imparfait,
 *     Futur proche and Conditionnel
 *  4. High-frequency time markers (Past, Present, Future) and nuanced opinion starters
 *
 * Keeps within exam-conduct §2 (in the Cambridge 0520 exam room, candidates
 * may not write notes or use a dictionary) while helping learners use the
 * 10 minutes purposefully — and clarifying how brief verb/number cues work
 * in home drills.
 */

export interface PrepStage {
  id: string;
  window: string;
  title: string;
  summary: string;
  steps: readonly string[];
  /** Practical exam-room vs home-practice note, where helpful. */
  note?: string;
}

export interface QuestionWordEntry {
  word: string;
  meaning: string;
  answerNeeded: string;
  examinerCue: string;
  modelReply: string;
  watchOut: string;
}

export interface VerbTenseRow {
  infinitive: string;
  meaning: string;
  /** True for falloir (impersonal il-only verb). */
  impersonal?: boolean;
  /** Optional accuracy reminder (e.g. auxiliary être, circumflex, -ger spelling). */
  note?: string;
  present: { je: string; nous: string };
  passeCompose: { je: string; nous: string };
  imparfait: { je: string; nous: string };
  futurProche: { je: string; nous: string };
  conditionnel: { je: string; nous: string };
}

export interface TimeMarkerGroup {
  id: 'past' | 'present' | 'future';
  title: string;
  tenseTip: string;
  markers: readonly {
    fr: string;
    en: string;
    tense: string;
  }[];
}

export interface OpinionStarterGroup {
  id: string;
  title: string;
  lead: string;
  items: readonly {
    fr: string;
    en: string;
    usage: string;
  }[];
}

export const PREP_CHECKLIST: readonly PrepStage[] = [
  {
    id: 'situation-register',
    window: 'Minutes 0–2',
    title: 'Read the situation and lock in tu or vous',
    summary:
      'Read the French scenario twice so you know exactly where you are, who the examiner is playing, and what you need to achieve.',
    steps: [
      'Underline in your head who you are speaking to: a receptionist, waiter, shop assistant, doctor, or host parent calls for vous (vous avez, pouvez-vous, s’il vous plaît).',
      'A friend, classmate, or cousin calls for tu (tu as, tu veux, s’il te plaît).',
      'Check your own role: are you booking, complaining, inviting, asking for help, or reporting an event?',
    ],
    note: 'Remember that you keep your role-play card in front of you throughout the role play.',
  },
  {
    id: 'decode-tasks-tenses',
    window: 'Minutes 2–6',
    title: 'Map the 5 questions and spot tense cues',
    summary:
      'Think through the five questions the situation naturally invites — or, when working with practice task prompts, decode each task one by one.',
    steps: [
      'Expect the first questions to ask for basic facts (place, time, number of people, preference) and later questions to add a reason, a past detail, or a future plan.',
      'Spot the time cue before choosing a verb: hier or la semaine dernière points to passé composé or imparfait; demain or ce soir points to futur proche; voudriez points to conditionnel.',
      'Be ready for two-part questions among questions 3 to 5: pause after your first half, listen for the follow-up (such as pourquoi ?), and answer both parts.',
    ],
  },
  {
    id: 'key-verbs-numbers',
    window: 'Minutes 6–9',
    title: 'Anchor key verbs and numbers — never full scripts',
    summary:
      'Prepare 4 or 5 versatile verbs, concrete numbers, and one reason rather than trying to memorise whole paragraphs.',
    steps: [
      'Pick the scene’s core verbs in je form: je voudrais, je vais, j’ai pris, c’était, il faut.',
      'Decide one crisp clock time (à huit heures et demie), one price or quantity (deux billets, vingt euros), and one simple reason (parce que c’est pratique).',
      'Leave room to adapt to what the examiner actually asks instead of forcing a pre-learned sentence that misses the question word.',
    ],
    note: 'Exam-room rule: during the Cambridge 0520 preparation period you may not write notes or use a dictionary, so fix these triggers in your head. When doing paper drills at home, jot only single verbs and numbers — never full scripts.',
  },
  {
    id: 'mental-rehearsal',
    window: 'Minute 9–10',
    title: 'Silent mental rehearsal',
    summary:
      'Use the final sixty seconds to run your opening line and rescue phrase once through in your head, calmly and slowly.',
    steps: [
      'Rehearse your greeting (Bonjour madame / Bonjour monsieur) and a confident opening verb (Je voudrais…).',
      'Keep one repair phrase ready in case you mishear a word: Pouvez-vous répéter, s’il vous plaît ?',
      'Remind yourself that short, complete, accurate replies earn full marks in the role play — save longer developed opinions for the two topic conversations that follow.',
    ],
  },
];

export const QUESTION_WORD_DECODER: readonly QuestionWordEntry[] = [
  {
    word: 'Où',
    meaning: 'Where',
    answerNeeded: 'A place or destination, usually with à, au, à la, aux, en, dans, or chez.',
    examinerCue: 'Où voulez-vous aller ce soir ?',
    modelReply: 'Au cinéma, en centre-ville.',
    watchOut: 'Listen for the context so you do not confuse où (where) with ou (or) — verbs like aller or habiter signal a place.',
  },
  {
    word: 'Quand',
    meaning: 'When',
    answerNeeded: 'A day, date, part of the day, month, or season (not a clock time or duration).',
    examinerCue: 'Quand est-ce que vous êtes arrivé(e) ?',
    modelReply: 'Je suis arrivé(e) samedi après-midi.',
    watchOut: 'Do not answer with transport (en train answers Comment) or length of stay (trois jours answers Combien de temps).',
  },
  {
    word: 'Combien',
    meaning: 'How much / How many',
    answerNeeded: 'A number, quantity, or price with the unit or currency (euros, personnes, billets).',
    examinerCue: 'Vous voulez combien de billets ?',
    modelReply: 'Je voudrais trois billets, s’il vous plaît.',
    watchOut: 'Distinguish quantity (combien de + noun) from cost (c’est combien / combien coûte…).',
  },
  {
    word: 'Combien de temps',
    meaning: 'How long',
    answerNeeded: 'A length of time (pendant / pour + minutes, hours, days, weeks).',
    examinerCue: 'Vous restez combien de temps à l’hôtel ?',
    modelReply: 'Nous restons pendant quatre nuits.',
    watchOut: 'Give a duration, not the arrival day or departure clock time.',
  },
  {
    word: 'Pourquoi',
    meaning: 'Why',
    answerNeeded: 'A reason, normally introduced by parce que, car, or pour + infinitive.',
    examinerCue: 'Pourquoi voulez-vous changer de chambre ?',
    modelReply: 'Parce qu’elle donne sur la rue et qu’elle est trop bruyante.',
    watchOut: 'Saying oui or repeating the request without a cause leaves the question unanswered.',
  },
  {
    word: 'Comment',
    meaning: 'How / What … like?',
    answerNeeded: 'A transport method (en train, à pied), a manner, or a description/opinion when paired with être or trouver.',
    examinerCue: 'Comment êtes-vous venu(e) ici aujourd’hui ?',
    modelReply: 'Je suis venu(e) en bus avec mon frère.',
    watchOut: 'Comment était le concert ? asks for a description (C’était génial), not a means of transport.',
  },
  {
    word: 'Quel / Quelle',
    meaning: 'Which / What (+ noun)',
    answerNeeded: 'A specific item or category matching the noun immediately after quel / quelle (colour, subject, platform, dish).',
    examinerCue: 'Quelle sorte de film préférez-vous ?',
    modelReply: 'Je préfère les films comiques.',
    watchOut: 'Catch the noun right after quel / quelle so your answer matches the exact category asked for.',
  },
  {
    word: 'À quelle heure',
    meaning: 'At what time',
    answerNeeded: 'A specific clock time starting with à (à huit heures, à midi, à dix-neuf heures trente).',
    examinerCue: 'À quelle heure commence le match ?',
    modelReply: 'Il commence à quinze heures et demie.',
    watchOut: 'Do not confuse à quelle heure (clock time) with combien de temps (how long it lasts).',
  },
  {
    word: 'Avec qui',
    meaning: 'With whom / Who with',
    answerNeeded: 'A person or group (avec ma sœur, avec des amis, ou tout(e) seul(e)).',
    examinerCue: 'Avec qui allez-vous partir en vacances ?',
    modelReply: 'Avec mes parents et mon cousin.',
    watchOut: 'Qui always asks for a person — do not answer with a place or activity alone.',
  },
  {
    word: 'Qu’est-ce que',
    meaning: 'What',
    answerNeeded: 'An object, food, item, or activity, matching the tense of the verb in the question.',
    examinerCue: 'Qu’est-ce que vous avez mangé hier soir ?',
    modelReply: 'J’ai mangé du poulet avec des légumes.',
    watchOut: 'Check the verb straight after qu’est-ce que vous… (faites = present, avez fait = past, allez faire = future).',
  },
];

export const SURVIVAL_VERBS: readonly VerbTenseRow[] = [
  {
    infinitive: 'être',
    meaning: 'to be',
    note: 'Takes avoir in the passé composé (j’ai été). In stories, c’était (imparfait) is the go-to form for describing how something was.',
    present: { je: 'je suis', nous: 'nous sommes' },
    passeCompose: { je: 'j’ai été', nous: 'nous avons été' },
    imparfait: { je: 'j’étais', nous: 'nous étions' },
    futurProche: { je: 'je vais être', nous: 'nous allons être' },
    conditionnel: { je: 'je serais', nous: 'nous serions' },
  },
  {
    infinitive: 'avoir',
    meaning: 'to have',
    note: 'Used for age (j’ai quinze ans), hunger/thirst, and pain (j’ai mal à…).',
    present: { je: 'j’ai', nous: 'nous avons' },
    passeCompose: { je: 'j’ai eu', nous: 'nous avons eu' },
    imparfait: { je: 'j’avais', nous: 'nous avions' },
    futurProche: { je: 'je vais avoir', nous: 'nous allons avoir' },
    conditionnel: { je: 'j’aurais', nous: 'nous aurions' },
  },
  {
    infinitive: 'aller',
    meaning: 'to go',
    note: 'Takes être in the passé composé and agrees with the subject: je suis allé(e), nous sommes allé(e)s.',
    present: { je: 'je vais', nous: 'nous allons' },
    passeCompose: { je: 'je suis allé(e)', nous: 'nous sommes allé(e)s' },
    imparfait: { je: 'j’allais', nous: 'nous allions' },
    futurProche: { je: 'je vais aller', nous: 'nous allons aller' },
    conditionnel: { je: 'j’irais', nous: 'nous irions' },
  },
  {
    infinitive: 'faire',
    meaning: 'to do / make',
    note: 'Essential for hobbies, sports, and weather (il faisait beau).',
    present: { je: 'je fais', nous: 'nous faisons' },
    passeCompose: { je: 'j’ai fait', nous: 'nous avons fait' },
    imparfait: { je: 'je faisais', nous: 'nous faisions' },
    futurProche: { je: 'je vais faire', nous: 'nous allons faire' },
    conditionnel: { je: 'je ferais', nous: 'nous ferions' },
  },
  {
    infinitive: 'pouvoir',
    meaning: 'to be able to / can',
    note: 'Follow directly with an infinitive (je peux venir, nous pourrions réserver).',
    present: { je: 'je peux', nous: 'nous pouvons' },
    passeCompose: { je: 'j’ai pu', nous: 'nous avons pu' },
    imparfait: { je: 'je pouvais', nous: 'nous pouvions' },
    futurProche: { je: 'je vais pouvoir', nous: 'nous allons pouvoir' },
    conditionnel: { je: 'je pourrais', nous: 'nous pourrions' },
  },
  {
    infinitive: 'vouloir',
    meaning: 'to want',
    note: 'In role plays, je voudrais is the polite standard for making requests.',
    present: { je: 'je veux', nous: 'nous voulons' },
    passeCompose: { je: 'j’ai voulu', nous: 'nous avons voulu' },
    imparfait: { je: 'je voulais', nous: 'nous voulions' },
    futurProche: { je: 'je vais vouloir', nous: 'nous allons vouloir' },
    conditionnel: { je: 'je voudrais', nous: 'nous voudrions' },
  },
  {
    infinitive: 'devoir',
    meaning: 'to have to / must',
    note: 'Keep the circumflex on dû in the passé composé (j’ai dû, nous avons dû).',
    present: { je: 'je dois', nous: 'nous devons' },
    passeCompose: { je: 'j’ai dû', nous: 'nous avons dû' },
    imparfait: { je: 'je devais', nous: 'nous devions' },
    futurProche: { je: 'je vais devoir', nous: 'nous allons devoir' },
    conditionnel: { je: 'je devrais', nous: 'nous devrions' },
  },
  {
    infinitive: 'prendre',
    meaning: 'to take / have (food, transport)',
    note: 'Great for cafés, shops, and travel (j’ai pris le train, je prends un café).',
    present: { je: 'je prends', nous: 'nous prenons' },
    passeCompose: { je: 'j’ai pris', nous: 'nous avons pris' },
    imparfait: { je: 'je prenais', nous: 'nous prenions' },
    futurProche: { je: 'je vais prendre', nous: 'nous allons prendre' },
    conditionnel: { je: 'je prendrais', nous: 'nous prendrions' },
  },
  {
    infinitive: 'voir',
    meaning: 'to see',
    note: 'Watch the double -rr- in the conditional (je verrais) and -yi- in nous voyions.',
    present: { je: 'je vois', nous: 'nous voyons' },
    passeCompose: { je: 'j’ai vu', nous: 'nous avons vu' },
    imparfait: { je: 'je voyais', nous: 'nous voyions' },
    futurProche: { je: 'je vais voir', nous: 'nous allons voir' },
    conditionnel: { je: 'je verrais', nous: 'nous verrions' },
  },
  {
    infinitive: 'venir',
    meaning: 'to come',
    note: 'Takes être in the passé composé and agrees with the subject: je suis venu(e), nous sommes venu(e)s.',
    present: { je: 'je viens', nous: 'nous venons' },
    passeCompose: { je: 'je suis venu(e)', nous: 'nous sommes venu(e)s' },
    imparfait: { je: 'je venais', nous: 'nous venions' },
    futurProche: { je: 'je vais venir', nous: 'nous allons venir' },
    conditionnel: { je: 'je viendrais', nous: 'nous viendrions' },
  },
  {
    infinitive: 'manger',
    meaning: 'to eat',
    note: 'Keeps an extra e before -ons and -ais so the g stays soft: nous mangeons, je mangeais.',
    present: { je: 'je mange', nous: 'nous mangeons' },
    passeCompose: { je: 'j’ai mangé', nous: 'nous avons mangé' },
    imparfait: { je: 'je mangeais', nous: 'nous mangions' },
    futurProche: { je: 'je vais manger', nous: 'nous allons manger' },
    conditionnel: { je: 'je mangerais', nous: 'nous mangerions' },
  },
  {
    infinitive: 'jouer',
    meaning: 'to play',
    note: 'Reliable regular -er pattern: use jouer à for sports/games and jouer de for musical instruments.',
    present: { je: 'je joue', nous: 'nous jouons' },
    passeCompose: { je: 'j’ai joué', nous: 'nous avons joué' },
    imparfait: { je: 'je jouais', nous: 'nous jouions' },
    futurProche: { je: 'je vais jouer', nous: 'nous allons jouer' },
    conditionnel: { je: 'je jouerais', nous: 'nous jouerions' },
  },
  {
    infinitive: 'aimer',
    meaning: 'to like / love',
    note: 'J’aimerais + infinitive is one of the easiest ways to express a future wish or polite preference.',
    present: { je: 'j’aime', nous: 'nous aimons' },
    passeCompose: { je: 'j’ai aimé', nous: 'nous avons aimé' },
    imparfait: { je: 'j’aimais', nous: 'nous aimions' },
    futurProche: { je: 'je vais aimer', nous: 'nous allons aimer' },
    conditionnel: { je: 'j’aimerais', nous: 'nous aimerions' },
  },
  {
    infinitive: 'falloir',
    meaning: 'to be necessary / must (impersonal: il only)',
    impersonal: true,
    note: 'Impersonal verb — only il forms exist (no je or nous form). Follow with an infinitive: il faut réserver, il faudrait partir tôt.',
    present: { je: 'il faut', nous: 'il faut' },
    passeCompose: { je: 'il a fallu', nous: 'il a fallu' },
    imparfait: { je: 'il fallait', nous: 'il fallait' },
    futurProche: { je: 'il va falloir', nous: 'il va falloir' },
    conditionnel: { je: 'il faudrait', nous: 'il faudrait' },
  },
];

export const TIME_MARKERS: readonly TimeMarkerGroup[] = [
  {
    id: 'past',
    title: 'Past markers',
    tenseTip: 'Use passé composé for single completed events and imparfait for habits, age, weather, or how things used to be.',
    markers: [
      { fr: 'hier / avant-hier', en: 'yesterday / the day before yesterday', tense: 'Passé composé' },
      { fr: 'la semaine dernière / le mois dernier', en: 'last week / last month', tense: 'Passé composé' },
      { fr: 'l’année dernière / l’été dernier', en: 'last year / last summer', tense: 'Passé composé / Imparfait' },
      { fr: 'il y a deux jours / trois ans', en: 'two days ago / three years ago', tense: 'Passé composé' },
      { fr: 'quand j’étais petit(e) / plus jeune', en: 'when I was little / younger', tense: 'Imparfait' },
      { fr: 'autrefois / avant', en: 'in the past / previously', tense: 'Imparfait' },
    ],
  },
  {
    id: 'present',
    title: 'Present markers',
    tenseTip: 'Use the present tense for what is happening now, regular routines, and depuis + an action still going on.',
    markers: [
      { fr: 'aujourd’hui / en ce moment', en: 'today / at the moment', tense: 'Présent' },
      { fr: 'actuellement / de nos jours', en: 'currently / nowadays', tense: 'Présent' },
      { fr: 'd’habitude / normalement / en général', en: 'usually / normally / in general', tense: 'Présent' },
      { fr: 'tous les jours / chaque week-end', en: 'every day / every weekend', tense: 'Présent' },
      { fr: 'parfois / quelquefois / souvent', en: 'sometimes / often', tense: 'Présent' },
      { fr: 'depuis deux ans', en: 'for two years (and still now)', tense: 'Présent' },
    ],
  },
  {
    id: 'future',
    title: 'Future & “what if” markers',
    tenseTip: 'Use futur proche (je vais + infinitive) for firm plans, and conditionnel after si + imparfait for wishes.',
    markers: [
      { fr: 'demain / après-demain', en: 'tomorrow / the day after tomorrow', tense: 'Futur proche' },
      { fr: 'ce soir / ce week-end', en: 'this evening / this weekend', tense: 'Futur proche' },
      { fr: 'la semaine prochaine / l’année prochaine', en: 'next week / next year', tense: 'Futur proche / Futur simple' },
      { fr: 'à l’avenir / plus tard', en: 'in the future / later on', tense: 'Futur / Conditionnel' },
      { fr: 'un jour / pendant les prochaines vacances', en: 'one day / during the next holidays', tense: 'Futur / Conditionnel' },
      { fr: 'si j’avais le choix / si je pouvais', en: 'if I had the choice / if I could', tense: 'Conditionnel' },
    ],
  },
];

export const OPINION_STARTERS: readonly OpinionStarterGroup[] = [
  {
    id: 'stance',
    title: 'Giving a clear personal view',
    lead: 'Step beyond « j’aime » or « c’est bien » with frames that naturally open up a full sentence.',
    items: [
      { fr: 'À mon avis / Selon moi,…', en: 'In my opinion / According to me,…', usage: 'Neutral, works on every topic.' },
      { fr: 'Personnellement, je trouve que…', en: 'Personally, I find that…', usage: 'Great before an adjective or evaluation.' },
      { fr: 'Ce qui me plaît le plus, c’est…', en: 'What I like most is…', usage: 'Highlights your favourite detail smoothly.' },
      { fr: 'Ce qui m’énerve / m’inquiète, c’est que…', en: 'What annoys / worries me is that…', usage: 'Strong for school rules, traffic, or environment.' },
      { fr: 'Je suis convaincu(e) que…', en: 'I am convinced that…', usage: 'Adds weight to a B1 argument.' },
    ],
  },
  {
    id: 'balance',
    title: 'Balancing two sides (nuance)',
    lead: 'Showing both sides before choosing your own view is one of the fastest ways to develop a conversation answer.',
    items: [
      { fr: 'D’un côté…, de l’autre côté…', en: 'On the one hand…, on the other hand…', usage: 'Clean structure for pros and cons.' },
      { fr: 'Il faut reconnaître que…, pourtant…', en: 'You have to admit that…, however…', usage: 'Concedes a point without changing your mind.' },
      { fr: 'Même si c’est…, je préfère…', en: 'Even though it is…, I prefer…', usage: 'Contrast without needing the subjunctive.' },
      { fr: 'Ça dépend : parfois…, mais en général…', en: 'It depends: sometimes…, but in general…', usage: 'Natural spoken nuance when an answer isn’t black or white.' },
    ],
  },
  {
    id: 'reasons',
    title: 'Justifying and adding a second point',
    lead: 'Pair every opinion starter with a reason and one extra building block.',
    items: [
      { fr: '… parce que / car / puisque…', en: '… because / since…', usage: 'Always explain why right after giving your view.' },
      { fr: 'En plus / De plus,…', en: 'In addition / Moreover,…', usage: 'Adds a second distinct point instead of stopping early.' },
      { fr: 'C’est pour ça que…', en: 'That is why…', usage: 'Wraps up an explanation with a clear result.' },
      { fr: 'Par exemple,…', en: 'For example,…', usage: 'Turns a general opinion into a concrete detail.' },
    ],
  },
];
