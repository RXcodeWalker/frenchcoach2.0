import {
  ANSWER_UPGRADES_PATH,
  CHEAT_SHEET_PATH,
  CONJUGATE_HUB_PATH,
  CULTURE_HUB_PATH,
  EXAMINER_SURVIVAL_PATH,
  GRAMMAR_HUB_PATH,
  IDIOMS_HUB_PATH,
  IGCSE_PATH,
  LISTENING_HUB_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  PARENTS_TEACHERS_PATH,
  PRONUNCIATION_HUB_PATH,
  READING_HUB_PATH,
  REVISION_PLAN_PATH,
  ROLEPLAY_HUB_PATH,
  SENTENCE_FRAMES_PATH,
  SPEAKING_TRAPS_PATH,
  TOOLS_HUB_PATH,
  TOPICS_HUB_PATH,
  WORDS_HUB_PATH,
  WRITING_CROSSOVER_PATH,
} from '../../data/seo/pathConstants';

/**
 * Every public page, grouped by what the visitor wants to do. The landing
 * page's guide block and the footer both render this one list, so a page added
 * here is reachable from the home page and from every other page, and the two
 * can never drift apart. (Link text here is also what the landing page's
 * "no unbuilt features" test reads, so keep it to the exam and practice pages.)
 */
export interface SiteLink {
  label: string;
  /** Compact label for narrow footer columns; falls back to `label`. */
  shortLabel?: string;
  href: string;
  /** One line shown on the landing page's guide cards. */
  hint: string;
}

export interface SiteLinkGroup {
  title: string;
  /** Compact heading for footer columns; falls back to `title`. */
  shortTitle?: string;
  links: readonly SiteLink[];
}

export const SITE_LINK_GROUPS: readonly SiteLinkGroup[] = [
  {
    title: 'Understand the exam',
    shortTitle: 'The Exam',
    links: [
      { label: 'IGCSE French speaking exam guide', shortLabel: 'Paper 3 exam guide', href: IGCSE_PATH, hint: 'What Paper 3 covers and how it runs.' },
      { label: 'How the exam is marked', shortLabel: 'How it’s marked', href: MARKING_PATH, hint: 'The three criteria and where the marks go.' },
      { label: 'Common mistakes', href: MISTAKES_PATH, hint: 'The slips that cost marks, and the fix.' },
      { label: 'Speaking traps (English to French)', shortLabel: 'Speaking traps', href: SPEAKING_TRAPS_PATH, hint: '16 literal-translation confusions fixed.' },
      { label: '10-minute prep & 3-tense cheat sheet', shortLabel: '10-min prep & cheat sheet', href: CHEAT_SHEET_PATH, hint: 'Exam-day prep checklist, question words and core verbs.' },
    ],
  },
  {
    title: 'See what a good answer sounds like',
    shortTitle: 'Model Answers',
    links: [
      { label: 'Topics and model answers', shortLabel: 'Topics & model answers', href: TOPICS_HUB_PATH, hint: 'Every topic, with answers to read aloud.' },
      { label: 'Answer upgrades (basic to developed)', shortLabel: 'Answer upgrades', href: ANSWER_UPGRADES_PATH, hint: 'See how short replies grow into developed answers.' },
      { label: 'Role-play examples', href: ROLEPLAY_HUB_PATH, hint: 'Role plays, task by task, with model replies.' },
      { label: 'Sentence frames & opinion bank', shortLabel: 'Sentence frames & opinions', href: SENTENCE_FRAMES_PATH, hint: 'Reusable French frames for opinions, tenses and fixes.' },
      { label: 'Examiner survival phrases', href: EXAMINER_SURVIVAL_PATH, hint: 'Thinking-time fillers, polite repeats and recovery steps.' },
    ],
  },
  {
    title: 'Practise & plan',
    shortTitle: 'Practise & Plan',
    links: [
      { label: 'French roleplay practice', href: '/french-roleplay-practice', hint: 'Everyday situations to talk your way through.' },
      { label: '4 & 8-week revision plan + media', shortLabel: '4 & 8-week revision plan', href: REVISION_PLAN_PATH, hint: 'Weekly study schedules and A2–B1 French media.' },
      { label: 'Speaking to Paper 4 writing', href: WRITING_CROSSOVER_PATH, hint: 'Turn spoken topic prep into written essays and emails.' },
      { label: 'Guide for parents & teachers', shortLabel: 'Parents & teachers', href: PARENTS_TEACHERS_PATH, hint: 'Home drills without speaking French, plus class mocks.' },
    ],
  },
];

/** Reference & Library hubs, shown on the landing page and in the shared public footer. */
export const SITE_REFERENCE_LINKS: readonly SiteLink[] = [
  { label: 'Grammar Academy', href: GRAMMAR_HUB_PATH, hint: '60 French grammar points with audio and drills.' },
  { label: 'Vocabulary Atlas', href: WORDS_HUB_PATH, hint: '16 everyday topics with gender, IPA, and audio.' },
  { label: 'Verb Conjugator', href: CONJUGATE_HUB_PATH, hint: 'Essential verbs across key tenses with audio.' },
  { label: 'Idioms & Slang', href: IDIOMS_HUB_PATH, hint: 'Classic idioms, slang, and verlan with origin notes.' },
  { label: 'French Culture Hub', href: CULTURE_HUB_PATH, hint: 'Food, festivals, regions, school life, and Francophonie.' },
  { label: 'Listening Library', href: LISTENING_HUB_PATH, hint: 'Graded A1–B1 French dialogues and audio stories.' },
  { label: 'Reading Room', href: READING_HUB_PATH, hint: 'Graded passages with tap-a-word dictionary lookup.' },
  { label: 'Pronunciation Guide', href: PRONUNCIATION_HUB_PATH, hint: 'IPA sounds, articulation diagrams, and minimal pairs.' },
  { label: 'Free French Tools', href: TOOLS_HUB_PATH, hint: 'Number, date/time, liaison, and gender tools.' },
];

export interface SiteAboutLink {
  label: string;
  shortLabel?: string;
  href: string;
}

/** The footer's last column: the project itself and the account. */
export const SITE_ABOUT_LINKS: readonly SiteAboutLink[] = [
  { label: 'Our story', href: '/story' },
  { label: 'Sign in to your account', shortLabel: 'Sign in', href: '/login' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
];
