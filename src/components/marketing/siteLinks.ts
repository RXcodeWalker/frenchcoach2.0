import {
  CONJUGATE_HUB_PATH,
  CULTURE_HUB_PATH,
  GRAMMAR_HUB_PATH,
  IDIOMS_HUB_PATH,
  IGCSE_PATH,
  LISTENING_HUB_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  PRONUNCIATION_HUB_PATH,
  READING_HUB_PATH,
  ROLEPLAY_HUB_PATH,
  TOOLS_HUB_PATH,
  TOPICS_HUB_PATH,
  WORDS_HUB_PATH,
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
  href: string;
  /** One line shown on the landing page's guide cards. */
  hint: string;
}

export interface SiteLinkGroup {
  title: string;
  links: readonly SiteLink[];
}

export const SITE_LINK_GROUPS: readonly SiteLinkGroup[] = [
  {
    title: 'Understand the exam',
    links: [
      { label: 'IGCSE French speaking exam guide', href: IGCSE_PATH, hint: 'What Paper 3 covers and how it runs.' },
      { label: 'How the exam is marked', href: MARKING_PATH, hint: 'The three criteria and where the marks go.' },
      { label: 'Common mistakes', href: MISTAKES_PATH, hint: 'The slips that cost marks, and the fix.' },
    ],
  },
  {
    title: 'See what a good answer sounds like',
    links: [
      { label: 'Topics and model answers', href: TOPICS_HUB_PATH, hint: 'Every topic, with answers to read aloud.' },
      { label: 'Role-play examples', href: ROLEPLAY_HUB_PATH, hint: 'Role plays, task by task, with model replies.' },
    ],
  },
  {
    title: 'Practise speaking',
    links: [
      { label: 'French roleplay practice', href: '/french-roleplay-practice', hint: 'Everyday situations to talk your way through.' },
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

/** The footer's last column: the project itself and the account. */
export const SITE_ABOUT_LINKS: readonly { label: string; href: string }[] = [
  { label: 'Our story', href: '/story' },
  { label: 'Sign in to your account', href: '/login' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
];
