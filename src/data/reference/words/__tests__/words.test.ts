import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  formatFrenchWord,
  getSeoForPath,
  getVocabTopic,
  HUB_PATH,
  LEAF_PATHS,
  searchVocabWords,
  TOTAL_VOCAB_WORDS,
  VOCAB_TOPICS,
  WORD_GENDERS,
  wordTopicPath,
} from '../index';

describe('Vocabulary Atlas data', () => {
  it('defines 16 core topics with unique URL-safe slugs and valid related links', () => {
    expect(VOCAB_TOPICS).toHaveLength(16);
    const slugs = VOCAB_TOPICS.map((t) => t.slug);
    expect(new Set(slugs).size).toBe(16);

    for (const topic of VOCAB_TOPICS) {
      expect(topic.slug).toMatch(/^[a-z]+(-[a-z]+)*$/);
      expect(topic.title.length).toBeGreaterThan(3);
      expect(topic.frTitle.length).toBeGreaterThan(3);
      expect(topic.intro.length).toBeGreaterThan(30);
      expect(topic.related.length).toBeGreaterThanOrEqual(2);
      for (const rel of topic.related) {
        expect(rel).not.toBe(topic.slug);
        expect(getVocabTopic(rel), `${topic.slug} -> ${rel}`).toBeDefined();
      }
    }
  });

  it('has 20-30 curated words per topic with complete metadata and speaking questions', () => {
    const seenIds = new Set<string>();
    expect(TOTAL_VOCAB_WORDS).toBeGreaterThanOrEqual(320);

    for (const topic of VOCAB_TOPICS) {
      expect(topic.words.length, topic.slug).toBeGreaterThanOrEqual(20);
      expect(topic.words.length, topic.slug).toBeLessThanOrEqual(30);

      for (const word of topic.words) {
        expect(seenIds.has(word.id), `duplicate id ${word.id}`).toBe(false);
        seenIds.add(word.id);

        expect(WORD_GENDERS).toContain(word.gender);
        expect(word.fr.trim().length).toBeGreaterThan(0);
        expect(word.en.trim().length).toBeGreaterThan(0);
        expect(word.ipa).toMatch(/^\/.+\/$/);
        expect(word.hint.trim().length).toBeGreaterThan(0);
        expect(word.exampleFr.trim().length).toBeGreaterThan(10);
        expect(word.exampleEn.trim().length).toBeGreaterThan(10);
        expect(word.speakingQuestions.length).toBeGreaterThanOrEqual(2);
        for (const q of word.speakingQuestions) {
          expect(q.fr.trim().endsWith('?') || q.fr.trim().endsWith('.')).toBe(true);
          expect(q.en.trim().length).toBeGreaterThan(5);
        }
      }
    }
  });

  it('formats French words with articles cleanly, including l’ elision', () => {
    expect(formatFrenchWord({ fr: 'mère', article: 'la' })).toBe('la mère');
    expect(formatFrenchWord({ fr: 'école', article: "l'" })).toBe("l'école");
    expect(formatFrenchWord({ fr: 'étudier' })).toBe('étudier');
  });

  it('searches across topics and filters by gender and accents', () => {
    const accentless = searchVocabWords('ecole');
    expect(accentless.some((m) => m.word.fr === 'école')).toBe(true);

    const verbsInSchool = searchVocabWords('', { topicSlug: 'school-studies', gender: 'verb' });
    expect(verbsInSchool.length).toBeGreaterThan(0);
    expect(verbsInSchool.every((m) => m.topic.slug === 'school-studies' && m.word.gender === 'verb')).toBe(true);

    const englishMatch = searchVocabWords('timetable');
    expect(englishMatch.some((m) => m.word.fr === 'emploi du temps')).toBe(true);
  });

  it('never imports the Learn bank, exam bank, or past papers', () => {
    const dir = path.resolve(__dirname, '..');
    const files = fs.readdirSync(dir, { recursive: true }) as string[];
    for (const rel of files) {
      if (!rel.endsWith('.ts') || rel.endsWith('.test.ts')) continue;
      const source = fs.readFileSync(path.join(dir, rel), 'utf8');
      expect(source, rel).not.toMatch(/data\/questions|data\/exam|storyCards/);
    }
  });

  it('makes no banned claims in word data', () => {
    const serialized = JSON.stringify(VOCAB_TOPICS);
    expect(serialized).not.toMatch(/guarantee|past paper|real exam question|official (cambridge )?(mark|grade|score)/i);
  });

  it('exports valid, cached SEO metadata for hub and all leaf paths', () => {
    expect(HUB_PATH).toBe('/words');
    expect(LEAF_PATHS).toHaveLength(VOCAB_TOPICS.length);

    const hubSeo = getSeoForPath(HUB_PATH);
    expect(hubSeo).toBeDefined();
    expect(getSeoForPath(HUB_PATH)).toBe(hubSeo);
    expect(hubSeo!.robots).toBe('index, follow');
    expect(hubSeo!.canonicalPath).toBe(HUB_PATH);
    expect(hubSeo!.title.length).toBeLessThanOrEqual(75);
    expect(hubSeo!.description.length).toBeGreaterThanOrEqual(80);
    expect(hubSeo!.description.length).toBeLessThanOrEqual(190);

    const titles = new Set<string>([hubSeo!.title]);
    const descriptions = new Set<string>([hubSeo!.description]);

    for (const topic of VOCAB_TOPICS) {
      const p = wordTopicPath(topic.slug);
      expect(LEAF_PATHS).toContain(p);
      const seo = getSeoForPath(p);
      expect(seo, p).toBeDefined();
      expect(getSeoForPath(p)).toBe(seo);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.canonicalPath).toBe(p);
      expect(seo!.title.length, p).toBeLessThanOrEqual(75);
      expect(seo!.description.length, p).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, p).toBeLessThanOrEqual(190);
      expect(titles.has(seo!.title)).toBe(false);
      expect(descriptions.has(seo!.description)).toBe(false);
      titles.add(seo!.title);
      descriptions.add(seo!.description);
    }

    expect(getSeoForPath('/words/does-not-exist')).toBeUndefined();
  });
});
