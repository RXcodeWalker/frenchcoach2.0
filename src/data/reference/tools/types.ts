export type ToolSlug =
  | 'number-converter'
  | 'liaison-checker'
  | 'gender-guesser'
  | 'date-time-speaker';

export interface ToolDefinition {
  slug: ToolSlug;
  path: string;
  title: string;
  shortTitle: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  teaches: string;
}

export type NumberDialect = 'france' | 'belgium-swiss';

export interface NumberBreakdownStep {
  value: string;
  french: string;
  rule: string;
}

export interface NumberConversionResult {
  input: number;
  dialect: NumberDialect;
  words: string;
  breakdown: NumberBreakdownStep[];
  dialectNote?: string;
}

export type LiaisonType = 'obligatory' | 'forbidden' | 'optional';

export interface LiaisonMatch {
  id: string;
  word1: string;
  word2: string;
  type: LiaisonType;
  sound: string;
  phoneticHint: string;
  rule: string;
}

export interface LiaisonToken {
  text: string;
  isWord: boolean;
  liaisonAfter?: LiaisonMatch;
}

export interface LiaisonAnalysisResult {
  sentence: string;
  tokens: LiaisonToken[];
  matches: LiaisonMatch[];
  counts: {
    obligatory: number;
    forbidden: number;
    optional: number;
  };
}

export type FrenchGender = 'masculin' | 'féminin';

export interface GenderGuessResult {
  input: string;
  cleanedNoun: string;
  gender: FrenchGender;
  definiteArticle: string;
  indefiniteArticle: string;
  withDefinite: string;
  withIndefinite: string;
  confidence: 'exact' | 'high' | 'medium';
  ruleTitle: string;
  explanation: string;
  isException: boolean;
  exceptionNote?: string;
}

export interface FrenchDateTimeResult {
  isoDate: string;
  isoTime: string;
  dateText: string;
  dateSpoken: string;
  time12h: string;
  time12hWithPeriod: string;
  time24h: string;
  dayOfWeek: string;
  monthName: string;
  notes: string[];
}
