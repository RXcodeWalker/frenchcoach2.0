import { describe, expect, it } from 'vitest';
import {
  HUB_PATH,
  IDIOM_ENTRIES,
  LEAF_PATHS,
  getIdiomEntry,
  getIdiomsByRegister,
  getSeoForPath,
  idiomPath,
} from '../index';

const BANNED_COPY = [
  /\bLeagues\b/,
  /\bDaily Challenge\b/,
  /\bStudy Groups\b/,
  /\bBoss Battle\b/,
  /\bSpeaking Arena\b/,
  /\bRapid Fire\b/,
  /\bWord Drop\b/,
  /\bSpeed Speaking\b/,
  /\bWhisper\b/,
  /\bguarantee\b/i,
  /\bpredicts your grade\b/i,
  /\bofficial Cambridge\b/i,
];

describe('idioms reference data', () => {
  it('provides at least 24 hand-written entries across idiom, slang, and verlan', () => {
    expect(IDIOM_ENTRIES.length).toBeGreaterThanOrEqual(24);
    expect(getIdiomsByRegister('idiom').length).toBeGreaterThanOrEqual(10);
    expect(getIdiomsByRegister('slang').length).toBeGreaterThanOrEqual(5);
    expect(getIdiomsByRegister('verlan').length).toBeGreaterThanOrEqual(5);
  });

  it('has unique slugs, valid related links, and complete dialogue/origin data', () => {
    const slugs = new Set(IDIOM_ENTRIES.map((e) => e.slug));
    expect(slugs.size).toBe(IDIOM_ENTRIES.length);

    for (const entry of IDIOM_ENTRIES) {
      expect(entry.expression.trim().length).toBeGreaterThan(0);
      expect(entry.literal.trim().length).toBeGreaterThan(0);
      expect(entry.meaning.trim().length).toBeGreaterThan(0);
      expect(entry.origin.trim().length).toBeGreaterThan(40);
      expect(entry.usageNote.trim().length).toBeGreaterThan(20);
      expect(entry.dialogue.length).toBeGreaterThanOrEqual(2);
      if (entry.register === 'verlan') {
        expect(entry.verlanSource?.trim().length).toBeGreaterThan(0);
      }
      for (const line of entry.dialogue) {
        expect(line.speaker.trim().length).toBeGreaterThan(0);
        expect(line.fr.trim().length).toBeGreaterThan(0);
        expect(line.en.trim().length).toBeGreaterThan(0);
      }
      expect(entry.related.length).toBeGreaterThanOrEqual(2);
      for (const rel of entry.related) {
        expect(rel).not.toBe(entry.slug);
        expect(getIdiomEntry(rel), `${entry.slug} -> ${rel}`).toBeDefined();
      }
    }
  });

  it('exports valid hub/leaf paths and compliant SEO metadata', () => {
    expect(HUB_PATH).toBe('/idioms');
    expect(LEAF_PATHS).toEqual(IDIOM_ENTRIES.map((e) => idiomPath(e.slug)));

    const allPaths = [HUB_PATH, ...LEAF_PATHS];
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const p of allPaths) {
      const seo = getSeoForPath(p);
      expect(seo, p).toBeDefined();
      expect(seo!.canonicalPath).toBe(p);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.title.length, `${p} title`).toBeLessThanOrEqual(75);
      expect(seo!.description.length, `${p} desc min`).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, `${p} desc max`).toBeLessThanOrEqual(190);
      titles.add(seo!.title);
      descriptions.add(seo!.description);
    }

    expect(titles.size).toBe(allPaths.length);
    expect(descriptions.size).toBe(allPaths.length);
    expect(getSeoForPath('/idioms/does-not-exist')).toBeUndefined();
  });

  it('contains no banned feature names or unsupported claims', () => {
    const serialized = JSON.stringify(IDIOM_ENTRIES);
    for (const pattern of BANNED_COPY) {
      expect(serialized).not.toMatch(pattern);
    }
  });
});
