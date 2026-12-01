import { DAILY_VOCAB_TOPICS } from './topics/daily';
import { EXPRESSION_VOCAB_TOPICS } from './topics/expression';
import { PERSONAL_VOCAB_TOPICS } from './topics/personal';
import { WORLD_VOCAB_TOPICS } from './topics/world';
import type { VocabTopic, VocabWord, WordGender } from './types';

export const VOCAB_TOPICS: readonly VocabTopic[] = [
  ...PERSONAL_VOCAB_TOPICS,
  ...DAILY_VOCAB_TOPICS,
  ...WORLD_VOCAB_TOPICS,
  ...EXPRESSION_VOCAB_TOPICS,
];

export const TOTAL_VOCAB_WORDS = VOCAB_TOPICS.reduce((sum, topic) => sum + topic.words.length, 0);

export function getVocabTopic(slug: string): VocabTopic | undefined {
  return VOCAB_TOPICS.find((topic) => topic.slug === slug);
}

/** Display a French word with its article (handling l' without a space). */
export function formatFrenchWord(word: Pick<VocabWord, 'fr' | 'article'>): string {
  if (!word.article) return word.fr;
  return word.article.endsWith("'") ? `${word.article}${word.fr}` : `${word.article} ${word.fr}`;
}

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface WordSearchMatch {
  topic: VocabTopic;
  word: VocabWord;
}

export function searchVocabWords(
  query: string,
  options?: { topicSlug?: string; gender?: WordGender | 'all' },
): WordSearchMatch[] {
  const needle = normalizeSearch(query);
  const genderFilter = options?.gender && options.gender !== 'all' ? options.gender : null;
  const topics = options?.topicSlug
    ? VOCAB_TOPICS.filter((topic) => topic.slug === options.topicSlug)
    : VOCAB_TOPICS;

  const matches: WordSearchMatch[] = [];
  for (const topic of topics) {
    for (const word of topic.words) {
      if (genderFilter && word.gender !== genderFilter) continue;
      if (!needle) {
        matches.push({ topic, word });
        continue;
      }
      const haystack = normalizeSearch(
        `${formatFrenchWord(word)} ${word.fr} ${word.en} ${word.hint} ${word.exampleFr} ${word.exampleEn}`,
      );
      if (haystack.includes(needle)) {
        matches.push({ topic, word });
      }
    }
  }
  return matches;
}
