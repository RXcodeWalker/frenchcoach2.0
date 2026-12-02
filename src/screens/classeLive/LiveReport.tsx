import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Download, Mic, Minus, Play, RotateCcw, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { InlineAlert } from '../../components/auth/InlineAlert';
import { gameReport, hostErrorMessage } from '../../services/classeLive/liveApi';
import { GameSetup, type DeckToPlay } from '../../features/classeLive/host/GameSetup';
import { accuracy, classAccuracy, csvFileName, hardest, reportCsv, rightAnswerText, toQuestion } from '../../features/classeLive/report';
import { formatPoints, LETTERS, ordinal } from '../../features/classeLive/parts';
import type { LiveReport as Report } from '../../features/classeLive/types';

const pct = (share: number | null) => (share === null ? '–' : `${Math.round(share * 100)}%`);
const secs = (ms: number | null) => (ms === null ? '–' : `${(ms / 1000).toFixed(1)} s`);

function shareTone(share: number | null): string {
  if (share === null) return 'bg-track';
  if (share >= 0.8) return 'bg-progress';
  if (share >= 0.5) return 'bg-reward';
  return 'bg-correction';
}

/** `/teach/live/report/:gameId` — what the class knew, question by question and student by student. */
export function LiveReport() {
  const { gameId = '' } = useParams();
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState<DeckToPlay | null>(null);

  useEffect(() => {
    let live = true;
    gameReport(gameId)
      .then((r) => live && setReport(r))
      .catch((err) => live && setError(hostErrorMessage(err)));
    return () => {
      live = false;
    };
  }, [gameId]);

  const asked = useMemo(() => report?.questions.filter((q) => q.asked) ?? [], [report]);
  const tough = useMemo(() => (report ? hardest(report) : []), [report]);
  const toughAll = useMemo(() => (report ? hardest(report, 60) : []), [report]);

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        <InlineAlert>{error}</InlineAlert>
        <Link to="/teach/live" className="text-label text-action-text">Back to Classe Live</Link>
      </div>
    );
  }
  if (!report) return <p className="text-body-s text-ink-muted">Loading the report…</p>;

  const answers = asked.reduce((n, q) => n + q.answered, 0);
  const spoken = asked.reduce((n, q) => n + q.spoken, 0);
  const sayAnswers = asked.filter((q) => q.kind === 'say').reduce((n, q) => n + q.answered, 0);

  const download = () => {
    const blob = new Blob([`\ufeff${reportCsv(report)}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = csvFileName(report);
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Link to="/teach/live" className="inline-flex items-center gap-1 text-label text-ink-muted hover:text-ink">
          <ArrowLeft size={14} aria-hidden="true" /> Classe Live
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-eyebrow uppercase text-ink-subtle">
              Class report · {new Date(report.createdAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </p>
            <h1 className="text-h2 text-ink mt-1 break-words">{report.title}</h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={download} disabled={report.players.length === 0}>
              <Download size={16} aria-hidden="true" /> Download CSV
            </Button>
            {toughAll.length > 0 && (
              <Button variant="secondary" onClick={() => setPlaying({ title: `${report.title} — again`, questions: toughAll.map(toQuestion), source: 'replay' })}>
                <RotateCcw size={16} aria-hidden="true" /> Replay the {toughAll.length} hardest
              </Button>
            )}
            <Button onClick={() => setPlaying({ title: report.title, questions: report.questions.map(toQuestion), source: 'replay' })}>
              <Play size={16} aria-hidden="true" /> Play again
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Players" value={String(report.players.length)} />
        <Tile label="Questions asked" value={`${asked.length} of ${report.questions.length}`} />
        <Tile label="Answers right" value={pct(classAccuracy(report))} />
        <Tile label="Say-it answers spoken" value={sayAnswers ? pct(spoken / sayAnswers) : '–'} hint={sayAnswers ? 'the rest were typed' : undefined} />
      </div>

      {tough.length > 0 && (
        <section className="flex flex-col gap-3 rounded-card border border-reward bg-reward-soft p-5">
          <h2 className="text-section text-ink">Worth going over</h2>
          <ul className="flex flex-col gap-2">
            {tough.map((q) => (
              <li key={q.index} className="text-body-base text-ink">
                <span className="font-semibold">Q{q.index + 1} · {q.prompt}</span>
                <span className="text-ink-muted"> — {pct(accuracy(q))} right. Answer: {rightAnswerText(q)}</span>
                {q.slips && q.slips.length > 0 && <span className="text-ink-muted"> · often said “{q.slips[0].text}”</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-title text-ink">Question by question</h2>
        {answers === 0 ? (
          <p className="text-body-s text-ink-muted">No answers yet.</p>
        ) : (
          <ol className="flex flex-col gap-3">
            {report.questions.map((q) => {
              const share = accuracy(q);
              return (
                <li key={q.index} className={`rounded-card border border-hairline p-4 ${q.asked ? 'bg-surface' : 'bg-surface-recessed'}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-caption text-ink-subtle">
                        Q{q.index + 1} · {q.kind === 'say' ? 'Say it' : 'Tap'}
                        {!q.asked && ' · not reached'}
                      </p>
                      <p className="text-subtitle text-ink break-words">{q.prompt}</p>
                      <p className="text-body-s text-ink-muted">Answer: {rightAnswerText(q)}</p>
                    </div>
                    {q.asked && (
                      <div className="w-full sm:w-[260px]">
                        <div className="flex items-baseline justify-between">
                          <span className="font-numeral text-title text-ink">{pct(share)}</span>
                          <span className="text-caption text-ink-subtle">
                            {q.correct}/{q.answered} right · {secs(q.avgMs)}
                          </span>
                        </div>
                        <div className="mt-1 h-2 overflow-hidden rounded-pill bg-track">
                          <div className={`h-full rounded-pill ${shareTone(share)}`} style={{ width: `${(share ?? 0) * 100}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                  {q.asked && q.kind === 'choice' && q.choices && q.counts && (
                    <p className="mt-2 text-body-s text-ink-muted">
                      {q.choices.map((c, i) => `${LETTERS[i]} ${c}: ${q.counts![i] ?? 0}`).join(' · ')}
                    </p>
                  )}
                  {q.asked && q.kind === 'say' && q.slips && q.slips.length > 0 && (
                    <p className="mt-2 text-body-s text-ink-muted">
                      Common slips: {q.slips.map((s) => `“${s.text}” × ${s.count}`).join(' · ')}
                    </p>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-title text-ink">Student by student</h2>
        {report.players.length === 0 ? (
          <p className="text-body-s text-ink-muted">Nobody joined this game.</p>
        ) : (
          <div className="overflow-x-auto rounded-card border border-hairline bg-surface">
            <table className="w-full min-w-[560px] text-left text-body-s">
              <thead className="border-b border-hairline text-label text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-3">Place</th>
                  <th scope="col" className="px-4 py-3">Name</th>
                  <th scope="col" className="px-4 py-3 text-right">Points</th>
                  <th scope="col" className="px-4 py-3 text-right">Right</th>
                  <th scope="col" className="px-4 py-3">Each question</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {report.players.map((p) => {
                  const byIndex = new Map(p.answers.map((a) => [a.index, a]));
                  const right = p.answers.filter((a) => a.correct).length;
                  return (
                    <tr key={p.nickname}>
                      <td className="px-4 py-3 font-numeral text-ink-muted">{ordinal(p.rank)}</td>
                      <td className="px-4 py-3 text-ink">{p.nickname}</td>
                      <td className="px-4 py-3 text-right font-numeral text-ink">{formatPoints(p.score)}</td>
                      <td className="px-4 py-3 text-right font-numeral text-ink">
                        {right}/{asked.length}
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex flex-wrap gap-1">
                          {asked.map((q) => {
                            const a = byIndex.get(q.index);
                            const title = `Q${q.index + 1}: ${a ? (a.correct ? 'right' : 'wrong') : 'no answer'}${a?.said ? ` — “${a.said}”` : ''}${a?.spoken ? ' (spoken)' : ''}`;
                            return (
                              <span
                                key={q.index}
                                title={title}
                                aria-label={title}
                                className={`inline-flex h-6 w-6 items-center justify-center rounded-control ${
                                  !a ? 'bg-track text-ink-subtle' : a.correct ? 'bg-progress-soft text-progress-text' : 'bg-correction-soft text-correction-text'
                                }`}
                              >
                                {!a ? <Minus size={12} aria-hidden="true" /> : a.correct ? <Check size={14} aria-hidden="true" /> : a.spoken ? <Mic size={12} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
                              </span>
                            );
                          })}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-caption text-ink-subtle">
          Points reward speed as well as accuracy, so use “right” rather than points to see who knows it. Hover a square to see what was said.
        </p>
      </section>

      <GameSetup deck={playing} onClose={() => setPlaying(null)} />
    </div>
  );
}

function Tile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-card border border-hairline bg-surface p-4">
      <p className="text-label text-ink-muted">{label}</p>
      <p className="mt-1 font-numeral text-num-m text-ink">{value}</p>
      {hint && <p className="text-caption text-ink-subtle">{hint}</p>}
    </div>
  );
}
