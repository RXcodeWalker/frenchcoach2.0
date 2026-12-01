/**
 * Gender Detective UI rules (Design System v2), the same ones Dictée is held to:
 * no text under 12px, only the named motions (no hover scale, looping pulses,
 * glows, gradients or confetti), colour only from role tokens, and no emoji as
 * chrome. It covers the shared game kit's components too.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const FEATURES = join(__dirname, '..', '..');
const SCREEN = join(FEATURES, '..', 'screens', 'GenderDetective.tsx');

function files(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const full = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(full).isDirectory() ? files(full) : /\.tsx?$/.test(name) ? [full] : [];
  });
}

const ui = [...files(join(FEATURES, 'genderDetective')), ...files(join(FEATURES, 'gameKit')), SCREEN]
  .filter(f => f.endsWith('.tsx'))
  .map(f => [f, readFileSync(f, 'utf8')] as const);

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
  ['a shake or rotate', /rotate:\s*\[|x:\s*\[/],
  ['italic or tight tracking', /\bitalic\b|tracking-tighter/],
];

describe('Gender Detective design rules', () => {
  it('scans the feature, the game kit and the screen', () => {
    expect(ui.some(([f]) => f.endsWith('PlayView.tsx'))).toBe(true);
    expect(ui.some(([f]) => f.endsWith('GenderDetective.tsx'))).toBe(true);
    expect(ui.some(([f]) => f.includes('gameKit'))).toBe(true);
  });

  it.each(BANNED)('no %s', (_label, re) => {
    expect(ui.filter(([, text]) => re.test(text)).map(([f]) => f)).toEqual([]);
  });

  it('makes no sound of its own: no Audio element, no Web Audio, no mic', () => {
    for (const [f, text] of ui) {
      expect(text, f).not.toMatch(/new Audio\(|AudioContext|getUserMedia|SpeechRecognition|useRecording|MediaRecorder/);
    }
  });

  it('every answer button is at least 44px tall', () => {
    const play = ui.find(([f]) => f.endsWith('PlayView.tsx'))![1];
    expect(play).toMatch(/min-h-\[76px\]/);
    expect(play).toMatch(/min-h-\[84px\]/);
  });
});
