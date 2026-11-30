/**
 * ADR 0017 rule 1: Melody Mirror's words describe the lines and the recording,
 * never the learner's performance.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as copy from '../melodyCopy';

const BANNED = /\b(scores?|scored|correct(ly)?|incorrect|wrong|right|better|worse|best|good|bad|great|perfect|excellent|well done|match(es|ed|ing)?|accura(te|cy)|mark(s|ed)?|grades?|points?|close(r)?|mistakes?|errors?|similar(ity)?)\b|%/i;

function strings(): string[] {
  return Object.values(copy).flatMap((v) => (typeof v === 'function' ? [v(true), v(false)] : [v]));
}

describe('Melody Mirror copy', () => {
  it('has no verdict words or numbers', () => {
    const offenders = strings().filter((s) => BANNED.test(s) || /\d/.test(s));
    expect(offenders).toEqual([]);
  });

  it('the component files carry no verdict words in their visible text either', () => {
    const dir = join(__dirname, '..');
    for (const name of readdirSync(dir).filter((f) => f.endsWith('.tsx'))) {
      const text = readFileSync(join(dir, name), 'utf8');
      // JSX text between tags.
      const visible = [...text.matchAll(/>\s*([A-Za-z][^<>{}]*?)\s*</g)].map((m) => m[1]);
      expect(visible.filter((s) => BANNED.test(s)), name).toEqual([]);
    }
  });
});
