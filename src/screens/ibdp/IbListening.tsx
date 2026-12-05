/**
 * IB DP French B — Paper 2 listening practice (`/ib/listening`, ibdp §6, ADR 0019).
 * Pick one of the level's original sets (three texts, three themes) and a mode: Exam timing (reading time before each
 * text, play 1, a pause, play 2, then the next text; no pause or replay; answers open throughout) or Practice (play,
 * pause and replay freely). Then check: per item ✓/✗, the model answer and the reason, the transcript, and a total on
 * THIS APP's answer key — never an IB mark, grade, band or prediction. Every number of the exam's conduct comes from
 * `ASSESSMENT[level].paper2`. Nothing is saved (no XP, `Session`, mastery or sync): a sitting lives in memory.
 */
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { TopContextBar } from '../../components/TopContextBar';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { enter } from '../../components/motion/variants';
import { useApp } from '../../context/AppContext';
import { THEMES, type Level } from '../../domain/ibdp';
import { listeningSetsFor } from '../../data/ibdp/listeningSets';
import type { ListeningSet, ListeningText } from '../../data/ibdp/listeningTypes';
import { useBackHandler } from '../../lib/useBackHandler';
import { pausePlayback, playbackStatusFor, resumePlayback, subscribePlayback } from '../../services/audio/playbackControl';
import { primeRecordedAudio } from '../../services/tts/recordedVoice';
import { ibdpReadiness, isIbLearner, isSessionPast } from '../../features/ibdp/profile';
import { FIRST_PHASE, clock, examPlan, nextPhase, type ExamPhase } from '../../features/ibdp/paper2/flow';
import { ItemView } from '../../features/ibdp/paper2/ItemView';
import { IB_NOT_AFFILIATED, ListeningResults } from '../../features/ibdp/paper2/ListeningResults';
import { LISTENING_PLAYBACK_ID, NO_FRENCH_VOICE_NOTE, REGIONAL_VOICES_MISSING_NOTE, playListeningText, stopListening } from '../../features/ibdp/paper2/player';
import { checkSetAnswers, type Answers, type ItemAnswer, type SetOutcome } from '../../features/ibdp/paper2/session';

const themeFr = (id: string) => THEMES.find((t) => t.id === id)?.french.name ?? id;

export function IbListening() {
  const { state: app } = useApp();
  const profile = app.ibdpProfile;
  const edition = useMemo(() => {
    if (!profile || isSessionPast(profile.session, new Date())) return null;
    const r = ibdpReadiness(profile);
    return r.status === 'ready' ? r.edition : null;
  }, [profile]);
  if (!profile || !edition || !isIbLearner(app)) return <Navigate to="/ib" replace />;
  return <Studio level={profile.level} />;
}

type Mode = 'exam' | 'practice';
type Stage = 'pick' | 'run' | 'results';

function usePlaybackStatus() {
  return useSyncExternalStore(subscribePlayback, () => playbackStatusFor(LISTENING_PLAYBACK_ID), () => 'idle' as const);
}

function Picker({ level, onStart }: { level: Level; onStart: (set: ListeningSet, mode: Mode) => void }) {
  const sets = useMemo(() => listeningSetsFor(level), [level]);
  const plan = examPlan(level);
  const [setId, setSetId] = useState<string>(sets[0]?.id ?? '');
  const [mode, setMode] = useState<Mode>('exam');
  const chosen = sets.find((s) => s.id === setId);
  return (
    <motion.section variants={enter} aria-label="Choose a set" className="flex flex-col gap-4" data-testid="listening-pick">
      <div className="surface rounded-card p-5">
        <p className="text-body-base text-ink-muted">
          Paper 2 listening: {plan.textCount} recordings, {plan.sectionMarks} marks, {plan.sectionMinutes} minutes in the exam. Every text and question here was
          written for this app, in the same kinds of format the exam uses, with some voices from outside France. It is practice: it is not an IB paper.
        </p>
      </div>
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-label text-ink-muted">Choose a set</legend>
        {sets.map((s, i) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={setId === s.id}
            onClick={() => setSetId(s.id)}
            className={`flex min-h-11 flex-col items-start rounded-card border p-4 text-left transition-colors duration-state ease-smooth ${setId === s.id ? 'border-action bg-track' : 'border-hairline-strong hover:bg-track'}`}
            data-testid={`listening-set-${s.id}`}
          >
            <span className="text-title text-ink">Set {i + 1}</span>
            <span lang="fr" className="mt-1 text-body-s text-ink-muted">{s.texts.map((t) => themeFr(t.themeId)).join(' · ')}</span>
          </button>
        ))}
      </fieldset>
      <fieldset className="surface rounded-card p-5">
        <legend className="px-1 text-label text-ink-muted">Mode</legend>
        <div className="mt-2 flex flex-col gap-2" role="radiogroup" aria-label="Mode">
          {([
            ['exam', 'Exam timing', `${plan.readingSec / 60} minutes to read the questions before each text, then it plays, a ${plan.pauseSec / 60}-minute pause, and it plays again. No pause or replay. You can start a text early. The ${plan.sectionMinutes}-minute section length is shown, not enforced.`],
            ['practice', 'Practice', 'Play, pause and replay each text as often as you like, with no timing.'],
          ] as const).map(([id, label, blurb]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={mode === id}
              onClick={() => setMode(id)}
              className={`flex min-h-11 flex-col items-start rounded-control border px-3 py-2 text-left transition-colors duration-state ease-smooth ${mode === id ? 'border-action bg-track' : 'border-hairline-strong hover:bg-track'}`}
              data-testid={`listening-mode-${id}`}
            >
              <span className="text-body-base font-semibold text-ink">{label}</span>
              <span className="text-body-s text-ink-muted">{blurb}</span>
            </button>
          ))}
        </div>
      </fieldset>
      <p className="text-body-s text-ink-muted">Nothing from a sitting is saved: when you leave, your answers are gone. Turn your sound on.</p>
      <div>
        <Button size="lg" disabled={!chosen} onClick={() => chosen && onStart(chosen, mode)} data-testid="listening-start">Start</Button>
      </div>
    </motion.section>
  );
}

function TextBlock({ text, index, answers, setAnswer, notes, setNotes, status, children }: {
  text: ListeningText;
  index: number;
  answers: Answers;
  setAnswer: (id: string, v: ItemAnswer) => void;
  notes: string;
  setNotes: (v: string) => void;
  status?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="surface rounded-card p-5" aria-label={`Text ${index + 1}`} data-testid={`listening-text-${index}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-label text-ink-muted"><span lang="fr">Texte {index + 1}</span> · <span lang="fr">{themeFr(text.themeId)}</span></p>
        {status && <p className="text-label text-ink-muted" data-testid={`listening-text-status-${index}`}>{status}</p>}
      </div>
      <p lang="fr" className="mt-2 text-body-base text-ink">{text.intro}</p>
      {children}
      <div className="mt-4 flex flex-col gap-5">
        {text.items.map((item, i) => (
          <ItemView key={item.id} item={item} text={text} number={i + 1} value={answers[item.id]} onChange={(v) => setAnswer(item.id, v)} />
        ))}
      </div>
      <label className="mt-5 block text-label text-ink-muted" htmlFor={`notes-${text.id}`}>Notes (for you: not marked, not saved)</label>
      <textarea
        id={`notes-${text.id}`}
        lang="fr"
        spellCheck={false}
        rows={3}
        className="mt-1 w-full rounded-control border border-hairline-strong bg-surface p-3 text-body-base text-ink"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        data-testid={`notes-${index}`}
      />
    </section>
  );
}

function Studio({ level }: { level: Level }) {
  const navigate = useNavigate();
  const plan = useMemo(() => examPlan(level), [level]);
  const [stage, setStage] = useState<Stage>('pick');
  const [set, setSet] = useState<ListeningSet | null>(null);
  const [mode, setMode] = useState<Mode>('exam');
  const [answers, setAnswers] = useState<Answers>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [outcome, setOutcome] = useState<SetOutcome | null>(null);
  const [fallbackNote, setFallbackNote] = useState(false);
  // The text could not be heard at all (no French device voice) / the audio was stopped from outside: the sitting waits for the learner.
  const [silent, setSilent] = useState(false);
  const [held, setHeld] = useState<null | 'silent' | 'stopped'>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [phase, setPhase] = useState<ExamPhase>(FIRST_PHASE);
  const [remaining, setRemaining] = useState(plan.readingSec);
  const [practiceText, setPracticeText] = useState<number | null>(null);
  const playback = usePlaybackStatus();

  const running = stage === 'run';
  const advance = useCallback(() => setPhase((p) => nextPhase(p, plan)), [plan]);
  const setAnswer = useCallback((id: string, v: ItemAnswer) => setAnswers((a) => ({ ...a, [id]: v })), []);

  // Nothing keeps playing once the screen goes.
  useEffect(() => () => stopListening(), []);

  useBackHandler(() => {
    if (!running) return false;
    setLeaveOpen(true);
    return true;
  }, running);
  const leave = () => { setLeaveOpen(false); stopListening(); navigate('/ib'); };
  const onTopBack = () => (running ? setLeaveOpen(true) : navigate('/ib'));

  const begin = (s: ListeningSet, m: Mode) => {
    primeRecordedAudio(); // inside the tap, so iOS lets the recordings play
    setSet(s);
    setMode(m);
    setAnswers({});
    setNotes({});
    setOutcome(null);
    setFallbackNote(false);
    setSilent(false);
    setHeld(null);
    setPhase(FIRST_PHASE);
    setRemaining(plan.readingSec);
    setPracticeText(null);
    setStage('run');
  };

  const finish = () => {
    if (!set) return;
    stopListening();
    setFinishOpen(false);
    setOutcome(checkSetAnswers(set.texts, answers));
    setStage('results');
  };

  // Exam timing: a reading or pause countdown (from a deadline, so a slow tick never drifts).
  const phaseKey = phase.kind === 'done' ? 'done' : `${phase.kind}-${phase.text}-${'play' in phase ? phase.play : 0}`;
  useEffect(() => {
    if (!running || mode !== 'exam' || (phase.kind !== 'reading' && phase.kind !== 'pause')) return;
    const seconds = phase.kind === 'reading' ? plan.readingSec : plan.pauseSec;
    const deadline = Date.now() + seconds * 1000;
    setRemaining(seconds);
    const id = setInterval(() => {
      const left = Math.ceil((deadline - Date.now()) / 1000);
      if (left <= 0) {
        clearInterval(id);
        advance();
      } else setRemaining(left);
    }, 250);
    return () => clearInterval(id);
    // phaseKey stands for the phase object
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode, phaseKey, plan, advance]);

  // Exam timing: a listen phase plays its text, then moves on.
  useEffect(() => {
    if (!running || mode !== 'exam' || !set || phase.kind !== 'listen') return;
    let cancelled = false;
    setHeld(null);
    void playListeningText(set.texts[phase.text], { onFallback: () => setFallbackNote(true), onSilent: () => setSilent(true) }).then((r) => {
      if (cancelled) return;
      if (r === 'completed') advance();
      else setHeld(r); // never moves on by itself: a silent or stopped play waits for "Continue"
    });
    return () => {
      cancelled = true;
      stopListening();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode, set, phaseKey, advance]);

  const playPractice = (i: number) => {
    if (!set) return;
    setPracticeText(i);
    void playListeningText(set.texts[i], { onFallback: () => setFallbackNote(true), onSilent: () => setSilent(true) });
  };

  const statusFor = (i: number): string | undefined => {
    if (mode !== 'exam') return undefined;
    if (phase.kind === 'done') return 'Listened';
    if (i < phase.text) return 'Listened';
    if (i > phase.text) return 'Coming up';
    return phase.kind === 'reading' ? 'Reading time' : phase.kind === 'listen' ? `Listening (play ${phase.play} of ${plan.playsPerText})` : 'Pause before the repeat';
  };

  const banner = (() => {
    if (mode !== 'exam') return null;
    // The live region holds only the phase (announced when it changes); the ticking clock is outside it.
    const box = 'rounded-control border border-hairline-strong bg-track p-3';
    const clockLine = (label: string) => (
      <p className="mt-1 text-body-base text-ink">{label} <span className="font-numeral" role="timer" aria-live="off" data-testid="exam-countdown">{clock(remaining)}</span></p>
    );
    if (phase.kind === 'reading') {
      return (
        <div className={box} data-testid="exam-reading">
          <p role="status" className="text-body-base text-ink">Text {phase.text + 1} of {plan.textCount}: read the questions.</p>
          {clockLine('The recording starts in')}
          <Button size="sm" variant="secondary" className="mt-2" onClick={advance} data-testid="exam-start-now">Start now</Button>
        </div>
      );
    }
    if (phase.kind === 'listen') {
      return (
        <div className={box} data-testid="exam-listening">
          <p role="status" className="text-body-base text-ink">Text {phase.text + 1} of {plan.textCount}: listen. Play {phase.play} of {plan.playsPerText}.</p>
          {held && (
            <div className="mt-2" data-testid="exam-held">
              <p className="text-body-s text-ink">{held === 'silent' ? 'This text could not be played, so the sitting is waiting for you.' : 'The audio was stopped, so the sitting is waiting for you.'}</p>
              <Button size="sm" variant="secondary" className="mt-2" onClick={() => { setHeld(null); advance(); }} data-testid="exam-continue">Continue</Button>
            </div>
          )}
        </div>
      );
    }
    if (phase.kind === 'pause') {
      return (
        <div className={box} data-testid="exam-pause">
          <p role="status" className="text-body-base text-ink">Text {phase.text + 1}: pause before the recording plays again. You can keep answering.</p>
          {clockLine('It plays again in')}
        </div>
      );
    }
    return (
      <div className={box} role="status" data-testid="exam-done">
        <p className="text-body-base text-ink">All {plan.textCount} texts have been played twice. Finish your answers, then check them.</p>
      </div>
    );
  })();

  return (
    <>
      <TopContextBar title={`IB listening (${level})`} subtitle="Paper 2 listening practice" showBack onBack={onTopBack} backLabel="IB hub" />
      <main data-testid="ib-listening">
        <PageShell maxWidth="md" gap={24}>
          {stage === 'pick' && <Picker level={level} onStart={begin} />}

          {stage === 'run' && set && (
            <motion.div variants={enter} className="flex flex-col gap-4" data-testid="listening-run">
              {silent && (
                <p role="status" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="listening-silent-note">{NO_FRENCH_VOICE_NOTE}</p>
              )}
              {fallbackNote && !silent && (
                <p role="status" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="listening-fallback-note">{REGIONAL_VOICES_MISSING_NOTE}</p>
              )}
              {banner}
              {set.texts.map((t, i) => (
                <TextBlock
                  key={t.id}
                  text={t}
                  index={i}
                  answers={answers}
                  setAnswer={setAnswer}
                  notes={notes[t.id] ?? ''}
                  setNotes={(v) => setNotes((n) => ({ ...n, [t.id]: v }))}
                  status={statusFor(i)}
                >
                  {mode === 'practice' && (
                    <div className="mt-3 flex flex-wrap items-center gap-2" data-testid={`practice-controls-${i}`}>
                      {practiceText === i && playback !== 'idle' ? (
                        <>
                          <Button size="sm" variant="secondary" onClick={() => (playback === 'playing' ? pausePlayback() : resumePlayback())} data-testid={`practice-toggle-${i}`}>
                            {playback === 'playing' ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                            {playback === 'playing' ? 'Pause' : 'Resume'}
                          </Button>
                          <Button size="sm" variant="quiet" onClick={() => playPractice(i)} data-testid={`practice-replay-${i}`}><RotateCcw size={16} aria-hidden="true" />From the start</Button>
                        </>
                      ) : (
                        <Button size="sm" variant="secondary" onClick={() => playPractice(i)} data-testid={`practice-play-${i}`}><Play size={16} aria-hidden="true" />Play text {i + 1}</Button>
                      )}
                    </div>
                  )}
                </TextBlock>
              ))}
              <div className="flex flex-wrap gap-2">
                <Button size="lg" onClick={() => (mode === 'exam' && phase.kind !== 'done' ? setFinishOpen(true) : finish())} data-testid="listening-check">Check my answers</Button>
              </div>
            </motion.div>
          )}

          {stage === 'results' && outcome && (
            <motion.div variants={enter} className="flex flex-col gap-4">
              <ListeningResults outcome={outcome} />
              <p className="text-body-s text-ink-muted" data-testid="listening-not-saved">Nothing from this sitting is saved.</p>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => { setStage('pick'); setSet(null); setOutcome(null); }} data-testid="listening-again">Try another set</Button>
                <Button variant="secondary" onClick={() => navigate('/ib')} data-testid="listening-hub">Back to IB hub</Button>
              </div>
            </motion.div>
          )}

          <p className="text-body-s text-ink-subtle" data-testid="listening-disclaimer">{IB_NOT_AFFILIATED}</p>
        </PageShell>
      </main>

      <Modal
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="Leave this sitting?"
        footer={(
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setLeaveOpen(false)} data-testid="listening-stay">Stay</Button>
            <Button onClick={leave} data-testid="listening-leave">Leave</Button>
          </div>
        )}
      >
        <p className="text-body-base text-ink-muted">Nothing from this sitting is saved, so your answers will be lost.</p>
      </Modal>
      <Modal
        open={finishOpen}
        onClose={() => setFinishOpen(false)}
        title="Check now?"
        footer={(
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setFinishOpen(false)} data-testid="listening-keep-going">Keep going</Button>
            <Button onClick={finish} data-testid="listening-check-now">Check now</Button>
          </div>
        )}
      >
        <p className="text-body-base text-ink-muted">The recordings have not all been played yet. Checking now stops the audio and shows your results.</p>
      </Modal>
    </>
  );
}
