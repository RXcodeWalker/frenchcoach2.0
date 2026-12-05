import { describe, expect, it } from 'vitest';
import { LEVELS, THEMES, type ThemeId } from '../../../domain/ibdp';
import { PART3_CONTENT_NOTE, PART3_QUESTIONS, PART3_REGISTER, THEME_BRIDGES } from '../part3Questions';

const THEME_IDS: readonly ThemeId[] = THEMES.map((t) => t.id);
const MIN_PER_LEVEL = { SL: 8, HL: 6 } as const;

/** Every French string the examiner can say, with a label for failure messages. */
const frenchStrings: Array<[label: string, text: string]> = [
  ...PART3_QUESTIONS.flatMap((q): Array<[string, string]> => [
    [`${q.id}.fr`, q.fr],
    ...q.followUps.map((f, i): [string, string] => [`${q.id}.followUps[${i}]`, f]),
  ]),
  ...THEME_BRIDGES.map((b): [string, string] => [`${b.id}.fr`, b.fr]),
];

describe('Part 3 question bank — shape', () => {
  it('ids are unique and follow p3-<themeId>-<sl|hl>-NN', () => {
    const ids = PART3_QUESTIONS.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const q of PART3_QUESTIONS) {
      expect(q.id).toMatch(/^p3-[a-z-]+-(sl|hl)-\d{2}$/);
      expect(q.id.startsWith(`p3-${q.themeId}-${q.level.toLowerCase()}-`), q.id).toBe(true);
    }
  });

  it('every theme has at least 8 SL and 6 HL questions', () => {
    for (const themeId of THEME_IDS) {
      for (const level of LEVELS) {
        const n = PART3_QUESTIONS.filter((q) => q.themeId === themeId && q.level === level).length;
        expect(n, `${themeId} ${level}`).toBeGreaterThanOrEqual(MIN_PER_LEVEL[level]);
      }
    }
  });

  it('every topicId is a recommended topic of the question’s own theme', () => {
    for (const q of PART3_QUESTIONS) {
      if (q.topicId === undefined) continue;
      const theme = THEMES.find((t) => t.id === q.themeId);
      expect(theme?.recommendedTopics.map((t) => t.id), q.id).toContain(q.topicId);
    }
  });

  it('every question has exactly three follow-ups and an English gloss', () => {
    for (const q of PART3_QUESTIONS) {
      expect(q.followUps, q.id).toHaveLength(3);
      expect(q.appEn.trim().length, q.id).toBeGreaterThan(0);
      expect(new Set(q.followUps).size, q.id).toBe(3);
    }
  });

  it('opening questions are not repeated', () => {
    const openers = PART3_QUESTIONS.map((q) => q.fr);
    expect(new Set(openers).size).toBe(openers.length);
  });
});

describe('Part 3 theme bridges', () => {
  it('ids are unique and well-formed, with from ≠ to', () => {
    const ids = THEME_BRIDGES.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const b of THEME_BRIDGES) {
      expect(b.id).toMatch(new RegExp(`^p3b-${b.from}-to-${b.to}(-hl|-sl)?$`));
      expect(b.from).not.toBe(b.to);
      expect(b.appEn.trim().length, b.id).toBeGreaterThan(0);
    }
  });

  it('all 20 ordered theme pairs have a bridge usable at each level', () => {
    for (const from of THEME_IDS) {
      for (const to of THEME_IDS) {
        if (from === to) continue;
        for (const level of LEVELS) {
          const found = THEME_BRIDGES.some(
            (b) => b.from === from && b.to === to && (b.level === 'both' || b.level === level),
          );
          expect(found, `${from} → ${to} (${level})`).toBe(true);
        }
      }
    }
  });
});

describe('Part 3 French strings — typography and register', () => {
  it.each(frenchStrings)('%s is a well-formed French question', (_label, text) => {
    expect(text.trim()).toBe(text);
    expect(text.length).toBeGreaterThan(10);
    expect(text.length).toBeLessThanOrEqual(220);
    // Normal space before ?, : and ; (the repo's French content convention); ends on " ?".
    expect(text.endsWith(' ?')).toBe(true);
    expect(text).not.toMatch(/\S[?:;]/);
    expect(text).not.toMatch(/[\u00a0\u202f]/);
    expect(text).not.toMatch(/ {2}/);
    // Typographic apostrophe only.
    expect(text).not.toContain("'");
    expect(text).not.toContain('{{');
    expect(text).not.toMatch(/[«»]/);
    // No English leaking in.
    expect(` ${text.toLowerCase()} `).not.toMatch(/ (the|and|you|your|what|how|why|is|are|of) /);
  });

  it('uses the tu register throughout (no vous/votre/vos)', () => {
    expect(PART3_REGISTER).toBe('tu');
    for (const [label, text] of frenchStrings) {
      expect(text, label).not.toMatch(/(?<!\p{L})(vous|votre|vos)(?!\p{L})/iu);
    }
  });

  it('never agrees a participle or adjective with the candidate (gender-neutral tu)', () => {
    // Forms that would assume the learner's gender. Extend this list when a new one is found.
    const GENDERED = [
      /(?<!\p{L})t’(a|as|ont|avait)( [a-zé]+)? (influencée?|marquée?|surprise?|mise?|touchée?|inspirée?|motivée?|déçue?|émue?|choquée?|attirée?|intéressée?)(?!\p{L})/iu,
      /(?<!\p{L})tu (es|étais|seras|serais) (devenue?|née?|allée?|venue?|partie?|restée?|petite?|seule?|prête?|sûre?|heureuse|heureux|fière?|contente?|différente?|stressée?|fatiguée?|motivée?|intéressée?)(?!\p{L})/iu,
      /(?<!\p{L})(te sens|te sens-tu|sens-tu)( un peu| plus)? (différente?|seule?|heureuse|heureux|fière?|stressée?)(?!\p{L})/iu,
      /(?<!\p{L})(es-tu|étais-tu) (devenue?|née?|allée?|seule?|prête?|sûre?|heureuse|heureux|fière?|contente?)(?!\p{L})/iu,
      /(?<!\p{L})(toi-même )?seule?(?!\p{L})(?! personne)/iu,
    ];
    for (const [label, text] of frenchStrings) {
      for (const re of GENDERED) expect(text, `${label}: ${re}`).not.toMatch(re);
    }
  });

  it('asks no factual-knowledge questions', () => {
    for (const [label, text] of frenchStrings) {
      expect(text, label).not.toMatch(/^(en quelle année|quand a|qui a inventé|quelle est la capitale|combien d’habitants)/i);
    }
  });

  it('carries a content note saying it is original app content, not IB material', () => {
    expect(PART3_CONTENT_NOTE).toMatch(/original/i);
    expect(PART3_CONTENT_NOTE).toMatch(/not IB material/);
  });
});
