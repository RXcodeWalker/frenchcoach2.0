import { A2_PROMPTS } from './promptsA2';
import { B1_PROMPTS } from './promptsB1';
import { LEVELS, type Level, type Prompt, type Relation } from './types';

export * from './types';

export const PROMPTS: readonly Prompt[] = [...A2_PROMPTS, ...B1_PROMPTS];

const BY_ID = new Map(PROMPTS.map(p => [p.id, p] as const));
export const findPrompt = (id: string): Prompt | undefined => BY_ID.get(id);

export const promptsAt = (level: Level): readonly Prompt[] => PROMPTS.filter(p => p.level === level);
export const levelCounts = (): Record<Level, number> =>
  Object.fromEntries(LEVELS.map(l => [l, promptsAt(l).length])) as Record<Level, number>;

export interface Connective {
  fr: string;
  en: string;
}

/**
 * The linking words, written with the punctuation they carry in a sentence
 * ("De plus," takes a comma, "Mais" does not). One of each relation is offered
 * at every question; the level only decides how rich the words are.
 */
export const CONNECTIVES: Record<Level, Record<Relation, readonly Connective[]>> = {
  A2: {
    addition: [{ fr: 'De plus,', en: 'also, what is more' }, { fr: 'En plus,', en: 'also, on top of that' }],
    contrast: [{ fr: 'Mais', en: 'but' }, { fr: 'Par contre,', en: 'on the other hand' }],
    consequence: [{ fr: 'Donc', en: 'so, therefore' }, { fr: 'Alors,', en: 'so, then' }],
  },
  B1: {
    addition: [{ fr: 'De plus,', en: 'also, what is more' }, { fr: 'En outre,', en: 'moreover' }, { fr: 'D’ailleurs,', en: 'besides' }],
    contrast: [{ fr: 'Cependant,', en: 'however' }, { fr: 'Pourtant,', en: 'yet, even so' }, { fr: 'Par contre,', en: 'on the other hand' }],
    consequence: [{ fr: 'C’est pourquoi', en: 'that is why' }, { fr: 'Par conséquent,', en: 'as a result' }, { fr: 'Donc', en: 'so, therefore' }],
  },
};

/** What each relation does, in the words the learner reads when a linking word is the wrong sort. */
export const RELATION_NOTE: Record<Relation, { signals: string; means: string }> = {
  addition: { signals: 'adds another idea', means: 'adds another idea in the same direction' },
  contrast: { signals: 'signals a contrast', means: 'goes against what you just said' },
  consequence: { signals: 'signals a result', means: 'is the result of what you just said' },
};
