/**
 * Practice criterion marks (owner decision 2026-12-05: shown before calibration). Always "N / max" per criterion and a
 * component total, with the honesty line directly under the total. Never a grade (1–7), never `pastGradeRange`, never
 * "your mark/score" or "predicted". Callers pass `parseIbdpMarks(...)` output; null renders nothing.
 */
import type { IbdpMarks } from './ibdpApi';

export const MARKS_UNCALIBRATED_COPY =
  'Practice estimate — not yet checked against IB-marked work, so it may be off by a band or more. Not affiliated with or endorsed by the International Baccalaureate.';
export const MARKS_CALIBRATED_COPY = 'Practice estimate.';

export function marksTotal(marks: IbdpMarks): { mark: number; max: number } {
  return Object.values(marks).reduce((t, m) => ({ mark: t.mark + m.mark, max: t.max + m.max }), { mark: 0, max: 0 });
}

/** The "N / max" chip beside one criterion's descriptor. */
export function CriterionMark({ id, marks }: { id: string; marks: IbdpMarks | null }) {
  const m = marks?.[id];
  if (!m) return null;
  return <p className="text-label text-ink shrink-0" data-testid={`mark-${id}`}>{m.mark} / {m.max}</p>;
}

/** The component total plus its estimate line. */
export function MarksTotal({ marks, calibrated }: { marks: IbdpMarks | null; calibrated: boolean | null | undefined }) {
  if (!marks) return null;
  const t = marksTotal(marks);
  return (
    <section aria-label="Practice marks total" className="surface rounded-card p-5" data-testid="marks-total-card">
      <p className="text-title text-ink" data-testid="marks-total">Total: {t.mark} / {t.max}</p>
      <p className="mt-1 text-body-s text-ink-muted" data-testid="marks-note">{calibrated === true ? MARKS_CALIBRATED_COPY : MARKS_UNCALIBRATED_COPY}</p>
    </section>
  );
}
