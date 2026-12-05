import { describe, expect, it } from 'vitest';
import { TEXT_CATEGORIES } from '../../../domain/ibdp';
import { TEXT_TYPE_CARDS, TEXT_TYPE_CARD_LABEL, textTypeCardById } from '../textTypeConventions';

/** Same checks as `paper1Tasks.test.ts` (kept local: importing a test file would run it twice). */
function expectFrenchTypography(label: string, text: string): void {
  expect(text.trim(), label).toBe(text);
  expect(text, label).not.toMatch(/\S[?:;!]/);
  expect(text, label).not.toMatch(/[\u00a0\u202f]/);
  expect(text, label).not.toMatch(/ {2}/);
  expect(text, label).not.toContain("'");
  expect(text, label).not.toMatch(/«\S|\S»/);
  expect((text.match(/«/g) ?? []).length, label).toBe((text.match(/»/g) ?? []).length);
}

const GENDERED_TOWARD_LEARNER = [/\btu (es|étais) [a-zé]+e\b/i, /\b(toi-même )?seule?\b/i];

describe('Text-type conventions cards', () => {
  it('ids are unique and every card is labelled as app guidance', () => {
    const ids = TEXT_TYPE_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(TEXT_TYPE_CARD_LABEL).toBe('App guidance, not from the IB guide');
    for (const card of TEXT_TYPE_CARDS) {
      expect(card.label, card.id).toBe(TEXT_TYPE_CARD_LABEL);
      expect(textTypeCardById(card.id)).toBe(card);
    }
  });

  it('covers 12–16 text types across all three categories', () => {
    expect(TEXT_TYPE_CARDS.length).toBeGreaterThanOrEqual(12);
    expect(TEXT_TYPE_CARDS.length).toBeLessThanOrEqual(16);
    const categories = new Set(TEXT_TYPE_CARDS.map((c) => c.categoryId));
    for (const c of TEXT_CATEGORIES) expect(categories.has(c.id), c.id).toBe(true);
  });

  it('each card has names and 4–6 points with an English gloss', () => {
    for (const card of TEXT_TYPE_CARDS) {
      expect(card.fr.trim().length, card.id).toBeGreaterThan(0);
      expect(card.en.trim().length, card.id).toBeGreaterThan(0);
      expect(card.points.length, card.id).toBeGreaterThanOrEqual(4);
      expect(card.points.length, card.id).toBeLessThanOrEqual(6);
      for (const p of card.points) {
        expect(p.fr.length, card.id).toBeGreaterThan(15);
        expect(p.en.trim().length, card.id).toBeGreaterThan(10);
      }
      expect(new Set(card.points.map((p) => p.fr)).size, card.id).toBe(card.points.length);
    }
  });

  it('French names and points follow French typography and never assume the learner’s gender', () => {
    for (const card of TEXT_TYPE_CARDS) {
      for (const [i, text] of [card.fr, ...card.points.map((p) => p.fr)].entries()) {
        expectFrenchTypography(`${card.id}[${i}]`, text);
        for (const re of GENDERED_TOWARD_LEARNER) expect(text, `${card.id}[${i}]`).not.toMatch(re);
      }
    }
  });

  it('no card text mentions the IB, “official” or a real exam (the label aside)', () => {
    for (const card of TEXT_TYPE_CARDS) {
      const strings = [card.fr, card.en, ...card.points.flatMap((p) => [p.fr, p.en])];
      for (const text of strings) {
        expect(text, card.id).not.toMatch(/\bIB\b|officiel|official|examen réel|real exam|Paper 1|épreuve 1/i);
      }
    }
  });

  it('pins the core French conventions the studio teaches', () => {
    const all = (id: Parameters<typeof textTypeCardById>[0]) =>
      textTypeCardById(id).points.map((p) => p.fr).join(' ');
    expect(all('lettre-formelle')).toMatch(/Objet :/);
    expect(all('lettre-formelle')).toMatch(/« Madame, Monsieur, »/);
    expect(all('lettre-formelle')).toMatch(/formule de politesse/);
    expect(all('lettre-formelle')).toMatch(/lieu et la date/i);
    expect(all('blog')).toMatch(/titre accrocheur/);
    expect(all('blog')).toMatch(/commentaire/);
    expect(all('discours')).toMatch(/apostrophe au public/);
    expect(all('discours')).toMatch(/conclusion mobilisatrice/);
    expect(all('article')).toMatch(/chapeau/);
    expect(all('article')).toMatch(/intertitres/);
    expect(all('article')).toMatch(/signature/);
  });
});
