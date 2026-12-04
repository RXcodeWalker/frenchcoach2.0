/**
 * IB DP French B — Oral Part 3, the general-discussion drill (`/ib/part3`, ibdp §7, ADR 0019/0020).
 * An AI examiner (tu register) opens with a bank question, the learner answers by voice (or typing),
 * the backend returns the next examiner line; at 5:00 it closes, by 6:00 it ends, then criterion
 * feedback arrives as descriptors, never a mark.
 *
 * No XP, no `Session`, no mastery or Learn evidence, no sync, no corrections during the drill.
 * Recorder: `useRecording` (live captions as fallback) + Whisper via `ibdpTranscribe` (purpose
 * `ibdp_oral`); examiner voice: `TTS`, French voice only (an English voice never reads French).
 */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mic, Square, Volume2 } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { useHideDock } from '../../components/layout/shellChrome';
import { SpeakingConsentGate } from '../../components/SpeakingConsentGate';
import { TopContextBar } from '../../components/TopContextBar';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { enter } from '../../components/motion/variants';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { THEMES, type ThemeId } from '../../domain/ibdp';
import { useBackHandler } from '../../lib/useBackHandler';
import { useSpaceToRecord } from '../../lib/useSpaceToRecord';
import { TTS } from '../../services/tts/ttsService';
import { LevelBars } from '../../features/recording/LevelBars';
import { useRecording } from '../../features/recording/useRecording';
import { FeedbackView } from '../../features/ibdp/part3/FeedbackView';
import {
  candidateTurnCount,
  feedbackRequest,
  initialState,
  part3Bounds,
  part3Reducer,
  pickOpening,
  turnRequest,
} from '../../features/ibdp/part3/session';
import { ibdpOralFeedback, ibdpOralTurn, ibdpTranscribe, isLimitIbdpError, isRetryableIbdpError, mapIbdpError, newIbdpId } from '../../features/ibdp/ibdpApi';
import { ibdpReadiness, isSessionPast } from '../../features/ibdp/profile';

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
/** Avoids asking the same opener twice in a row across drills in this tab. */
let lastOpeningId: string | undefined;

export function Part3Drill() {
  const { state: app } = useApp();
  const profile = app.ibdpProfile;
  const ready = useMemo(() => {
    if (!profile || isSessionPast(profile.session, new Date())) return false;
    return ibdpReadiness(profile).status === 'ready';
  }, [profile]);
  if (!profile || !ready) return <Navigate to="/ib" replace />;
  return <Drill level={profile.level} />;
}

function Drill({ level }: { level: 'SL' | 'HL' }) {
  const navigate = useNavigate();
  const { consentStatus } = useAuth();
  const [s, dispatch] = useReducer(part3Reducer, level, initialState);
  const [choice, setChoice] = useState<ThemeId | 'surprise'>('surprise');
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const bounds = part3Bounds(level);

  const inDiscussion = ['examiner_speaking', 'candidate_turn', 'waiting', 'wrapping'].includes(s.phase);
  useHideDock(inDiscussion);
  // Escape, the top-bar back and the browser/Android Back all ask first while a discussion runs (Learn's pattern).
  const [leaveOpen, setLeaveOpen] = useState(false);
  useBackHandler(() => {
    if (!inDiscussion) return false;
    setLeaveOpen(true);
    return true;
  }, inDiscussion);
  const leave = () => { TTS.stop(); setLeaveOpen(false); navigate('/ib'); };
  const onTopBack = () => (inDiscussion ? setLeaveOpen(true) : navigate('/ib'));

  // ── Clock: counts only time spent in the discussion (not an error screen) ────────────────────
  const accRef = useRef(0);
  const lastRef = useRef(0);
  const phaseRef = useRef(s.phase);
  phaseRef.current = s.phase;
  useEffect(() => {
    if (!inDiscussion) return;
    lastRef.current = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      accRef.current += now - lastRef.current;
      lastRef.current = now;
      dispatch({ type: 'tick', elapsedSec: accRef.current / 1000 });
    }, 1000);
    return () => clearInterval(id);
  }, [inDiscussion]);

  // ── Examiner voice: French voice only; no French voice = text only ───────────────────────────
  const [voiceOk, setVoiceOk] = useState(false);
  const lastExaminer = [...s.history].reverse().find((l) => l.speaker === 'examiner')?.text ?? '';
  const speakKey = `${s.phase}:${s.history.length}`;
  useEffect(() => {
    if (s.phase !== 'examiner_speaking' && s.phase !== 'wrapping') return;
    let cancelled = false;
    void (async () => {
      try {
        await TTS.ensureVoiceReady();
        if (!cancelled && TTS.hasFrenchVoice()) {
          setVoiceOk(true);
          await TTS.speak(lastExaminer);
        } else setVoiceOk(false);
      } catch {
        // Silence, never an English fallback.
      }
      if (!cancelled) dispatch({ type: 'examiner_done' });
    })();
    return () => {
      cancelled = true;
      TTS.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- one run per examiner line
  }, [speakKey]);

  // ── API calls ────────────────────────────────────────────────────────────────────────────────
  const stateRef = useRef(s);
  stateRef.current = s;
  useEffect(() => {
    if (s.phase !== 'waiting') return;
    let cancelled = false;
    ibdpOralTurn(turnRequest(stateRef.current)).then(
      (response) => { if (!cancelled) dispatch({ type: 'turn_ok', response }); },
      (err) => { if (!cancelled) { const e = mapIbdpError(err); dispatch({ type: 'turn_failed', error: { kind: e.kind, message: e.message } }); } },
    );
    return () => { cancelled = true; };
  }, [s.phase, s.turnId]);
  useEffect(() => {
    if (s.phase !== 'feedback_loading') return;
    let cancelled = false;
    ibdpOralFeedback(feedbackRequest(stateRef.current)).then(
      (feedback) => { if (!cancelled) dispatch({ type: 'feedback_ok', feedback }); },
      (err) => { if (!cancelled) { const e = mapIbdpError(err); dispatch({ type: 'feedback_failed', error: { kind: e.kind, message: e.message } }); } },
    );
    return () => { cancelled = true; };
  }, [s.phase]);

  // ── Recording ────────────────────────────────────────────────────────────────────────────────
  const recording = useRecording(consentStatus === 'pending');
  const submit = useCallback((text: string) => {
    const t = text.trim();
    if (!t && stateRef.current.hardStop) {
      dispatch({ type: 'answering', value: false });
      return;
    }
    if (!t) {
      setNote('We did not catch anything. Try again, or type your answer.');
      return;
    }
    setNote(null);
    setTyped('');
    dispatch({ type: 'candidate_submit', text: t, turnId: newIbdpId() });
  }, []);

  const toggleRecord = async () => {
    if (reading) return;
    if (!recording.isRecording) {
      setNote(null);
      recording.start();
      return;
    }
    setReading(true);
    try {
      const live = await recording.stop();
      const blob = await recording.audioBlobPromise();
      let text = '';
      if (blob) {
        try {
          text = await ibdpTranscribe(blob);
        } catch (err) {
          const e = mapIbdpError(err);
          if (e.kind === 'daily_limit' || e.kind === 'sign_in' || e.kind === 'consent') setNote(e.message);
        }
      }
      submit(text || live);
    } finally {
      setReading(false);
    }
  };

  // The hold limit passed on an answer in progress: stop the recorder and send what there is (or nothing); the discussion ends.
  const toggleRef = useRef(toggleRecord);
  toggleRef.current = toggleRecord;
  useEffect(() => {
    if (s.phase !== 'candidate_turn' || !s.hardStop || reading) return;
    if (recording.isRecording) void toggleRef.current();
    else if (typed.trim()) submit(typed);
    else dispatch({ type: 'answering', value: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires on the hard stop, and again once a held recording has stopped
  }, [s.phase, s.hardStop, recording.isRecording, reading]);

  // Leaving mid-recording or mid-speech stops both.
  useEffect(() => () => TTS.stop(), []);
  const recordingRef = useRef(recording);
  recordingRef.current = recording;
  useEffect(() => {
    if (s.phase === 'candidate_turn') return;
    if (recordingRef.current.isRecording) void recordingRef.current.stop();
  }, [s.phase]);

  const micUnavailable = typeof navigator !== 'undefined' && !navigator.mediaDevices?.getUserMedia;
  const showTyping = typing || micUnavailable || recording.sttError === 'not-allowed' || recording.sttError === 'service-not-allowed';

  // Tell the machine an answer is in progress so a 6:00 end waits for it instead of dropping it.
  const answering = s.phase === 'candidate_turn' && (recording.isRecording || reading || typed.trim() !== '');
  useEffect(() => { dispatch({ type: 'answering', value: answering }); }, [answering]);

  useSpaceToRecord({
    enabled: s.phase === 'candidate_turn' && !showTyping && !reading,
    isRecording: recording.isRecording,
    onStart: () => { void toggleRecord(); },
    onStop: () => { void toggleRecord(); },
  });

  const start = () => {
    const themeId: ThemeId = choice === 'surprise' ? THEMES[Math.floor(Math.random() * THEMES.length)].id : choice;
    const question = pickOpening(level, themeId, Math.random, lastOpeningId);
    lastOpeningId = question.id;
    accRef.current = 0;
    setTyping(false);
    dispatch({ type: 'start', level, question, requestId: newIbdpId() });
  };
  const restart = () => { TTS.stop(); dispatch({ type: 'reset' }); };

  // ── Views ────────────────────────────────────────────────────────────────────────────────────
  return (
    <>
      <TopContextBar title="Oral Part 3" subtitle="General discussion" showBack onBack={onTopBack} backLabel="IB hub" />
      <main data-testid="part3-drill">
        <PageShell maxWidth="md" gap={24}>
          {s.phase === 'setup' && (
            <motion.section variants={enter} aria-label="Set up" className="flex flex-col gap-5" data-testid="part3-setup">
              <div className="surface rounded-card p-5">
                <h2 className="text-title text-ink">What Part 3 is</h2>
                <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5 text-body-base text-ink-muted">
                  <li>A general discussion with the examiner, about {bounds.minSec / 60}–{bounds.maxSec / 60} minutes.</li>
                  <li>It covers at least one more theme from the course, after the one you start on.</li>
                  <li>The questions are open: there is no right answer, only what you think and why.</li>
                  <li>The examiner will not correct you. Pauses and rephrasing are fine: the IB guide says they can contribute to fluency rather than hurt it, and fluency is not speaking like a native or being error-free.</li>
                </ul>
                <p className="mt-3 text-body-s text-ink-subtle">
                  This is practice with an AI examiner, not the real oral. It covers Part 3 only.
                </p>
              </div>
              <fieldset className="surface rounded-card p-5">
                <legend className="text-label text-ink-muted px-1">Start on a theme</legend>
                <div className="mt-2 flex flex-col gap-2" role="radiogroup" aria-label="Starting theme">
                  {[...THEMES.map((t) => ({ id: t.id as ThemeId | 'surprise', fr: t.french.name, en: t.name })), { id: 'surprise' as const, fr: 'Surprise me', en: 'A random theme' }].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="radio"
                      aria-checked={choice === t.id}
                      onClick={() => setChoice(t.id)}
                      className={`flex min-h-11 flex-col items-start rounded-control border px-3 py-2 text-left transition-colors duration-state ease-smooth ${choice === t.id ? 'border-action bg-track' : 'border-hairline-strong hover:bg-track'}`}
                    >
                      <span className="text-body-base font-semibold text-ink" lang={t.id === 'surprise' ? 'en' : 'fr'}>{t.fr}</span>
                      <span className="text-body-s text-ink-muted">{t.en}</span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <Button size="lg" onClick={start} data-testid="part3-start">Start the discussion</Button>
            </motion.section>
          )}

          {inDiscussion && (
            <motion.section variants={enter} aria-label="Discussion" className="flex flex-col gap-4" data-testid="part3-running">
              <div className="flex items-center justify-between">
                <p className="text-label text-ink-muted" data-testid="part3-timer">
                  <span className="sr-only">Time in discussion </span>{clock(s.elapsedSec)}
                  <span className="text-ink-subtle"> · {bounds.minSec / 60}–{bounds.maxSec / 60} min</span>
                </p>
                <Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'end_now' })} data-testid="part3-end">End discussion</Button>
              </div>

              <div className="surface rounded-card p-5">
                <p className="text-label text-ink-muted">Examiner</p>
                <p lang="fr" role="status" aria-live="polite" className="mt-1 text-title text-ink" data-testid="part3-examiner-line">{lastExaminer}</p>
                {s.phase === 'examiner_speaking' || s.phase === 'wrapping' ? (
                  <div className="mt-3 flex items-center gap-2">
                    {voiceOk && <Volume2 aria-hidden size={16} className="text-ink-muted" />}
                    <Button size="sm" variant="quiet" onClick={() => dispatch({ type: 'examiner_done' })}>Skip the voice</Button>
                  </div>
                ) : null}
              </div>

              {s.phase === 'candidate_turn' && (
                <div className="surface rounded-card p-5" data-testid="part3-candidate">
                  <p className="text-label text-ink-muted">Your turn</p>
                  <SpeakingConsentGate>
                    {!showTyping && (
                      <div className="mt-3 flex flex-col items-center gap-3">
                        <LevelBars active={recording.isRecording} source={recording.micLevel} centred />
                        <Button size="lg" variant={recording.isRecording ? 'destructive' : 'primary'} loading={reading} onClick={toggleRecord} aria-label={recording.isRecording ? 'Stop and send your answer' : 'Start recording your answer'} data-testid="part3-record">
                          {recording.isRecording ? <Square aria-hidden size={18} /> : <Mic aria-hidden size={18} />}
                          {recording.isRecording ? 'Stop and send' : 'Record your answer'}
                        </Button>
                      </div>
                    )}
                    {showTyping && (
                      <form className="mt-3 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); submit(typed); }}>
                        <label className="text-body-s text-ink-muted" htmlFor="part3-typed">Type your answer in French</label>
                        <textarea id="part3-typed" lang="fr" rows={3} value={typed} onChange={(e) => setTyped(e.target.value)} className="rounded-control border border-hairline-strong bg-surface p-3 text-body-base text-ink" data-testid="part3-typed" />
                        <Button type="submit" disabled={!typed.trim()} data-testid="part3-send">Send answer</Button>
                      </form>
                    )}
                    {!micUnavailable && !recording.isRecording && (
                      <div className="mt-3 flex justify-center">
                        <Button size="sm" variant="quiet" onClick={() => setTyping((v) => !v)} data-testid="part3-type-toggle">{showTyping ? 'Use the microphone' : 'Type instead'}</Button>
                      </div>
                    )}
                  </SpeakingConsentGate>
                  {note && <p role="status" className="mt-3 text-body-s text-ink-muted">{note}</p>}
                </div>
              )}

              {s.phase === 'waiting' && <p role="status" className="text-body-base text-ink-muted" data-testid="part3-waiting">The examiner is thinking…</p>}

              <section aria-label="Your answers so far" className="flex flex-col gap-2" data-testid="part3-transcript">
                {s.history.filter((l) => l.speaker === 'candidate').map((l, i) => (
                  <p key={i} lang="fr" className="rounded-control surface-recessed p-3 text-body-base text-ink"><span className="sr-only">You said: </span>{l.text}</p>
                ))}
              </section>
            </motion.section>
          )}

          {s.phase === 'feedback_loading' && (
            <p role="status" className="surface rounded-card p-5 text-body-base text-ink-muted" data-testid="part3-loading">
              {candidateTurnCount(s) === 0 ? 'Wrapping up…' : 'The examiner is reading back over your discussion…'}
            </p>
          )}

          {s.phase === 'error' && s.error && (
            <div role="alert" className="surface rounded-card p-5" data-testid="part3-error">
              <p className="text-body-base text-ink">{s.error.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {isRetryableIbdpError(s.error.kind) && <Button onClick={() => dispatch({ type: 'retry' })}>Try again</Button>}
                {s.error.retry === 'turn' && isLimitIbdpError(s.error.kind) && candidateTurnCount(s) >= 2 && (
                  <Button onClick={() => dispatch({ type: 'feedback_so_far' })} data-testid="part3-feedback-so-far">Get feedback on what you said</Button>
                )}
                {s.error.kind === 'guest_limit' || s.error.kind === 'sign_in' ? (
                  <Button variant="secondary" onClick={() => navigate('/login')}>Sign in</Button>
                ) : null}
                <Button variant="secondary" onClick={() => navigate('/ib')}>Back to IB hub</Button>
              </div>
            </div>
          )}

          {s.phase === 'feedback' && s.feedback && (
            <>
              <FeedbackView level={level} feedback={s.feedback} />
              <div className="flex gap-2">
                <Button onClick={restart} data-testid="part3-again">Another discussion</Button>
                <Button variant="secondary" onClick={() => navigate('/ib')}>Back to IB hub</Button>
              </div>
            </>
          )}
        </PageShell>
      </main>
      <Modal
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="Leave this discussion?"
        footer={
          <>
            <Button variant="primary" onClick={() => setLeaveOpen(false)}>Keep going</Button>
            <Button variant="quiet" onClick={leave} data-testid="part3-leave">Leave</Button>
          </>
        }
      >
        <p className="text-[15px] leading-snug text-ink-muted">If you leave now, this discussion is not saved and you get no feedback. Use “End discussion” to get feedback on what you have said.</p>
      </Modal>
    </>
  );
}
