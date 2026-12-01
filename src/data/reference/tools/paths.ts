import type { ToolDefinition, ToolSlug } from './types';

export const TOOLS_HUB_PATH = '/tools';

export const NUMBER_CONVERTER_PATH = '/tools/number-converter';
export const LIAISON_CHECKER_PATH = '/tools/liaison-checker';
export const GENDER_GUESSER_PATH = '/tools/gender-guesser';
export const DATE_TIME_SPEAKER_PATH = '/tools/date-time-speaker';

export const TOOLS_SLUGS: readonly ToolSlug[] = [
  'number-converter',
  'liaison-checker',
  'gender-guesser',
  'date-time-speaker',
] as const;

export function toolPath(slug: ToolSlug): string {
  return `${TOOLS_HUB_PATH}/${slug}`;
}

export const TOOLS_PAGE_PATHS: readonly string[] = TOOLS_SLUGS.map(toolPath);

export const TOOLS_LIST: readonly ToolDefinition[] = [
  {
    slug: 'number-converter',
    path: NUMBER_CONVERTER_PATH,
    title: 'Number-to-French Converter',
    shortTitle: 'Number Converter',
    description:
      'Convert any integer (0 to 999,999,999+) into French words with France vs Belgian/Swiss (septante, huitante, nonante) toggle, step-by-step breakdown, and audio.',
    seoTitle: 'Number to French Converter (with Audio & Septante/Huitante/Nonante)',
    seoDescription:
      'Free French number converter: turn any number from 0 to 999,999,999+ into French words, compare France vs Belgian/Swiss forms, see the grammar breakdown, and hear it spoken.',
    teaches: 'French numbers, base-20 forms, and hyphenation rules',
  },
  {
    slug: 'liaison-checker',
    path: LIAISON_CHECKER_PATH,
    title: 'French Liaison Checker',
    shortTitle: 'Liaison Checker',
    description:
      'Paste or pick a French sentence to see obligatory, forbidden, and optional liaisons with [z], [t], [n], [v] sound hints and audio playback.',
    seoTitle: 'French Liaison Checker: Obligatory, Forbidden & Optional Rules',
    seoDescription:
      'Free French liaison checker: analyze any French sentence for obligatory, forbidden, and optional liaisons, aspirated h words, phonetic sound hints, and audio.',
    teaches: 'French liaison rules, aspirated h, and connected speech',
  },
  {
    slug: 'gender-guesser',
    path: GENDER_GUESSER_PATH,
    title: 'French Noun Gender Guesser',
    shortTitle: 'Gender Guesser',
    description:
      'Enter any French noun to predict masculin (le/un) vs féminin (la/une) using suffix rules and common exceptions, with rule explanations and audio.',
    seoTitle: 'French Gender Guesser: Le or La? Suffix Rules & Exceptions',
    seoDescription:
      'Free French noun gender checker: find out if a French noun is masculin (le/un) or féminin (la/une) using 80-90% accurate ending rules, exceptions, and audio.',
    teaches: 'French noun gender suffix patterns and common exceptions',
  },
  {
    slug: 'date-time-speaker',
    path: DATE_TIME_SPEAKER_PATH,
    title: 'French Date & Time Speaker',
    shortTitle: 'Date & Time Speaker',
    description:
      'Pick any date and time (or click Now) to see and hear the French date and both 12-hour conversational and 24-hour official time.',
    seoTitle: 'French Date & Time Speaker: 12h Conversational & 24h Official',
    seoDescription:
      'Free French date and time tool: write and hear any date and time in French in both 12-hour conversational (et quart, moins le quart) and 24-hour official formats.',
    teaches: 'Telling the time and saying dates in French',
  },
] as const;
