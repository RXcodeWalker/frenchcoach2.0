import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  HUB_PATH,
  LEAF_PATHS,
  READING_HUB_PATH,
  READING_PASSAGES,
  getPassagesByLevel,
  getReadingPassage,
  getSeoForPath,
  lookupWord,
  readingPath,
  tokenizeFrenchSentence,
} from '../index';

const DATA_DIR = fileURLToPath(new URL('..', import.meta.url));
const SCREEN_DIR = fileURLToPath(new URL('../../../../screens/reference/reading', import.meta.url));

function allTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== '__tests__') out.push(...allTsFiles(full));
    } else if (/\.tsx?$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe('Reading Room data, dictionary coverage & SEO contract', () => {
  it('contains 15 graded readers balanced across A1, A2, and B1', () => {
    expect(READING_PASSAGES).toHaveLength(15);
    expect(getPassagesByLevel('A1')).toHaveLength(5);
    expect(getPassagesByLevel('A2')).toHaveLength(5);
    expect(getPassagesByLevel('B1')).toHaveLength(5);
  });

  it('has unique, URL-safe slugs and matching LEAF_PATHS', () => {
    expect(HUB_PATH).toBe('/reading');
    const slugs = READING_PASSAGES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) {
      expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(getReadingPassage(s)?.slug).toBe(s);
    }
    expect(LEAF_PATHS).toEqual(slugs.map(readingPath));
  });

  it.each(READING_PASSAGES.map((p) => [p.slug, p] as const))(
    '%s: has paragraphs, 3 comprehension questions, related slugs, and 100% tap-a-word dictionary coverage',
    (_slug, passage) => {
      expect(passage.paragraphs.length).toBeGreaterThanOrEqual(2);
      const sentences = passage.paragraphs.flatMap((p) => p.sentences);
      expect(sentences.length).toBeGreaterThanOrEqual(5);

      for (const s of sentences) {
        expect(s.fr.trim().length).toBeGreaterThan(5);
        expect(s.en.trim().length).toBeGreaterThan(5);

        const tokens = tokenizeFrenchSentence(s.fr);
        const wordTokens = tokens.filter((t) => t.kind === 'word');
        expect(wordTokens.length).toBeGreaterThan(0);

        for (const tok of wordTokens) {
          expect(tok.lookupKey, `missing lookupKey for "${tok.text}"`).toBeDefined();
          const entry = lookupWord(tok.lookupKey!, passage.glossary);
          expect(
            entry,
            `${passage.slug} (${s.id}): missing dictionary entry for token "${tok.text}" (key="${tok.lookupKey}")`,
          ).toBeDefined();
          expect(entry!.lemma.length).toBeGreaterThan(0);
          expect(entry!.pos.length).toBeGreaterThan(0);
          expect(entry!.en.length).toBeGreaterThan(0);
          expect(entry!.exampleFr.length).toBeGreaterThan(0);
          expect(entry!.exampleEn.length).toBeGreaterThan(0);
        }
      }

      expect(passage.questions).toHaveLength(3);
      for (const q of passage.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.correctIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctIndex).toBeLessThan(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(10);
      }

      expect(passage.related.length).toBeGreaterThanOrEqual(2);
      for (const rel of passage.related) {
        expect(rel).not.toBe(passage.slug);
        expect(getReadingPassage(rel), `${passage.slug} related ${rel}`).toBeDefined();
      }
    },
  );

  it('produces valid, unique, stable SEO metadata for hub and every leaf path', () => {
    const allPaths = [READING_HUB_PATH, ...LEAF_PATHS];
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const path of allPaths) {
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(getSeoForPath(path)).toBe(seo);
      expect(seo!.canonicalPath).toBe(path);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.title.length, `${path} title`).toBeLessThanOrEqual(75);
      expect(seo!.description.length, `${path} description`).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, `${path} description`).toBeLessThanOrEqual(190);
      expect(titles.has(seo!.title), `duplicate title: ${seo!.title}`).toBe(false);
      expect(descriptions.has(seo!.description), `duplicate desc: ${path}`).toBe(false);
      titles.add(seo!.title);
      descriptions.add(seo!.description);

      const crumbs = seo!.jsonLd?.find((b) => b['@type'] === 'BreadcrumbList') as
        | { itemListElement: { item: string }[] }
        | undefined;
      expect(crumbs, `${path} BreadcrumbList`).toBeDefined();
      const last = crumbs!.itemListElement[crumbs!.itemListElement.length - 1];
      expect(last.item.endsWith(path), `${path} last crumb`).toBe(true);
    }

    expect(getSeoForPath('/reading/no-such-passage')).toBeUndefined();
  });

  it('never imports Learn, exam, or past-paper banks', () => {
    const forbidden = [/data\/questions/, /data\/exam/, /data\/topics/, /data\/storyCards/, /data\/rolePlayDrill/];
    for (const file of [...allTsFiles(DATA_DIR), ...allTsFiles(SCREEN_DIR)]) {
      const src = readFileSync(file, 'utf-8');
      for (const re of forbidden) {
        expect(src, `${file} matches ${re}`).not.toMatch(re);
      }
    }
  });
});
