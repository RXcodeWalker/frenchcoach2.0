/**
 * Support guide for parents and teachers preparing students for Cambridge
 * IGCSE French (0520) Paper 3 Speaking (/igcse-french-speaking/for-parents-and-teachers).
 *
 * Hand-written practice drills, home routines, classroom mock logistics,
 * peer-assessment checklist, and Area A–E coverage guidance. No official-mark
 * promises, no past-paper claims, and no verbatim Cambridge rubric quotes.
 */

export interface RoutineStep {
  readonly minutes: string;
  readonly title: string;
  readonly detail: string;
}

export interface ListenForCue {
  readonly check: string;
  readonly frenchSignals: readonly string[];
  readonly explanation: string;
}

export interface ParentHomeDrill {
  readonly id: string;
  readonly number: number;
  readonly kind: 'Role play' | 'Topic conversation 1' | 'Topic conversation 2';
  readonly areaLabel: string;
  readonly title: string;
  readonly targetDuration: string;
  readonly englishPrompt: string;
  readonly listenFor: readonly ListenForCue[];
  readonly sampleFr: string;
  readonly sampleEn: string;
}

export interface StressReducer {
  readonly title: string;
  readonly detail: string;
  readonly phraseFr?: string;
  readonly phraseEn?: string;
}

export interface MockStage {
  readonly step: string;
  readonly duration: string;
  readonly marks: string;
  readonly setup: string;
  readonly exampleFr?: string;
}

export interface PeerChecklistItem {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly signalsFr: readonly string[];
}

export const PARENT_GROUND_RULES: readonly string[] = [
  'You do not need to speak French or correct verb endings—your main job is to check that your child answers every part of the prompt and keeps speaking beyond one short phrase.',
  'Never interrupt mid-sentence to correct a word. Wait until they finish, let them tell you what they felt went well, and allow one calm second try if they froze.',
  'Keep sessions light and short: ten minutes at the kitchen table or in the car three times a week achieves far more than a tense hour once a month.',
];

export const HOME_TEN_MIN_ROUTINE: readonly RoutineStep[] = [
  {
    minutes: 'Minutes 1–2',
    title: 'One quick role-play warm-up',
    detail:
      'Read one everyday English request (booking a table, buying a ticket). Your child replies politely in one or two crisp French sentences.',
  },
  {
    minutes: 'Minutes 3–6',
    title: 'Two English-prompted topic drills',
    detail:
      'Read one drill from Area A/B and one from Area C/D/E below. Time 30–45 seconds per answer without notes so they practise stretching ideas aloud.',
  },
  {
    minutes: 'Minutes 7–8',
    title: 'Check the “what to listen for” cues',
    detail:
      'Ask your child whether they included a reason word (parce que), answered both parts, and used a past or future signal where prompted.',
  },
  {
    minutes: 'Minutes 9–10',
    title: 'One gentle replay and finish on a win',
    detail:
      'Compare with the sample French answer below, let them try one tricky sentence again aloud, and stop cleanly at ten minutes.',
  },
];

export const HOME_DRILLS: readonly ParentHomeDrill[] = [
  {
    id: 'cafe-request',
    number: 1,
    kind: 'Role play',
    areaLabel: 'Everyday transaction · Polite vous',
    title: 'Ordering at a café and giving a simple reason',
    targetDuration: '15–20 seconds',
    englishPrompt:
      'Imagine you are in a café in Lyon. Ask me politely for a drink and a snack, and explain why you are hungry or thirsty.',
    listenFor: [
      {
        check: 'Polite opening and closing',
        frenchSignals: ['Bonjour', 'Je voudrais…', 's’il vous plaît'],
        explanation: 'Shows respectful vous register for service staff rather than a blunt demand.',
      },
      {
        check: 'Two items plus a reason signal',
        frenchSignals: ['parce que', 'j’ai soif', 'j’ai faim'],
        explanation: 'Confirms they answered both halves: what they want and why.',
      },
    ],
    sampleFr:
      'Bonjour. Je voudrais un jus d’orange et un sandwich au fromage, s’il vous plaît, parce que j’ai très soif et un peu faim.',
    sampleEn: 'Hello. I would like an orange juice and a cheese sandwich, please, because I am very thirsty and a bit hungry.',
  },
  {
    id: 'station-past',
    number: 2,
    kind: 'Role play',
    areaLabel: 'Travel transaction · Time + Question + Past',
    title: 'Asking about a train and reporting yesterday’s travel',
    targetDuration: '15–25 seconds',
    englishPrompt:
      'You are at a train station in France. Tell me what time you want to leave for Paris, ask which platform the train leaves from, and say how you travelled yesterday.',
    listenFor: [
      {
        check: 'A departure time and a rising question',
        frenchSignals: ['à dix heures', 'De quel quai… ?'],
        explanation: 'In the role play, candidates sometimes need to ask a short question cleanly.',
      },
      {
        check: 'A clear past time cue',
        frenchSignals: ['Hier', 'j’ai pris', 'je suis venu(e)'],
        explanation: 'Listen for “Hier” (yesterday) followed by “j’ai…” or “je suis…” so it does not stay in the present.',
      },
    ],
    sampleFr:
      'Je voudrais partir à dix heures, s’il vous plaît. De quel quai part le train pour Paris ? Hier, j’ai pris le bus.',
    sampleEn:
      'I would like to leave at ten o’clock, please. Which platform does the train to Paris leave from? Yesterday, I took the bus.',
  },
  {
    id: 'breakfast-health',
    number: 3,
    kind: 'Topic conversation 1',
    areaLabel: 'Area A: Everyday activities',
    title: 'Breakfast habits and health (Present + Two reasons)',
    targetDuration: '30–40 seconds',
    englishPrompt:
      'Tell me what you normally eat for breakfast and whether you think it is healthy—make sure you give two reasons.',
    listenFor: [
      {
        check: 'A routine time phrase at the start',
        frenchSignals: ['En général', 'Le matin', 'd’habitude'],
        explanation: 'Signals a steady present-tense habit right from the opening sentence.',
      },
      {
        check: 'Two separate reasons',
        frenchSignals: ['parce que', 'car', 'en plus'],
        explanation: 'Hearing both a first “because” and an “in addition” tells you the idea is developed.',
      },
    ],
    sampleFr:
      'En général, le matin je mange des céréales avec un fruit et je bois de l’eau. Je pense que c’est sain parce que les fruits donnent des vitamines, et en plus je ne mange pas trop de sucre.',
    sampleEn:
      'Usually, in the morning I eat cereal with a piece of fruit and drink water. I think it is healthy because fruit gives vitamins, and besides I do not eat too much sugar.',
  },
  {
    id: 'last-weekend',
    number: 4,
    kind: 'Topic conversation 1',
    areaLabel: 'Area B: Personal and social life',
    title: 'Last weekend with friends or family (Past tenses)',
    targetDuration: '35–45 seconds',
    englishPrompt:
      'Tell me what you did last weekend with your family or friends, and describe what it was like.',
    listenFor: [
      {
        check: 'Past opener and past actions',
        frenchSignals: ['Le week-end dernier', 'je suis allé(e)', 'j’ai vu', 'nous avons mangé'],
        explanation: 'Multiple past events show control of the perfect tense.',
      },
      {
        check: 'A background description + reason',
        frenchSignals: ['C’était', 'parce que'],
        explanation: '“C’était…” (it was…) moves into the imperfect to describe how the day felt.',
      },
    ],
    sampleFr:
      'Le week-end dernier, je suis allé(e) au cinéma avec mon meilleur ami et nous avons vu une comédie. Après, nous avons mangé une pizza. C’était vraiment amusant parce que le film était drôle.',
    sampleEn:
      'Last weekend, I went to the cinema with my best friend and we saw a comedy. Afterwards, we ate pizza. It was really fun because the film was funny.',
  },
  {
    id: 'town-environment',
    number: 5,
    kind: 'Topic conversation 2',
    areaLabel: 'Area C: The world around us',
    title: 'A local town or environment issue (Present + “What if”)',
    targetDuration: '35–45 seconds',
    englishPrompt:
      'Describe one problem in your town or the environment, and explain what you would change if you could.',
    listenFor: [
      {
        check: 'Clear statement of the issue',
        frenchSignals: ['Dans ma ville', 'il y a trop de', 'le problème, c’est'],
        explanation: 'Grounds the reply in concrete detail before shifting tenses.',
      },
      {
        check: 'A hypothetical “if I could” shift',
        frenchSignals: ['Si je pouvais', 'je voudrais', 'ce serait'],
        explanation: '“Si je pouvais” followed by an -ais verb sound shows a strong B1 conditional structure.',
      },
    ],
    sampleFr:
      'Dans ma ville, il y a trop de circulation et de pollution près des écoles. Si je pouvais changer une chose, je construirais plus de pistes cyclables parce que ce serait plus propre et plus sûr.',
    sampleEn:
      'In my town, there is too much traffic and pollution near schools. If I could change one thing, I would build more cycle lanes because it would be cleaner and safer.',
  },
  {
    id: 'future-plans-abroad',
    number: 6,
    kind: 'Topic conversation 2',
    areaLabel: 'Areas D & E: Work, school, and the international world',
    title: 'Future studies, work, and going abroad (Future shift)',
    targetDuration: '35–45 seconds',
    englishPrompt:
      'Tell me what job or studies you would like to do after school, and whether you would like to work or travel abroad.',
    listenFor: [
      {
        check: 'Clear future time markers',
        frenchSignals: ['Après le lycée', 'À l’avenir', 'je voudrais', 'j’aimerais'],
        explanation: 'Puts the entire reply unmistakably into future intentions.',
      },
      {
        check: 'Purpose and justification',
        frenchSignals: ['parce que', 'pour pratiquer', 'pour découvrir'],
        explanation: 'Combining a reason with “pour + infinitive” (“in order to…”) gives a natural B1 finish.',
      },
    ],
    sampleFr:
      'Après le lycée, je voudrais étudier les sciences à l’université parce que j’adore la biologie. À l’avenir, j’aimerais aussi travailler au Canada pendant un an pour pratiquer mon français et découvrir une nouvelle culture.',
    sampleEn:
      'After sixth form, I would like to study science at university because I love biology. In the future, I would also like to work in Canada for a year to practise my French and discover a new culture.',
  },
];

export const EXAM_DAY_CALMERS: readonly StressReducer[] = [
  {
    title: 'Practise silent mental preparation in advance',
    detail:
      'In the 10-minute preparation window, candidates receive the role-play card but may not write anything or use a dictionary. Doing two “eyes-only” two-minute rehearsals at home removes any surprise on the day.',
  },
  {
    title: 'Keep one calm repetition phrase ready',
    detail:
      'Needing a question repeated once is completely normal in spoken French. Memorising one polite request keeps nerves from turning a missed word into silence.',
    phraseFr: 'Pouvez-vous répéter, s’il vous plaît ?',
    phraseEn: 'Could you repeat that, please?',
  },
  {
    title: 'Remember each role-play prompt stands alone',
    detail:
      'All five role-play answers are marked separately. A small stumble on question 2 never costs marks on question 3, so encourage your child to reset immediately after each prompt.',
  },
  {
    title: 'Conversation marks look at the whole picture',
    detail:
      'Both Topic Conversations are marked together for Communication and Quality of Language rather than question by question—one brief hesitation will not undo strong answers elsewhere.',
  },
  {
    title: 'Protect sleep and keep exam morning light',
    detail:
      'Avoid cramming grammar charts in the corridor. A good night’s sleep, a glass of water, and three relaxed French warm-up sentences in the morning keep pronunciation steady.',
  },
];

export const MOCK_TIMELINE: readonly MockStage[] = [
  {
    step: '1. Supervised preparation',
    duration: '10 minutes',
    marks: 'Unmarked',
    setup:
      'Give the student only the practice role-play card. No pens, paper, phones, or dictionaries are allowed, and do not disclose the two conversation topics ahead of time.',
  },
  {
    step: '2. Greeting',
    duration: 'About 30 seconds',
    marks: 'Unmarked',
    setup:
      'Check microphone levels, welcome the student in French, and let them settle before starting the timer for the role play.',
    exampleFr: 'Bonjour ! Asseyez-vous. Vous êtes prêt(e) ?',
  },
  {
    step: '3. Role play',
    duration: 'About 2 minutes',
    marks: '10 marks (5 tasks × 2)',
    setup:
      'Read each of the 5 prompts cleanly. For two-part prompts, wait for the first reply before asking the second half. If asked, repeat a prompt once word-for-word without rephrasing.',
  },
  {
    step: '4. Topic Conversation 1',
    duration: 'About 4 minutes',
    marks: 'Shared 15 + 15 marks',
    setup:
      'Announce one topic from Area A or Area B as the conversation opens. Ask the five planned questions across present, opinion/reason, past, and future, using up to two brief follow-ups if needed to reach ~4 minutes.',
  },
  {
    step: '5. Topic Conversation 2',
    duration: 'About 4 minutes',
    marks: 'Shared across both conversations',
    setup:
      'Announce one topic from Area C, D, or E and follow the same ~4-minute shape. Keep simpler alternative wording ready on questions 3–5 only if the student cannot access the main prompt.',
  },
];

export const CLASSROOM_LOGISTICS_TIPS: readonly string[] = [
  'Run a staggered 10-minute carousel: Student B enters silent mental preparation with a role-play card while Student A completes the ~10-minute spoken mock, eliminating dead time between slots.',
  'Test audio placement before Candidate 1 sits down—place the recorder halfway between teacher and student on a soft surface (not on a loose folder) to prevent paper rustle.',
  'Keep the rest of the class productive with three 12-minute stations: pair role-play cards, peer-assessed topic conversations using the 5-point checklist below, and out-loud individual practice.',
  'Debrief each mock with just two concrete targets: one Communication habit (for example, adding a second reason) and one Quality of Language habit (for example, keeping past tense steady on Q4).',
];

export const PEER_CHECKLIST: readonly PeerChecklistItem[] = [
  {
    id: 'all-parts',
    label: 'Answered all parts',
    description:
      'Replied to every half of a two-part question (for example, both what happened and why, or what they want and what time) without trailing off early.',
    signalsFr: ['et aussi…', 'en plus…'],
  },
  {
    id: 'register',
    label: 'Used vous / tu appropriately',
    description:
      'Kept polite vous with shop staff, receptionists, or waiters in role plays, and used tu only when the role-play card specifies a friend or family member.',
    signalsFr: ['Je voudrais', 's’il vous plaît', 'Pouvez-vous… ?'],
  },
  {
    id: 'reason',
    label: 'Gave a reason',
    description:
      'Justified every opinion with a clear explanation rather than stopping after a single like or dislike.',
    signalsFr: ['parce que', 'car', 'ce qui me plaît, c’est…'],
  },
  {
    id: 'past-future',
    label: 'Used past + future',
    description:
      'Shifted verbs cleanly out of the present when asked about past events and future or hypothetical plans.',
    signalsFr: ['j’ai visité', 'je suis allé(e)', 'c’était', 'je vais', 'je voudrais'],
  },
  {
    id: 'clarity',
    label: 'Spoke clearly',
    description:
      'Spoke at an even pace with audible adjective endings and clear distinctions between j’ai and je suis.',
    signalsFr: ['content / contente', 'j’ai / je suis'],
  },
];

export const COVERAGE_TRACKER_TIPS: readonly string[] = [
  'Track depth, not just topic names: only tick off a topic once a student can answer all four question shapes (present description, opinion + reason, past event, and future/conditional) without written prompts.',
  'Ensure every learner has at least two strong, fluent topics in the Conversation 1 pool (Areas A and B) and two in the Conversation 2 pool (Areas C, D, and E), because topics are only announced as each conversation starts.',
  'Schedule Area C (environment, technology, built environment) and Area E (countries, languages, festivals) mocks early in the term so they get as much spoken rehearsal as school and free time.',
  'Pair class tracker gaps directly with model answers on the topic hub and the four error checks on the common-mistakes page before mock week.',
];
