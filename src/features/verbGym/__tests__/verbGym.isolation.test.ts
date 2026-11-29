import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Verb Gym is a game for its own sake with no AI and no server of ours. These
 * tests pin that:
 *  - it may not import anything that awards XP, writes a Session, a streak,
 *    mastery or evidence, or reads the app reducer;
 *  - it may not reach a model or any server: no request, no API client, no
 *    quota (Say it uses the browser's own captions, behind the consent gate);
 *  - it never touches the scored pipeline (`domain/igcse`) at all;
 *  - the conjugation engine and its data are pure and import nothing from the
 *    app, so they can be used anywhere without dragging the game along;
 *  - every form is said by the browser voice, never the recorded-voice
 *    catalogue (the forms are generated, so none could be catalogued).
 */
const ROOT = resolve(__dirname, '../../..');
const FEATURE = join(ROOT, 'features/verbGym');
const SCREEN = join(ROOT, 'screens/VerbGym.tsx');
const DOMAIN = join(ROOT, 'domain/conjugation');
const DATA = join(ROOT, 'data/verbs');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(path).isDirectory() ? sources(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

const gameFiles = [...sources(FEATURE), SCREEN];
const pureFiles = [...sources(DOMAIN), ...sources(DATA)];
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const imports = (src: string) => [...src.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(m => m[1]);
const label = (f: string) => f.replace(ROOT, 'src');

const FORBIDDEN_MODULES = [
  'progression', 'analytics', 'AppContext', 'sessionOrchestrator', 'domain/xp', 'coach', 'sync', 'supabase',
  'telemetry', 'shop', 'achievement', 'review', 'mastery', 'apiClient', 'services/api', 'authToken', 'quota', 'domain/igcse', 'domain/learn',
];

describe('Verb Gym has no role in XP', () => {
  it('has source to check', () => {
    expect(gameFiles.length).toBeGreaterThan(15);
    expect(pureFiles.length).toBeGreaterThan(10);
  });

  it.each(gameFiles.map(f => [label(f), f]))('%s imports nothing that awards or records progress', (_name, file) => {
    for (const spec of imports(strip(readFileSync(file, 'utf8')))) {
      for (const bad of FORBIDDEN_MODULES) expect(spec, `${file} imports ${spec}`).not.toContain(bad);
    }
  });

  it.each(gameFiles.map(f => [label(f), f]))('%s never calls an XP or session write', (_name, file) => {
    const src = strip(readFileSync(file, 'utf8'));
    for (const call of ['awardXP', 'computeXPGain', 'ADD_SESSION', 'ADD_XP', 'recordSession', 'persistSession', 'completeMinigameSession', 'xpEarned', 'useApp(', 'dispatch(']) {
      expect(src, `${file} mentions ${call}`).not.toContain(call);
    }
  });

  it('keeps its one write to its own key', () => {
    const src = readFileSync(join(FEATURE, 'store.ts'), 'utf8');
    expect(src.match(/STORAGE_KEYS\.(\w+)/g)?.every(k => k === 'STORAGE_KEYS.verbGym')).toBe(true);
    for (const file of gameFiles.filter(f => !f.endsWith('store.ts'))) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/localStorage|sessionStorage|STORAGE_KEYS|storageSet/);
    }
  });
});

describe('Verb Gym has no AI and makes no request', () => {
  it.each(gameFiles.map(f => [label(f), f]))('%s reaches no server', (_name, file) => {
    const src = strip(readFileSync(file, 'utf8'));
    for (const call of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', '/api/', 'getAIFeedback', 'transcribeAudio', 'Authorization', 'groq', 'gemini']) {
      expect(src, `${file} mentions ${call}`).not.toContain(call);
    }
  });

  it('says every form through the browser voice, never the recorded catalogue', () => {
    for (const file of gameFiles) {
      const src = strip(readFileSync(file, 'utf8'));
      expect(src, file).not.toContain('recorded: true');
      expect(src, file).not.toContain('recordedVoice');
      expect(src, file).not.toContain('native-voice');
    }
    expect(readFileSync(join(FEATURE, 'audio.ts'), 'utf8')).toContain('TTS.canSpeakFrench(false)');
  });
});

describe('the microphone has one door', () => {
  it('only the Say control records, behind the consent gate and the shared recorder', () => {
    for (const file of gameFiles.filter(f => !f.endsWith('AnswerBoxes.tsx'))) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/useRecording|getUserMedia|MediaRecorder|SpeakingConsentGate/);
    }
    const src = readFileSync(join(FEATURE, 'AnswerBoxes.tsx'), 'utf8');
    expect(src).toContain('SpeakingConsentGate');
    expect(src).toMatch(/useRecording\(blocked\)/);
    expect(src).toContain("consentStatus === 'pending'");
    expect(src).toContain('useMicSilence');
    expect(src).toContain('useSpaceToRecord');
    expect(src).not.toMatch(/getUserMedia|MediaRecorder/);
  });

  it('falls back to typing when the browser cannot hear', () => {
    const src = readFileSync(join(FEATURE, 'AnswerBoxes.tsx'), 'utf8');
    expect(src).toContain('Type the answer instead');
    expect(readFileSync(join(FEATURE, 'audio.ts'), 'utf8')).toContain('webkitSpeechRecognition');
  });
});

describe('the engine and its data are pure', () => {
  it.each(pureFiles.map(f => [label(f), f]))('%s imports only the engine, the data or nothing', (_name, file) => {
    for (const spec of imports(strip(readFileSync(file, 'utf8')))) {
      expect(spec.startsWith('./') || spec.startsWith('../conjugation') || spec.startsWith('../../domain/conjugation'), `${file} imports ${spec}`).toBe(true);
    }
  });

  it('uses no clock, no randomness and no storage', () => {
    for (const file of pureFiles) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/Math\.random|Date\.now|new Date|localStorage|fetch\(|window\.|document\./);
    }
  });
});
