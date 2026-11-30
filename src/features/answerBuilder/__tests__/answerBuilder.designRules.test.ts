/**
 * Answer Builder UI rules (Design System v2), the same ones Verb Gym, Dictée
 * and Sentence Rebuilder are held to: no text under 12px, only the named
 * motions (no hover scale, looping pulses, glows, gradients or confetti),
 * colour only from role tokens, and no emoji as chrome. Plus two of its own:
 * what the captions picked up is never coloured as right or wrong, and the
 * signal words are never marked by colour alone.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const FEATURE = join(__dirname, '..');
const SCREEN = join(__dirname, '..', '..', '..', 'screens', 'AnswerBuilder.tsx');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const full = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(full).isDirectory() ? files(full) : /\.tsx?$/.test(name) ? [full] : [];
  });
}

const sources = [...files(FEATURE), SCREEN].map(f => [f, readFileSync(f, 'utf8')] as const);
const ui = sources.filter(([f]) => f.endsWith('.tsx'));

const BANNED: Array<[string, RegExp]> = [
  ['text under 12px', /text-\[(?:\d|1[01])(?:\.\d+)?px\]/],
  ['hover motion', /whileHover|hover:scale/],
  ['looping animation', /animate-(?:pulse|ping|bounce|spin)|repeat:\s*Infinity|repeatType/],
  ['gradient', /bg-gradient-|radial-gradient|linear-gradient/],
  ['glow or blur', /shadow-\[[^\]]*rgba|drop-shadow|backdrop-blur|\bblur-/],
  ['confetti', /confetti/i],
  ['raw colour classes', /\b(?:text|bg|border)-(?:slate|red|emerald|amber|cyan|violet|lime|orange|pink|sky|blue|green|white|black)(?:-\d{2,3})?\b/],
  ['inline hex colour', /#[0-9a-fA-F]{6}\b|rgba?\(/],
  ['an emoji', /\p{Extended_Pictographic}/u],
  ['a shake or rotate', /rotate:\s*\[|x:\s*\[|group-open:rotate|rotate-\d/],
  ['italic or tight tracking', /\bitalic\b|tracking-tighter/],
  ['an unnamed transition', /transition-(?:transform|all)\b/],
];

describe('Answer Builder design rules', () => {
  it('scans the whole feature and the screen', () => {
    expect(ui.some(([f]) => f.endsWith('PlayView.tsx'))).toBe(true);
    expect(ui.some(([f]) => f.endsWith('SetupView.tsx'))).toBe(true);
    expect(ui.some(([f]) => f.endsWith('ResultsView.tsx'))).toBe(true);
    expect(ui.some(([f]) => f.endsWith('AnswerBuilder.tsx'))).toBe(true);
    expect(ui.length).toBeGreaterThanOrEqual(6);
  });

  it.each(BANNED)('no %s', (_label, re) => {
    expect(ui.filter(([, text]) => re.test(text)).map(([f]) => f)).toEqual([]);
  });

  it('makes no sound of its own: no Audio element and no Web Audio', () => {
    for (const [f, text] of sources) expect(text, f).not.toMatch(/new Audio\(|AudioContext/);
  });

  it('shows what was picked up without colouring it right or wrong', () => {
    const parts = readFileSync(join(FEATURE, 'parts.tsx'), 'utf8');
    const heard = parts.slice(parts.indexOf('export function HeardParts'));
    expect(heard).not.toMatch(/progress|correction|reward|streak/);
    expect(heard).toContain('Picked up');
    expect(heard).toContain('Not picked up');
    expect(heard).not.toMatch(/\bwrong\b|\bright\b|\bmissed\b/i);
  });

  it('marks the signal words by weight and underline, not colour alone', () => {
    const parts = readFileSync(join(FEATURE, 'parts.tsx'), 'utf8');
    expect(parts).toContain('font-semibold');
    expect(parts).toContain('underline');
  });

  it('marks a wrong card in words as well as colour', () => {
    const play = readFileSync(join(FEATURE, 'PlayView.tsx'), 'utf8');
    expect(play).toContain('Not this one');
    // a wrong card is explained in the neutral info role, never the correction red
    const note = play.slice(play.indexOf('data-testid="ab-note"'), play.indexOf('data-testid="ab-note"') + 400);
    expect(note).toContain('info-soft');
    expect(note).not.toContain('correction');
  });
});
