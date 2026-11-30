import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * Answer Builder is a game for its own sake with no AI and no server of ours.
 * These tests pin that:
 *  - it may not import anything that awards XP, writes a Session, a streak,
 *    mastery or evidence, or reads the app reducer;
 *  - it may not reach a model or any server: no request, no API client, no
 *    quota (Say it uses the browser's own captions, behind the consent gate);
 *  - it never touches the scored pipeline (`domain/igcse`) or Learn's engine;
 *  - it never gives a mark, a band, a grade or a score — the one thing it counts
 *    is the structures in the learner's answer (`docs/decisions/0005`'s rule,
 *    held here for a game too);
 *  - the engine, the matcher and the bank are pure;
 *  - every answer is said by the browser voice, never the recorded catalogue
 *    (the answer is assembled on the device, so no line of it could be catalogued).
 */
const ROOT = resolve(__dirname, '../../..');
const FEATURE = join(ROOT, 'features/answerBuilder');
const SCREEN = join(ROOT, 'screens/AnswerBuilder.tsx');
const DATA = join(ROOT, 'data/answerBuilder');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (name === '__tests__') return [];
    return statSync(path).isDirectory() ? sources(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

const gameFiles = [...sources(FEATURE), SCREEN];
const dataFiles = sources(DATA);
const pureFiles = [join(FEATURE, 'engine.ts'), join(FEATURE, 'heard.ts'), ...dataFiles];
const strip = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const imports = (src: string) => [...src.matchAll(/from\s+['"]([^'"]+)['"]/g)].map(m => m[1]);
const label = (f: string) => f.replace(ROOT, 'src');

const FORBIDDEN_MODULES = [
  'progression', 'analytics', 'AppContext', 'sessionOrchestrator', 'domain/xp', 'coach', 'sync', 'supabase',
  'telemetry', 'shop', 'achievement', 'review', 'mastery', 'apiClient', 'services/api', 'authToken', 'quota', 'domain/igcse', 'domain/learn',
];

describe('Answer Builder has no role in XP', () => {
  it('has source to check', () => {
    expect(gameFiles.length).toBeGreaterThan(10);
    expect(dataFiles.length).toBe(4);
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
    expect(src.match(/STORAGE_KEYS\.(\w+)/g)?.every(k => k === 'STORAGE_KEYS.answerBuilder')).toBe(true);
    for (const file of gameFiles.filter(f => !f.endsWith('store.ts'))) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/localStorage|sessionStorage|STORAGE_KEYS|storageSet/);
    }
  });

  it('stores ids, flags and counts, never what was said or heard', () => {
    const src = strip(readFileSync(join(FEATURE, 'store.ts'), 'utf8'));
    expect(src).not.toMatch(/transcript|heard|spoken|\.fr\b|\.en\b/);
  });
});

describe('Answer Builder has no AI and makes no request', () => {
  it.each(gameFiles.map(f => [label(f), f]))('%s reaches no server', (_name, file) => {
    const src = strip(readFileSync(file, 'utf8'));
    for (const call of ['fetch(', 'XMLHttpRequest', 'sendBeacon', 'WebSocket', 'EventSource', '/api/', 'getAIFeedback', 'transcribeAudio', 'Authorization', 'groq', 'gemini']) {
      expect(src, `${file} mentions ${call}`).not.toContain(call);
    }
  });

  it('says every answer through the browser voice, never the recorded catalogue', () => {
    for (const file of gameFiles) {
      const src = strip(readFileSync(file, 'utf8'));
      expect(src, file).not.toContain('recorded: true');
      expect(src, file).not.toContain('recordedVoice');
      expect(src, file).not.toContain('native-voice');
    }
    const audio = readFileSync(join(FEATURE, 'audio.ts'), 'utf8');
    expect(audio).toContain('TTS.speak(text');
    expect(audio).toContain("from '../verbGym/audio'");
    expect(readFileSync(join(ROOT, 'features/verbGym/audio.ts'), 'utf8')).toContain('TTS.canSpeakFrench(false)');
  });

  it('only the audio module talks to the speech service', () => {
    for (const file of gameFiles.filter(f => !f.endsWith('audio.ts'))) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/ttsService|TTS\./);
    }
  });
});

describe('the microphone has one door', () => {
  it('only the Say control records, behind the consent gate and the shared recorder', () => {
    for (const file of gameFiles.filter(f => !f.endsWith('SayAnswer.tsx'))) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/useRecording|getUserMedia|MediaRecorder|SpeakingConsentGate/);
    }
    const src = readFileSync(join(FEATURE, 'SayAnswer.tsx'), 'utf8');
    expect(src).toContain('SpeakingConsentGate');
    expect(src).toMatch(/useRecording\(blocked\)/);
    expect(src).toContain("consentStatus === 'pending'");
    expect(src).toContain('useMicSilence');
    expect(src).toContain('useSpaceToRecord');
    expect(src).not.toMatch(/getUserMedia|MediaRecorder/);
  });

  it('stops the answer being played before the microphone opens', () => {
    const src = readFileSync(join(FEATURE, 'SayAnswer.tsx'), 'utf8');
    expect(src.indexOf('onStart();')).toBeGreaterThan(-1);
    expect(src.indexOf('onStart();')).toBeLessThan(src.indexOf('rec.start();'));
  });

  it('falls back to reading aloud when the browser cannot hear', () => {
    expect(readFileSync(join(FEATURE, 'SayAnswer.tsx'), 'utf8')).toContain('Read your answer aloud on your own');
  });
});

describe('the engine, the matcher and the bank are pure', () => {
  it.each(pureFiles.map(f => [label(f), f]))('%s imports only the game’s own engine and bank', (_name, file) => {
    for (const spec of imports(strip(readFileSync(file, 'utf8')))) {
      expect(spec.startsWith('./') || spec.startsWith('../../data/answerBuilder'), `${file} imports ${spec}`).toBe(true);
    }
  });

  it('uses no clock, no randomness of its own and no storage', () => {
    for (const file of pureFiles) {
      expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/Math\.random|Date\.now|new Date|localStorage|fetch\(|window\.|document\./);
    }
  });
});

describe('Answer Builder never gives a mark', () => {
  // The words a mark would use. Comments may say what the game does not do; the code and the strings may not use them.
  const MARK_WORDS = /\b(score|scores|scored|band|bands|grade|grades|graded|mark|marks|marked|marking|points|pts|percent|accuracy)\b|%|\d\s*points?\b/i;
  const files = [...gameFiles, ...dataFiles].filter(f => !f.endsWith('answerBuilder.isolation.test.ts'));

  it.each(files.map(f => [label(f), f]))('%s has no mark, band, grade, score or percentage in its code or text', (_name, file) => {
    const src = strip(readFileSync(file, 'utf8'));
    const hits = src.split('\n').filter(l => MARK_WORDS.test(l));
    expect(hits, `${file}: ${hits.join(' | ')}`).toEqual([]);
  });

  it('makes no sound over a result: the only cue is the neutral end-of-round one', () => {
    const cues = gameFiles.flatMap(f => [...readFileSync(f, 'utf8').matchAll(/useSfxOnChange\(\s*'(\w+)'/g)].map(m => m[1]));
    expect(cues).toEqual(['complete']);
    for (const file of gameFiles) expect(strip(readFileSync(file, 'utf8')), file).not.toMatch(/playSfx\(/);
  });
});
