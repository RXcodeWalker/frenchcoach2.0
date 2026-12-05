import { describe, expect, it } from 'vitest';
import {
  HUB_PATH,
  LEAF_PATHS,
  PREPOSITION_CATEGORIES,
  PREPOSITION_PATTERNS,
  PREPOSITIONS_HUB_SEO,
  getPrepositionPatternBySlug,
  getPrepositionPatternsByCategory,
  getPrepositionsSeo,
  getSeoForPath,
  prepositionPath,
} from '../index';

const REQUIRED_SLUGS = [
  'a-vs-de-basics',
  'en-vs-dans',
  'chez-vs-a',
  'pour-vs-par',
  'countries-and-cities',
  'transport-prepositions',
  'time-prepositions',
  'spatial-locations',
  'verbs-with-a',
  'verbs-with-de',
  'verbs-changing-meaning',
  'no-preposition-verbs',
  'contractions-au-du',
  'avant-vs-devant',
] as const;

describe('Prepositions & Verb-Case Atlas data & SEO', () => {
  it('contains at least 14 comprehensive patterns including all required slugs', () => {
    expect(PREPOSITION_PATTERNS.length).toBeGreaterThanOrEqual(14);
    const slugs = PREPOSITION_PATTERNS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(PREPOSITION_PATTERNS.length);

    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      expect(getPrepositionPatternBySlug(slug)?.slug).toBe(slug);
    }

    for (const required of REQUIRED_SLUGS) {
      expect(slugs).toContain(required);
    }
  });

  it('covers all four categories', () => {
    const validCategories = new Set(PREPOSITION_CATEGORIES.map((c) => c.id));
    for (const pattern of PREPOSITION_PATTERNS) {
      expect(validCategories.has(pattern.category), pattern.slug).toBe(true);
    }
    for (const cat of PREPOSITION_CATEGORIES) {
      expect(getPrepositionPatternsByCategory(cat.id).length, cat.id).toBeGreaterThan(0);
    }
  });

  it('validates rules, pairings, verbatim highlights, 4-5 drill items, and related slugs', () => {
    const allSlugs = new Set(PREPOSITION_PATTERNS.map((p) => p.slug));

    for (const pattern of PREPOSITION_PATTERNS) {
      expect(pattern.explanation.trim().length, `${pattern.slug} explanation`).toBeGreaterThan(40);
      expect(pattern.formula.trim().length, `${pattern.slug} formula`).toBeGreaterThan(8);
      expect(pattern.keyRules.length, `${pattern.slug} keyRules`).toBeGreaterThanOrEqual(3);
      expect(pattern.pairings.length, `${pattern.slug} pairings`).toBeGreaterThanOrEqual(4);
      expect(pattern.examples.length, `${pattern.slug} examples`).toBeGreaterThanOrEqual(4);
      expect(pattern.drill.length, `${pattern.slug} drill`).toBeGreaterThanOrEqual(4);
      expect(pattern.drill.length, `${pattern.slug} drill`).toBeLessThanOrEqual(5);

      for (const ex of pattern.examples) {
        const fragments = ex.highlight.split(' … ').map((f) => f.trim());
        expect(fragments.length, `${pattern.slug} highlight`).toBeGreaterThan(0);
        let searchFrom = 0;
        for (const frag of fragments) {
          const foundIdx = ex.fr.indexOf(frag, searchFrom);
          expect(foundIdx, `${pattern.slug}: "${frag}" in "${ex.fr}"`).toBeGreaterThanOrEqual(0);
          searchFrom = foundIdx + frag.length;
        }
      }

      for (const item of pattern.drill) {
        expect(item.options.length, `${pattern.slug} ${item.id}`).toBeGreaterThanOrEqual(3);
        expect(item.options, `${pattern.slug} ${item.id} answer`).toContain(item.answer);
        expect(item.explanation.trim().length, `${pattern.slug} ${item.id}`).toBeGreaterThan(10);
        expect(item.fullSentenceFr.trim().length, `${pattern.slug} ${item.id}`).toBeGreaterThan(8);
      }

      expect(pattern.relatedSlugs.length, `${pattern.slug} relatedSlugs`).toBeGreaterThanOrEqual(2);
      for (const rel of pattern.relatedSlugs) {
        expect(rel, `${pattern.slug} self-link`).not.toBe(pattern.slug);
        expect(allSlugs.has(rel), `${pattern.slug} unknown relatedSlug ${rel}`).toBe(true);
      }
    }
  });

  it('builds stable, unique SEO entries obeying title, description, and JSON-LD rules', () => {
    expect(HUB_PATH).toBe('/prepositions');
    expect(LEAF_PATHS).toEqual(PREPOSITION_PATTERNS.map((p) => prepositionPath(p.slug)));
    expect(getSeoForPath(HUB_PATH)).toBe(PREPOSITIONS_HUB_SEO);

    const allPaths = [HUB_PATH, ...LEAF_PATHS];
    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const path of allPaths) {
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(getPrepositionsSeo(path)).toBe(seo);
      expect(seo!.canonicalPath).toBe(path);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.title.length, `${path} title: ${seo!.title}`).toBeLessThanOrEqual(75);
      expect(seo!.description.length, `${path} desc: ${seo!.description}`).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, `${path} desc: ${seo!.description}`).toBeLessThanOrEqual(190);
      expect(seenTitles.has(seo!.title), `duplicate title ${seo!.title}`).toBe(false);
      expect(seenDescriptions.has(seo!.description), `duplicate desc ${seo!.description}`).toBe(false);
      seenTitles.add(seo!.title);
      seenDescriptions.add(seo!.description);

      const types = new Set((seo!.jsonLd ?? []).map((b) => b['@type']));
      expect(types.has('BreadcrumbList'), `${path} BreadcrumbList`).toBe(true);
      if (path === HUB_PATH) {
        expect(types.has('ItemList'), `${path} ItemList`).toBe(true);
      } else {
        expect(types.has('LearningResource'), `${path} LearningResource`).toBe(true);
      }
    }

    expect(getSeoForPath('/prepositions/non-existent-slug')).toBeUndefined();
  });
});
