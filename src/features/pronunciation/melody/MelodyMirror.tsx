import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { PlayButton } from '../../../components/ui/PlayButton';
import { SpeakingConsentGate } from '../../../components/SpeakingConsentGate';
import { enter, enterReduced } from '../../../components/motion/variants';
import { useSpaceToRecord } from '../../../lib/useSpaceToRecord';
import { AudioTooShortError } from '../../../domain/pronunciation/audioNormalizer';
import { VOICE_DSP_CONFIG } from '../../../domain/pronunciation/dsp/config';
import type { MelodyView } from '../../../domain/pronunciation/melody/types';
import type { VoiceAnalysis } from '../../../domain/pronunciation/melody/buildMelody';
import { track } from '../../../services/telemetry/telemetryService';
import { checkableAudio, useAudioBlobRecorder } from '../../recording/useAudioBlobRecorder';
import { RecordControl } from '../RecordControl';
import { playClip, stopClip } from '../audio/clipPlayer';
import { playNative, stopNative } from '../audio/nativeVoice';
import { loadMelodyEngine, type MelodyEngine } from './loadMelody';
import { loadNativeSamples, takeSamples } from './melodyAudio';
import { MelodyChart } from './MelodyChart';
import {
  DRAWING,
  ENGINE_FAILED,
  HOW_TO_READ,
  KEPT_ON_DEVICE,
  MELODY_INTRO,
  MIC_UNAVAILABLE,
  NATIVE_LOADING,
  NATIVE_MISSING,
  ONE_READING,
  RECORD_AGAIN_LABEL,
  RECORD_LABEL,
  ROUGH_NOTE,
  TAKE_FAILED,
  TAKE_TOO_SHORT,
  TAKE_UNCLEAR,
} from './melodyCopy';

/**
 * Melody Mirror (docs/plans/melody-mirror-and-vowel-pilot.md §2, ADR 0017):
 * the native reading's pitch line, then the learner's drawn over it.
 *
 *  - Everything is analysed on the device by the lazily loaded engine; the
 *    take lives in memory for this view only. No Azure call, so no Lab
 *    allowance is spent and guests can use it.
 *  - Never a score, a "match", a tick or a chime: two lines and ▶ Both, and
 *    the ear decides.
 *  - The record control sits inside `SpeakingConsentGate`, uses
 *    `useSpaceToRecord`, and the recorder hook brings `useMicSilence` and the
 *    wake lock. A take stops itself after `maxTakeSeconds`.
 */

type NativeState =
  | { kind: 'loading' }
  | { kind: 'missing' }
  | { kind: 'failed' }
  | { kind: 'ready'; engine: MelodyEngine; analysis: VoiceAnalysis };

type TakeNotice = 'unclear' | 'short' | 'failed' | 'mic';

const NOTICE_TEXT: Record<TakeNotice, string> = { unclear: TAKE_UNCLEAR, short: TAKE_TOO_SHORT, failed: TAKE_FAILED, mic: MIC_UNAVAILABLE };

export function MelodyMirror({ sentence }: { sentence: string }) {
  const reduced = useReducedMotion() ?? false;
  const recorder = useAudioBlobRecorder({ captureWav: true });
  const [native, setNative] = useState<NativeState>({ kind: 'loading' });
  const [view, setView] = useState<MelodyView | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [notice, setNotice] = useState<TakeNotice | null>(null);
  const [takeBlob, setTakeBlob] = useState<Blob | null>(null);
  const alive = useRef(true);
  const starting = useRef(false);
  const autoStop = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      if (autoStop.current) clearTimeout(autoStop.current);
      stopClip();
      stopNative();
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setNative({ kind: 'loading' });
    Promise.all([loadMelodyEngine(), loadNativeSamples(sentence)])
      .then(([engine, samples]) => {
        if (cancelled) return;
        if (!samples) {
          setNative({ kind: 'missing' });
          return;
        }
        const analysis = engine.analyseVoice(samples);
        const base = engine.nativeMelody(analysis);
        if (!base) {
          setNative({ kind: 'missing' });
          return;
        }
        setView(base);
        setNative({ kind: 'ready', engine, analysis });
      })
      .catch(() => {
        if (!cancelled) setNative({ kind: 'failed' });
      });
    return () => {
      cancelled = true;
    };
  }, [sentence, attempt]);

  const ready = native.kind === 'ready';
  const recording = recorder.isRecording;

  const stopAudio = () => {
    stopClip();
    stopNative();
  };

  const stopTake = useCallback(async () => {
    if (autoStop.current) {
      clearTimeout(autoStop.current);
      autoStop.current = null;
    }
    const captured = await recorder.stop();
    if (!alive.current) return;
    if (!captured || native.kind !== 'ready') {
      if (!captured) setNotice('mic');
      return;
    }
    const blob = checkableAudio(captured);
    setDrawing(true);
    try {
      const samples = await takeSamples(blob);
      if (!alive.current) return;
      const learner = native.engine.analyseVoice(samples);
      const next = native.engine.buildMelody(learner, native.analysis);
      if (!alive.current || !next) return;
      setTakeBlob(blob);
      setView(next);
      if (next.learnerVoice === 'clear') {
        setNotice(null);
        track({ name: 'melody_mirror_take', props: {} });
      } else {
        setNotice('unclear');
      }
    } catch (err) {
      if (alive.current) setNotice(err instanceof AudioTooShortError ? 'short' : 'failed');
    } finally {
      if (alive.current) setDrawing(false);
    }
  }, [native, recorder]);

  const startTake = async () => {
    if (!ready || drawing || recording || starting.current) return;
    stopAudio();
    starting.current = true;
    try {
      await recorder.start();
      if (!alive.current) return;
      setNotice(null);
      autoStop.current = setTimeout(() => void stopTake(), VOICE_DSP_CONFIG.melody.maxTakeSeconds * 1000);
    } catch {
      if (alive.current) setNotice('mic');
    } finally {
      starting.current = false;
    }
  };

  useSpaceToRecord({
    enabled: ready && !drawing,
    isRecording: recording,
    onStart: () => void startTake(),
    onStop: () => void stopTake(),
  });

  const playYou = () => (takeBlob ? playClip(takeBlob) : Promise.resolve(false));
  const playBoth = async () => {
    const result = await playNative(sentence);
    if (result !== 'stopped' && takeBlob && alive.current) await playClip(takeBlob);
  };
  const hasTake = takeBlob !== null && (view?.learner.length ?? 0) > 0;

  return (
    <motion.section
      variants={reduced ? enterReduced : enter}
      initial="hidden"
      animate="show"
      className="flex flex-col gap-6"
      aria-label="Melody Mirror"
      data-testid="melody-mirror"
    >
      <p className="text-body-s text-ink-muted">{MELODY_INTRO}</p>

      {native.kind === 'loading' && (
        <p className="text-body-s text-ink-muted" aria-live="polite" data-testid="melody-loading">{NATIVE_LOADING}</p>
      )}
      {native.kind === 'missing' && (
        <p className="rounded-card border border-hairline bg-surface p-4 text-body-s text-ink" data-testid="melody-missing">{NATIVE_MISSING}</p>
      )}
      {native.kind === 'failed' && (
        <div className="flex flex-col items-start gap-3 rounded-card border border-hairline bg-surface p-4" data-testid="melody-failed">
          <p className="text-body-s text-ink">{ENGINE_FAILED}</p>
          <Button variant="secondary" size="sm" onClick={() => setAttempt((n) => n + 1)}>Try again</Button>
        </div>
      )}

      {ready && view && (
        <>
          <MelodyChart view={view} sentence={sentence} />
          <div className="flex flex-wrap items-center gap-2">
            <PlayButton play={() => playNative(sentence)} label="Native" icon={<Volume2 size={16} aria-hidden="true" />} testId="melody-play-native" />
            {hasTake && <PlayButton play={playYou} label="You" testId="melody-play-you" />}
            {hasTake && <PlayButton play={playBoth} label="Both" testId="melody-play-both" />}
          </div>
          {view.alignment === 'rough' && <p className="text-caption text-ink-muted" data-testid="melody-rough">{ROUGH_NOTE}</p>}
          {notice && (
            <p className="rounded-card border border-hairline bg-surface p-4 text-body-s text-ink" role="status" data-testid={`melody-notice-${notice}`}>
              {NOTICE_TEXT[notice]}
            </p>
          )}
          <SpeakingConsentGate>
            <RecordControl
              recording={recording}
              checking={false}
              disabled={drawing}
              label={drawing ? DRAWING : hasTake ? RECORD_AGAIN_LABEL : RECORD_LABEL}
              onStart={() => void startTake()}
              onStop={() => void stopTake()}
              level={recorder.micLevel}
            />
          </SpeakingConsentGate>
          <div className="flex flex-col gap-2 text-caption text-ink-muted">
            <p>{HOW_TO_READ}</p>
            <p>{ONE_READING}</p>
            <p>{KEPT_ON_DEVICE}</p>
          </div>
        </>
      )}
    </motion.section>
  );
}
