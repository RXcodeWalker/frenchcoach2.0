// DEV-ONLY prototype: a live spoken conversation with a rule-based examiner.
// No AI call and nothing stored — it measures whether free browser speech is
// fast enough to feel live. Route is registered only when import.meta.env.DEV
// is true (see App.tsx).
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { useLiveExaminer, type LivePhase } from '../features/liveExaminer/useLiveExaminer';

/** Practice questions chosen so a one-word answer is likely (to try the "Pourquoi ?" reaction). */
const LIVE_SAMPLE_QUESTIONS = [
  'Est-ce que tu aimes le sport ?',
  'Tu as un animal à la maison ?',
  'Qu’est-ce que tu as fait le week-end dernier ?',
  'Tu préfères les films ou les séries ?',
  'Qu’est-ce que tu vas faire pendant les prochaines vacances ?',
] as const;

const PHASE_LABEL: Record<LivePhase, string> = {
  idle: 'Not started',
  examiner: 'Examiner speaking',
  listening: 'Listening…',
  thinking: '…',
  done: 'Call ended',
};

function LevelMeter({ levelRef, active }: { levelRef: React.MutableRefObject<number>; active: boolean }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const draw = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, levelRef.current)})`;
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [active, levelRef]);
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-track" aria-hidden>
      <div ref={bar} className="h-full w-full origin-left bg-action" style={{ transform: 'scaleX(0)' }} />
    </div>
  );
}

export function LiveExaminerLab() {
  const [headphones, setHeadphones] = useState(false);
  const live = useLiveExaminer(LIVE_SAMPLE_QUESTIONS, { bargeIn: headphones });
  const running = live.phase !== 'idle' && live.phase !== 'done';
  const timed = live.turns.filter((t) => t.decideMs !== null);
  const avg = timed.length ? Math.round(timed.reduce((n, t) => n + (t.decideMs ?? 0), 0) / timed.length) : null;

  return (
    <main data-testid="live-examiner-lab" className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-6 text-ink">
      <Link to="/" className="text-label text-action-text">← Home</Link>
      <h1 className="text-title">Live examiner (prototype)</h1>
      <p className="text-body text-ink-muted">
        A spoken conversation with no AI: Chrome&apos;s free live captions hear you, fixed rules choose the reply
        (&quot;Oui.&quot; → &quot;Pourquoi ?&quot;), the browser voice speaks it. Try short answers, long answers,
        &quot;Pardon ?&quot; and &quot;Je ne sais pas&quot;.
      </p>

      <label className="flex items-center gap-2 text-body">
        <input type="checkbox" checked={headphones} disabled={running} onChange={(e) => setHeadphones(e.target.checked)} />
        I&apos;m wearing headphones (lets you cut in while the examiner talks)
      </label>

      <div className="flex gap-2">
        {running ? (
          <Button variant="secondary" onClick={live.end}>End call</Button>
        ) : (
          <Button onClick={() => void live.start()} disabled={!live.supported}>
            {live.phase === 'done' ? 'Start again' : 'Start call'}
          </Button>
        )}
      </div>
      {!live.supported && <p className="text-body text-correction-text">Needs Chrome (desktop or Android).</p>}
      {live.error && <p role="alert" className="text-body text-correction-text">{live.error}</p>}

      <section className="flex flex-col gap-3 rounded-lg border border-hairline bg-info-soft p-4" aria-live="polite">
        <p className="text-label text-ink-muted" data-testid="live-phase">{PHASE_LABEL[live.phase]}</p>
        <p className="exam-serif text-body">{live.examinerLine || '—'}</p>
        <LevelMeter levelRef={live.levelRef} active={running} />
        <p className="text-body text-ink-muted" data-testid="live-caption">{live.caption || (live.phase === 'listening' ? 'Speak now…' : ' ')}</p>
      </section>

      {live.turns.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="text-label">
            Turns{avg !== null ? ` · examiner replied on average ${avg} ms after you stopped` : ''}
          </h2>
          <ol className="flex flex-col gap-2">
            {live.turns.map((t, i) => (
              <li key={i} className="rounded-lg border border-hairline p-3 text-body">
                <p className="text-ink-muted">{t.prompt}</p>
                <p>« {t.answer || '(nothing heard)'} »</p>
                <p className="text-label text-ink-muted">
                  {t.reaction.kind} → {t.reaction.action}
                  {t.reaction.line ? ` « ${t.reaction.line} »` : ''}
                  {t.decideMs !== null ? ` · ${t.decideMs} ms` : ''}
                  {t.bargedIn ? ' · cut in' : ''}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {live.phase === 'done' && live.turns.length > 0 && (
        <p className="text-label text-ink-muted">
          Corrections after the call would be one AI call over these answers — not wired in this prototype.
        </p>
      )}
    </main>
  );
}
