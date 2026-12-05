import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { wordCount } from '../../extracts';

/** The backend's own vectors (`backend/data/ibdp/word_count_vectors.json`, [{text, words}]): the two counters must never drift. */
const FILE = resolve(process.cwd(), 'backend/data/ibdp/word_count_vectors.json');
const present = existsSync(FILE);

describe('wordCount parity with the backend', () => {
  if (!present) console.warn(`SKIPPED: ${FILE} is not in this checkout (CI checks out the backend repo; run it there).`);
  it.skipIf(!present)('matches every backend vector', () => {
    const vectors = JSON.parse(readFileSync(FILE, 'utf8')) as Array<{ text: string; words: number }>;
    expect(vectors.length).toBeGreaterThan(0);
    const wrong = vectors.filter((v) => wordCount(v.text) !== v.words).map((v) => ({ text: v.text, want: v.words, got: wordCount(v.text) }));
    expect(wrong).toEqual([]);
  });
});
