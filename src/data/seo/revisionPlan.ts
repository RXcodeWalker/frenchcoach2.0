import type { TopicArea } from '../exam/bank/types';

/**
 * Hand-written revision schedules and A2–B1 media guide for Cambridge IGCSE
 * French (0520) Paper 3 Speaking (/igcse-french-speaking/revision-plan).
 *
 * All links resolve to public reference hubs or IGCSE guide hubs via
 * pathConstants.ts in the screen component. No ungrounded promises or official
 * score claims.
 */

export type PlanHubKey =
  | 'topics'
  | 'rolePlay'
  | 'grammar'
  | 'listening'
  | 'pronunciation'
  | 'marking'
  | 'mistakes';

export interface PlanSession {
  readonly sessionNumber: 1 | 2 | 3;
  readonly title: string;
  readonly focus: string;
  readonly task: string;
  readonly hubs: readonly PlanHubKey[];
}

export interface RevisionWeek {
  readonly week: number;
  readonly title: string;
  readonly goal: string;
  readonly areas: readonly TopicArea[];
  readonly daily15Min: string;
  readonly sessions: readonly PlanSession[];
}

export interface DailyStep {
  readonly minutes: string;
  readonly title: string;
  readonly detail: string;
}

export interface MediaPhrase {
  readonly fr: string;
  readonly en: string;
}

export interface MediaResource {
  readonly id: string;
  readonly title: string;
  readonly format: 'Podcast' | 'Video' | 'News & Audio' | 'Film' | 'Music';
  readonly level: 'A2' | 'A2–B1' | 'B1';
  readonly areas: readonly TopicArea[];
  readonly whyItHelpsSpeaking: string;
  readonly howToUseIt: string;
  readonly phrases: readonly MediaPhrase[];
}

export const HUB_LINK_META: Readonly<Record<PlanHubKey, { readonly label: string }>> = {
  topics: { label: 'Topics & model answers' },
  rolePlay: { label: 'Role-play examples' },
  grammar: { label: 'Grammar reference' },
  listening: { label: 'Listening practice' },
  pronunciation: { label: 'Pronunciation guide' },
  marking: { label: 'How it is marked' },
  mistakes: { label: 'Common mistakes' },
};

export const DAILY_15_MIN_ROUTINE: readonly DailyStep[] = [
  {
    minutes: 'Minutes 1–5',
    title: 'Ear warm-up and shadow reading',
    detail:
      'Play two minutes of French audio at A2–B1 speed, pause after short sentences, and repeat them aloud to match rhythm, liaisons, and final consonants.',
  },
  {
    minutes: 'Minutes 6–10',
    title: 'One-tense-shift drill',
    detail:
      'Take one topic question and answer it in three 20-second bursts: present routine, past event (passé composé + imparfait), and future or conditional plan.',
  },
  {
    minutes: 'Minutes 11–15',
    title: 'Timed out-loud check',
    detail:
      'Record a single 45-second reply without notes, listen back once, and fix one slip—such as a missing reason with parce que or a dropped feminine adjective ending.',
  },
];

export const FOUR_WEEK_PLAN: readonly RevisionWeek[] = [
  {
    week: 1,
    title: 'Role-play control, register, and Areas A & B',
    goal: 'Score reliably on short role-play prompts with polite vous, and speak for 40 seconds on everyday life with clear opinions and reasons.',
    areas: ['A', 'B'],
    daily15Min:
      'Spend 5 minutes drilling numbers, prices, and clock times aloud, then answer one Area A or B question aloud using parce que and one extra detail.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Role-play precision and vous register',
        focus: 'Short, complete replies for cafés, stations, hotels, and tourist offices.',
        task: 'Work through three role-play examples without looking at the model replies first. Practise answering two-part prompts cleanly with Je voudrais… and s’il vous plaît.',
        hubs: ['rolePlay', 'marking'],
      },
      {
        sessionNumber: 2,
        title: 'Area A & B present tense + opinion reasons',
        focus: 'Everyday activities, food and health, family, home, and leisure time.',
        task: 'Pick three Area A and B topics, read the model answers, then close the screen and record your own 40-second version with two reasons (parce que, en plus).',
        hubs: ['topics'],
      },
      {
        sessionNumber: 3,
        title: 'Sounds that change meaning aloud',
        focus: 'Audible feminine agreements, nasal vowels, and j’ai vs je suis.',
        task: 'Drill troublesome sounds (ou vs u, é vs è, silent finals) and eliminate the four recurring spoken slips before bad habits stick.',
        hubs: ['pronunciation', 'mistakes'],
      },
    ],
  },
  {
    week: 2,
    title: 'Past time frames and Areas C & D',
    goal: 'Separate passé composé actions from imparfait descriptions without switching back to the present tense, across town, environment, school, and work.',
    areas: ['C', 'D'],
    daily15Min:
      'Listen to one short clip and note every past-tense verb you hear, then retell what you did yesterday using at least three past actions plus c’était.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Passé composé (avoir vs être) and imparfait',
        focus: 'Accurate past storytelling for Paper 3 questions about last weekend or past trips.',
        task: 'Review avoir vs être movement and reflexive verbs, then build five paired sentences combining an event (j’ai visité / je suis allé(e)) with background (c’était / il faisait).',
        hubs: ['grammar', 'mistakes'],
      },
      {
        sessionNumber: 2,
        title: 'Area C & D topic conversations',
        focus: 'Home and town, environment and technology, school life, and part-time jobs.',
        task: 'Practise the “past” and “opinion” questions on two Area C topics and two Area D topics, checking that every answer answers the exact time frame asked.',
        hubs: ['topics'],
      },
      {
        sessionNumber: 3,
        title: 'Spotting question words and time cues fast',
        focus: 'Hearing hier, demain, combien de temps, and pourquoi on the first listen.',
        task: 'Use short listening tracks to practise catching the question word and verb tense immediately before responding aloud.',
        hubs: ['listening'],
      },
    ],
  },
  {
    week: 3,
    title: 'Future, conditional B1 upgrades, and Area E',
    goal: 'Handle Area E topics (countries, languages, festivals) and stretch Quality of Language with si-clauses, future tenses, and balanced arguments.',
    areas: ['E', 'C', 'D'],
    daily15Min:
      'Take one familiar topic and add two B1 upgrade phrases aloud: D’un côté… de l’autre… and Si je pouvais, je + conditional.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Area E & cultural traditions',
        focus: 'Holidays, travel, countries, languages, and celebrations.',
        task: 'Prepare concrete examples for a recent trip, a festival you enjoyed, and why learning languages matters, using real French phrases rather than vague adjectives.',
        hubs: ['topics'],
      },
      {
        sessionNumber: 2,
        title: 'Future plans and hypothetical si-clauses',
        focus: 'Futur proche, futur simple, and si + imparfait + conditionnel.',
        task: 'Revise future and conditional forms, then turn five present-tense plans into B1 sentences (Si j’ai de bonnes notes, j’irai…; Si j’avais plus de temps, je ferais…).',
        hubs: ['grammar'],
      },
      {
        sessionNumber: 3,
        title: 'Two-part role plays under prep timing',
        focus: 'Mental planning in 10 minutes with no pen, no paper, and no dictionary.',
        task: 'Read a fresh role-play card, plan silently for 2 minutes (scaling up toward 10), then deliver all five answers smoothly without rambling.',
        hubs: ['rolePlay', 'pronunciation'],
      },
    ],
  },
  {
    week: 4,
    title: 'Full Paper 3 mocks, repair phrases, and calm polish',
    goal: 'Practise the full 10-minute test rhythm twice, master polite clarification phrases, and walk in knowing how every mark is earned.',
    areas: ['A', 'B', 'C', 'D', 'E'],
    daily15Min:
      'Shadow-read 3 minutes of French audio for fluency, say three repair phrases aloud, and answer one surprise prompt from Areas A–E without pausing.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Full timed simulation #1',
        focus: '10-minute mental prep + greeting + ~2 min role play + two ~4 min topic conversations.',
        task: 'Sit a complete timed speaking run from start to finish, pairing one Area A/B topic with one Area C/D/E topic, and review Communication and Quality of Language criteria.',
        hubs: ['marking', 'topics'],
      },
      {
        sessionNumber: 2,
        title: 'Listening recovery and mistake clinic',
        focus: 'Staying calm when you miss a word or slip mid-sentence.',
        task: 'Practise polite repair phrases (Pouvez-vous répéter, s’il vous plaît ?; Je veux dire…) and replay your recorded answers to fix your top two recurring errors.',
        hubs: ['mistakes', 'listening'],
      },
      {
        sessionNumber: 3,
        title: 'Full timed simulation #2 + light polish',
        focus: 'Pacing, clear articulation, and keeping answers balanced.',
        task: 'Complete a second full timed run with different role-play and topic pairings, then finish with a calm pronunciation check on vowels and liaisons.',
        hubs: ['rolePlay', 'pronunciation'],
      },
    ],
  },
];

export const EIGHT_WEEK_PLAN: readonly RevisionWeek[] = [
  {
    week: 1,
    title: 'Exam map, pronunciation basics, and register',
    goal: 'Understand the 40-mark Paper 3 structure and build clean pronunciation habits from day one.',
    areas: ['A', 'B'],
    daily15Min:
      'Read five short French sentences aloud slowly, focusing on silent final letters and clear é vs è vowel sounds.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'How Paper 3 works and where marks go',
        focus: 'Role play (10 marks) vs Communication (15) and Quality of Language (15).',
        task: 'Read the marking breakdown so you know why role-play replies stay brief while topic answers expand with reasons.',
        hubs: ['marking'],
      },
      {
        sessionNumber: 2,
        title: 'Core sounds, liaisons, and vous vs tu',
        focus: 'Hearing and pronouncing French vowels cleanly without rushing.',
        task: 'Practise key sound contrasts and greet politely using both Bonjour, Madame/Monsieur (vous) and Salut (tu).',
        hubs: ['pronunciation'],
      },
    ],
  },
  {
    week: 2,
    title: 'Role-play transactions and two-part prompts',
    goal: 'Answer everyday service scenarios accurately without overcomplicating sentences.',
    areas: ['A', 'E'],
    daily15Min:
      'Say two polite requests aloud using Je voudrais… and Est-ce que je peux… ?, adding times, numbers, or dates.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Travel, accommodation, and café role plays',
        focus: 'Asking questions, booking times, and giving simple reasons.',
        task: 'Work through three role-play examples, paying close attention to two-part examiner prompts.',
        hubs: ['rolePlay'],
      },
      {
        sessionNumber: 2,
        title: 'Polite verbs and numbers in speech',
        focus: 'Je voudrais, il faut, pouvoir, and clock times.',
        task: 'Review modal verbs and numbers so booking times and prices come out automatically.',
        hubs: ['grammar'],
      },
    ],
  },
  {
    week: 3,
    title: 'Area A (Everyday activities) + opinion reasons',
    goal: 'Speak smoothly about daily routines, food, health, and travel with clear justifications.',
    areas: ['A'],
    daily15Min:
      'Answer one daily-routine or food question aloud and attach at least two reasons using parce que and de plus.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Food, health, and transport conversations',
        focus: 'Turning one-line answers into developed A2–B1 responses.',
        task: 'Study the Food & Health and Transport topic pages and record your own present + opinion replies.',
        hubs: ['topics'],
      },
      {
        sessionNumber: 2,
        title: 'Listening for routine details',
        focus: 'Catching frequency adverbs (souvent, parfois, de temps en temps).',
        task: 'Complete two short listening tracks and reuse three frequency phrases in your own spoken sentences.',
        hubs: ['listening'],
      },
      {
        sessionNumber: 3,
        title: 'Fixing avoir vs être idioms',
        focus: 'J’ai faim, j’ai soif, j’ai mal à, and j’ai quinze ans.',
        task: 'Check the common-mistakes guide so age, hunger, and aches never slip into être.',
        hubs: ['mistakes'],
      },
    ],
  },
  {
    week: 4,
    title: 'Area B (Personal and social life) + past tenses',
    goal: 'Describe family, friends, home, and hobbies while narrating past events in passé composé and imparfait.',
    areas: ['B'],
    daily15Min:
      'Tell a 30-second story about last weekend aloud, using at least one être verb (je suis allé(e)) and c’était.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Passé composé vs imparfait foundations',
        focus: 'When to use avoir, when to use être, and when to switch to imparfait.',
        task: 'Review past-tense rules and build a bank of five reliable past openers (Le week-end dernier, Hier soir, L’été dernier).',
        hubs: ['grammar'],
      },
      {
        sessionNumber: 2,
        title: 'Family, hobbies, and fashion conversations',
        focus: 'Describing people accurately with audible adjective endings.',
        task: 'Practise Family & Friends and Hobbies & Free Time answers out loud, checking feminine adjectives (contente, grande, sportive).',
        hubs: ['topics', 'mistakes'],
      },
    ],
  },
  {
    week: 5,
    title: 'Area C (The world around us) + future and conditional',
    goal: 'Discuss town, weather, technology, and the environment using future tenses and hypothetical ideas.',
    areas: ['C'],
    daily15Min:
      'Pick one local or environmental issue and explain in two sentences what you would change (Si je pouvais, je…).',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Future plans and conditional “what if”',
        focus: 'Futur proche, futur simple, and si + imparfait + conditionnel.',
        task: 'Revise future and conditional endings and rehearse three ready-to-adapt hypothetical sentences.',
        hubs: ['grammar'],
      },
      {
        sessionNumber: 2,
        title: 'Town, nature, and technology topics',
        focus: 'Giving concrete examples and weighing pros and cons.',
        task: 'Work through Home & Town and Environment & Technology model answers, then answer the extra practice questions aloud.',
        hubs: ['topics'],
      },
      {
        sessionNumber: 3,
        title: 'Hearing spoken connectors and opinions',
        focus: 'Spotting agreement and disagreement in natural French speech.',
        task: 'Listen to a short audio track and shadow-read two opinion sentences aloud.',
        hubs: ['listening', 'pronunciation'],
      },
    ],
  },
  {
    week: 6,
    title: 'Area D (The world of work & education) + balanced arguments',
    goal: 'Talk clearly about school subjects, rules, part-time jobs, and career ambitions with two-sided reasoning.',
    areas: ['D'],
    daily15Min:
      'Say two balanced sentences aloud about school or work using D’un côté… de l’autre… or Ce qui me plaît, c’est….',
    sessions: [
      {
        sessionNumber: 1,
        title: 'School, jobs, and future plans',
        focus: 'Omitting the article with jobs (Mon père est ingénieur) and explaining career choices.',
        task: 'Practise School, Jobs & Work, and Future Plans topic prompts across all four question shapes.',
        hubs: ['topics', 'mistakes'],
      },
      {
        sessionNumber: 2,
        title: 'Developing ideas without stalling',
        focus: 'Using en plus, cependant, par contre, and selon moi naturally.',
        task: 'Take four short A2 answers and stretch each one into a full B1-level reply with a second viewpoint.',
        hubs: ['grammar'],
      },
    ],
  },
  {
    week: 7,
    title: 'Area E (The international world) + media listening',
    goal: 'Build natural fluency on travel, countries, languages, and festivals while training your ear at A2–B1 speed.',
    areas: ['E', 'A'],
    daily15Min:
      'Listen to 5 minutes from one A2–B1 podcast or video in the media guide below and repeat three useful phrases aloud.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Holidays, travel, and cultural celebrations',
        focus: 'Comparing places and talking about festivals or trips abroad.',
        task: 'Practise Holidays & Travel and Arts & Entertainment questions, mixing past experiences with future wishes.',
        hubs: ['topics'],
      },
      {
        sessionNumber: 2,
        title: 'Listening-to-speaking shadowing session',
        focus: 'Improving fluency, intonation, and natural phrasing.',
        task: 'Use the listening practice hub plus one video from the media guide to imitate intonation and sentence linking.',
        hubs: ['listening', 'pronunciation'],
      },
      {
        sessionNumber: 3,
        title: 'Unseen role-play drill with mental prep',
        focus: 'Preparing all 5 tasks in your head without writing notes.',
        task: 'Practise two unfamiliar role-play cards with strict 10-minute mental preparation and crisp, polite replies.',
        hubs: ['rolePlay'],
      },
    ],
  },
  {
    week: 8,
    title: 'Full Paper 3 mocks and calm exam-week polish',
    goal: 'Consolidate all five syllabus areas, eliminate repeat errors, and practise full 10-minute speaking timing.',
    areas: ['A', 'B', 'C', 'D', 'E'],
    daily15Min:
      'Do a light 10-minute warm-up on one Area A/B and one Area C/D/E question, plus 5 minutes checking pronunciation clarity.',
    sessions: [
      {
        sessionNumber: 1,
        title: 'Full mock run #1 (Role play + Conversations 1 & 2)',
        focus: 'Keeping energy steady across the full ~10-minute speaking session.',
        task: 'Complete a full mock run and compare your performance against the Communication and Quality of Language guide.',
        hubs: ['marking', 'topics'],
      },
      {
        sessionNumber: 2,
        title: 'Error clinic and clarification phrases',
        focus: 'Cleaning up tense slips, agreements, and polite requests for repetition.',
        task: 'Review common mistakes and practise natural French recovery lines (Pouvez-vous répéter, s’il vous plaît ?).',
        hubs: ['mistakes', 'rolePlay'],
      },
      {
        sessionNumber: 3,
        title: 'Final light mock run + voice confidence',
        focus: 'Steady pace, clear projection, and zero cramming.',
        task: 'Run one final relaxed practice session and close with a short pronunciation and listening warm-up.',
        hubs: ['pronunciation', 'listening'],
      },
    ],
  },
];

export const MEDIA_GUIDE: readonly MediaResource[] = [
  {
    id: 'coffee-break-french',
    title: 'Coffee Break French (Seasons 1–2)',
    format: 'Podcast',
    level: 'A2',
    areas: ['A', 'B'],
    whyItHelpsSpeaking:
      'Unpacks everyday dialogues line by line at a supportive pace, making it easy to copy polite requests, food ordering, and present/past switches.',
    howToUseIt:
      'Pause right before the host translates each French prompt and say your reply out loud first.',
    phrases: [
      { fr: 'Je voudrais réserver…', en: 'I would like to book…' },
      { fr: 'Qu’est-ce que vous recommandez ?', en: 'What do you recommend?' },
      { fr: 'En général, le week-end…', en: 'Usually, at the weekend…' },
      { fr: 'C’était vraiment sympa.', en: 'It was really nice.' },
    ],
  },
  {
    id: 'easy-french',
    title: 'Easy French (Street interviews on YouTube)',
    format: 'Video',
    level: 'A2–B1',
    areas: ['A', 'B', 'C'],
    whyItHelpsSpeaking:
      'Everyday speakers answer a single question in 20–40 seconds with dual French and English subtitles—almost identical in length to a strong Topic Conversation reply.',
    howToUseIt:
      'Watch once with subtitles, then mute one speaker and answer the interviewer’s question yourself aloud.',
    phrases: [
      { fr: 'Franchement, je dirais que…', en: 'Honestly, I would say that…' },
      { fr: 'Ça dépend de…', en: 'It depends on…' },
      { fr: 'Ce qui m’énerve, c’est…', en: 'What annoys me is…' },
      { fr: 'En fait, j’ai l’habitude de…', en: 'Actually, I usually…' },
    ],
  },
  {
    id: 'innerfrench',
    title: 'InnerFrench (Podcast by Hugo Cotton)',
    format: 'Podcast',
    level: 'B1',
    areas: ['C', 'D', 'E'],
    whyItHelpsSpeaking:
      'Recorded clearly and slightly slower than rapid native speech, packed with B1 discourse markers that help you develop ideas on technology, society, and culture.',
    howToUseIt:
      'Listen to 5 minutes with the free transcript, underline three linking expressions, and reuse them in your next practice answer.',
    phrases: [
      { fr: 'D’un autre côté…', en: 'On the other hand…' },
      { fr: 'À mon avis, il vaut mieux…', en: 'In my opinion, it is better to…' },
      { fr: 'De nos jours…', en: 'Nowadays…' },
      { fr: 'Cela permet de…', en: 'That makes it possible to…' },
    ],
  },
  {
    id: '1jour1actu',
    title: '1jour1actu (Short animated explainers)',
    format: 'Video',
    level: 'A2–B1',
    areas: ['C', 'E'],
    whyItHelpsSpeaking:
      '90-second explanations of climate, cities, school life, and global events made for French young people—ideal for turning big Area C and E themes into crisp sentences.',
    howToUseIt:
      'After watching one 90-second clip, summarise the problem and one solution in two spoken French sentences.',
    phrases: [
      { fr: 'Pour protéger l’environnement…', en: 'To protect the environment…' },
      { fr: 'Le problème, c’est que…', en: 'The problem is that…' },
      { fr: 'Il faut réduire…', en: 'We need to reduce…' },
      { fr: 'À travers le monde…', en: 'Around the world…' },
    ],
  },
  {
    id: 'tv5monde-apprendre',
    title: 'TV5MONDE — Apprendre le français (A2 & B1)',
    format: 'Video',
    level: 'A2–B1',
    areas: ['A', 'C', 'D', 'E'],
    whyItHelpsSpeaking:
      'Short francophone video clips sorted directly by CEFR A2 and B1 with transcripts, exposing your ear to accents from France, Belgium, Switzerland, and Canada.',
    howToUseIt:
      'Choose an A2 or B1 clip on work, health, or towns, complete the comprehension check, and read two transcript sentences aloud.',
    phrases: [
      { fr: 'Selon moi…', en: 'In my view…' },
      { fr: 'Il s’agit de…', en: 'It is about…' },
      { fr: 'J’ai décidé de…', en: 'I decided to…' },
      { fr: 'Grâce à cette initiative…', en: 'Thanks to this initiative…' },
    ],
  },
  {
    id: 'journal-en-francais-facile',
    title: 'Journal en français facile (RFI Savoirs)',
    format: 'News & Audio',
    level: 'B1',
    areas: ['C', 'E'],
    whyItHelpsSpeaking:
      'Ten-minute daily news bulletins read clearly in standard French, giving you current vocabulary on transport, climate, and international affairs.',
    howToUseIt:
      'Listen to just the first two-minute headline summary and repeat two past or future time expressions aloud.',
    phrases: [
      { fr: 'En ce qui concerne…', en: 'Regarding…' },
      { fr: 'Il est nécessaire de…', en: 'It is necessary to…' },
      { fr: 'L’année dernière…', en: 'Last year…' },
      { fr: 'À l’avenir…', en: 'In the future…' },
    ],
  },
  {
    id: 'news-in-slow-french',
    title: 'News in Slow French (Beginner & Intermediate)',
    format: 'Podcast',
    level: 'A2–B1',
    areas: ['C', 'D', 'E'],
    whyItHelpsSpeaking:
      'Conversational back-and-forth between two hosts at an unhurried tempo models how to agree, disagree politely, and weigh two sides.',
    howToUseIt:
      'Notice how the hosts introduce counter-arguments, then adapt one of their transition phrases to your school or technology topic.',
    phrases: [
      { fr: 'D’une part… d’autre part…', en: 'On the one hand… on the other hand…' },
      { fr: 'Je ne suis pas tout à fait d’accord.', en: 'I do not completely agree.' },
      { fr: 'Si on pouvait changer…', en: 'If we could change…' },
      { fr: 'C’est un sujet important.', en: 'It is an important topic.' },
    ],
  },
  {
    id: 'les-choristes',
    title: 'Les Choristes (Film, dir. Christophe Barratier)',
    format: 'Film',
    level: 'A2–B1',
    areas: ['B', 'D'],
    whyItHelpsSpeaking:
      'Clear, emotional dialogue focused on school rules, friendships, teachers, and music—great preparation for Area B and Area D descriptions in the past tense.',
    howToUseIt:
      'Watch with French subtitles and describe the school or a favourite teacher afterwards using c’était and il y avait.',
    phrases: [
      { fr: 'À l’école, les règles étaient strictes.', en: 'At school, the rules were strict.' },
      { fr: 'Mon professeur préféré…', en: 'My favourite teacher…' },
      { fr: 'On s’entendait bien.', en: 'We got on well.' },
      { fr: 'La musique m’a aidé à…', en: 'Music helped me to…' },
    ],
  },
  {
    id: 'intouchables',
    title: 'Intouchables (Film, dir. Nakache & Toledano)',
    format: 'Film',
    level: 'B1',
    areas: ['B', 'D'],
    whyItHelpsSpeaking:
      'Shows the sharp contrast between polite workplace vous and relaxed friendship tu, helping you hear register shifts naturally.',
    howToUseIt:
      'Pay attention to the early interview scene for job vocabulary, then retell your favourite scene in the passé composé.',
    phrases: [
      { fr: 'Vous avez de l’expérience ?', en: 'Do you have experience?' },
      { fr: 'J’ai besoin d’un emploi.', en: 'I need a job.' },
      { fr: 'On a passé un bon moment.', en: 'We had a great time.' },
      { fr: 'C’est quelqu’un de généreux.', en: 'He is a generous person.' },
    ],
  },
  {
    id: 'le-petit-nicolas',
    title: 'Le Petit Nicolas (Film & short stories)',
    format: 'Film',
    level: 'A2',
    areas: ['A', 'B', 'D'],
    whyItHelpsSpeaking:
      'Short, funny episodes about family meals, pocket money, playground games, and school marks told in accessible A2 French.',
    howToUseIt:
      'Use one episode as a warm-up to talk about childhood memories or family life using simple past and imperfect verbs.',
    phrases: [
      { fr: 'Pendant la récréation…', en: 'During break time…' },
      { fr: 'Mes parents m’ont dit que…', en: 'My parents told me that…' },
      { fr: 'Je me suis bien amusé(e).', en: 'I had a lot of fun.' },
      { fr: 'J’ai eu une bonne note.', en: 'I got a good mark.' },
    ],
  },
  {
    id: 'stromae',
    title: 'Stromae (« Alors on danse », « Papaoutai », « Santé »)',
    format: 'Music',
    level: 'A2–B1',
    areas: ['B', 'D', 'E'],
    whyItHelpsSpeaking:
      'Sharp Belgian French pronunciation and rhythmic repetition make everyday work, family, and social vocabulary stick effortlessly.',
    howToUseIt:
      'Read the lyrics once while listening, sing along to one chorus for rhythm, and borrow a line pattern for Area D work topics.',
    phrases: [
      { fr: 'Qui dit études dit travail.', en: 'Studies lead to work.' },
      { fr: 'Travailler toute la journée…', en: 'Working all day long…' },
      { fr: 'Un jour ou l’autre…', en: 'Sooner or later…' },
      { fr: 'On a tous besoin de…', en: 'We all need…' },
    ],
  },
  {
    id: 'angele',
    title: 'Angèle (« Bruxelles je t’aime », « Tout oublier »)',
    format: 'Music',
    level: 'A2–B1',
    areas: ['B', 'C', 'E'],
    whyItHelpsSpeaking:
      'Modern francophone pop with crisp vowels and clear phrasing on hometowns, travel, screens, and everyday moods.',
    howToUseIt:
      'Listen to « Bruxelles je t’aime » before revising Home & Town or Travel and borrow its positive city descriptions.',
    phrases: [
      { fr: 'J’ai hâte de partir.', en: 'I cannot wait to leave.' },
      { fr: 'Dans ma ville natale…', en: 'In my home town…' },
      { fr: 'Les réseaux sociaux…', en: 'Social media…' },
      { fr: 'Il faut tout oublier.', en: 'You have to forget everything.' },
    ],
  },
];
