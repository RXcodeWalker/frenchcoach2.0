import { describe, expect, it } from 'vitest';
import {
  ABBREVIATION_ENTRIES,
  HUB_PATH,
  LEAF_PATHS,
  abbreviationPath,
  getAbbreviationEntry,
  getAbbreviationsByCategory,
  getSeoForPath,
} from '../index';

const BANNED_COPY = [
  /\bLeagues?\b/,
  /\bDaily Challenge\b/,
  /\bStudy Groups\b/,
  /\bBoss Battle\b/,
  /\bSpeaking Arena\b/,
  /\bRapid Fire\b/,
  /\bWord Drop\b/,
  /\bSpeed Speaking\b/,
  /\bWhisper\b/,
  /\bguarantee\b/i,
  /\bpredicts? your grade\b/i,
  /\bofficial Cambridge\b/i,
];

describe('abbreviations reference data', () => {
  it('provides at least 36 entries across acronym, texting, and clipped categories', () => {
    expect(ABBREVIATION_ENTRIES.length).toBeGreaterThanOrEqual(36);
    expect(getAbbreviationsByCategory('acronym').length).toBeGreaterThanOrEqual(12);
    expect(getAbbreviationsByCategory('texting').length).toBeGreaterThanOrEqual(12);
    expect(getAbbreviationsByCategory('clipped').length).toBeGreaterThanOrEqual(12);
  });

  it('has unique slugs, non-empty required fields, valid related links, and 2–3 examples', () => {
    const slugs = new Set(ABBREVIATION_ENTRIES.map((e) => e.slug));
    expect(slugs.size).toBe(ABBREVIATION_ENTRIES.length);

    for (const entry of ABBREVIATION_ENTRIES) {
      expect(entry.slug.trim().length).toBeGreaterThan(0);
      expect(entry.shortForm.trim().length).toBeGreaterThan(0);
      expect(entry.fullForm.trim().length).toBeGreaterThan(0);
      expect(entry.formalEquivalent.trim().length).toBeGreaterThan(0);
      expect(entry.englishMeaning.trim().length).toBeGreaterThan(0);
      expect(entry.pronunciationTip.trim().length).toBeGreaterThan(10);
      expect(entry.usageNote.trim().length).toBeGreaterThan(20);
      expect(entry.pitfall.trim().length).toBeGreaterThan(15);
      expect(entry.examples.length).toBeGreaterThanOrEqual(2);
      expect(entry.examples.length).toBeLessThanOrEqual(3);

      for (const ex of entry.examples) {
        expect(ex.fr.trim().length).toBeGreaterThan(0);
        expect(ex.en.trim().length).toBeGreaterThan(0);
      }

      expect(entry.related.length).toBeGreaterThanOrEqual(2);
      for (const rel of entry.related) {
        expect(rel).not.toBe(entry.slug);
        expect(getAbbreviationEntry(rel), `${entry.slug} -> ${rel}`).toBeDefined();
      }
    }
  });

  it('exports valid hub/leaf paths and compliant SEO metadata with BreadcrumbList JSON-LD', () => {
    expect(HUB_PATH).toBe('/abbreviations');
    expect(LEAF_PATHS).toEqual(ABBREVIATION_ENTRIES.map((e) => abbreviationPath(e.slug)));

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

      const breadcrumb = seo!.jsonLd?.find((item) => item['@type'] === 'BreadcrumbList');
      expect(breadcrumb, `${p} BreadcrumbList`).toBeDefined();

      titles.add(seo!.title);
      descriptions.add(seo!.description);
    }

    expect(titles.size).toBe(allPaths.length);
    expect(descriptions.size).toBe(allPaths.length);
    expect(getSeoForPath('/abbreviations/does-not-exist')).toBeUndefined();
  });

  it('contains no banned feature names or unsupported claims', () => {
    const serialized = JSON.stringify(ABBREVIATION_ENTRIES);
    for (const pattern of BANNED_COPY) {
      expect(serialized).not.toMatch(pattern);
    }
  });
});
