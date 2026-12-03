export type MindMapBranchId = 'nouns' | 'verbs' | 'adjectives' | 'opinions';

export type MindMapCefrLevel = 'A1' | 'A2' | 'B1';

export interface MindMapBranchMeta {
  id: MindMapBranchId;
  label: string;
  frLabel: string;
  description: string;
  /** Distinct stroke / highlight color readable in both dark and light themes. */
  accentColor: string;
  /** High-contrast badge fill for white label text (WCAG AA+). */
  badgeBg: string;
  /** Subtle translucent fill for SVG nodes and cards. */
  softBg: string;
}

export const MIND_MAP_BRANCHES: readonly MindMapBranchMeta[] = [
  {
    id: 'nouns',
    label: 'Nouns',
    frLabel: 'Noms',
    description: 'Essential nouns with le / la / l’ / les so gender stays accurate when speaking.',
    accentColor: '#8B5CF6',
    badgeBg: '#6D28D9',
    softBg: 'rgba(139, 92, 246, 0.14)',
  },
  {
    id: 'verbs',
    label: 'Verbs',
    frLabel: 'Verbes',
    description: 'High-frequency action and reflexive verbs to anchor your sentences across tenses.',
    accentColor: '#10B981',
    badgeBg: '#047857',
    softBg: 'rgba(16, 185, 129, 0.14)',
  },
  {
    id: 'adjectives',
    label: 'Adjectives',
    frLabel: 'Adjectifs',
    description: 'Descriptive words to add nuance, detail, and personality to your answers.',
    accentColor: '#F59E0B',
    badgeBg: '#B45309',
    softBg: 'rgba(245, 158, 11, 0.15)',
  },
  {
    id: 'opinions',
    label: 'Opinions & Phrases',
    frLabel: 'Opinions & Phrases',
    description: 'Ready-to-speak opinion starters and idiomatic chunks to justify your view.',
    accentColor: '#0EA5E9',
    badgeBg: '#0369A1',
    softBg: 'rgba(14, 165, 233, 0.14)',
  },
] as const;

export const MIND_MAP_BRANCH_BY_ID: Record<MindMapBranchId, MindMapBranchMeta> = {
  nouns: MIND_MAP_BRANCHES[0],
  verbs: MIND_MAP_BRANCHES[1],
  adjectives: MIND_MAP_BRANCHES[2],
  opinions: MIND_MAP_BRANCHES[3],
};

export interface MindMapNode {
  id: string;
  fr: string;
  en: string;
  exampleFr?: string;
  exampleEn?: string;
}

export interface MindMapSentencePrompt {
  promptEn: string;
  frameFr: string;
  sampleFr: string;
  sampleEn: string;
}

export interface MindMapTopic {
  slug: string;
  title: string;
  frTitle: string;
  level: MindMapCefrLevel;
  igcseArea: string;
  learnKey: string;
  summary: string;
  intro: string;
  centralQuestionFr: string;
  centralQuestionEn: string;
  branches: Record<MindMapBranchId, readonly MindMapNode[]>;
  sentenceBuilder: MindMapSentencePrompt;
  relatedSlugs: readonly string[];
}
