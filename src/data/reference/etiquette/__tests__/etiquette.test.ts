import { describe, expect, it } from 'vitest';
import {
  ETIQUETTE_CATEGORIES,
  ETIQUETTE_SITUATIONS,
  HUB_PATH,
  LEAF_PATHS,
  TU_VOUS_START_ID,
  TU_VOUS_TREE,
  etiquettePath,
  getEtiquetteSituation,
  getEtiquetteSituationsByCategory,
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

describe('etiquette reference data', () => {
  it('covers all 4 categories with at least 12 rich situation guides', () => {
    expect(ETIQUETTE_CATEGORIES).toHaveLength(4);
    expect(ETIQUETTE_SITUATIONS.length).toBeGreaterThanOrEqual(12);

    for (const cat of ETIQUETTE_CATEGORIES) {
      expect(getEtiquetteSituationsByCategory(cat.id).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('has unique slugs, non-empty phrases, do/don’ts, dialogues, quizzes, speaking prompts, and valid related links', () => {
    const slugs = new Set(ETIQUETTE_SITUATIONS.map((s) => s.slug));
    expect(slugs.size).toBe(ETIQUETTE_SITUATIONS.length);

    for (const sit of ETIQUETTE_SITUATIONS) {
      expect(sit.sections.length).toBeGreaterThanOrEqual(2);
      expect(sit.dosAndDonts.length).toBeGreaterThanOrEqual(4);
      expect(sit.dosAndDonts.some((d) => d.type === 'do')).toBe(true);
      expect(sit.dosAndDonts.some((d) => d.type === 'dont')).toBe(true);
      expect(sit.phrases.length).toBeGreaterThanOrEqual(4);
      for (const p of sit.phrases) {
        expect(p.fr.trim().length).toBeGreaterThan(0);
        expect(p.en.trim().length).toBeGreaterThan(0);
      }
      expect(sit.dialogue.lines.length).toBeGreaterThanOrEqual(3);
      expect(sit.quiz.length).toBeGreaterThanOrEqual(1);
      for (const q of sit.quiz) {
        expect(q.options.some((o) => o.correct)).toBe(true);
      }
      expect(sit.speakingPrompts.length).toBeGreaterThanOrEqual(1);
      expect(sit.related.length).toBeGreaterThanOrEqual(2);

      for (const rel of sit.related) {
        expect(rel).not.toBe(sit.slug);
        expect(getEtiquetteSituation(rel), `${sit.slug} -> ${rel}`).toBeDefined();
      }
    }
  });

  it('has a valid, connected tu vs. vous decision tree', () => {
    expect(TU_VOUS_TREE[TU_VOUS_START_ID]).toBeDefined();
    for (const node of Object.values(TU_VOUS_TREE)) {
      if (node.kind === 'question') {
        expect(node.options.length).toBeGreaterThanOrEqual(2);
        for (const opt of node.options) {
          expect(TU_VOUS_TREE[opt.nextId], `${node.id} -> ${opt.nextId}`).toBeDefined();
        }
      } else {
        expect(node.exampleFr.trim().length).toBeGreaterThan(0);
        expect(node.exampleEn.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('exports valid hub/leaf paths and compliant SEO metadata', () => {
    expect(HUB_PATH).toBe('/etiquette');
    expect(LEAF_PATHS).toEqual(ETIQUETTE_SITUATIONS.map((s) => etiquettePath(s.slug)));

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
      expect(seo!.jsonLd?.some((b) => b['@type'] === 'BreadcrumbList')).toBe(true);
      titles.add(seo!.title);
      descriptions.add(seo!.description);
    }

    expect(titles.size).toBe(allPaths.length);
    expect(descriptions.size).toBe(allPaths.length);
    expect(getSeoForPath('/etiquette/no-such-situation')).toBeUndefined();
  });

  it('contains no banned feature names or unsupported claims', () => {
    const serialized = JSON.stringify({ ETIQUETTE_CATEGORIES, ETIQUETTE_SITUATIONS, TU_VOUS_TREE });
    for (const pattern of BANNED_COPY) {
      expect(serialized).not.toMatch(pattern);
    }
  });
});
