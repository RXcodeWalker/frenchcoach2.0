import { CONSONANTS } from './consonants';
import { NASAL_VOWELS } from './nasalVowels';
import { ORAL_VOWELS } from './oralVowels';
import { SEMI_VOWELS } from './semiVowels';
import type { CategoryMeta, PhonemeCategory, PhonemeEntry } from './types';

export const PRONUNCIATION_CATEGORIES: CategoryMeta[] = [
  {
    id: 'oral-vowels',
    title: 'Oral Vowels',
    subtitle: '11 pure, unglided vowels',
    description:
      'French oral vowels stay completely steady from start to finish without English diphthong glides, and distinguish rounded front vowels (/y/, /ø/, /œ/) from unrounded ones (/i/, /e/, /ɛ/).',
  },
  {
    id: 'nasal-vowels',
    title: 'Nasal Vowels',
    subtitle: '4 nasalised vowels (/ɑ̃/, /ɛ̃/, /ɔ̃/, /œ̃/)',
    description:
      'Air resonates through both the mouth and nose at the same time—never add a pronounced /n/, /m/, or /ng/ at the end unless linking into a following vowel.',
  },
  {
    id: 'semi-vowels',
    title: 'Semi-Vowels (Glides)',
    subtitle: '3 rapid glides (/j/, /ɥ/, /w/)',
    description:
      'Quick articulatory transitions into a following vowel, including the uniquely French front-rounded glide /ɥ/ in "nuit" and "huit".',
  },
  {
    id: 'consonants',
    title: 'Consonants',
    subtitle: '17 crisp French consonants',
    description:
      'Unaspirated stops (/p/, /t/, /k/), uvular /ʁ/, palatal nasal /ɲ/, dental /t, d, n, l/, and clear voicing pairs that keep French meanings and gender endings distinct.',
  },
];

export const PHONEMES: PhonemeEntry[] = [
  ...ORAL_VOWELS,
  ...NASAL_VOWELS,
  ...SEMI_VOWELS,
  ...CONSONANTS,
];

const BY_SLUG = new Map<string, PhonemeEntry>(PHONEMES.map((p) => [p.slug, p]));

export function getPhonemeBySlug(slug: string): PhonemeEntry | undefined {
  return BY_SLUG.get(slug);
}

export function getPhonemesByCategory(category: PhonemeCategory): PhonemeEntry[] {
  return PHONEMES.filter((p) => p.category === category);
}
