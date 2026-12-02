import { describe, expect, it } from 'vitest';
import {
  FRANCOPHONE_MACRO_AREAS,
  FRANCOPHONE_REGIONS,
  HUB_PATH,
  LEAF_PATHS,
  francophonePath,
  getFrancophoneRegion,
  getFrancophoneRegionsByMacroArea,
  getSeoForPath,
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

describe('francophone varieties reference data', () => {
  it('covers all 4 macro areas with at least 8 rich regional varieties', () => {
    expect(FRANCOPHONE_MACRO_AREAS).toHaveLength(4);
    expect(FRANCOPHONE_REGIONS.length).toBeGreaterThanOrEqual(8);

    for (const area of FRANCOPHONE_MACRO_AREAS) {
      expect(getFrancophoneRegionsByMacroArea(area.id).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('has unique slugs, valid related links, comparisons, notes, and sample sentences', () => {
    const slugs = new Set(FRANCOPHONE_REGIONS.map((r) => r.slug));
    expect(slugs.size).toBe(FRANCOPHONE_REGIONS.length);

    for (const region of FRANCOPHONE_REGIONS) {
      expect(region.overview.length).toBeGreaterThanOrEqual(2);
      expect(region.linguisticProfile.contactLanguages.length).toBeGreaterThanOrEqual(1);
      expect(region.linguisticProfile.keyTraits.length).toBeGreaterThanOrEqual(2);
      expect(region.comparisons.length).toBeGreaterThanOrEqual(5);
      expect(region.pronunciationAndGrammar.length).toBeGreaterThanOrEqual(2);
      expect(region.culturalNotes.length).toBeGreaterThanOrEqual(2);
      expect(region.sampleSentences.length).toBeGreaterThanOrEqual(2);
      expect(region.related.length).toBeGreaterThanOrEqual(2);

      for (const comp of region.comparisons) {
        expect(comp.regional.trim().length).toBeGreaterThan(0);
        expect(comp.standard.trim().length).toBeGreaterThan(0);
        expect(comp.english.trim().length).toBeGreaterThan(0);
      }

      for (const rel of region.related) {
        expect(rel).not.toBe(region.slug);
        expect(getFrancophoneRegion(rel), `${region.slug} -> ${rel}`).toBeDefined();
      }
    }
  });

  it('exports valid hub/leaf paths and compliant SEO metadata with BreadcrumbList JSON-LD', () => {
    expect(HUB_PATH).toBe('/francophone');
    expect(LEAF_PATHS).toEqual(FRANCOPHONE_REGIONS.map((r) => francophonePath(r.slug)));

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

      const breadcrumb = seo!.jsonLd?.find((b) => b['@type'] === 'BreadcrumbList');
      expect(breadcrumb, `${p} BreadcrumbList`).toBeDefined();

      titles.add(seo!.title);
      descriptions.add(seo!.description);
    }

    expect(titles.size).toBe(allPaths.length);
    expect(descriptions.size).toBe(allPaths.length);
    expect(getSeoForPath('/francophone/no-such-region')).toBeUndefined();
  });

  it('contains no banned feature names or unsupported claims', () => {
    const serialized = JSON.stringify({ FRANCOPHONE_MACRO_AREAS, FRANCOPHONE_REGIONS });
    for (const pattern of BANNED_COPY) {
      expect(serialized).not.toMatch(pattern);
    }
  });
});
