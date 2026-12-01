import type { PageSeo } from './seo';
import {
  PUBLIC_TOOL_PATHS,
  TOOL_DATES_PATH,
  TOOL_GENDER_PATH,
  TOOL_LIAISON_PATH,
  TOOL_NUMBERS_PATH,
  TOOLS_HUB_PATH,
} from '../data/publicTools/paths';
import { buildBreadcrumbListSchema, buildItemListSchema, buildLearningResourceSchema } from '../utils/structuredData';

const HOME = { name: 'Home', path: '/' };
const HUB_CRUMB = { name: 'Free French tools', path: TOOLS_HUB_PATH };

const HUB_DESCRIPTION =
  'Four free French tools for IGCSE learners: turn digits into French words, check compulsory liaisons, guess noun gender from endings, and hear dates and times spoken aloud.';

export const TOOLS_HUB_SEO: PageSeo = {
  title: 'Free French Study Tools — Numbers, Liaison, Gender & Dates',
  description: HUB_DESCRIPTION,
  canonicalPath: TOOLS_HUB_PATH,
  robots: 'index, follow',
  jsonLd: [
    buildBreadcrumbListSchema([HOME, { name: HUB_CRUMB.name, path: TOOLS_HUB_PATH }]),
    buildItemListSchema([
      { name: 'Number to French converter', path: TOOL_NUMBERS_PATH },
      { name: 'Liaison checker', path: TOOL_LIAISON_PATH },
      { name: 'Gender guesser', path: TOOL_GENDER_PATH },
      { name: 'Date and time speaker', path: TOOL_DATES_PATH },
    ]),
    buildLearningResourceSchema({
      name: 'French Coach free French tools',
      description: HUB_DESCRIPTION,
      path: TOOLS_HUB_PATH,
      teaches: 'French numbers, liaison, gender patterns, and dates',
      learningResourceType: 'Interactive tool',
    }),
  ],
};

const TOOL_PAGES: { path: string; title: string; description: string; crumb: string }[] = [
  {
    path: TOOL_NUMBERS_PATH,
    title: 'French Number Converter — Digits to French Words',
    description:
      'Type a number and see it written in French words — cardinals and ordinals from zero to 999,999. Handy for IGCSE speaking and listening revision.',
    crumb: 'Number converter',
  },
  {
    path: TOOL_LIAISON_PATH,
    title: 'French Liaison Checker — Compulsory & Forbidden Links',
    description:
      'Paste a French sentence to see where liaison is compulsory or forbidden, using the same cited rules as French Coach’s pronunciation lab. Optional liaisons are not shown.',
    crumb: 'Liaison checker',
  },
  {
    path: TOOL_GENDER_PATH,
    title: 'French Gender Guesser — Noun Ending Patterns',
    description:
      'A spelling-based hint for le or la — not a dictionary. See which common endings often point to masculine or feminine nouns in French.',
    crumb: 'Gender guesser',
  },
  {
    path: TOOL_DATES_PATH,
    title: 'French Date & Time Speaker — Hear Dates Out Loud',
    description:
      'Build a date or clock time in French words and listen with your browser’s French voice — no sign-in, no AI. Good practice for IGCSE French speaking.',
    crumb: 'Date and time speaker',
  },
];

function buildToolSeo(tool: (typeof TOOL_PAGES)[number]): PageSeo {
  return {
    title: tool.title,
    description: tool.description,
    canonicalPath: tool.path,
    robots: 'index, follow',
    jsonLd: [
      buildBreadcrumbListSchema([
        HOME,
        HUB_CRUMB,
        { name: tool.crumb, path: tool.path },
      ]),
      buildLearningResourceSchema({
        name: tool.title,
        description: tool.description,
        path: tool.path,
        teaches: 'French study skills',
        learningResourceType: 'Interactive tool',
      }),
    ],
  };
}

const CACHE: Record<string, PageSeo> = {
  [TOOLS_HUB_PATH]: TOOLS_HUB_SEO,
  ...Object.fromEntries(TOOL_PAGES.map((t) => [t.path, buildToolSeo(t)])),
};

export function getPublicToolsSeo(path: string): PageSeo | undefined {
  return CACHE[path];
}

export function isPublicToolsPath(path: string): boolean {
  return path === TOOLS_HUB_PATH || (PUBLIC_TOOL_PATHS as readonly string[]).includes(path);
}