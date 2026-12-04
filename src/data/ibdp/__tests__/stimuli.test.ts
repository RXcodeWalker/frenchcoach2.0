import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { THEMES } from '../../../domain/ibdp';
import { VISUAL_STIMULI, attributionLine, type StimulusLicence } from '../stimuli';

const PUBLIC_DIR = resolve(__dirname, '../../../../public');
const ALLOWED: readonly StimulusLicence[] = [
  'CC0', 'PD', 'CC-BY-2.0', 'CC-BY-3.0', 'CC-BY-4.0', 'CC-BY-SA-2.0', 'CC-BY-SA-3.0', 'CC-BY-SA-4.0',
];
const LICENCE_URL: Record<StimulusLicence, string> = {
  CC0: 'https://creativecommons.org/publicdomain/zero/1.0/',
  PD: 'https://creativecommons.org/publicdomain/mark/1.0/',
  'CC-BY-2.0': 'https://creativecommons.org/licenses/by/2.0/',
  'CC-BY-3.0': 'https://creativecommons.org/licenses/by/3.0/',
  'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC-BY-SA-2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC-BY-SA-3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC-BY-SA-4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
};

describe('IB DP visual stimulus bank', () => {
  it('has unique ids that follow sl-<themeId>-<nn> and match the theme', () => {
    const ids = VISUAL_STIMULI.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of VISUAL_STIMULI) {
      expect(s.id).toMatch(/^sl-[a-z-]+-\d{2}$/);
      expect(s.id.startsWith(`sl-${s.themeId}-`)).toBe(true);
      expect(THEMES.some((t) => t.id === s.themeId)).toBe(true);
    }
  });

  it('ships every file, as a JPEG of at most 300 KB', () => {
    for (const s of VISUAL_STIMULI) {
      expect(s.file).toBe(`/ibdp/stimuli/${s.id}.jpg`);
      const path = resolve(PUBLIC_DIR, `.${s.file}`);
      expect(existsSync(path), s.id).toBe(true);
      expect(statSync(path).size, s.id).toBeLessThanOrEqual(300 * 1024);
    }
  });

  it('records an allowed licence whose URL matches, plus author, title and a Commons File: source', () => {
    for (const s of VISUAL_STIMULI) {
      expect(ALLOWED).toContain(s.licence);
      expect(s.licenceUrl, s.id).toBe(LICENCE_URL[s.licence]);
      expect(s.sourceUrl.startsWith('https://commons.wikimedia.org/wiki/File:'), s.id).toBe(true);
      expect(s.author.trim(), s.id).not.toBe('');
      expect(s.title.trim(), s.id).not.toBe('');
      expect(s.appAlt.trim(), s.id).not.toBe('');
      expect(s.appPlace.trim(), s.id).not.toBe('');
      expect(s.appWhyTheme.trim(), s.id).not.toBe('');
      expect(s.modified.trim(), s.id).not.toBe('');
    }
  });

  it('has at least six images per theme', () => {
    for (const t of THEMES) {
      expect(VISUAL_STIMULI.filter((s) => s.themeId === t.id).length, t.id).toBeGreaterThanOrEqual(6);
    }
  });

  it('draws at most a third of the bank from metropolitan France', () => {
    const fr = VISUAL_STIMULI.filter((s) => s.appCountry === 'France').length;
    expect(fr / VISUAL_STIMULI.length).toBeLessThanOrEqual(1 / 3);
  });

  it('numbers each theme contiguously from 01', () => {
    for (const t of THEMES) {
      const ids = VISUAL_STIMULI.filter((s) => s.themeId === t.id).map((s) => s.id);
      expect(ids, t.id).toEqual(ids.map((_, i) => `sl-${t.id}-${String(i + 1).padStart(2, '0')}`));
    }
  });

  it('keeps a francophone spread beyond Africa and metropolitan France', () => {
    const count = (names: string[]) => VISUAL_STIMULI.filter((s) => names.includes(s.appCountry)).length;
    expect(count(['Canada'])).toBeGreaterThanOrEqual(2);
    expect(count(['Belgique', 'Suisse'])).toBeGreaterThanOrEqual(2);
    expect(count(['France'])).toBeGreaterThanOrEqual(2);
    expect(count(['Martinique', 'La Réunion', 'Madagascar', 'Nouvelle-Calédonie'])).toBeGreaterThanOrEqual(2);
  });

  it('formats the attribution line', () => {
    const line = attributionLine(VISUAL_STIMULI[0]);
    expect(line).toContain(VISUAL_STIMULI[0].title);
    expect(line).toContain('via Wikimedia Commons (resized)');
  });
});
