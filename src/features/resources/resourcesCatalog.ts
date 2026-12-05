import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  Award,
  BookMarked,
  BookOpen,
  Calendar,
  Compass,
  FileText,
  Globe2,
  GraduationCap,
  Handshake,
  Headphones,
  Languages,
  Layers,
  LayoutGrid,
  Link2,
  MessageSquareQuote,
  Network,
  PenLine,
  Scale,
  ShieldAlert,
  Sparkles,
  SpellCheck,
  TrendingUp,
  Users,
  Volume2,
  Wrench,
} from 'lucide-react';
import { SITE_LINK_GROUPS, SITE_REFERENCE_LINKS, type SiteLink } from '../../components/marketing/siteLinks';
import {
  ABBREVIATIONS_HUB_PATH,
  ANSWER_UPGRADES_PATH,
  CHEAT_SHEET_PATH,
  CONJUGATE_HUB_PATH,
  CONNECTORS_HUB_PATH,
  CULTURE_HUB_PATH,
  ETIQUETTE_HUB_PATH,
  EXAMINER_SURVIVAL_PATH,
  FALSE_FRIENDS_HUB_PATH,
  FRANCOPHONE_HUB_PATH,
  GRAMMAR_HUB_PATH,
  IDIOMS_HUB_PATH,
  IGCSE_PATH,
  LISTENING_HUB_PATH,
  MARKING_PATH,
  MIND_MAPS_HUB_PATH,
  MISTAKES_PATH,
  PARENTS_TEACHERS_PATH,
  PREPOSITIONS_HUB_PATH,
  PRONUNCIATION_HUB_PATH,
  READING_HUB_PATH,
  REVISION_PLAN_PATH,
  ROLEPLAY_HUB_PATH,
  SENTENCE_FRAMES_PATH,
  SPEAKING_TRAPS_PATH,
  SPELLING_HUB_PATH,
  TOOLS_HUB_PATH,
  TOPICS_HUB_PATH,
  WORDS_HUB_PATH,
  WRITING_CROSSOVER_PATH,
  topicPath,
} from '../../data/seo/pathConstants';
import { TOPICS } from '../../data/topics';

export type ResourceGroupId = 'understand' | 'models' | 'practise' | 'reference';

export interface ResourceItem {
  id: string;
  label: string;
  shortLabel?: string;
  href: string;
  hint: string;
  group: ResourceGroupId;
  groupLabel: string;
  Icon: LucideIcon;
  hue: number;
  keywords: readonly string[];
}

export interface ResourceGroupMeta {
  id: ResourceGroupId;
  title: string;
  shortTitle: string;
  hue: number;
  items: readonly ResourceItem[];
}

export interface SmartResourcePick {
  href: string;
  title: string;
  hint: string;
  tag: string;
  Icon: LucideIcon;
  hue: number;
}

interface ResourceMeta {
  id: string;
  Icon: LucideIcon;
  hue: number;
  keywords: readonly string[];
}

const META_BY_PATH: Record<string, ResourceMeta> = {
  [IGCSE_PATH]: { id: 'igcse-guide', Icon: GraduationCap, hue: 270, keywords: ['paper 3', '0520', 'format', 'syllabus', 'overview'] },
  [MARKING_PATH]: { id: 'marking', Icon: Award, hue: 270, keywords: ['40 marks', 'communication', 'quality of language', 'rubric', 'criteria', 'bands'] },
  [MISTAKES_PATH]: { id: 'mistakes', Icon: AlertTriangle, hue: 22, keywords: ['errors', 'etre', 'avoir', 'agreement', 'tense', 'slips'] },
  [SPEAKING_TRAPS_PATH]: { id: 'traps', Icon: ShieldAlert, hue: 22, keywords: ['literal', 'english', 'visiter', 'depuis', 'connaitre', 'savoir'] },
  [CHEAT_SHEET_PATH]: { id: 'cheat-sheet', Icon: FileText, hue: 270, keywords: ['10 minute', 'prep', 'tenses', 'question words', 'verbs', 'exam day'] },

  [TOPICS_HUB_PATH]: { id: 'topics', Icon: BookOpen, hue: 157, keywords: ['16 topics', 'model answers', 'conversation', 'syllabus'] },
  [ANSWER_UPGRADES_PATH]: { id: 'upgrades', Icon: TrendingUp, hue: 157, keywords: ['basic', 'developed', 'opinions', 'reasons', 'connectors'] },
  [ROLEPLAY_HUB_PATH]: { id: 'roleplay-examples', Icon: MessageSquareQuote, hue: 157, keywords: ['tasks', 'hotel', 'restaurant', 'tourist', 'station', 'lost property'] },
  [SENTENCE_FRAMES_PATH]: { id: 'sentence-frames', Icon: Layers, hue: 157, keywords: ['opinions', 'frames', 'past', 'future', 'conditional', 'phrases'] },
  [EXAMINER_SURVIVAL_PATH]: { id: 'survival-phrases', Icon: Compass, hue: 157, keywords: ['filler', 'repeat', 'pouvez-vous', 'thinking time', 'stuck'] },

  '/french-roleplay-practice': { id: 'roleplay-practice', Icon: MessageSquareQuote, hue: 67, keywords: ['situations', 'cafe', 'doctor', 'shop', 'everyday'] },
  [REVISION_PLAN_PATH]: { id: 'revision-plan', Icon: Calendar, hue: 67, keywords: ['4 week', '8 week', 'schedule', 'podcast', 'films', 'songs', 'media'] },
  [WRITING_CROSSOVER_PATH]: { id: 'writing-crossover', Icon: PenLine, hue: 67, keywords: ['paper 4', 'essays', 'emails', 'writing'] },
  [PARENTS_TEACHERS_PATH]: { id: 'parents-teachers', Icon: Users, hue: 67, keywords: ['home drills', 'class', 'mock', 'parent', 'teacher'] },

  [GRAMMAR_HUB_PATH]: { id: 'grammar', Icon: BookMarked, hue: 270, keywords: ['tenses', 'passe compose', 'imparfait', 'subjunctive', 'pronouns', 'negation', 'a1', 'a2', 'b1', 'b2'] },
  [WORDS_HUB_PATH]: { id: 'words', Icon: LayoutGrid, hue: 22, keywords: ['vocabulary', 'nouns', 'gender', 'ipa', 'flashcards', 'topics'] },
  [CONJUGATE_HUB_PATH]: { id: 'conjugate', Icon: Languages, hue: 270, keywords: ['verbs', 'present', 'future', 'conditional', 'reflexive', 'irregular'] },
  [MIND_MAPS_HUB_PATH]: { id: 'mind-maps', Icon: Network, hue: 157, keywords: ['visual', 'diagrams', 'topic vocabulary', 'spider'] },
  [CONNECTORS_HUB_PATH]: { id: 'connectors', Icon: Link2, hue: 157, keywords: ['linking words', 'parce que', 'cependant', 'pourtant', 'opinions'] },
  [PREPOSITIONS_HUB_PATH]: { id: 'prepositions', Icon: Compass, hue: 270, keywords: ['a', 'de', 'en', 'dans', 'chez', 'countries', 'spatial'] },
  [FALSE_FRIENDS_HUB_PATH]: { id: 'false-friends', Icon: Scale, hue: 22, keywords: ['faux amis', 'confusables', 'actuellement', 'attendre', 'blesser'] },
  [SPELLING_HUB_PATH]: { id: 'spelling', Icon: SpellCheck, hue: 22, keywords: ['accents', 'aigu', 'grave', 'circonflexe', 'cedilla', 'silent letters', 'homophones'] },
  [IDIOMS_HUB_PATH]: { id: 'idioms', Icon: Sparkles, hue: 67, keywords: ['expressions', 'slang', 'verlan', 'colloquial'] },
  [ABBREVIATIONS_HUB_PATH]: { id: 'abbreviations', Icon: MessageSquareQuote, hue: 67, keywords: ['acronyms', 'tgv', 'sncf', 'texting', 'mdr', 'clipped'] },
  [ETIQUETTE_HUB_PATH]: { id: 'etiquette', Icon: Handshake, hue: 202, keywords: ['tu', 'vous', 'bonjour', 'politeness', 'boulangerie', 'la bise'] },
  [CULTURE_HUB_PATH]: { id: 'culture', Icon: Globe2, hue: 202, keywords: ['food', 'festivals', 'bastille', 'lycee', 'regions', 'paris'] },
  [FRANCOPHONE_HUB_PATH]: { id: 'francophone', Icon: Globe2, hue: 202, keywords: ['quebec', 'belgium', 'switzerland', 'africa', 'maghreb', 'caribbean', 'accents'] },
  [LISTENING_HUB_PATH]: { id: 'listening', Icon: Headphones, hue: 315, keywords: ['audio', 'dialogues', 'stories', 'comprehension', 'a1', 'a2', 'b1'] },
  [READING_HUB_PATH]: { id: 'reading', Icon: BookOpen, hue: 315, keywords: ['passages', 'texts', 'dictionary', 'stories', 'comprehension'] },
  [PRONUNCIATION_HUB_PATH]: { id: 'pronunciation', Icon: Volume2, hue: 315, keywords: ['ipa', 'sounds', 'vowels', 'nasal', 'r', 'minimal pairs', 'mouth'] },
  [TOOLS_HUB_PATH]: { id: 'tools', Icon: Wrench, hue: 67, keywords: ['numbers', 'date', 'time', 'liaison', 'gender', 'guesser', 'converter'] },
};

const GROUP_DEFS: readonly { id: ResourceGroupId; title: string; shortTitle: string; hue: number }[] = [
  { id: 'understand', title: SITE_LINK_GROUPS[0].title, shortTitle: 'Exam & Marking', hue: 270 },
  { id: 'models', title: SITE_LINK_GROUPS[1].title, shortTitle: 'Model Answers', hue: 157 },
  { id: 'practise', title: SITE_LINK_GROUPS[2].title, shortTitle: 'Practise & Plan', hue: 67 },
  { id: 'reference', title: 'Reference & Library', shortTitle: 'Reference & Library', hue: 202 },
];

function toResourceItem(link: SiteLink, group: ResourceGroupId, groupLabel: string, defaultHue: number): ResourceItem {
  const meta = META_BY_PATH[link.href];
  return {
    id: meta?.id ?? link.href,
    label: link.label,
    ...(link.shortLabel ? { shortLabel: link.shortLabel } : {}),
    href: link.href,
    hint: link.hint,
    group,
    groupLabel,
    Icon: meta?.Icon ?? BookOpen,
    hue: meta?.hue ?? defaultHue,
    keywords: meta?.keywords ?? [],
  };
}

export const RESOURCE_GROUPS: readonly ResourceGroupMeta[] = [
  {
    ...GROUP_DEFS[0],
    items: SITE_LINK_GROUPS[0].links.map((l) => toResourceItem(l, 'understand', GROUP_DEFS[0].shortTitle, GROUP_DEFS[0].hue)),
  },
  {
    ...GROUP_DEFS[1],
    items: SITE_LINK_GROUPS[1].links.map((l) => toResourceItem(l, 'models', GROUP_DEFS[1].shortTitle, GROUP_DEFS[1].hue)),
  },
  {
    ...GROUP_DEFS[2],
    items: SITE_LINK_GROUPS[2].links.map((l) => toResourceItem(l, 'practise', GROUP_DEFS[2].shortTitle, GROUP_DEFS[2].hue)),
  },
  {
    ...GROUP_DEFS[3],
    items: SITE_REFERENCE_LINKS.map((l) => toResourceItem(l, 'reference', GROUP_DEFS[3].shortTitle, GROUP_DEFS[3].hue)),
  },
];

export const RESOURCE_ITEMS: readonly ResourceItem[] = RESOURCE_GROUPS.flatMap((g) => g.items);

/** Interactive sub-tools surfaced when the learner searches by keyword. */
export const TOOL_SUB_ITEMS: readonly ResourceItem[] = [
  {
    id: 'tool-numbers',
    label: 'French Number Converter',
    href: '/tools/number-converter',
    hint: 'Convert any number into written French with audio.',
    group: 'reference',
    groupLabel: 'Free French Tools',
    Icon: Wrench,
    hue: 67,
    keywords: ['numbers', 'soixante-dix', 'quatre-vingts', 'counting', 'tool'],
  },
  {
    id: 'tool-liaison',
    label: 'French Liaison Checker',
    href: '/tools/liaison-checker',
    hint: 'Check required, optional, and forbidden liaisons.',
    group: 'reference',
    groupLabel: 'Free French Tools',
    Icon: Wrench,
    hue: 67,
    keywords: ['liaison', 'pronunciation', 'speaking', 'tool'],
  },
  {
    id: 'tool-gender',
    label: 'Noun Gender Guesser',
    href: '/tools/gender-guesser',
    hint: 'Spot masculine vs feminine noun patterns by ending.',
    group: 'reference',
    groupLabel: 'Free French Tools',
    Icon: Wrench,
    hue: 67,
    keywords: ['gender', 'le', 'la', 'un', 'une', 'masculine', 'feminine', 'tool'],
  },
  {
    id: 'tool-datetime',
    label: 'Date & Time Speaker',
    href: '/tools/date-time-speaker',
    hint: 'Hear dates, days, and 24-hour clock times aloud.',
    group: 'reference',
    groupLabel: 'Free French Tools',
    Icon: Wrench,
    hue: 67,
    keywords: ['date', 'time', 'clock', 'quelle heure', 'calendar', 'tool'],
  },
];

export function filterResources(
  query: string,
  groupFilter: 'all' | ResourceGroupId = 'all',
): readonly ResourceItem[] {
  const q = query.trim().toLowerCase();
  const base = RESOURCE_ITEMS.filter((item) => groupFilter === 'all' || item.group === groupFilter);

  const matches = (item: ResourceItem): boolean => {
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      (item.shortLabel?.toLowerCase().includes(q) ?? false) ||
      item.hint.toLowerCase().includes(q) ||
      item.groupLabel.toLowerCase().includes(q) ||
      item.keywords.some((k) => k.toLowerCase().includes(q))
    );
  };

  const primary = base.filter(matches);
  if (!q) return primary;

  const toolMatches = TOOL_SUB_ITEMS.filter(
    (item) => (groupFilter === 'all' || groupFilter === 'reference') && matches(item),
  );
  return [...primary, ...toolMatches];
}

interface TopicResourceSlugs {
  seoSlug: string;
  wordsSlug?: string;
  mindMapSlug?: string;
}

const TOPIC_RESOURCE_SLUGS: Record<string, TopicResourceSlugs> = {
  school: { seoSlug: 'school', wordsSlug: 'school-studies', mindMapSlug: 'school-and-studies' },
  hobbies: { seoSlug: 'hobbies-and-free-time', wordsSlug: 'free-time-hobbies', mindMapSlug: 'free-time-and-hobbies' },
  family: { seoSlug: 'family-and-friends', wordsSlug: 'identity-family', mindMapSlug: 'family-and-relationships' },
  holidays: { seoSlug: 'holidays-and-travel', wordsSlug: 'holidays-travel', mindMapSlug: 'holidays-and-travel' },
  home: { seoSlug: 'home-and-town', wordsSlug: 'home-town', mindMapSlug: 'town-and-neighbourhood' },
  future: { seoSlug: 'future-plans', wordsSlug: 'work-future-plans', mindMapSlug: 'work-and-future-plans' },
  food: { seoSlug: 'food-and-health', wordsSlug: 'food-drink', mindMapSlug: 'food-and-eating-out' },
  environment: { seoSlug: 'environment-and-technology', wordsSlug: 'environment', mindMapSlug: 'environment-and-planet' },
  clothes: { seoSlug: 'clothes-and-fashion', wordsSlug: 'shopping-clothes', mindMapSlug: 'shopping-and-fashion' },
  animals: { seoSlug: 'animals-and-nature' },
  transport: { seoSlug: 'transport', wordsSlug: 'transport-directions' },
  jobs: { seoSlug: 'jobs-and-work', wordsSlug: 'work-future-plans', mindMapSlug: 'work-and-future-plans' },
  sports: { seoSlug: 'sports-and-fitness', wordsSlug: 'health-body', mindMapSlug: 'health-and-sport' },
  emotions: { seoSlug: 'emotions-and-feelings', wordsSlug: 'feelings-opinions' },
  arts: { seoSlug: 'arts-and-entertainment', wordsSlug: 'free-time-hobbies', mindMapSlug: 'free-time-and-hobbies' },
  shopping: { seoSlug: 'shopping-and-money', wordsSlug: 'shopping-clothes', mindMapSlug: 'shopping-and-fashion' },
};

function byHref(href: string): ResourceItem | undefined {
  return RESOURCE_ITEMS.find((item) => item.href === href);
}

/**
 * Picks 3–4 high-leverage guides or reference hubs for the learner's current state,
 * without importing the Learn question bank.
 */
export function buildSmartResourcePicks({
  weakestTopicKey,
  recentTopicKey,
  examCount,
}: {
  weakestTopicKey?: string | null;
  recentTopicKey?: string | null;
  examCount: number;
}): SmartResourcePick[] {
  const picks: SmartResourcePick[] = [];
  const seen = new Set<string>();

  const pushPick = (pick: SmartResourcePick | undefined) => {
    if (!pick || seen.has(pick.href) || picks.length >= 4) return;
    seen.add(pick.href);
    picks.push(pick);
  };

  const focusTopicKey = weakestTopicKey ?? recentTopicKey ?? null;
  if (focusTopicKey) {
    const slugs = TOPIC_RESOURCE_SLUGS[focusTopicKey];
    const topic = TOPICS.find((t) => t.key === focusTopicKey);
    const why = weakestTopicKey ? 'Weakest topic' : 'Recent focus';
    if (slugs && topic) {
      pushPick({
        href: topicPath(slugs.seoSlug),
        title: `${topic.labelEn}: model answers`,
        hint: `Read developed ${topic.label} answers and key phrases.`,
        tag: why,
        Icon: BookOpen,
        hue: 157,
      });
      if (slugs.mindMapSlug) {
        pushPick({
          href: `${MIND_MAPS_HUB_PATH}/${slugs.mindMapSlug}`,
          title: `${topic.labelEn} mind map`,
          hint: 'Visual nouns, verbs, adjectives, and opinion starters.',
          tag: why,
          Icon: Network,
          hue: 157,
        });
      } else if (slugs.wordsSlug) {
        pushPick({
          href: `${WORDS_HUB_PATH}/${slugs.wordsSlug}`,
          title: `${topic.labelEn} vocabulary`,
          hint: 'Key nouns, verbs, gender tags, and audio.',
          tag: why,
          Icon: LayoutGrid,
          hue: 22,
        });
      }
    }
  }

  if (examCount === 0) {
    const guide = byHref(IGCSE_PATH);
    const marking = byHref(MARKING_PATH);
    const cheat = byHref(CHEAT_SHEET_PATH);
    if (guide) pushPick({ href: guide.href, title: guide.shortLabel ?? guide.label, hint: guide.hint, tag: 'Before your first exam', Icon: guide.Icon, hue: guide.hue });
    if (marking) pushPick({ href: marking.href, title: marking.shortLabel ?? marking.label, hint: marking.hint, tag: '40 marks explained', Icon: marking.Icon, hue: marking.hue });
    if (cheat) pushPick({ href: cheat.href, title: cheat.shortLabel ?? cheat.label, hint: cheat.hint, tag: 'Quick reference', Icon: cheat.Icon, hue: cheat.hue });
  }

  const defaults: { href: string; tag: string }[] = [
    { href: ANSWER_UPGRADES_PATH, tag: 'Score booster' },
    { href: CONNECTORS_HUB_PATH, tag: 'Develop answers' },
    { href: GRAMMAR_HUB_PATH, tag: 'Core reference' },
    { href: CONJUGATE_HUB_PATH, tag: 'Verb tenses' },
    { href: CHEAT_SHEET_PATH, tag: 'Exam prep' },
  ];

  for (const def of defaults) {
    const item = byHref(def.href);
    if (item) {
      pushPick({
        href: item.href,
        title: item.shortLabel ?? item.label,
        hint: item.hint,
        tag: def.tag,
        Icon: item.Icon,
        hue: item.hue,
      });
    }
  }

  return picks;
}

/** Essential shortcuts shown on Home when the learner hasn't opened resources yet. */
export const HOME_ESSENTIAL_RESOURCE_HREFS: readonly string[] = [
  IGCSE_PATH,
  TOPICS_HUB_PATH,
  GRAMMAR_HUB_PATH,
  CONJUGATE_HUB_PATH,
  WORDS_HUB_PATH,
  TOOLS_HUB_PATH,
];
