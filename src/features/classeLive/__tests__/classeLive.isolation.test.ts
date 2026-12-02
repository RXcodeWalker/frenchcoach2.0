import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Classe Live's boundaries (docs/systems/classe-live.md):
 *  - It is a class game for its own sake: no XP, Session, streak, mastery, coach or app reducer.
 *  - The student's phone (`/live`) has no account and runs before every gate: it may not touch
 *    analytics, the AI/API client, quotas or sound (thirty phones beeping in a classroom), and
 *    it never sees an answer key before the reveal (the server sends none — nothing here may
 *    compute one either: the player code never imports the decks or the marker).
 *  - The marker is the database: only the editor's preview imports `norm.ts`.
 *  - Design System v2 rules hold on every screen (as Dictée's and Sentence Rebuilder's).
 */
const ROOT = resolve(__dirname, '../../..');
const FEATURE = join(ROOT, 'features/classeLive');
const HOST_SCREENS = join(ROOT, 'screens/classeLive');
const PLAYER_SCREEN = join(ROOT, 'screens/ClasseLivePlay.tsx');
const SERVICE = join(ROOT, 'services/classeLive');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(path).isDirectory() ? sources(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

const all = [...sources(FEATURE), ...sources(HOST_SCREENS), ...sources(SERVICE), PLAYER_SCREEN];
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const imports = (file: string) => [...strip(readFileSync(file, 'utf8')).matchAll(/from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g)].map((m) => m[1] ?? m[2]);

/** Everything the phone loads: the screen and what it imports, transitively, inside the feature. */
function playerClosure(): string[] {
  const seen = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const spec of imports(file)) {
      if (!spec.startsWith('.')) continue;
      const base = resolve(file, '..', spec);
      const hit = [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts')].find((p) => {
        try {
          return statSync(p).isFile();
        } catch {
          return false;
        }
      });
      if (hit && (hit.includes('classeLive') || hit.includes('ClasseLive'))) visit(hit);
      else if (hit) seen.add(hit);
    }
  };
  visit(PLAYER_SCREEN);
  return [...seen];
}

const NO_PROGRESS = ['AppContext', 'progression', 'sessionOrchestrator', 'domain/xp', 'coach', 'services/sync', 'mastery', 'achievement', 'shop', 'learnerModel', 'apiClient', 'services/api', 'quota'];

describe('Classe Live isolation', () => {
  it('has source to check', () => {
    expect(all.length).toBeGreaterThan(15);
  });

  it.each(all.map((f) => [f.replace(ROOT, 'src'), f]))('%s awards nothing and calls no AI', (_name, file) => {
    for (const spec of imports(file)) {
      for (const bad of NO_PROGRESS) expect(spec, `${file} imports ${spec}`).not.toContain(bad);
    }
    const text = strip(readFileSync(file, 'utf8'));
    expect(text).not.toMatch(/dispatchAddXP|ADD_XP|ADD_SESSION|completeMinigameSession|awardXP/);
    expect(text).not.toMatch(/\/api\//);
  });

  it('the phone imports no analytics, sound, decks or marker', () => {
    const closure = playerClosure();
    expect(closure.some((f) => f.endsWith('PlayerGame.tsx'))).toBe(true);
    for (const file of closure) {
      for (const spec of imports(file)) {
        expect(spec, `${file}`).not.toMatch(/telemetry|analytics|services\/sound\/sfx|starterDecks|\/norm$|\/report$|bossBattle/);
      }
    }
  });

  it('the phone opens no audio of its own: only the recogniser, behind useMicSilence', () => {
    for (const file of playerClosure().filter((f) => /classeLive|ClasseLive/.test(f))) {
      const text = strip(readFileSync(file, 'utf8'));
      expect(text, file).not.toMatch(/new Audio\(|AudioContext|getUserMedia|MediaRecorder|playSfx/);
    }
    const speech = readFileSync(join(FEATURE, 'useSpeech.ts'), 'utf8');
    expect(speech).toContain('useMicSilence(listening)');
  });

  it('only the deck editor previews with the normaliser (the server marks)', () => {
    const users = all.filter((f) => !f.endsWith('norm.ts') && imports(f).some((s) => /\/norm$/.test(s)));
    expect(users.map((f) => f.replace(ROOT, 'src')).sort()).toEqual(['src/features/classeLive/validate.ts']);
  });
});

const ui = all.filter((f) => f.endsWith('.tsx')).map((f) => [f, readFileSync(f, 'utf8')] as const);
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
  ['italic', /\bitalic\b/],
];

describe('Classe Live design rules', () => {
  it.each(BANNED)('no %s', (_label, re) => {
    expect(ui.filter(([, text]) => re.test(text)).map(([f]) => f)).toEqual([]);
  });
});
