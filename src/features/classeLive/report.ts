import type { LiveQuestion, LiveReport, ReportQuestion } from './types';

/**
 * The teacher's report, as plain logic (`report.test.ts`): accuracy, what to re-teach, the CSV,
 * and the questions to replay. A percentage is a share of the class's answers — never a mark.
 */

export function accuracy(q: Pick<ReportQuestion, 'answered' | 'correct'>): number | null {
  return q.answered > 0 ? q.correct / q.answered : null;
}

export function classAccuracy(report: LiveReport): number | null {
  const asked = report.questions.filter((q) => q.asked);
  const answered = asked.reduce((n, q) => n + q.answered, 0);
  const correct = asked.reduce((n, q) => n + q.correct, 0);
  return answered > 0 ? correct / answered : null;
}

/** The asked questions the class found hardest (lowest share right, then slowest), at most `n`. */
export function hardest(report: LiveReport, n = 3, below = 0.7): ReportQuestion[] {
  return report.questions
    .filter((q) => q.asked && q.answered > 0 && (accuracy(q) ?? 1) < below)
    .sort((a, b) => (accuracy(a) ?? 0) - (accuracy(b) ?? 0) || (b.avgMs ?? 0) - (a.avgMs ?? 0))
    .slice(0, n);
}

export function rightAnswerText(q: ReportQuestion): string {
  if (q.kind === 'choice') return q.choices && q.answer !== null ? q.choices[q.answer] ?? '' : '';
  return q.accept?.[0] ?? '';
}

export function toQuestion(q: ReportQuestion): LiveQuestion {
  const note = q.note ? { note: q.note } : {};
  if (q.kind === 'choice') return { kind: 'choice', prompt: q.prompt, choices: q.choices ?? [], answer: q.answer ?? 0, ...note };
  return { kind: 'say', prompt: q.prompt, accept: q.accept ?? [], ...note };
}

/** A spreadsheet cell: quoted, and never read as a formula (=, +, -, @ at the start). */
export function csvCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) || text !== text.trim() ? `"${text.replace(/"/g, '""')}"` : text;
}

/** One row per player: totals, then each question as right / wrong / blank. */
export function reportCsv(report: LiveReport): string {
  const asked = report.questions.filter((q) => q.asked);
  const header = ['Name', 'Rank', 'Points', 'Right', 'Answered', ...asked.map((q) => `Q${q.index + 1}: ${q.prompt}`)];
  const rows = report.players.map((p) => {
    const byIndex = new Map(p.answers.map((a) => [a.index, a]));
    const right = p.answers.filter((a) => a.correct).length;
    return [
      p.nickname,
      p.rank,
      p.score,
      right,
      p.answers.length,
      ...asked.map((q) => {
        const a = byIndex.get(q.index);
        if (!a) return '';
        if (a.correct) return 'right';
        return q.kind === 'say' && a.said ? `wrong: ${a.said}` : 'wrong';
      }),
    ];
  });
  const footer = ['Class % right', '', '', '', '', ...asked.map((q) => {
    const share = accuracy(q);
    return share === null ? '' : `${Math.round(share * 100)}%`;
  })];
  return [header, ...rows, footer].map((r) => r.map(csvCell).join(',')).join('\r\n');
}

export function csvFileName(report: LiveReport): string {
  const day = (report.endedAt ?? report.createdAt).slice(0, 10);
  const slug = report.title.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'game';
  return `classe-live-${slug}-${day}.csv`;
}
