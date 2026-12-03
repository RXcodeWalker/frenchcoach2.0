import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  HUB_PATH,
  LEAF_PATHS,
  MIND_MAPS_HUB_SEO,
  MIND_MAP_BRANCHES,
  MIND_MAP_TOPICS,
  getMindMapTopic,
  getSeoForPath,
  mindMapPath,
} from '../index';

describe('French Topic Mind Maps data & SEO', () => {
  it('contains 12 distinct topics with unique slugs and valid related links', () => {
    expect(MIND_MAP_TOPICS.length).toBe(12);
    const slugs = MIND_MAP_TOPICS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(12);

    const slugSet = new Set(slugs);
    for (const topic of MIND_MAP_TOPICS) {
      expect(topic.slug).toMatch(/^[a-z0-9-]+$/);
      expect(getMindMapTopic(topic.slug)).toBe(topic);
      expect(topic.title.trim().length).toBeGreaterThan(3);
      expect(topic.frTitle.trim().length).toBeGreaterThan(3);
      expect(topic.relatedSlugs.length).toBeGreaterThanOrEqual(2);
      for (const rel of topic.relatedSlugs) {
        expect(rel).not.toBe(topic.slug);
        expect(slugSet.has(rel), `${topic.slug} -> ${rel}`).toBe(true);
      }
    }
  });

  it('gives every topic 4 well-populated branches with unique node IDs and definite-article nouns', () => {
    const seenNodeIds = new Set<string>();

    for (const topic of MIND_MAP_TOPICS) {
      expect(topic.branches.nouns.length).toBeGreaterThanOrEqual(5);
      expect(topic.branches.nouns.length).toBeLessThanOrEqual(6);
      expect(topic.branches.verbs.length).toBeGreaterThanOrEqual(5);
      expect(topic.branches.verbs.length).toBeLessThanOrEqual(6);
      expect(topic.branches.adjectives.length).toBeGreaterThanOrEqual(5);
      expect(topic.branches.adjectives.length).toBeLessThanOrEqual(6);
      expect(topic.branches.opinions.length).toBeGreaterThanOrEqual(4);
      expect(topic.branches.opinions.length).toBeLessThanOrEqual(5);

      for (const noun of topic.branches.nouns) {
        expect(noun.fr, `${topic.slug} noun ${noun.id}`).toMatch(/^(le |la |les |l['’])/i);
      }

      for (const branch of MIND_MAP_BRANCHES) {
        for (const node of topic.branches[branch.id]) {
          expect(node.id.trim().length).toBeGreaterThan(2);
          expect(seenNodeIds.has(node.id), `duplicate node id ${node.id}`).toBe(false);
          seenNodeIds.add(node.id);
          expect(node.fr.trim().length).toBeGreaterThan(1);
          expect(node.en.trim().length).toBeGreaterThan(1);
          expect(node.exampleFr?.trim().length ?? 0).toBeGreaterThan(8);
          expect(node.exampleEn?.trim().length ?? 0).toBeGreaterThan(8);
        }
      }
    }
  });

  it('builds stable, unique SEO entries obeying title, description, and schema rules', () => {
    expect(HUB_PATH).toBe('/mind-maps');
    expect(LEAF_PATHS).toEqual(MIND_MAP_TOPICS.map((t) => mindMapPath(t.slug)));
    expect(getSeoForPath(HUB_PATH)).toBe(MIND_MAPS_HUB_SEO);

    const allPaths = [HUB_PATH, ...LEAF_PATHS];
    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const path of allPaths) {
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(seo!.canonicalPath).toBe(path);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.title.length, `${path} title`).toBeLessThanOrEqual(75);
      expect(seo!.description.length, `${path} desc`).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, `${path} desc`).toBeLessThanOrEqual(190);
      expect(seenTitles.has(seo!.title)).toBe(false);
      expect(seenDescriptions.has(seo!.description)).toBe(false);
      seenTitles.add(seo!.title);
      seenDescriptions.add(seo!.description);

      const types = new Set((seo!.jsonLd ?? []).map((b) => b['@type']));
      expect(types.has('BreadcrumbList'), path).toBe(true);
      if (path === HUB_PATH) {
        expect(types.has('ItemList')).toBe(true);
      } else {
        expect(types.has('LearningResource')).toBe(true);
      }
    }

    expect(getSeoForPath('/mind-maps/non-existent-topic')).toBeUndefined();
  });

  it('never imports the Learn bank or exam bank', () => {
    const dir = join(__dirname, '..');
    const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
    for (const file of files) {
      const source = readFileSync(join(dir, file), 'utf-8');
      expect(source, file).not.toMatch(/data\/exam/);
      expect(source, file).not.toMatch(/data\/learn/);
      expect(source, file).not.toMatch(/questionBank|learnBank|pastPaper/i);
    }
  });
});
