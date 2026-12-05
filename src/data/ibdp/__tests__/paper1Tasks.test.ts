import { describe, expect, it } from 'vitest';
import { LEVELS, TEXT_CATEGORIES, THEMES, type ThemeId } from '../../../domain/ibdp';
import { PAPER1_CONTENT_NOTE, PAPER1_TASKS, paper1TasksFor } from '../paper1Tasks';
import { TEXT_TYPE_CARDS, TEXT_TYPE_CARD_LABEL, textTypeCardById } from '../textTypeConventions';

const THEME_IDS: readonly ThemeId[] = THEMES.map((t) => t.id);
const MIN_PER_THEME_PER_LEVEL = 4;

/** Whitespace-separated tokens holding at least one letter or digit (lone punctuation is not a word). */
function wordCount(text: string): number {
  return text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

/** Shared French typography checks (the house style of `part3Questions.test.ts`, plus « » and !). */
function expectFrenchTypography(label: string, text: string): void {
  expect(text.trim(), label).toBe(text);
  expect(text, label).not.toMatch(/\S[?:;!]/);
  expect(text, label).not.toMatch(/[\u00a0\u202f]/);
  expect(text, label).not.toMatch(/ {2}/);
  expect(text, label).not.toContain("'");
  expect(text, label).not.toContain('{{');
  expect(text, label).not.toMatch(/«\S|\S»/);
  expect((text.match(/«/g) ?? []).length, label).toBe((text.match(/»/g) ?? []).length);
}

/** Forms that would assume the candidate's gender (from `part3Questions.test.ts`, extended). */
/** Letter-aware boundaries: JS `\b` is ASCII-only, so `\bnée\b` would never match. */
const GENDERED = [
  /(?<!\p{L})t’(a|as|ont|avait)( [a-zé]+)? (influencée?|marquée?|surprise?|mise?|touchée?|inspirée?|motivée?|déçue?|émue?|choquée?|attirée?|intéressée?|jugée?|invitée?|choisie?)(?!\p{L})/iu,
  /(?<!\p{L})tu (es|étais|seras|serais) (devenue?|née?|allée?|venue?|partie?|restée?|petite?|seule?|prête?|sûre?|heureuse|heureux|fière?|contente?|différente?|stressée?|fatiguée?|motivée?|intéressée?|invitée?|élue?|chargée?|inscrite?|passionnée?|déléguée?|étudiante?|lycéenne?|lycéen)(?!\p{L})/iu,
  /(?<!\p{L})(es-tu|étais-tu) (devenue?|née?|allée?|seule?|prête?|sûre?|heureuse|heureux|fière?|contente?)(?!\p{L})/iu,
  /(?<!\p{L})(toi-même )?seule?(?!\p{L})(?! personne)/iu,
  /(?<!\p{L})en tant que (délégué|représentant|lycéen|étudiant|rédacteur|président)e?(?!\p{L})/iu,
];

describe('Paper 1 task bank — shape', () => {
  it('ids are unique and follow p1-<themeId>-<sl|hl>-NN', () => {
    const ids = PAPER1_TASKS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of PAPER1_TASKS) {
      expect(t.id).toMatch(/^p1-[a-z-]+-(sl|hl)-\d{2}$/);
      expect(t.id.startsWith(`p1-${t.themeId}-${t.level.toLowerCase()}-`), t.id).toBe(true);
    }
  });

  it(`every theme has at least ${MIN_PER_THEME_PER_LEVEL} tasks at each level (20+ per level)`, () => {
    for (const level of LEVELS) {
      for (const themeId of THEME_IDS) {
        expect(paper1TasksFor(level, themeId).length, `${themeId} ${level}`).toBeGreaterThanOrEqual(
          MIN_PER_THEME_PER_LEVEL,
        );
      }
      expect(paper1TasksFor(level).length, level).toBeGreaterThanOrEqual(20);
    }
  });

  it('every task offers three distinct text types, each with a conventions card', () => {
    for (const t of PAPER1_TASKS) {
      expect(t.textTypes, t.id).toHaveLength(3);
      expect(new Set(t.textTypes).size, t.id).toBe(3);
      for (const id of t.textTypes) expect(() => textTypeCardById(id), `${t.id}: ${id}`).not.toThrow();
    }
  });

  it('most tasks mix text categories, and every card is used by some task', () => {
    const mixed = PAPER1_TASKS.filter(
      (t) => new Set(t.textTypes.map((id) => textTypeCardById(id).categoryId)).size >= 2,
    );
    // "Where natural": a diary-or-letter task, or a newspaper debate, can stay in one category.
    expect(mixed.length / PAPER1_TASKS.length).toBeGreaterThanOrEqual(0.8);
    const used = new Set(PAPER1_TASKS.flatMap((t) => t.textTypes));
    for (const card of TEXT_TYPE_CARDS) expect(used.has(card.id), card.id).toBe(true);
  });

  it('task prompts are 40–90 words and not repeated', () => {
    for (const t of PAPER1_TASKS) {
      const n = wordCount(t.fr);
      expect(n, `${t.id} has ${n} words`).toBeGreaterThanOrEqual(40);
      expect(n, `${t.id} has ${n} words`).toBeLessThanOrEqual(90);
    }
    const prompts = PAPER1_TASKS.map((t) => t.fr);
    expect(new Set(prompts).size).toBe(prompts.length);
  });

  it('every task has an English gloss', () => {
    for (const t of PAPER1_TASKS) expect(t.appEn.trim().length, t.id).toBeGreaterThan(10);
  });

  it('HL tasks ask for analysis, evaluation, synthesis or interpretation', () => {
    const HIGHER_ORDER =
      /(?<!\p{L})(analyse|évalue|examine|interprète|compare|pèse|tire-en|évaluer|analyser|comparer)(?!\p{L})/iu;
    for (const t of PAPER1_TASKS.filter((task) => task.level === 'HL')) {
      expect(t.fr, t.id).toMatch(HIGHER_ORDER);
    }
  });
});

describe('Paper 1 task bank — French', () => {
  it.each(PAPER1_TASKS.map((t): [string, string] => [t.id, t.fr]))('%s follows French typography', (id, text) => {
    expectFrenchTypography(id, text);
    // No English leaking in.
    expect(` ${text.toLowerCase()} `).not.toMatch(/ (the|and|you|your|what|how|why|is|are|of) /);
  });

  it('speaks to the candidate as tu and never assumes their gender', () => {
    for (const t of PAPER1_TASKS) {
      expect(t.fr, t.id).not.toMatch(/\b(vous|votre|vos)\b/i);
      for (const re of GENDERED) expect(t.fr, `${t.id}: ${re}`).not.toMatch(re);
    }
  });

  it('requires no factual knowledge', () => {
    for (const t of PAPER1_TASKS) {
      expect(t.fr, t.id).not.toMatch(/(en quelle année|qui a inventé|quelle est la capitale|combien d’habitants|selon les statistiques)/i);
    }
  });

  it('never claims to be IB, official or a real exam task', () => {
    const strings = [PAPER1_CONTENT_NOTE, ...PAPER1_TASKS.flatMap((t) => [t.fr, t.appEn])];
    for (const text of strings) {
      expect(text).not.toMatch(/\bIB\b|officiel|official|examen réel|real exam|past paper|sujet/i);
    }
    expect(PAPER1_CONTENT_NOTE).toMatch(/original/i);
  });
});

describe('text categories', () => {
  it('every card names one of the guide’s three categories', () => {
    const ids = TEXT_CATEGORIES.map((c) => c.id);
    for (const card of TEXT_TYPE_CARDS) {
      expect(ids, card.id).toContain(card.categoryId);
      expect(card.label).toBe(TEXT_TYPE_CARD_LABEL);
    }
  });
});
