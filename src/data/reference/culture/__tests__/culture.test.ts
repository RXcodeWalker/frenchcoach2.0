import { describe, expect, it } from 'vitest';
import {
  CULTURE_ARTICLES,
  CULTURE_PILLARS,
  HUB_PATH,
  LEAF_PATHS,
  culturePath,
  getCultureArticle,
  getCultureArticlesByPillar,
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

describe('culture reference data', () => {
  it('covers all 6 pillars with 12–18 rich cultural articles', () => {
    expect(CULTURE_PILLARS).toHaveLength(6);
    expect(CULTURE_ARTICLES.length).toBeGreaterThanOrEqual(12);
    expect(CULTURE_ARTICLES.length).toBeLessThanOrEqual(18);

    for (const pillar of CULTURE_PILLARS) {
      expect(getCultureArticlesByPillar(pillar.id).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('has unique slugs, valid related links, vocab, comparison notes, and speaking prompts', () => {
    const slugs = new Set(CULTURE_ARTICLES.map((a) => a.slug));
    expect(slugs.size).toBe(CULTURE_ARTICLES.length);

    for (const article of CULTURE_ARTICLES) {
      expect(article.sections.length).toBeGreaterThanOrEqual(2);
      expect(article.vocab.length).toBeGreaterThanOrEqual(4);
      expect(article.didYouKnow.length).toBeGreaterThanOrEqual(1);
      expect(article.speakingPrompts.length).toBeGreaterThanOrEqual(1);
      expect(article.related.length).toBeGreaterThanOrEqual(2);

      for (const rel of article.related) {
        expect(rel).not.toBe(article.slug);
        expect(getCultureArticle(rel), `${article.slug} -> ${rel}`).toBeDefined();
      }
    }
  });

  it('exports valid hub/leaf paths and compliant SEO metadata', () => {
    expect(HUB_PATH).toBe('/culture');
    expect(LEAF_PATHS).toEqual(CULTURE_ARTICLES.map((a) => culturePath(a.slug)));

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
    expect(getSeoForPath('/culture/no-such-article')).toBeUndefined();
  });

  it('contains no banned feature names or unsupported claims', () => {
    const serialized = JSON.stringify({ CULTURE_PILLARS, CULTURE_ARTICLES });
    for (const pattern of BANNED_COPY) {
      expect(serialized).not.toMatch(pattern);
    }
  });
});
