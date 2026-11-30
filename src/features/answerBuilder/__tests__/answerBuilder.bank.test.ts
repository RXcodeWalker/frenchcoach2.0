import { describe, expect, it } from 'vitest';
import { CONNECTIVES, PROMPTS, TOPICS, findPrompt, promptsAt, type Prompt, type Relation } from '../../../data/answerBuilder';
import { contentTokens } from '../heard';

/**
 * The bank's writing conventions, held by a test: the engine joins sentences
 * from these pieces, the decoys are only decoys if they really fail, and the
 * five parts only teach if each right card really carries its structure.
 */

const OPINION_MARKERS = [
  'J’adore', 'J’aime', 'Je trouve que', 'Je trouve', 'Je pense que', 'Je crois que', 'Je préfère', 'Pour moi', 'À mon avis', 'Ce qui me plaît', 'Je l’aime', 'Je l’adore',
];
const REASON_WORD = /^(parce qu[e’]|car |puisque |puisqu’)/;
// JS `\b` is ASCII-only and cannot see the à of "à partir de": use Unicode lookarounds
const B = '(?<![\\p{L}])';
const E = '(?![\\p{L}])';
const PAST_MARKER = new RegExp(`${B}(dernier|dernière|il y a)${E}`, 'iu');
const FUTURE_MARKER = new RegExp(`${B}(prochain|prochaine|demain|à partir de|après le lycée|dans (deux|dix) ans)${E}`, 'iu');

const startsWithMarker = (text: string) => OPINION_MARKERS.some(m => text.startsWith(m));

/** Every learner-facing string of a prompt. */
function strings(p: Prompt): string[] {
  const parts = [p.opinion, p.reason, p.example];
  return [
    p.fr, p.en, p.seed.fr, p.seed.en,
    ...parts.flatMap(x => [x.right.fr, x.right.en, ...x.wrong.flatMap(w => [w.fr, w.en])]),
    ...(['past', 'future'] as const).flatMap(f => [p[f].right.fr, p[f].right.en, p[f].mismatch.fr, p[f].mismatch.en]),
  ];
}

describe('the Answer Builder bank', () => {
  it('has enough prompts, at both levels, in every topic', () => {
    expect(PROMPTS.length).toBeGreaterThanOrEqual(24);
    expect(promptsAt('A2').length).toBeGreaterThanOrEqual(12);
    expect(promptsAt('B1').length).toBeGreaterThanOrEqual(8);
    for (const t of TOPICS) expect(PROMPTS.filter(p => p.topic === t.key).length, t.key).toBeGreaterThanOrEqual(3);
    for (const p of PROMPTS) expect(TOPICS.some(t => t.key === p.topic), p.id).toBe(true);
  });

  it('has permanent, unique ids', () => {
    const ids = PROMPTS.map(p => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^ab-[a-z]+-\d+$/);
    expect(findPrompt('ab-free-1')?.fr).toContain('temps libre');
    expect(findPrompt('nope')).toBeUndefined();
  });

  describe.each(PROMPTS.map(p => [p.id, p] as const))('%s', (_id, p) => {
    it('writes punctuation the way the engine joins it', () => {
      expect(p.seed.fr).toMatch(/\.$/);
      expect(p.example.right.fr).toMatch(/\.$/);
      for (const f of ['past', 'future'] as const) {
        expect(p[f].right.fr).toMatch(/^\p{Lu}.*\.$/u);
        expect(p[f].mismatch.fr).toMatch(/^\p{Lu}.*\.$/u);
      }
      for (const part of [p.opinion, p.reason]) {
        for (const l of [part.right, ...part.wrong]) expect(l.fr, l.fr).not.toMatch(/[.!?,;:]$/);
      }
      expect(p.opinion.right.fr).toMatch(/^\p{Lu}/u);
      expect(p.reason.right.fr).toMatch(/^\p{Ll}/u);
    });

    it('uses typographic apostrophes and no stray spacing', () => {
      for (const s of strings(p)) {
        expect(s, s).not.toContain("'");
        expect(s, s).not.toMatch(/\s{2,}|^\s|\s$/);
        expect(s, s).not.toMatch(/\p{Extended_Pictographic}/u);
      }
    });

    it('says nothing a mark, band, grade or score would', () => {
      for (const s of strings(p)) expect(s, s).not.toMatch(/\b(score|band|grade|marks?|marked|points|pts|xp)\b/i);
    });

    it('gives every right card the words that carry its structure', () => {
      const all = [p.opinion.right, p.reason.right, p.example.right, p.past.right, p.future.right];
      for (const r of all) expect(r.fr, r.fr).toContain(r.signal);
      expect(startsWithMarker(p.opinion.right.fr), p.opinion.right.fr).toBe(true);
      expect(p.opinion.right.signal).toBe(OPINION_MARKERS.find(m => p.opinion.right.fr.startsWith(m)));
      expect(p.reason.right.fr).toMatch(REASON_WORD);
      expect(p.reason.right.fr.startsWith(p.reason.right.signal)).toBe(true);
      expect(p.example.right.fr.startsWith('Par exemple,')).toBe(true);
      expect(p.example.right.signal).toBe('Par exemple');
    });

    it('builds each decoy so that it really is the wrong sort', () => {
      // opinion: [a reason, a plain fact]
      expect(p.opinion.wrong[0].fr).toMatch(/^(Parce qu|Puisque|Car )/);
      expect(startsWithMarker(p.opinion.wrong[1].fr), p.opinion.wrong[1].fr).toBe(false);
      expect(p.opinion.wrong[1].fr).not.toMatch(/^(Parce qu|Puisque|Car )/);
      // reason: [an opinion again, a reason for something else]
      expect(p.reason.wrong[0].fr.startsWith('et ')).toBe(true);
      expect(p.reason.wrong[1].fr).toMatch(REASON_WORD);
      // example: [the reason said again, an example of something else]
      expect(p.example.wrong[0].fr.startsWith('Par exemple')).toBe(false);
      expect(p.example.wrong[1].fr.startsWith('Par exemple,')).toBe(true);
    });

    it('puts the time word and the verb in agreement on the right card and in conflict on the decoy', () => {
      expect(p.past.right.fr).toMatch(PAST_MARKER);
      expect(p.past.mismatch.fr).toMatch(PAST_MARKER);
      expect(p.future.right.fr).toMatch(FUTURE_MARKER);
      expect(p.future.mismatch.fr).toMatch(FUTURE_MARKER);
      expect(p.past.right.fr).not.toMatch(FUTURE_MARKER);
      expect(p.future.right.fr).not.toMatch(PAST_MARKER);
      // the decoy reads the same but for its verb: it must not be the right card
      expect(p.past.mismatch.fr).not.toBe(p.past.right.fr);
      expect(p.future.mismatch.fr).not.toBe(p.future.right.fr);
    });

    it('has no repeated card, and no decoy that is also a right card', () => {
      const rights = new Set([p.opinion.right.fr, p.reason.right.fr, p.example.right.fr, p.past.right.fr, p.future.right.fr]);
      const decoys = [...p.opinion.wrong, ...p.reason.wrong, ...p.example.wrong, p.past.mismatch, p.future.mismatch].map(l => l.fr);
      expect(new Set(decoys).size).toBe(decoys.length);
      for (const d of decoys) expect(rights.has(d), d).toBe(false);
      expect(rights.size).toBe(5);
    });

    it('keeps the cards a sensible length to read and say', () => {
      for (const r of [p.opinion.right, p.reason.right]) expect(r.fr.length, r.fr).toBeLessThanOrEqual(110);
      for (const r of [p.example.right, p.past.right, p.future.right]) {
        expect(r.fr.length, r.fr).toBeGreaterThan(25);
        expect(r.fr.length, r.fr).toBeLessThanOrEqual(130);
      }
    });
  });

  it('uses every relation, with a spread across the two time frames', () => {
    const count = (r: Relation) => PROMPTS.reduce((n, p) => n + Number(p.past.relation === r) + Number(p.future.relation === r), 0);
    for (const r of ['addition', 'contrast', 'consequence'] as const) expect(count(r), r).toBeGreaterThanOrEqual(8);
    // a result follows from a plan, not from something that already happened
    expect(PROMPTS.filter(p => p.past.relation === 'consequence')).toEqual([]);
    // the frame must not give the relation away
    expect(PROMPTS.filter(p => p.future.relation === 'consequence').length).toBeLessThan(PROMPTS.length * 0.6);
    expect(PROMPTS.filter(p => p.future.relation !== 'consequence').length).toBeGreaterThan(8);
  });

  it('has linking words for every relation at every level, each findable when said', () => {
    for (const level of ['A2', 'B1'] as const) {
      for (const rel of ['addition', 'contrast', 'consequence'] as const) {
        const list = CONNECTIVES[level][rel];
        expect(list.length, `${level} ${rel}`).toBeGreaterThanOrEqual(2);
        for (const c of list) {
          expect(contentTokens(c.fr).length, c.fr).toBeGreaterThanOrEqual(1);
          expect(c.fr).not.toMatch(/\s$/);
          expect(c.en.length).toBeGreaterThan(2);
        }
      }
    }
    // one word is never in two relations at a level
    for (const level of ['A2', 'B1'] as const) {
      const all = Object.values(CONNECTIVES[level]).flatMap(l => l.map(c => c.fr));
      expect(new Set(all).size).toBe(all.length);
    }
  });
});
