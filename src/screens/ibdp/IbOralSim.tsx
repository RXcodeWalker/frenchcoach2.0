/**
 * IB DP French B — the individual-oral simulator (`/ib/oral`, ibdp §7, ADR 0019/0020 + 2026-12-04 amendment).
 * SL: preparation (two stimuli from different themes, choose one, at most 10 note lines, 15 min). HL: a library of
 * extracts the learner pasted from their two literary works, then preparation (20 min) on two extracts, one from each
 * work. Then Part 1 presentation (3–4 min, cut at 4:00) → Part 2 follow-up with an AI examiner (4–5 min) → Part 3
 * general discussion (SL: another theme; HL: any theme; 5–6 min) → criterion feedback as descriptors, never a mark.
 * The HL library is the per-account `extractStore` (not AppState; kept out of startup); the demo works are a session-only choice, never saved.
 *
 * No XP, no `Session`, no mastery, no sync; the preparation notes live in this component's state only.
 * Recorder `useRecording` (+ typing fallback), Whisper via `ibdpTranscribe` (purpose `ibdp_oral`);
 * examiner voice: `TTS`, French voice only. The machine is `features/ibdp/oral/session.ts`.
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
import { LICENCE_LABEL, VISUAL_STIMULI, type VisualStimulus } from '../../data/ibdp/stimuli';
import { useBackHandler } from '../../lib/useBackHandler';
import { useSpaceToRecord } from '../../lib/useSpaceToRecord';
import { TTS } from '../../services/tts/ttsService';
import { LevelBars } from '../../features/recording/LevelBars';
import { useRecording } from '../../features/recording/useRecording';
import { useExtractLibrary } from '../../features/ibdp/extractStore';
import { ExtractLibraryPanel } from '../../features/ibdp/ExtractLibraryPanel';
import { DEMO_LIBRARY } from '../../features/ibdp/demoLibrary';
import { wordCount } from '../../features/ibdp/extracts';
import { isLibraryReady, pickTwoExtracts, type OralExtractChoice } from '../../features/ibdp/extractsView';
import { FeedbackView } from '../../features/ibdp/part3/FeedbackView';
import { ibdpOralFeedback, ibdpOralTurn, ibdpTranscribe, isLimitIbdpError, isRetryableIbdpError, mapIbdpError, newIbdpId } from '../../features/ibdp/ibdpApi';
import { ibdpReadiness, isSessionPast } from '../../features/ibdp/profile';
import {
  NOTES_MAX_LINES,
  candidateTurnCount,
  examinerLine,
  feedbackRequest,
  initialState,
  isInDiscussion,
  isInOral,
  oralReducer,
  partBounds,
  pickPart3Opening,
  prepSeconds,
  pickTwoStimuli,
  turnRequest,
  type Part,
} from '../../features/ibdp/oral/session';

const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
const themeFr = (id: ThemeId) => THEMES.find((t) => t.id === id)?.french.name ?? id;
const PART_LABEL: Record<Part, string> = { part1: 'Part 1 · Presentation', part2: 'Part 2 · Follow-up discussion', part3: 'Part 3 · General discussion' };
/** Avoids asking the same Part 3 opener twice in a row across orals in this tab. */
let lastOpeningId: string | undefined;

export function IbOralSim() {
  const { state: app } = useApp();
  const profile = app.ibdpProfile;
  const edition = useMemo(() => {
    if (!profile || isSessionPast(profile.session, new Date())) return null;
    const r = ibdpReadiness(profile);
    return r.status === 'ready' ? r.edition : null;
  }, [profile]);
  if (!profile || !edition) return <Navigate to="/ib" replace />;
  return <Simulator edition={edition} level={profile.level} />;
}

/** Title, author, licence (linked), source (linked) and what was changed: CC BY / BY-SA require it under the image. */
export function Attribution({ stimulus: s }: { stimulus: VisualStimulus }) {
  return (
    <p className="mt-2 text-body-s text-ink-subtle" data-testid={`attribution-${s.id}`}>
      “{s.title}” by {s.author},{' '}
      <a href={s.licenceUrl} target="_blank" rel="noopener noreferrer" className="underline">{LICENCE_LABEL[s.licence]}</a>,{' '}
      <a href={s.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">via Wikimedia Commons</a>. Modified: {s.modified.toLowerCase()}.
    </p>
  );
}

function StimulusFigure({ stimulus: s, compact = false }: { stimulus: VisualStimulus; compact?: boolean }) {
  return (
    <figure data-testid={`stimulus-${s.id}`}>
      <p className="text-label text-ink-muted" lang="fr" data-testid={`theme-label-${s.id}`}>{themeFr(s.themeId)}</p>
      <img src={s.file} alt={s.appAlt} loading="lazy" className={`mt-2 w-full rounded-control object-cover ${compact ? 'max-h-48' : 'max-h-72'}`} />
      <figcaption><Attribution stimulus={s} /></figcaption>
    </figure>
  );
}

const byId = (id: string | null): VisualStimulus | undefined => VISUAL_STIMULI.find((s) => s.id === id);

/** An extract (title, author, text) readable and scrollable; the text is the learner's own paste or a public-domain demo. */
function ExtractCard({ title, author, label, text, compact = false, testId }: { title: string; author: string; label?: string; text: string; compact?: boolean; testId: string }) {
  return (
    <figure data-testid={testId}>
      <p lang="fr" className="text-label text-ink">{title} · {author}</p>
      {label && <p lang="fr" className="text-body-s text-ink-muted">{label}</p>}
      <div tabIndex={0} role="region" aria-label={`Extract from ${title}`} lang="fr" className={`mt-2 overflow-y-auto whitespace-pre-line rounded-control surface-recessed p-3 text-body-base text-ink ${compact ? 'max-h-48' : 'max-h-80'}`} data-testid={`${testId}-text`}>
        {text}
      </div>
      <p className="mt-1 text-body-s text-ink-subtle">{wordCount(text)} words</p>
    </figure>
  );
}

function Simulator({ edition, level }: { edition: 'LB2020'; level: 'SL' | 'HL' }) {
  const navigate = useNavigate();
  const { consentStatus } = useAuth();
  const saved = useExtractLibrary();
  const hl = level === 'HL';
  const [s, dispatch] = useReducer(oralReducer, level, initialState);
  // HL: the demo works are a choice of this visit only; the saved library (extractStore) is the learner's own.
  const [demo, setDemo] = useState(false);
  const library = demo ? DEMO_LIBRARY : saved;
  const ready = isLibraryReady(library);
  /** The two extracts offered in preparation (copied at the start, so editing the library never changes a run). */
  const [choices, setChoices] = useState<Record<string, OralExtractChoice>>({});
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  /** A recording Whisper could not read: kept so the learner can try again instead of losing it. */
  const [failedBlob, setFailedBlob] = useState<Blob | null>(null);

  const inPrep = s.phase === 'prep';
  const running = isInOral(s.phase);
  const active = inPrep || running;
  useHideDock(active);
  // Escape, the top-bar back and the browser/Android Back all ask first once the oral has begun (Learn's pattern).
  const [leaveOpen, setLeaveOpen] = useState(false);
  useBackHandler(() => {
    if (!active) return false;
    setLeaveOpen(true);
    return true;
  }, active);
  const leave = () => { TTS.stop(); setLeaveOpen(false); navigate('/ib'); };
  const onTopBack = () => (active ? setLeaveOpen(true) : navigate('/ib'));

  const stateRef = useRef(s);
  stateRef.current = s;

  // ── Clocks ───────────────────────────────────────────────────────────────────────────────────
  // Preparation: wall time while preparing. Oral: time in the current part (not an error screen).
  const prepAcc = useRef(0);
  useEffect(() => {
    if (!inPrep) return;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      prepAcc.current += now - last;
      last = now;
      dispatch({ type: 'prep_tick', elapsedSec: prepAcc.current / 1000 });
    }, 1000);
    return () => clearInterval(id);
  }, [inPrep]);

  const accRef = useRef(0);
  const clockPart = useRef<Part>('part1');
  useEffect(() => {
    if (!running) return;
    if (clockPart.current !== s.part) { accRef.current = 0; clockPart.current = s.part; }
    let last = Date.now();
    const part = s.part;
    const id = setInterval(() => {
      const now = Date.now();
      accRef.current += now - last;
      last = now;
      dispatch({ type: 'tick', part, elapsedSec: accRef.current / 1000 });
    }, 1000);
    return () => clearInterval(id);
  }, [running, s.part]);

  // ── Starting Part 1 (early, or when the 15 minutes run out) ─────────────────────────────────
  const startPresentation = useCallback((stimulus: VisualStimulus) => {
    const question = pickPart3Opening('SL', stimulus.themeId, Math.random, lastOpeningId);
    lastOpeningId = question.id;
    accRef.current = 0;
    clockPart.current = 'part1';
    setTyping(false);
    setTyped('');
    dispatch({ type: 'start_presentation', stimulus, part3Question: question });
  }, []);
  const startExtract = useCallback((c: OralExtractChoice) => {
    // HL: the oral began from literature, so Part 3 may open on any theme.
    const question = pickPart3Opening('HL', null, Math.random, lastOpeningId);
    lastOpeningId = question.id;
    accRef.current = 0;
    clockPart.current = 'part1';
    setTyping(false);
    setTyped('');
    dispatch({ type: 'start_presentation_extract', extract: { id: c.id, work_title: c.title, author: c.author, text: c.text }, part3Question: question });
  }, []);
  useEffect(() => {
    if (s.phase !== 'prep' || !s.prepExpired || !s.options) return;
    if (hl) {
      const pick = choices[s.chosenId ?? ''] ?? choices[s.options[0]];
      if (pick) startExtract(pick);
      return;
    }
    const pick = byId(s.chosenId) ?? byId(s.options[0]);
    if (pick) startPresentation(pick);
  }, [s.phase, s.prepExpired, s.options, s.chosenId, startPresentation, startExtract, hl, choices]);

  const begin = () => {
    prepAcc.current = 0;
    if (hl) {
      if (!library || !isLibraryReady(library)) return;
      const [a, b] = pickTwoExtracts(library);
      setChoices({ [a.id]: a, [b.id]: b });
      dispatch({ type: 'begin_prep', options: [a.id, b.id], requestId: newIbdpId() });
      return;
    }
    const [a, b] = pickTwoStimuli();
    dispatch({ type: 'begin_prep', options: [a.id, b.id], requestId: newIbdpId() });
  };

  // ── Examiner voice: French voice only; no French voice = text only ───────────────────────────
  const [voiceOk, setVoiceOk] = useState(false);
  const line = examinerLine(s);
  const speaks = s.phase === 'examiner_speaking' || s.phase === 'wrapping' || s.phase === 'interlude';
  const speakKey = `${s.phase}:${s.history.length}`;
  useEffect(() => {
    if (!speaks) return;
    let cancelled = false;
    void (async () => {
      try {
        await TTS.ensureVoiceReady();
        if (!cancelled && TTS.hasFrenchVoice()) {
          setVoiceOk(true);
          await TTS.speak(stateRef.current.phase === 'interlude' ? examinerLine(stateRef.current) : line);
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
    ibdpOralFeedback(feedbackRequest(stateRef.current, edition)).then(
      (feedback) => { if (!cancelled) dispatch({ type: 'feedback_ok', feedback }); },
      (err) => { if (!cancelled) { const e = mapIbdpError(err); dispatch({ type: 'feedback_failed', error: { kind: e.kind, message: e.message } }); } },
    );
    return () => { cancelled = true; };
  }, [s.phase, edition]);

  // ── Recording (one recorder for the presentation and the answers) ───────────────────────────
  const recording = useRecording(consentStatus === 'pending');
  const submit = useCallback((text: string) => {
    const t = text.trim();
    const cur = stateRef.current;
    if (cur.phase === 'presentation') {
      // An empty presentation is only accepted when the 4:00 cut forces it.
      if (!t && !cur.presentationCut) { setNote('We did not catch anything. Try again, or type your presentation.'); return; }
      setNote(null);
      setTyped('');
      setFailedBlob(null);
      dispatch({ type: 'presentation_submit', text: t, turnId: newIbdpId() });
      return;
    }
    // Past the hold limit the part ends whatever there is: an empty answer just releases it.
    if (!t && cur.hardStop) { dispatch({ type: 'answering', value: false }); return; }
    if (!t) { setNote('We did not catch anything. Try again, or type your answer.'); return; }
    setNote(null);
    setTyped('');
    setFailedBlob(null);
    dispatch({ type: 'candidate_submit', text: t, turnId: newIbdpId() });
  }, []);

  /** Whisper's reading of `blob`; `live` is the browser's own text, the fallback. A failure that is not a limit keeps the recording for a retry. */
  const readRecording = async (blob: Blob | null, live: string) => {
    setReading(true);
    try {
      let text = '';
      let failed = false;
      if (blob) {
        try {
          text = await ibdpTranscribe(blob);
        } catch (err) {
          const e = mapIbdpError(err);
          if (e.kind === 'daily_limit' || e.kind === 'sign_in' || e.kind === 'consent') setNote(e.message);
          else failed = true;
        }
      }
      if (blob && failed && !text && !live.trim() && !stateRef.current.hardStop) {
        setFailedBlob(blob);
        setNote('We couldn’t read your recording. Try again.');
        return;
      }
      submit(text || live);
    } finally {
      setReading(false);
    }
  };

  const toggleRecord = async () => {
    if (reading) return;
    if (!recording.isRecording) {
      setNote(null);
      setFailedBlob(null);
      recording.start();
      return;
    }
    setReading(true);
    let live = '';
    let blob: Blob | null = null;
    try {
      live = await recording.stop();
      blob = await recording.audioBlobPromise();
    } finally {
      setReading(false);
    }
    await readRecording(blob, live);
  };
  const retryRead = () => { const b = failedBlob; if (b) { setNote(null); void readRecording(b, ''); } };
  const continueWithout = () => {
    setFailedBlob(null);
    setNote(null);
    dispatch({ type: 'presentation_submit', text: '', turnId: newIbdpId() });
  };

  // 4:00 in Part 1: the recording stops by itself and what was said goes on (typed text too).
  const toggleRef = useRef(toggleRecord);
  toggleRef.current = toggleRecord;
  useEffect(() => {
    if (s.phase !== 'presentation' || !s.presentationCut || reading || failedBlob) return;
    if (recording.isRecording) void toggleRef.current();
    else submit(typed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires on the cut, and again once a held recording has stopped
  }, [s.phase, s.presentationCut, recording.isRecording, reading, failedBlob]);

  // The hold limit passed on an answer in progress: stop the recorder and send what there is (or nothing), and the part ends.
  useEffect(() => {
    if (s.phase !== 'candidate_turn' || !s.hardStop || reading) return;
    if (recording.isRecording) void toggleRef.current();
    else submit(typed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fires on the hard stop, and again once a held recording has stopped
  }, [s.phase, s.hardStop, recording.isRecording, reading]);

  // Leaving mid-recording or mid-speech stops both.
  useEffect(() => () => TTS.stop(), []);
  const recordingRef = useRef(recording);
  recordingRef.current = recording;
  useEffect(() => {
    if (s.phase === 'candidate_turn' || s.phase === 'presentation') return;
    if (recordingRef.current.isRecording) void recordingRef.current.stop();
  }, [s.phase]);

  const micUnavailable = typeof navigator !== 'undefined' && !navigator.mediaDevices?.getUserMedia;
  const showTyping = typing || micUnavailable || recording.sttError === 'not-allowed' || recording.sttError === 'service-not-allowed';

  // An answer in progress holds a part's forced end instead of dropping it.
  const speakingNow = s.phase === 'candidate_turn' || s.phase === 'presentation';
  const answering = speakingNow && (recording.isRecording || reading || typed.trim() !== '');
  useEffect(() => { dispatch({ type: 'answering', value: answering }); }, [answering]);

  useSpaceToRecord({
    enabled: speakingNow && !showTyping && !reading,
    isRecording: recording.isRecording,
    onStart: () => { void toggleRecord(); },
    onStop: () => { void toggleRecord(); },
  });

  const restart = () => { TTS.stop(); prepAcc.current = 0; dispatch({ type: 'reset' }); };
  const stimulus = s.material?.kind === 'stimulus' ? byId(s.material.id) : undefined;
  const extractMaterial = s.material?.kind === 'extract' ? s.material : null;
  const bounds = partBounds(level, s.part);
  const prepSec = prepSeconds(level);
  const noteLines = s.notes.split('\n').filter((l) => l.trim());

  const recorder = (testPrefix: string, startLabel: string, stopLabel: string, sendLabel: string, typeLabel: string) => (
    <SpeakingConsentGate>
      {!showTyping && (
        <div className="mt-3 flex flex-col items-center gap-3">
          <LevelBars active={recording.isRecording} source={recording.micLevel} centred />
          <Button size="lg" variant={recording.isRecording ? 'destructive' : 'primary'} loading={reading} onClick={toggleRecord} aria-label={recording.isRecording ? stopLabel : startLabel} data-testid={`${testPrefix}-record`}>
            {recording.isRecording ? <Square aria-hidden size={18} /> : <Mic aria-hidden size={18} />}
            {recording.isRecording ? stopLabel : startLabel}
          </Button>
        </div>
      )}
      {showTyping && (
        <form className="mt-3 flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); submit(typed); }}>
          <label className="text-body-s text-ink-muted" htmlFor={`${testPrefix}-typed`}>{typeLabel}</label>
          <textarea id={`${testPrefix}-typed`} lang="fr" rows={4} value={typed} onChange={(e) => setTyped(e.target.value)} className="rounded-control border border-hairline-strong bg-surface p-3 text-body-base text-ink" data-testid={`${testPrefix}-typed`} />
          <Button type="submit" disabled={!typed.trim()} data-testid={`${testPrefix}-send`}>{sendLabel}</Button>
        </form>
      )}
      {!micUnavailable && !recording.isRecording && (
        <div className="mt-3 flex justify-center">
          <Button size="sm" variant="quiet" onClick={() => setTyping((v) => !v)} data-testid="oral-type-toggle">{showTyping ? 'Use the microphone' : 'Type instead'}</Button>
        </div>
      )}
    </SpeakingConsentGate>
  );

  // ── Views ────────────────────────────────────────────────────────────────────────────────────
  return (
    <>
      <TopContextBar title={`IB oral (${level})`} subtitle="Individual oral simulator" showBack onBack={onTopBack} backLabel="IB hub" />
      <main data-testid="ib-oral">
        <PageShell maxWidth="md" gap={24}>
          {s.phase === 'setup' && hl && (
            <motion.section variants={enter} aria-label="Set up" className="flex flex-col gap-5" data-testid="oral-setup">
              <div className="surface rounded-card p-5">
                <h2 className="text-title text-ink">The individual oral at HL, in three parts</h2>
                <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-body-base text-ink-muted">
                  <li>Preparation, {prepSec / 60} minutes. You see two extracts, one from each of your two works. Choose one and make brief notes (at most {NOTES_MAX_LINES} bullet lines).</li>
                  <li>Part 1, your presentation of the extract: {partBounds('HL', 'part1').minSec / 60}–{partBounds('HL', 'part1').maxSec / 60} minutes. You may place the extract in the work, but spend most of the time on the events, ideas and messages in the extract itself. You speak alone and the examiner stops you at {partBounds('HL', 'part1').maxSec / 60}:00.</li>
                  <li>Part 2, follow-up on the extract: {partBounds('HL', 'part2').minSec / 60}–{partBounds('HL', 'part2').maxSec / 60} minutes with the AI examiner.</li>
                  <li>Part 3, general discussion starting from one of the course themes: {partBounds('HL', 'part3').minSec / 60}–{partBounds('HL', 'part3').maxSec / 60} minutes.</li>
                </ol>
                <p className="mt-3 text-body-s text-ink-muted">Your presentation has to be your own words, spoken: it may not be written out in full and read aloud. Your notes are for reference only and are not saved.</p>
                <p className="mt-3 text-body-s text-ink-subtle" data-testid="oral-honesty">
                  This is practice with an AI examiner, not the real oral. It works from transcripts of what you say and from the extract's text, so it cannot judge pronunciation or intonation. You get descriptions of how your French matched the IB criteria, never a mark or a predicted grade. Not affiliated with or endorsed by the International Baccalaureate.
                </p>
              </div>
              <ExtractLibraryPanel library={saved} demo={demo} onDemo={setDemo} />
              <div>
                <Button size="lg" onClick={begin} disabled={!ready} data-testid="oral-begin">Start preparation</Button>
                {!ready && <p className="mt-2 text-body-s text-ink-muted" data-testid="oral-need-library">To start, add two works and at least one extract from each, or try the demo works.</p>}
              </div>
            </motion.section>
          )}

          {s.phase === 'setup' && !hl && (
            <motion.section variants={enter} aria-label="Set up" className="flex flex-col gap-5" data-testid="oral-setup">
              <div className="surface rounded-card p-5">
                <h2 className="text-title text-ink">The individual oral, in three parts</h2>
                <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-body-base text-ink-muted">
                  <li>Preparation, {prepSec / 60} minutes. You see two images, each about a different theme. Choose one and make brief notes (at most {NOTES_MAX_LINES} bullet lines).</li>
                  <li>Part 1, your presentation: {partBounds('SL', 'part1').minSec / 60}–{partBounds('SL', 'part1').maxSec / 60} minutes. Describe the image, link it to its theme and to the French-speaking world, and give your opinion. You speak alone and the examiner stops you at {partBounds('SL', 'part1').maxSec / 60}:00.</li>
                  <li>Part 2, follow-up on that theme: {partBounds('SL', 'part2').minSec / 60}–{partBounds('SL', 'part2').maxSec / 60} minutes with the AI examiner.</li>
                  <li>Part 3, general discussion on another theme: {partBounds('SL', 'part3').minSec / 60}–{partBounds('SL', 'part3').maxSec / 60} minutes.</li>
                </ol>
                <p className="mt-3 text-body-s text-ink-muted">Your presentation has to be your own words, spoken: it may not be written out in full and read aloud. Your notes are for reference only and are not saved.</p>
                <p className="mt-3 text-body-s text-ink-subtle" data-testid="oral-honesty">
                  This is practice with an AI examiner, not the real oral. It works from transcripts of what you say, so it cannot judge pronunciation or intonation, and from our written description of the image, not the image itself. You get descriptions of how your French matched the IB criteria, never a mark or a predicted grade. Not affiliated with or endorsed by the International Baccalaureate.
                </p>
              </div>
              <Button size="lg" onClick={begin} data-testid="oral-begin">Start preparation</Button>
            </motion.section>
          )}

          {s.phase === 'prep' && s.options && (
            <motion.section variants={enter} aria-label="Preparation" className="flex flex-col gap-4" data-testid="oral-prep">
              <div className="flex items-center justify-between gap-3">
                <p className="text-label text-ink-muted" data-testid="oral-prep-timer">
                  <span className="sr-only">Preparation time left </span>{clock(Math.max(0, prepSec - s.prepElapsedSec))}
                  <span className="text-ink-subtle"> · {prepSec / 60} min</span>
                </p>
                <Button size="sm" disabled={!s.chosenId} onClick={() => {
                  if (hl) { const c = choices[s.chosenId ?? '']; if (c) startExtract(c); return; }
                  const c = byId(s.chosenId);
                  if (c) startPresentation(c);
                }} data-testid="oral-start-early">Start now</Button>
              </div>
              <p className="text-body-base text-ink-muted">{hl ? 'Choose one extract. They come from your two works, one from each.' : 'Choose one image. Each is labelled with the theme it relates to.'}</p>
              {demo && hl && <p className="text-body-s text-ink-subtle" data-testid="oral-demo-note">These are public-domain demo extracts, not your set works.</p>}
              <div className="flex flex-col gap-4">
                {s.options.map((id) => {
                  const st = hl ? null : byId(id);
                  const ex = hl ? choices[id] : null;
                  if (!st && !ex) return null;
                  const chosen = s.chosenId === id;
                  return (
                    <div key={id} className={`surface rounded-card border p-4 ${chosen ? 'border-action' : 'border-transparent'}`}>
                      {st && <StimulusFigure stimulus={st} />}
                      {ex && <ExtractCard testId={`extract-${id}`} title={ex.title} author={ex.author} label={ex.label} text={ex.text} />}
                      <Button className="mt-3" variant={chosen ? 'primary' : 'secondary'} aria-pressed={chosen} onClick={() => dispatch({ type: 'choose', stimulusId: id })} data-testid={`oral-choose-${id}`}>
                        {chosen ? 'Chosen' : hl ? 'Choose this extract' : 'Choose this image'}
                      </Button>
                    </div>
                  );
                })}
              </div>
              <div className="surface rounded-card p-5">
                <label htmlFor="oral-notes" className="text-title text-ink">Your notes</label>
                <p className="mt-1 text-body-s text-ink-muted">Brief bullet points, one per line, at most {NOTES_MAX_LINES}. They stay on this screen, are not saved, and are for reference only: do not read them out.</p>
                <textarea id="oral-notes" lang="fr" rows={8} value={s.notes} onChange={(e) => dispatch({ type: 'notes', text: e.target.value })} className="mt-3 w-full rounded-control border border-hairline-strong bg-surface p-3 text-body-base text-ink" data-testid="oral-notes" />
                <p className="mt-1 text-body-s text-ink-subtle" data-testid="oral-notes-count">{s.notes.split('\n').length} / {NOTES_MAX_LINES} lines</p>
              </div>
            </motion.section>
          )}

          {running && (
            <motion.section variants={enter} aria-label={PART_LABEL[s.part]} className="flex flex-col gap-4" data-testid="oral-running">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-label text-ink" data-testid="oral-part">{PART_LABEL[s.part]}</p>
                  <p className="text-label text-ink-muted" data-testid="oral-timer">
                    <span className="sr-only">Time in this part </span>{clock(s.elapsedSec)}
                    <span className="text-ink-subtle">
                      {s.part === 'part1' ? ` · aim for ${clock(bounds.minSec)}, stops at ${clock(bounds.maxSec)}` : ` · ${bounds.minSec / 60}–${bounds.maxSec / 60} min`}
                    </span>
                  </p>
                </div>
                {isInDiscussion(s.phase) && <Button size="sm" variant="secondary" onClick={() => dispatch({ type: 'end_now' })} data-testid="oral-end">End the oral</Button>}
              </div>

              {stimulus && (
                <div className="surface rounded-card p-4">
                  <StimulusFigure stimulus={stimulus} compact={s.part !== 'part1'} />
                </div>
              )}
              {extractMaterial && s.part !== 'part3' && (
                <div className="surface rounded-card p-4" data-testid="oral-extract-ref">
                  <p className="mb-2 text-label text-ink-muted">Your extract (reference)</p>
                  <ExtractCard testId="oral-extract" title={extractMaterial.work_title} author={extractMaterial.author} text={extractMaterial.text} compact={s.part !== 'part1'} />
                </div>
              )}

              {s.phase === 'presentation' && (
                <>
                  <div className="surface rounded-card p-5" data-testid="oral-presenting">
                    <p className="text-label text-ink-muted">Your presentation</p>
                    <p className="mt-1 text-body-base text-ink">{hl
                      ? 'Present the extract: its events, ideas and messages. You may place it in the work, but stay mostly on the extract itself. Speak without stopping; the examiner will thank you at '
                      : 'Describe the image, link it to the theme and to the French-speaking world, and say what you think. Speak without stopping; the examiner will thank you at '}{clock(bounds.maxSec)}.</p>
                    {recorder('oral', 'Record your presentation', 'Finish presentation', 'Send presentation', 'Type your presentation in French')}
                    {note && <p role="status" className="mt-3 text-body-s text-ink-muted">{note}</p>}
                    {failedBlob && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <Button size="sm" onClick={retryRead} loading={reading} data-testid="oral-retry-transcribe">Try again</Button>
                        {s.phase === 'presentation' && <Button size="sm" variant="secondary" onClick={continueWithout} data-testid="oral-continue-without">Continue without it</Button>}
                      </div>
                    )}
                  </div>
                  {noteLines.length > 0 && (
                    <div className="surface-recessed rounded-card p-4" data-testid="oral-notes-ref">
                      <p className="text-label text-ink-muted">Your notes (reference only)</p>
                      <ul className="mt-1 list-disc pl-5 text-body-base text-ink">{noteLines.map((l, i) => <li key={i} lang="fr">{l}</li>)}</ul>
                    </div>
                  )}
                </>
              )}

              {s.phase !== 'presentation' && (
                <div className="surface rounded-card p-5">
                  <p className="text-label text-ink-muted">Examiner</p>
                  <p lang="fr" role="status" aria-live="polite" className="mt-1 text-title text-ink" data-testid="oral-examiner-line">{line}</p>
                  {speaks && (
                    <div className="mt-3 flex items-center gap-2">
                      {voiceOk && <Volume2 aria-hidden size={16} className="text-ink-muted" />}
                      <Button size="sm" variant="quiet" onClick={() => dispatch({ type: 'examiner_done' })}>Skip the voice</Button>
                    </div>
                  )}
                </div>
              )}

              {s.phase === 'candidate_turn' && (
                <div className="surface rounded-card p-5" data-testid="oral-candidate">
                  <p className="text-label text-ink-muted">Your turn</p>
                  {recorder('oral', 'Record your answer', 'Stop and send', 'Send answer', 'Type your answer in French')}
                  {note && <p role="status" className="mt-3 text-body-s text-ink-muted">{note}</p>}
                  {failedBlob && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      <Button size="sm" onClick={retryRead} loading={reading} data-testid="oral-retry-transcribe">Try again</Button>
                    </div>
                  )}
                </div>
              )}

              {s.phase === 'waiting' && <p role="status" className="text-body-base text-ink-muted" data-testid="oral-waiting">The examiner is thinking…</p>}

              {s.history.some((l) => l.speaker === 'candidate') && (
                <section aria-label="Your answers so far" className="flex flex-col gap-2" data-testid="oral-transcript">
                  {s.history.filter((l) => l.speaker === 'candidate').map((l, i) => (
                    <p key={i} lang="fr" className="rounded-control surface-recessed p-3 text-body-base text-ink"><span className="sr-only">You said: </span>{l.text}</p>
                  ))}
                </section>
              )}
            </motion.section>
          )}

          {s.phase === 'feedback_loading' && (
            <p role="status" className="surface rounded-card p-5 text-body-base text-ink-muted" data-testid="oral-loading">
              {candidateTurnCount(s) === 0 && !s.presentation ? 'Wrapping up…' : 'The examiner is reading back over your oral…'}
            </p>
          )}

          {s.phase === 'error' && s.error && (
            <div role="alert" className="surface rounded-card p-5" data-testid="oral-error">
              <p className="text-body-base text-ink">{s.error.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {isRetryableIbdpError(s.error.kind) && <Button onClick={() => dispatch({ type: 'retry' })}>Try again</Button>}
                {s.error.retry === 'turn' && isLimitIbdpError(s.error.kind) && (s.presentation.trim() !== '' || candidateTurnCount(s) >= 2) && (
                  <Button onClick={() => dispatch({ type: 'feedback_so_far' })} data-testid="oral-feedback-so-far">Get feedback on what you said</Button>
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
              <FeedbackView level={level} feedback={s.feedback} full />
              <div className="flex gap-2">
                <Button onClick={restart} data-testid="oral-again">Another oral</Button>
                <Button variant="secondary" onClick={() => navigate('/ib')}>Back to IB hub</Button>
              </div>
            </>
          )}
        </PageShell>
      </main>
      <Modal
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="Leave this oral?"
        footer={
          <>
            <Button variant="primary" onClick={() => setLeaveOpen(false)}>Keep going</Button>
            <Button variant="quiet" onClick={leave} data-testid="oral-leave">Leave</Button>
          </>
        }
      >
        <p className="text-[15px] leading-snug text-ink-muted">If you leave now, this oral and your notes are not saved and you get no feedback. Once a part of the oral has begun, “End the oral” gives you feedback on what you have said.</p>
      </Modal>
    </>
  );
}
