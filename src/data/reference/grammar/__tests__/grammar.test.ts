import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  GRAMMAR_CATEGORIES,
  GRAMMAR_POINTS,
  HUB_PATH,
  LEAF_PATHS,
  getGrammarPoint,
  getGrammarPointsByCategory,
  getGrammarSeo,
  getSeoForPath,
  grammarPath,
} from '../index';

describe('Grammar Academy data & SEO', () => {
  it('contains at least 60 distinct grammar points with unique slugs', () => {
    expect(GRAMMAR_POINTS.length).toBe(60);
    const slugs = GRAMMAR_POINTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(GRAMMAR_POINTS.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z0-9-]+$/);
      expect(getGrammarPoint(slug)?.slug).toBe(slug);
    }
  });

  it('covers every category in GRAMMAR_CATEGORIES', () => {
    const validCategories = new Set(GRAMMAR_CATEGORIES.map((c) => c.id));
    for (const point of GRAMMAR_POINTS) {
      expect(validCategories.has(point.category), point.slug).toBe(true);
    }
    for (const cat of GRAMMAR_CATEGORIES) {
      expect(getGrammarPointsByCategory(cat.id).length, cat.id).toBeGreaterThan(0);
    }
  });

  it('validates examples, verbatim highlights, speaking drills, quizzes, and related slugs', () => {
    const allSlugs = new Set(GRAMMAR_POINTS.map((p) => p.slug));

    for (const point of GRAMMAR_POINTS) {
      expect(point.explanation.trim().length, `${point.slug} explanation`).toBeGreaterThan(40);
      expect(point.formula.trim().length, `${point.slug} formula`).toBeGreaterThan(5);
      expect(point.keyRules.length, `${point.slug} keyRules`).toBeGreaterThanOrEqual(2);
      expect(point.examples.length, `${point.slug} examples`).toBeGreaterThanOrEqual(3);

      for (const ex of point.examples) {
        expect(ex.fr.trim().length).toBeGreaterThan(3);
        expect(ex.en.trim().length).toBeGreaterThan(3);
        const fragments = ex.highlight.split(' … ').map((f) => f.trim());
        expect(fragments.length).toBeGreaterThan(0);
        let searchFrom = 0;
        for (const frag of fragments) {
          expect(frag.length, `${point.slug} empty highlight fragment`).toBeGreaterThan(0);
          const foundIdx = ex.fr.indexOf(frag, searchFrom);
          expect(foundIdx, `${point.slug}: "${frag}" in "${ex.fr}"`).toBeGreaterThanOrEqual(0);
          searchFrom = foundIdx + frag.length;
        }
      }

      expect(point.speakingDrill.promptEn.trim().length).toBeGreaterThan(10);
      expect(point.speakingDrill.modelAnswerFr.trim().length).toBeGreaterThan(10);
      expect(point.speakingDrill.modelAnswerEn.trim().length).toBeGreaterThan(10);
      expect(point.speakingDrill.checklist.length).toBeGreaterThanOrEqual(2);

      expect(point.quiz.length, `${point.slug} quiz`).toBeGreaterThanOrEqual(3);
      for (const q of point.quiz) {
        expect(q.options.length, `${point.slug} ${q.id}`).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex, `${point.slug} ${q.id}`).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex, `${point.slug} ${q.id}`).toBeLessThan(q.options.length);
        expect(q.explanation.trim().length, `${point.slug} ${q.id}`).toBeGreaterThan(10);
      }

      expect(point.relatedSlugs.length, `${point.slug} relatedSlugs`).toBeGreaterThanOrEqual(2);
      for (const rel of point.relatedSlugs) {
        expect(rel, `${point.slug} self-link`).not.toBe(point.slug);
        expect(allSlugs.has(rel), `${point.slug} unknown relatedSlug ${rel}`).toBe(true);
      }
    }
  });

  it('builds stable, unique SEO entries obeying title and description length rules', () => {
    expect(HUB_PATH).toBe('/grammar');
    expect(LEAF_PATHS).toEqual(GRAMMAR_POINTS.map((p) => grammarPath(p.slug)));

    const allPaths = [HUB_PATH, ...LEAF_PATHS];
    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();

    for (const path of allPaths) {
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(getGrammarSeo(path)).toBe(seo);
      expect(seo!.canonicalPath).toBe(path);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.title.length, `${path} title: ${seo!.title}`).toBeLessThanOrEqual(75);
      expect(seo!.description.length, `${path} desc: ${seo!.description}`).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, `${path} desc: ${seo!.description}`).toBeLessThanOrEqual(190);
      expect(seenTitles.has(seo!.title), `duplicate title ${seo!.title}`).toBe(false);
      expect(seenDescriptions.has(seo!.description), `duplicate desc ${seo!.description}`).toBe(false);
      seenTitles.add(seo!.title);
      seenDescriptions.add(seo!.description);
    }

    expect(getSeoForPath('/grammar/non-existent-slug')).toBeUndefined();
  });

  it('never imports the Learn bank, exam bank, or past papers', () => {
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
