import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Mic, Square, Volume2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { PlayButton } from '../../components/ui/PlayButton';
import { SpeakingConsentGate } from '../../components/SpeakingConsentGate';
import { enter, enterReduced } from '../../components/motion/variants';
import { useAuth } from '../../context/AuthContext';
import { caughtWords, mergeCaught, sentenceWords } from '../../domain/pronunciation/lab/caught';
import { stopPlayback } from '../../services/audio/playbackControl';
import { track } from '../../services/telemetry/telemetryService';
import { loadWordTimings } from '../../services/tts/wordTimingsLoader';
import type { WordTimings } from '../../services/tts/wordTimings';
import { playNative, stopNative } from './audio/nativeVoice';
import { stopClip } from './audio/clipPlayer';
import { clampListenSpeed, ListenSpeedControl, useListenSpeed } from './ListenSpeed';
import {
  DONE_LABEL,
  LEGEND,
  NO_AUDIO_NOTE,
  NO_TIMINGS_NOTE,
  PHASE_LINE,
  SHADOW_INTRO,
  SHADOW_TITLE,
  SPEAK_LABEL,
  SPEECH_ERROR_NOTE,
  STOP_LABEL,
  UNSUPPORTED_NOTE,
  type ShadowPhase,
} from './shadowAlongCopy';
import { useLiveHeard } from './useLiveHeard';
import { useWordHighlight } from './useWordHighlight';

/**
 * Shadow-along (docs/plans/shadow-along.md; owner D1, ADR 0010): listen to the
 * recorded native voice with the words moving in time, then say the sentence
 * and watch the words the browser's recogniser heard light up.
 *
 * Free and feedback-only, by construction:
 *  - nothing here calls `assessPronunciation`, `/api/*` or any paid service —
 *    the recording and its timings are public files, the recogniser is the
 *    browser's own;
 *  - no XP, Session, mastery, evidence or Lab history is written, and nothing
 *    of what was said is kept (no audio, no transcript);
 *  - no verdict: a word is "caught" or just not lit yet, and no count is shown.
 *
 * Turn-taking (listen, then speak) on purpose: speaking over the recording
 * would make the recogniser transcribe the loudspeaker. The mic control sits
 * inside `SpeakingConsentGate`.
 */
interface Props {
  /** A recorded sentence (a Learn model answer sentence). */
  sentence: string;
  onDone: () => void;
}

export function ShadowAlong({ sentence, onDone }: Props) {
  const reduced = useReducedMotion() ?? false;
  const { consentStatus } = useAuth();
  const words = useMemo(() => sentenceWords(sentence), [sentence]);
  const [speed, setSpeed] = useListenSpeed();
  const live = useLiveHeard(consentStatus === 'pending');
  const [timings, setTimings] = useState<WordTimings | null>(null);
  const [timingsReady, setTimingsReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [spoke, setSpoke] = useState(false);
  const [noAudio, setNoAudio] = useState(false);
  const [caught, setCaught] = useState<boolean[]>(() => words.map(() => false));
  const highlight = useWordHighlight(timings);
  const { beginPlayback, endPlayback, beginPace, endPace } = highlight;

  // What the round reports when it ends (counts only).
  const stats = useRef({ played: false, spoke: false, best: 0, total: 0 });
  const caughtRef = useRef<boolean[]>(caught);
  const reported = useRef(false);
  const timedRef = useRef(false);
  const supportedRef = useRef(live.supported);
  timedRef.current = timings !== null;
  supportedRef.current = live.supported;

  useEffect(() => {
    stats.current.total = words.filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
  }, [words]);

  useEffect(() => {
    let alive = true;
    setTimings(null);
    setTimingsReady(false);
    void loadWordTimings(sentence).then((t) => {
      if (!alive) return;
      setTimings(t);
      setTimingsReady(true);
    });
    return () => {
      alive = false;
    };
  }, [sentence]);

  const report = useCallback((exit: 'finished' | 'left') => {
    if (reported.current) return;
    reported.current = true;
    track({
      name: 'shadow_along_round',
      props: {
        timed: timedRef.current,
        speech_supported: supportedRef.current,
        played: stats.current.played,
        spoke: stats.current.spoke,
        words_total: stats.current.total,
        words_caught: stats.current.best,
        exit,
      },
    });
  }, []);
  useEffect(() => () => report('left'), [report]);

  // Light the words the recogniser heard; once lit, a word stays lit for the take.
  useEffect(() => {
    if (!live.heard) return;
    const result = caughtWords(sentence, live.heard);
    caughtRef.current = mergeCaught(caughtRef.current, result.caught);
    setCaught(caughtRef.current);
    stats.current.total = result.total;
    stats.current.best = Math.max(stats.current.best, caughtRef.current.filter(Boolean).length);
  }, [live.heard, sentence]);

  // The pacing cursor and the mic end together.
  useEffect(() => {
    if (!live.listening) endPace();
  }, [live.listening, endPace]);

  const paceRate = clampListenSpeed(speed);

  const listen = async () => {
    live.stop();
    stopClip();
    stopNative();
    stats.current.played = true;
    setNoAudio(false);
    setPlaying(true);
    beginPlayback();
    try {
      const result = await playNative(sentence, { speed });
      if (result === 'unavailable') setNoAudio(true);
    } finally {
      endPlayback();
      setPlaying(false);
    }
  };

  const speak = () => {
    stopPlayback();
    stopNative();
    stopClip();
    caughtRef.current = words.map(() => false);
    setCaught(caughtRef.current);
    if (!live.start()) return;
    stats.current.spoke = true;
    setSpoke(true);
    beginPace(paceRate);
  };

  const phase: ShadowPhase = live.listening ? 'speaking' : playing ? 'playing' : spoke ? 'after' : 'idle';
  const supported = live.supported;
  const hasLetters = (w: string) => /[\p{L}\p{N}]/u.test(w);

  return (
    <motion.section
      variants={reduced ? enterReduced : enter}
      initial="hidden"
      animate="show"
      className="space-y-5 rounded-card border border-hairline bg-surface-raised p-5"
      aria-label={SHADOW_TITLE}
      data-testid="shadow-along"
    >
      <div className="space-y-1">
        <p className="text-eyebrow uppercase text-action-text">{SHADOW_TITLE}</p>
        <p className="text-body-s text-ink-muted">{SHADOW_INTRO}</p>
      </div>

      <p className="flex flex-wrap gap-x-1.5 gap-y-2 text-[20px] leading-[1.6] text-ink" lang="fr" data-testid="shadow-words">
        {words.map((word, i) => {
          const isNow = highlight.active === i && playing;
          const isPace = highlight.pace === i && live.listening;
          const isCaught = caught[i] === true && hasLetters(word);
          return (
            <span
              key={i}
              data-testid={`shadow-word-${i}`}
              data-now={isNow ? 'true' : undefined}
              data-pace={isPace ? 'true' : undefined}
              data-caught={isCaught ? 'true' : undefined}
              className={`relative rounded-control px-1 transition-colors duration-state ease-smooth
                ${isCaught ? 'bg-progress-soft text-progress-text' : ''}
                ${isNow ? 'bg-action-soft text-action-text underline decoration-2 underline-offset-4' : ''}
                ${isPace && !isNow ? 'underline decoration-dotted decoration-2 underline-offset-4' : ''}`}
            >
              {word}
              {isCaught && (
                <>
                  <span aria-hidden="true" className="absolute -right-1 -top-2 text-[12px] leading-none text-progress-text">✓</span>
                  <span className="sr-only"> (heard)</span>
                </>
              )}
            </span>
          );
        })}
      </p>

      {!timings && playing && (
        <div className="h-1 w-full rounded-pill bg-track" aria-hidden="true" data-testid="shadow-progress">
          <div className="h-1 rounded-pill bg-action" style={{ width: `${Math.round(highlight.progress * 100)}%` }} />
        </div>
      )}

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-ink-muted" aria-label="What the highlights mean" data-testid="shadow-legend">
        {LEGEND.filter((l) => timings || l.key === 'caught').map((l) => (
          <li key={l.key} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className={
                l.key === 'now'
                  ? 'rounded-control bg-action-soft px-1 text-action-text underline decoration-2 underline-offset-4'
                  : l.key === 'pace'
                    ? 'px-1 underline decoration-dotted decoration-2 underline-offset-4'
                    : 'rounded-control bg-progress-soft px-1 text-progress-text'
              }
            >
              {l.key === 'caught' ? '✓' : 'ab'}
            </span>
            {l.label}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2">
        <PlayButton label="Listen" icon={<Volume2 size={16} aria-hidden="true" />} play={listen} testId="shadow-listen" />
      </div>
      <ListenSpeedControl speed={speed} onChange={setSpeed} id="shadow-speed" />

      {supported ? (
        <SpeakingConsentGate>
          <div className="flex flex-wrap items-center gap-3">
            {live.listening ? (
              <Button variant="secondary" size="md" onClick={live.stop} data-testid="shadow-stop">
                <Square size={16} aria-hidden="true" /> {STOP_LABEL}
              </Button>
            ) : (
              <Button variant="primary" size="md" onClick={speak} disabled={noAudio} data-testid="shadow-speak">
                <Mic size={16} aria-hidden="true" /> {SPEAK_LABEL}
              </Button>
            )}
          </div>
        </SpeakingConsentGate>
      ) : (
        <p className="text-body-s text-ink-muted" data-testid="shadow-unsupported">{UNSUPPORTED_NOTE}</p>
      )}

      <p className="text-body-s text-ink-muted" aria-live="polite" data-testid="shadow-status">{PHASE_LINE[phase]}</p>
      {live.error && <p className="text-body-s text-ink-muted" role="status" data-testid="shadow-error">{SPEECH_ERROR_NOTE[live.error]}</p>}
      {noAudio && <p className="text-body-s text-ink-muted" role="status">{NO_AUDIO_NOTE}</p>}
      {timingsReady && !timings && <p className="text-caption text-ink-muted" data-testid="shadow-no-timings">{NO_TIMINGS_NOTE}</p>}

      <div className="flex justify-end">
        <Button
          variant="quiet"
          size="md"
          onClick={() => {
            live.stop();
            stopNative();
            report('finished');
            onDone();
          }}
          data-testid="shadow-done"
        >
          {DONE_LABEL}
        </Button>
      </div>
    </motion.section>
  );
}
