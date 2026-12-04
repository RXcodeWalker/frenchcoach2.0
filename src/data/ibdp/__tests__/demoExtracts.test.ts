import { describe, expect, it } from 'vitest';
import { DEMO_EXTRACTS, DEMO_WORKS, wordCount } from '../demoExtracts';

describe('wordCount', () => {
  it('counts whitespace-separated tokens that contain a letter', () => {
    expect(wordCount('Elle n’avait pas de dot ; rien.')).toBe(6);
    expect(wordCount('— Non. ⁂ 1885 !')).toBe(1);
    expect(wordCount('   ')).toBe(0);
  });
});

describe('demo literary extracts (IB HL oral)', () => {
  it('has two works with two extracts each', () => {
    expect(DEMO_WORKS).toHaveLength(2);
    for (const work of DEMO_WORKS) {
      expect(DEMO_EXTRACTS.filter((e) => e.workId === work.id)).toHaveLength(2);
    }
    expect(DEMO_EXTRACTS).toHaveLength(4);
  });

  it('uses unique ids', () => {
    const workIds = DEMO_WORKS.map((w) => w.id);
    const extractIds = DEMO_EXTRACTS.map((e) => e.id);
    expect(new Set(workIds).size).toBe(workIds.length);
    expect(new Set(extractIds).size).toBe(extractIds.length);
  });

  it('only uses public-domain works (author died before 1955, first published before 1930)', () => {
    for (const work of DEMO_WORKS) {
      expect(work.authorDied).toBeLessThan(1955);
      expect(work.firstPublished).toBeLessThan(1930);
    }
  });

  it('cites fr.wikisource.org pages', () => {
    const isWikisource = (url: string) => new URL(url).hostname === 'fr.wikisource.org';
    for (const work of DEMO_WORKS) expect(isWikisource(work.sourceUrl)).toBe(true);
    for (const extract of DEMO_EXTRACTS) expect(isWikisource(extract.sourceUrl)).toBe(true);
  });

  it('keeps every extract between 250 and 350 words', () => {
    for (const extract of DEMO_EXTRACTS) {
      const n = wordCount(extract.text);
      expect(n, extract.id).toBeGreaterThanOrEqual(250);
      expect(n, extract.id).toBeLessThanOrEqual(350);
    }
  });

  it('has no cut markers, HTML tags or entities', () => {
    for (const extract of DEMO_EXTRACTS) {
      expect(extract.text).not.toMatch(/\[…\]|\(…\)|\[\.\.\.\]|\.\.\./);
      expect(extract.text).not.toMatch(/<[a-z/][^>]*>/i);
      expect(extract.text).not.toMatch(/&(#\d+|#x[0-9a-f]+|[a-z]+);/i);
      expect(extract.text).toBe(extract.text.trim());
      expect(extract.label.length).toBeGreaterThan(0);
    }
  });

  it('starts and ends each extract at a sentence boundary', () => {
    for (const extract of DEMO_EXTRACTS) {
      expect(extract.text, extract.id).toMatch(/^[—«A-ZÀ-ÖØ-Þ]/u);
      expect(extract.text, extract.id).toMatch(/[.!?…»]$/u);
    }
  });
});
