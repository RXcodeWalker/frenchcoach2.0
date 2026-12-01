import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Gender Detective is a game for its own sake and has no AI in it. These tests
 * pin both:
 *  - it may not import anything that awards XP, writes a Session, a streak,
 *    mastery or evidence, or reads the app reducer;
 *  - it may not reach a model or any server: no request, no API client, no
 *    quota, and never the scored (Cambridge) pipeline.
 * Its one write is its own storage key, through the shared game kit.
 */
const ROOT = resolve(__dirname, '../../..');
const DIRS = [
  join(ROOT, 'features/genderDetective'),
  join(ROOT, 'features/gameKit'),
  join(ROOT, 'domain/gender'),
  join(ROOT, 'data/genderDetective'),
];
const SCREEN = join(ROOT, 'screens/GenderDetective.tsx');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(path).isDirectory() ? sources(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

const files = [...DIRS.flatMap(sources), SCREEN];
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const imports = (src: string) => [...src.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(m => m[1]);

const FORBIDDEN_MODULES = [
  'progression', 'analytics', 'AppContext', 'sessionOrchestrator', 'domain/xp', 'coach', 'sync', 'supabase',
  'telemetry', 'shop', 'achievement', 'review', 'mastery', 'apiClient', 'services/api', 'authToken', 'quota', 'domain/igcse',
];

describe('Gender Detective has no role in XP', () => {
  it('has source to check', () => {
    expect(files.length).toBeGreaterThan(18);
  });

  it.each(files.map(f => [f.replace(ROOT, 'src'), f]))('%s imports nothing that awards or records progress', (_name, file) => {
    for (const spec of imports(strip(readFileSync(file, 'utf8')))) {
      for (const bad of FORBIDDEN_MODULES) expect(spec, `${file} imports ${spec}`).not.toContain(bad);
    }
  });

  it.each(files.map(f => [f.replace(ROOT, 'src'), f]))('%s never calls an XP or session write', (_name, file) => {
    const src = strip(readFileSync(file, 'utf8'));
    for (const call of ['awardXP', 'computeXPGain', 'ADD_SESSION', 'ADD_XP', 'recordSession', 'persistSession', 'completeMinigameSession', 'xpEarned', 'useApp(', 'dispatch(']) {
      expect(src, `${file} mentions ${call}`).not.toContain(call);
    }
  });

  it('keeps its one write to its own key', () => {
    const src = readFileSync(join(ROOT, 'features/genderDetective/store.ts'), 'utf8');
    expect(src.match(/STORAGE_KEYS\.(\w+)/g)?.every(k => k === 'STORAGE_KEYS.genderDetective')).toBe(true);
    const kit = readFileSync(join(ROOT, 'features/gameKit/store.ts'), 'utf8');
    expect(kit).not.toContain('STORAGE_KEYS');
  });
});

describe('Gender Detective has no AI and makes no request', () => {
  it.each(files.map(f => [f.replace(ROOT, 'src'), f]))('%s reaches no server', (_name, file) => {
    const src = strip(readFileSync(file, 'utf8'));
    for (const call of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', '/api/', 'getAIFeedback', 'transcribeAudio', 'Authorization']) {
      expect(src, `${file} mentions ${call}`).not.toContain(call);
    }
  });

  it('speaks only through the browser voice, never a recording', () => {
    for (const file of files) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toContain('recorded: true');
    }
  });
});
