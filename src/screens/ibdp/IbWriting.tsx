/**
 * IB DP French B — the Paper 1 writing studio (`/ib/writing`, ibdp §5, ADR 0019/0020 + 2026-12-05 amendment).
 * Pick: three tasks from three different themes, choose one, then one of its three text types (each with the app's own
 * conventions card, labelled as not from the IB guide). Write: a countdown from the level's Paper 1 duration (it never
 * locks or deletes the text), a live word count beside the guide's range (shown, never a deduction), a plain textarea
 * (no spell-check: the exam allows no dictionary or aids). The draft is autosaved to the per-account `paper1DraftStore`
 * (not AppState; kept out of startup). Submit → `/api/ibdp/writing/feedback` → task fit, then descriptors, never a mark.
 *
 * No XP, no `Session`, no mastery, no sync.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PageShell } from '../../components/layout/PageShell';
import { useHideDock } from '../../components/layout/shellChrome';
import { TopContextBar } from '../../components/TopContextBar';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { enter } from '../../components/motion/variants';
import { useApp } from '../../context/AppContext';
import { ASSESSMENT, THEMES, type Level, type ThemeId } from '../../domain/ibdp';
import { PAPER1_CONTENT_NOTE, type Paper1Task } from '../../data/ibdp/paper1Tasks';
import { TEXT_TYPE_CARD_LABEL, textTypeCardById, type TextTypeId } from '../../data/ibdp/textTypeConventions';
import { useBackHandler } from '../../lib/useBackHandler';
import { wordCount } from '../../features/ibdp/extracts';
import {
  ibdpPaper1Feedback, isRetryableIbdpError, mapIbdpError, newIbdpId,
  type Paper1FeedbackRequest, type Paper1FeedbackResponse,
} from '../../features/ibdp/ibdpApi';
import {
  PAPER1_MAX_CHARS, PAPER1_MAX_ELAPSED_SEC, discardPaper1Draft, loadPaper1Draft, paper1DraftRaw, paper1DraftUnreadable, savePaper1Draft, usePaper1Draft,
} from '../../features/ibdp/paper1DraftStore';
import { Paper1FeedbackView } from '../../features/ibdp/paper1/Paper1FeedbackView';
import { clockFace, pickThreeTasks, taskById } from '../../features/ibdp/paper1/pick';
import { isIbLearner, ibdpReadiness, isSessionPast } from '../../features/ibdp/profile';

const themeFr = (id: ThemeId) => THEMES.find((t) => t.id === id)?.french.name ?? id;
const AUTOSAVE_MS = 600;

export function IbWriting() {
  const { state: app } = useApp();
  const profile = app.ibdpProfile;
  const edition = useMemo(() => {
    if (!profile || isSessionPast(profile.session, new Date())) return null;
    const r = ibdpReadiness(profile);
    return r.status === 'ready' ? r.edition : null;
  }, [profile]);
  if (!profile || !edition || !isIbLearner(app)) return <Navigate to="/ib" replace />;
  return <Studio edition={edition} level={profile.level} />;
}

/** One text type's conventions: the app's own guidance, labelled as such. */
function ConventionsCard({ id, testId = 'text-type-card' }: { id: TextTypeId; testId?: string }) {
  const card = textTypeCardById(id);
  return (
    <div className="rounded-control surface-recessed p-3" data-testid={testId}>
      <p className="text-label text-ink-muted" data-testid="text-type-card-label">{TEXT_TYPE_CARD_LABEL}</p>
      <p lang="fr" className="mt-1 text-body-base font-semibold text-ink">{card.fr}</p>
      <ul className="mt-2 flex flex-col gap-2">
        {card.points.map((p) => (
          <li key={p.fr}>
            <span lang="fr" className="text-body-base text-ink">{p.fr}</span>
            <span className="block text-body-s text-ink-muted">{p.en}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TaskPrompt({ task, typeId }: { task: Paper1Task; typeId: TextTypeId }) {
  return (
    <section aria-label="Your task" className="surface rounded-card p-5" data-testid="paper1-task">
      <p className="text-label text-ink-muted" lang="fr">{themeFr(task.themeId)}</p>
      <p lang="fr" className="mt-2 text-body-base text-ink" data-testid="paper1-task-prompt">{task.fr}</p>
      <p className="mt-3 text-body-s text-ink-muted">Text type you chose: <span lang="fr" className="font-semibold text-ink" data-testid="paper1-chosen-type">{textTypeCardById(typeId).fr}</span></p>
    </section>
  );
}

function Picker({ level, unreadable, stale, onDiscardUnreadable, onStart }: {
  level: Level; unreadable: boolean; stale: boolean; onDiscardUnreadable: () => void; onStart: (task: Paper1Task, typeId: TextTypeId) => void;
}) {
  const [tasks, setTasks] = useState(() => pickThreeTasks(level));
  const [chosen, setChosen] = useState<Paper1Task | null>(null);
  const [typeId, setTypeId] = useState<TextTypeId | null>(null);
  const spec = ASSESSMENT[level].paper1;

  return (
    <motion.section variants={enter} aria-label="Choose a task" className="flex flex-col gap-4" data-testid="paper1-pick">
      {unreadable && (
        <div role="status" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="paper1-unreadable">
          <p>A saved draft on this device could not be read, so new writing cannot be saved over it. You can still write, but it will not be kept.</p>
          <Button size="sm" variant="secondary" className="mt-2" onClick={onDiscardUnreadable} data-testid="paper1-discard-unreadable">Discard the unreadable draft</Button>
        </div>
      )}
      {stale && (
        <div role="status" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="paper1-stale">
          A saved draft for a different level, or for a task that is no longer offered, is on this device. It cannot be continued here, and starting a task will replace it.
        </div>
      )}
      <div className="surface rounded-card p-5">
        <p className="text-body-base text-ink-muted">
          Paper 1 is written in {spec.durationMinutes} minutes, with no dictionary. Choose one of three tasks, then the text type you will write. {PAPER1_CONTENT_NOTE}
        </p>
      </div>

      {!chosen && (
        <>
          <ul className="flex flex-col gap-3">
            {tasks.map((t) => (
              <li key={t.id} className="surface rounded-card p-5" data-testid={`paper1-option-${t.id}`}>
                <p className="text-label text-ink-muted" lang="fr" data-testid="paper1-option-theme">{themeFr(t.themeId)}</p>
                <p lang="fr" className="mt-2 text-body-base text-ink">{t.fr}</p>
                <Button className="mt-3" variant="secondary" onClick={() => { setChosen(t); setTypeId(null); }} data-testid={`paper1-choose-${t.id}`}>Choose this task</Button>
              </li>
            ))}
          </ul>
          <div className="flex justify-center">
            <Button size="sm" variant="quiet" onClick={() => setTasks(pickThreeTasks(level))} data-testid="paper1-reroll">Show different tasks</Button>
          </div>
        </>
      )}

      {chosen && (
        <>
          <section aria-label="Your task" className="surface rounded-card p-5">
            <p className="text-label text-ink-muted" lang="fr">{themeFr(chosen.themeId)}</p>
            <p lang="fr" className="mt-2 text-body-base text-ink">{chosen.fr}</p>
          </section>
          <fieldset className="surface rounded-card p-5">
            <legend className="px-1 text-label text-ink-muted">Choose your text type</legend>
            <div className="mt-2 flex flex-col gap-2" role="radiogroup" aria-label="Text type">
              {chosen.textTypes.map((id) => {
                const card = textTypeCardById(id);
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={typeId === id}
                    onClick={() => setTypeId(id)}
                    className={`flex min-h-11 flex-col items-start rounded-control border px-3 py-2 text-left transition-colors duration-state ease-smooth ${typeId === id ? 'border-action bg-track' : 'border-hairline-strong hover:bg-track'}`}
                    data-testid={`paper1-type-${id}`}
                  >
                    <span className="text-body-base font-semibold text-ink" lang="fr">{card.fr}</span>
                    <span className="text-body-s text-ink-muted">{card.en}</span>
                  </button>
                );
              })}
            </div>
            {typeId && <div className="mt-4"><ConventionsCard id={typeId} /></div>}
          </fieldset>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" disabled={!typeId} onClick={() => typeId && onStart(chosen, typeId)} data-testid="paper1-start">Start writing</Button>
            <Button variant="secondary" onClick={() => { setChosen(null); setTypeId(null); }} data-testid="paper1-change-task">Choose a different task</Button>
          </div>
        </>
      )}
    </motion.section>
  );
}

type Phase = 'pick' | 'write' | 'loading' | 'feedback' | 'error';
interface Current { task: Paper1Task; typeId: TextTypeId }

function Studio({ edition, level }: { edition: 'LB2020'; level: Level }) {
  const navigate = useNavigate();
  const stored = usePaper1Draft(); // re-renders on a change in another tab
  const unreadable = paper1DraftUnreadable();

  // A saved draft the bank still knows resumes straight into writing.
  const [initial] = useState(() => {
    const d = loadPaper1Draft();
    const task = d && d.level === level ? taskById(level, d.taskId) : undefined;
    const typeOk = d && task ? (task.textTypes as readonly string[]).includes(d.textTypeId) : false;
    return d && task && typeOk ? { d, task } : null;
  });
  const [phase, setPhase] = useState<Phase>(initial ? 'write' : 'pick');
  const [current, setCurrent] = useState<Current | null>(initial ? { task: initial.task, typeId: initial.d.textTypeId as TextTypeId } : null);
  const [text, setText] = useState(initial?.d.text ?? '');
  const [elapsed, setElapsed] = useState(initial?.d.elapsedSec ?? 0);
  const [saveFailed, setSaveFailed] = useState(false);
  const [feedback, setFeedback] = useState<Paper1FeedbackResponse | null>(null);
  const [error, setError] = useState<{ kind: ReturnType<typeof mapIbdpError>['kind']; message: string } | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [pickKey, setPickKey] = useState(0);
  const [conflict, setConflict] = useState(false);
  const [pending, setPending] = useState<Current | null>(null);

  const spec = ASSESSMENT[level].paper1;
  const limitSec = spec.durationMinutes * 60;
  const writing = phase === 'write';
  const busy = phase === 'write' || phase === 'loading';
  useHideDock(writing);

  const acc = useRef((initial?.d.elapsedSec ?? 0) * 1000);
  const latest = useRef({ text, elapsed, current });
  latest.current = { text, elapsed, current };
  const requestId = useRef<string | null>(null);

  // What this tab last read or wrote: a save is only made over exactly that, so another tab's newer draft (or its discard) is never undone.
  const lastRaw = useRef<string | null>(initial ? paper1DraftRaw() : null);
  const conflictRef = useRef(false);
  const savedSig = useRef(initial ? `${initial.d.taskId}|${initial.d.textTypeId}|${initial.d.text}` : '');
  const savedElapsed = useRef(initial?.d.elapsedSec ?? 0);
  const flagConflict = () => { conflictRef.current = true; setConflict(true); };

  /** Saves only when the text or the choice changed (`final`: also the time spent), and only over what this tab last saw. */
  const persist = useCallback((final = false) => {
    const { text: t, elapsed: e, current: c } = latest.current;
    if (!c || conflictRef.current) return;
    const sig = `${c.task.id}|${c.typeId}|${t}`;
    if (sig === savedSig.current && !(final === true && e !== savedElapsed.current)) return;
    if (paper1DraftRaw() !== lastRaw.current) { conflictRef.current = true; setConflict(true); return; }
    const elapsedSec = Math.min(e, PAPER1_MAX_ELAPSED_SEC);
    const ok = savePaper1Draft({ level, taskId: c.task.id, textTypeId: c.typeId, text: t, elapsedSec }, lastRaw.current);
    setSaveFailed(!ok);
    if (ok) { lastRaw.current = paper1DraftRaw(); savedSig.current = sig; savedElapsed.current = elapsedSec; }
  }, [level]);

  // Another tab changed or discarded the draft: stop saving and say so.
  useEffect(() => {
    if (current && phase !== 'pick' && !conflictRef.current && paper1DraftRaw() !== lastRaw.current) flagConflict();
  }, [stored, current, phase]);

  // The countdown: wall time spent with the writing screen open.
  useEffect(() => {
    if (!writing) return;
    let last = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      acc.current = Math.min(PAPER1_MAX_ELAPSED_SEC * 1000, acc.current + (now - last));
      last = now;
      const sec = Math.floor(acc.current / 1000);
      setElapsed(sec);
      latest.current.elapsed = sec;
    }, 1000);
    return () => clearInterval(id);
  }, [writing, persist]);

  // Autosave shortly after the text stops changing.
  useEffect(() => {
    if (!current || phase === 'pick') return;
    const id = setTimeout(() => persist(), AUTOSAVE_MS);
    return () => clearTimeout(id);
  }, [text, current, phase, persist]);

  // A last save when the screen closes (not after the learner discarded the draft).
  useEffect(() => () => { if (latest.current.current) persist(true); }, [persist]);

  useBackHandler(() => {
    if (!busy) return false;
    setLeaveOpen(true);
    return true;
  }, busy);
  const leave = () => { setLeaveOpen(false); navigate('/ib'); };
  const onTopBack = () => (busy ? setLeaveOpen(true) : navigate('/ib'));

  const begin = (task: Paper1Task, typeId: TextTypeId) => {
    const fresh = { task, typeId };
    acc.current = 0;
    latest.current = { text: '', elapsed: 0, current: fresh };
    requestId.current = null;
    conflictRef.current = false;
    setConflict(false);
    lastRaw.current = paper1DraftRaw(); // a replaced stale draft was confirmed before this point
    savedSig.current = '';
    savedElapsed.current = 0;
    setCurrent(fresh);
    setText('');
    setElapsed(0);
    setFeedback(null);
    setError(null);
    setPhase('write');
    persist();
  };

  const requestBegin = (task: Paper1Task, typeId: TextTypeId) => (stored !== null ? setPending({ task, typeId }) : begin(task, typeId));
  const loadLatest = () => {
    const d = loadPaper1Draft();
    const task = d && d.level === level ? taskById(level, d.taskId) : undefined;
    conflictRef.current = false;
    setConflict(false);
    lastRaw.current = paper1DraftRaw();
    requestId.current = null;
    setFeedback(null);
    setError(null);
    if (d && task && (task.textTypes as readonly string[]).includes(d.textTypeId)) {
      const fresh = { task, typeId: d.textTypeId as TextTypeId };
      acc.current = d.elapsedSec * 1000;
      latest.current = { text: d.text, elapsed: d.elapsedSec, current: fresh };
      savedSig.current = `${d.taskId}|${d.textTypeId}|${d.text}`;
      savedElapsed.current = d.elapsedSec;
      setCurrent(fresh);
      setText(d.text);
      setElapsed(d.elapsedSec);
      setPhase('write');
    } else { // discarded (or unusable) in the other tab: nothing to load
      latest.current = { text: '', elapsed: 0, current: null };
      setCurrent(null);
      setText('');
      setElapsed(0);
      setPickKey((k) => k + 1);
      setPhase('pick');
    }
  };

  const startNew = () => {
    latest.current = { text: '', elapsed: 0, current: null }; // so closing the screen does not save it again
    discardPaper1Draft();
    lastRaw.current = null;
    conflictRef.current = false;
    setConflict(false);
    setCurrent(null);
    setText('');
    setElapsed(0);
    setSaveFailed(false);
    setFeedback(null);
    setError(null);
    requestId.current = null;
    setNewOpen(false);
    setPickKey((k) => k + 1);
    setPhase('pick');
  };
  const askNew = () => (text.trim() ? setNewOpen(true) : startNew());

  const onText = (value: string) => {
    requestId.current = null; // a changed text is a new request
    setText(value.slice(0, PAPER1_MAX_CHARS));
  };

  const submit = () => {
    if (!current || !text.trim()) return;
    persist();
    requestId.current ??= newIbdpId();
    setError(null);
    setPhase('loading');
  };

  useEffect(() => {
    if (phase !== 'loading' || !current) return;
    const req: Paper1FeedbackRequest = {
      request_id: requestId.current ?? newIbdpId(),
      level,
      edition,
      task: {
        id: current.task.id,
        theme_id: current.task.themeId,
        prompt: current.task.fr,
        text_type_id: current.typeId,
        text_type_name: textTypeCardById(current.typeId).fr,
      },
      response: latest.current.text,
      elapsed_sec: Math.min(latest.current.elapsed, PAPER1_MAX_ELAPSED_SEC),
    };
    let cancelled = false;
    ibdpPaper1Feedback(req).then(
      (fb) => { if (!cancelled) { setFeedback(fb); setPhase('feedback'); } },
      (err) => { if (!cancelled) { const e = mapIbdpError(err); setError({ kind: e.kind, message: e.message }); setPhase('error'); } },
    );
    return () => { cancelled = true; };
  }, [phase, current, level, edition]);

  const leaveNote = unreadable
    ? 'A saved draft on this device could not be read, so your writing is not being saved. If you leave, it is lost.'
    : conflict
      ? 'This draft was changed in another tab, so your writing in this tab is not being saved. If you leave, it is lost.'
      : saveFailed
        ? 'This device could not keep a copy of your writing, so it is not saved. If you leave, it is lost.'
        : 'Your draft is saved on this device, so you can come back to it. The countdown only runs while this screen is open.';
  const words = wordCount(text);
  const remaining = limitSec - elapsed;
  const atCap = text.length >= PAPER1_MAX_CHARS;

  return (
    <>
      <TopContextBar title={`IB writing (${level})`} subtitle="Paper 1 writing studio" showBack onBack={onTopBack} backLabel="IB hub" />
      <main data-testid="ib-writing">
        <PageShell maxWidth="md" gap={24}>
          {conflict && phase !== 'pick' && (
            <div role="status" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="paper1-conflict">
              <p>This draft was changed in another tab.</p>
              <p className="mt-1 text-ink-muted">What you write here is not being saved until you load the latest version.</p>
              <Button size="sm" variant="secondary" className="mt-2" onClick={loadLatest} data-testid="paper1-load-latest">Load the latest version</Button>
            </div>
          )}
          {phase === 'pick' && (
            <Picker key={pickKey} level={level} unreadable={unreadable} stale={stored !== null} onDiscardUnreadable={() => discardPaper1Draft()} onStart={requestBegin} />
          )}

          {(phase === 'write' || phase === 'loading') && current && (
            <motion.section variants={enter} aria-label="Write your response" className="flex flex-col gap-4" data-testid="paper1-write">
              <TaskPrompt task={current.task} typeId={current.typeId} />
              <details open className="surface rounded-card p-4" data-testid="paper1-card-details">
                <summary className="cursor-pointer text-label text-ink-muted">Conventions for this text type</summary>
                <div className="mt-3"><ConventionsCard id={current.typeId} testId="paper1-write-card" /></div>
              </details>

              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-label text-ink-muted" role="timer" data-testid="paper1-timer">
                  <span className="sr-only">Time left </span>{clockFace(remaining)}
                </p>
                <p className="text-label text-ink-muted" data-testid="paper1-wordcount">
                  {words} {words === 1 ? 'word' : 'words'}
                  <span className="text-ink-subtle" data-testid="paper1-range"> · Guide range: {spec.wordRange.min}–{spec.wordRange.max} words</span>
                </p>
              </div>
              {remaining <= 0 && (
                <p role="status" className="rounded-control border border-hairline-strong bg-track p-3 text-body-s text-ink" data-testid="paper1-time-up">
                  Time is up. Your text is still here: you can keep writing, or send it for feedback.
                </p>
              )}

              <label htmlFor="paper1-text" className="sr-only">Your response in French</label>
              <textarea
                id="paper1-text"
                lang="fr"
                spellCheck={false}
                autoCorrect="off"
                autoCapitalize="off"
                rows={16}
                maxLength={PAPER1_MAX_CHARS}
                value={text}
                disabled={phase === 'loading'}
                onChange={(e) => onText(e.target.value)}
                className="w-full rounded-control border border-hairline-strong bg-surface p-3 text-body-base text-ink"
                data-testid="paper1-text"
              />
              {atCap && <p className="text-body-s text-ink-muted" data-testid="paper1-cap-note">You have reached the {PAPER1_MAX_CHARS.toLocaleString('en-US')}-character limit for one response in the studio.</p>}
              {saveFailed && <p role="status" className="text-body-s text-ink-muted" data-testid="paper1-save-failed">This device could not keep a copy of your draft. Keep this page open until you have sent it.</p>}

              {phase === 'loading' ? (
                <p role="status" className="surface rounded-card p-5 text-body-base text-ink-muted" data-testid="paper1-loading">Reading your response…</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button size="lg" disabled={!text.trim()} onClick={submit} data-testid="paper1-submit">Get feedback</Button>
                  <Button variant="secondary" onClick={askNew} data-testid="paper1-new">Start a new task</Button>
                </div>
              )}
              <p className="text-body-s text-ink-subtle">Your draft is saved on this device only.</p>
            </motion.section>
          )}

          {phase === 'error' && error && (
            <div role="alert" className="surface rounded-card p-5" data-testid="paper1-error">
              <p className="text-body-base text-ink">{error.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {isRetryableIbdpError(error.kind) && <Button onClick={() => { setError(null); setPhase('loading'); }} data-testid="paper1-retry">Try again</Button>}
                {(error.kind === 'guest_limit' || error.kind === 'sign_in') && <Button variant="secondary" onClick={() => navigate('/login')}>Sign in</Button>}
                <Button variant="secondary" onClick={() => setPhase('write')} data-testid="paper1-back-to-draft">Back to my draft</Button>
                <Button variant="secondary" onClick={() => navigate('/ib')}>Back to IB hub</Button>
              </div>
            </div>
          )}

          {phase === 'feedback' && feedback && current && (
            <>
              <Paper1FeedbackView level={level} feedback={feedback} />
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => setPhase('write')} data-testid="paper1-edit">Back to my draft</Button>
                <Button variant="secondary" onClick={askNew} data-testid="paper1-new">Start a new task</Button>
                <Button variant="secondary" onClick={() => navigate('/ib')}>Back to IB hub</Button>
              </div>
            </>
          )}
        </PageShell>
      </main>

      <Modal
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="Leave the writing studio?"
        footer={
          <>
            <Button variant="primary" onClick={() => setLeaveOpen(false)}>Keep writing</Button>
            <Button variant="quiet" onClick={leave} data-testid="paper1-leave">Leave</Button>
          </>
        }
      >
        <p className="text-[15px] leading-snug text-ink-muted" data-testid="paper1-leave-note">{leaveNote}</p>
      </Modal>
      <Modal
        open={pending !== null}
        onClose={() => setPending(null)}
        title="Replace the saved draft?"
        footer={
          <>
            <Button variant="primary" onClick={() => setPending(null)}>Go back</Button>
            <Button variant="quiet" onClick={() => { const p = pending; setPending(null); if (p) begin(p.task, p.typeId); }} data-testid="paper1-replace-confirm">Replace it</Button>
          </>
        }
      >
        <p className="text-[15px] leading-snug text-ink-muted">Only one draft is kept at a time. Starting this task replaces the saved draft on this device, which this screen cannot continue.</p>
      </Modal>
      <Modal
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Start a new task?"
        footer={
          <>
            <Button variant="primary" onClick={() => setNewOpen(false)}>Keep my draft</Button>
            <Button variant="quiet" onClick={startNew} data-testid="paper1-new-confirm">Discard it and start a new task</Button>
          </>
        }
      >
        <p className="text-[15px] leading-snug text-ink-muted">Only one draft is kept at a time. Starting a new task removes the one you are writing from this device.</p>
      </Modal>
    </>
  );
}
