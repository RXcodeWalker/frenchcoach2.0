import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  HUB_PATH,
  LEAF_PATHS,
  LIAISON_SILENT_RULES,
  PHONEMES,
  PRONUNCIATION_CATEGORIES,
  getPhonemeBySlug,
  getPhonemesByCategory,
  getSeoForPath,
  pronunciationSoundPath,
} from '../index';

const EXPECTED_IPAS = [
  '/y/', '/u/', '/ø/', '/œ/', '/e/', '/ɛ/', '/o/', '/ɔ/', '/a/', '/ə/',
  '/ɑ̃/', '/ɛ̃/', '/ɔ̃/', '/œ̃/',
  '/ʁ/', '/ɲ/', '/ɥ/', '/w/', '/j/', '/ʃ/', '/ʒ/', '/s/', '/z/',
  '/t/', '/d/', '/p/', '/b/', '/k/', '/g/', '/f/', '/v/', '/l/', '/m/', '/n/',
];

describe('Pronunciation Encyclopedia data', () => {
  it('covers all 34 listed IPA phonemes plus /i/ (35 total) with unique ASCII slugs', () => {
    expect(PHONEMES).toHaveLength(35);
    const ipas = new Set(PHONEMES.map((p) => p.ipa));
    for (const ipa of EXPECTED_IPAS) {
      expect(ipas.has(ipa), `missing ${ipa}`).toBe(true);
    }
    expect(ipas.has('/i/')).toBe(true);

    const slugs = PHONEMES.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(PHONEMES.length);
    for (const slug of slugs) {
      expect(slug).toMatch(/^[a-z-]+$/);
    }
  });

  it('organizes phonemes cleanly across the 4 sound categories plus liaison/silent rules', () => {
    const counted = PRONUNCIATION_CATEGORIES.reduce(
      (sum, cat) => sum + getPhonemesByCategory(cat.id).length,
      0,
    );
    expect(counted).toBe(PHONEMES.length);
    expect(LIAISON_SILENT_RULES.length).toBeGreaterThanOrEqual(4);
    for (const rule of LIAISON_SILENT_RULES) {
      expect(rule.examples.length).toBeGreaterThanOrEqual(3);
      if (rule.linkedSoundSlug) {
        expect(getPhonemeBySlug(rule.linkedSoundSlug)).toBeDefined();
      }
    }
  });

  it('has complete spellings, learner traps, minimal pairs, and ear checks for every phoneme', () => {
    for (const p of PHONEMES) {
      expect(p.spellings.length, `${p.slug} spellings`).toBeGreaterThanOrEqual(1);
      for (const sp of p.spellings) {
        expect(sp.examples.length, `${p.slug} ${sp.spelling} examples`).toBeGreaterThanOrEqual(1);
      }
      expect(p.learnerTraps.length, `${p.slug} traps`).toBeGreaterThanOrEqual(1);
      expect(p.minimalPairs.length, `${p.slug} minimalPairs`).toBeGreaterThanOrEqual(2);
      for (const pair of p.minimalPairs) {
        expect(getPhonemeBySlug(pair.contrastSlug), `${p.slug} contrastSlug ${pair.contrastSlug}`).toBeDefined();
      }
      expect(p.earCheck.length, `${p.slug} earCheck`).toBeGreaterThanOrEqual(2);
      for (const ec of p.earCheck) {
        expect(['A', 'B']).toContain(ec.correctOption);
      }
      for (const rel of p.relatedSlugs) {
        expect(getPhonemeBySlug(rel), `${p.slug} relatedSlug ${rel}`).toBeDefined();
      }
    }
  });

  it('exports the integration path & SEO contract with valid lengths and stable identities', () => {
    expect(HUB_PATH).toBe('/pronunciation');
    expect(LEAF_PATHS).toHaveLength(PHONEMES.length);

    const hubSeo = getSeoForPath(HUB_PATH);
    expect(hubSeo).toBeDefined();
    expect(getSeoForPath(HUB_PATH)).toBe(hubSeo);
    expect(hubSeo!.title.length).toBeLessThanOrEqual(75);
    expect(hubSeo!.description.length).toBeGreaterThanOrEqual(80);
    expect(hubSeo!.description.length).toBeLessThanOrEqual(190);
    expect(hubSeo!.robots).toBe('index, follow');
    expect(hubSeo!.canonicalPath).toBe(HUB_PATH);

    const seenTitles = new Set<string>([hubSeo!.title]);
    const seenDescriptions = new Set<string>([hubSeo!.description]);

    for (const p of PHONEMES) {
      const path = pronunciationSoundPath(p.slug);
      expect(LEAF_PATHS).toContain(path);
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(getSeoForPath(path)).toBe(seo);
      expect(seo!.title.length, `${path} title too long: ${seo!.title}`).toBeLessThanOrEqual(75);
      expect(seo!.description.length, `${path} description length`).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length, `${path} description length`).toBeLessThanOrEqual(190);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.canonicalPath).toBe(path);
      expect(seenTitles.has(seo!.title)).toBe(false);
      expect(seenDescriptions.has(seo!.description)).toBe(false);
      seenTitles.add(seo!.title);
      seenDescriptions.add(seo!.description);
    }

    expect(getSeoForPath('/pronunciation/does-not-exist')).toBeUndefined();
  });

  it('never imports Learn, exam, or past-paper banks', () => {
    const dir = join(__dirname, '..');
    const files = [
      'oralVowels.ts',
      'nasalVowels.ts',
      'semiVowels.ts',
      'consonants.ts',
      'liaisonAndSilent.ts',
      'phonemes.ts',
      'seo.ts',
      'index.ts',
    ];
    for (const file of files) {
      const src = readFileSync(join(dir, file), 'utf-8');
      expect(src).not.toMatch(/data\/(questions|exam|learn|rolePlayDrill|pastPapers)/i);
    }
  });
});
