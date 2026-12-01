/**
 * Live examiner (prototype) — one open mic for the whole call. Chrome's live
 * captions (Web Speech, free) + the mic level decide when the learner has
 * finished; `domain/liveExaminer` decides what the examiner says; the browser
 * voice says it. No AI call, no upload, nothing stored: the only network use
 * is Chrome's own speech recogniser.
 *
 * Echo: without headphones the examiner's voice reaches the mic, so captions
 * heard while the examiner talks are ignored and cutting in (barge-in) is
 * only on when the learner says they wear headphones.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useMicLevel } from '../recording/useMicLevel';
import { useMicSilence } from '../../services/sound/useSfx';
import { useScreenWakeLock } from '../../lib/useScreenWakeLock';
import { TTS } from '../../services/tts/ttsService';
import { answerTurn, startConversation, type ConversationState, type LiveTurn } from '../../domain/liveExaminer/conversation';
import { DEFAULT_TURN_CONFIG, openTurn, tickBargeIn, tickTurn, type BargeInState, type TurnState } from '../../domain/liveExaminer/turnTaking';

// Web Speech API types (not in the standard lib) — same shape as useRecording's.
interface SpeechRecognitionEvent extends Event { results: SpeechRecognitionResultList; resultIndex: number }
interface SpeechRecognitionResultList { length: number; [index: number]: SpeechRecognitionResult }
interface SpeechRecognitionResult { isFinal: boolean; length: number; [index: number]: { transcript: string } }
interface SpeechRecognitionErrorEvent extends Event { error: string }
interface Recognizer extends EventTarget {
  lang: string; continuous: boolean; interimResults: boolean; maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
}
type RecognizerCtor = new () => Recognizer;

function recognizerCtor(): RecognizerCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognizerCtor; webkitSpeechRecognition?: RecognizerCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const TICK_MS = 50;
const FATAL = new Set(['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'language-not-supported']);

export type LivePhase = 'idle' | 'examiner' | 'listening' | 'thinking' | 'done';

export interface LiveExaminer {
  phase: LivePhase;
  /** What the examiner is saying (or last said). */
  examinerLine: string;
  /** The learner's live captions for the current turn. */
  caption: string;
  turns: LiveTurn[];
  error: string | null;
  supported: boolean;
  /** 0–1 mic level, for a meter. */
  levelRef: React.MutableRefObject<number>;
  start: () => Promise<void>;
  end: () => void;
}

export function useLiveExaminer(questions: readonly string[], options: { bargeIn: boolean }): LiveExaminer {
  const supported = recognizerCtor() !== null && TTS.isSupported();
  const [phase, setPhaseState] = useState<LivePhase>('idle');
  const [examinerLine, setExaminerLine] = useState('');
  const [caption, setCaption] = useState('');
  const [turns, setTurns] = useState<LiveTurn[]>([]);
  const [error, setError] = useState<string | null>(null);
  const micLevel = useMicLevel();

  const phaseRef = useRef<LivePhase>('idle');
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const convRef = useRef<ConversationState | null>(null);
  const recogRef = useRef<Recognizer | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finalsRef = useRef<string[]>([]);
  const interimRef = useRef('');
  const turnRef = useRef<TurnState>(openTurn(0));
  const bargeRef = useRef<BargeInState>({ runStart: null });
  const bargedInRef = useRef(false);
  /** Bumped whenever the examiner is cut off or the call ends: a queued line knows to stay quiet. */
  const speakGenRef = useRef(0);

  const live = phase !== 'idle' && phase !== 'done';
  useMicSilence(live);
  useScreenWakeLock(live);

  const setPhase = (p: LivePhase) => {
    phaseRef.current = p;
    setPhaseState(p);
  };

  const turnText = () => [...finalsRef.current, interimRef.current].join(' ').replace(/\s+/g, ' ').trim();

  const end = useCallback(() => {
    speakGenRef.current += 1;
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    const recog = recogRef.current;
    recogRef.current = null;
    try { recog?.abort(); } catch { /* already stopped */ }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    micLevel.detach();
    TTS.stop();
    if (phaseRef.current !== 'idle') setPhase('done');
    // micLevel is a stable bag of refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openListening = (bargedIn: boolean) => {
    finalsRef.current = [];
    interimRef.current = '';
    bargedInRef.current = bargedIn;
    turnRef.current = openTurn(performance.now());
    setCaption('');
    setPhase('listening');
    // Drop anything the recogniser was half-way through (the examiner's own
    // voice, without headphones). Not on barge-in: that is the learner talking.
    if (!bargedIn) {
      try { recogRef.current?.abort(); } catch { /* restarts in onend */ }
    }
  };

  const sayLines = async (lines: string[]) => {
    const gen = ++speakGenRef.current;
    bargeRef.current = { runStart: null };
    setPhase('examiner');
    for (const line of lines) {
      if (gen !== speakGenRef.current) return;
      setExaminerLine(line);
      await TTS.speak(line).catch(() => {});
    }
    if (gen !== speakGenRef.current) return;
    if (convRef.current?.done) {
      end();
      return;
    }
    openListening(false);
  };

  const finishTurn = (noResponse: boolean, now: number) => {
    const conv = convRef.current;
    if (!conv) return;
    setPhase('thinking');
    const lastVoiceAt = turnRef.current.lastVoiceAt;
    const answer = noResponse ? '' : turnText();
    const result = answerTurn(conv, answer, {
      decideMs: lastVoiceAt === null ? null : Math.round(now - lastVoiceAt),
      bargedIn: bargedInRef.current,
    });
    convRef.current = result.state;
    setTurns(result.state.turns);
    void sayLines(result.say);
  };

  const tick = () => {
    const now = performance.now();
    const level = micLevel.levelRef.current;
    if (phaseRef.current === 'examiner' && optionsRef.current.bargeIn) {
      const r = tickBargeIn(bargeRef.current, { now, level }, DEFAULT_TURN_CONFIG);
      bargeRef.current = r.state;
      if (r.bargeIn) {
        speakGenRef.current += 1;
        TTS.stop();
        openListening(true);
      }
      return;
    }
    if (phaseRef.current === 'listening') {
      const r = tickTurn(turnRef.current, { now, level, transcript: turnText() }, DEFAULT_TURN_CONFIG);
      turnRef.current = r.state;
      if (r.event === 'turnEnd') finishTurn(false, now);
      else if (r.event === 'noResponse') finishTurn(true, now);
    }
  };

  const startRecognizer = (Ctor: RecognizerCtor) => {
    const recog = new Ctor();
    recog.lang = 'fr-FR';
    recog.continuous = true;
    recog.interimResults = true;
    recog.maxAlternatives = 1;
    let fatal = false;
    recog.onresult = (e) => {
      if (recogRef.current !== recog || phaseRef.current !== 'listening') return;
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const text = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalsRef.current.push(text);
        else interim += text;
      }
      interimRef.current = interim;
      setCaption(turnText());
    };
    recog.onerror = (e) => {
      if (recogRef.current !== recog) return;
      if (FATAL.has(e.error)) {
        fatal = true;
        setError(e.error === 'network' ? 'Live captions need an internet connection.' : `Microphone or captions unavailable (${e.error}).`);
      }
    };
    recog.onend = () => {
      if (recogRef.current !== recog) return;
      if (fatal) {
        end();
        return;
      }
      // Chrome ends a continuous session on its own (pauses, abort above): keep listening.
      interimRef.current = '';
      try { recog.start(); } catch { /* torn down */ }
    };
    recogRef.current = recog;
    recog.start();
  };

  const start = async () => {
    const Ctor = recognizerCtor();
    if (!Ctor || !TTS.isSupported()) {
      setError('This browser has no live captions. Use Chrome (desktop or Android).');
      return;
    }
    setError(null);
    setTurns([]);
    setExaminerLine('');
    TTS.stop();
    await TTS.ensureVoiceReady();
    if (!TTS.hasFrenchVoice()) setError('No French voice on this device: the examiner may sound English.');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      streamRef.current = stream;
      micLevel.attach(stream);
    } catch {
      setError('Microphone permission was refused.');
      return;
    }
    startRecognizer(Ctor);
    tickRef.current = setInterval(tick, TICK_MS);
    const { state, say } = startConversation(questions);
    convRef.current = state;
    void sayLines(say);
  };

  useEffect(() => end, [end]);

  return { phase, examinerLine, caption, turns, error, supported, levelRef: micLevel.levelRef, start, end };
}
