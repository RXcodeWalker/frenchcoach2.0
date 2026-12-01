import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CalendarClock, Flag } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { TextField } from '../../components/auth/TextField';
import { CountUp } from '../../components/motion/CountUp';
import { fill } from '../../components/motion/variants';
import { localDay } from '../../lib/localDay';
import {
  COUNTDOWN_STAGES,
  dayBefore,
  isBeyondPublishedCycles,
  stageForDaysLeft,
  type SyllabusCycle,
} from '../../features/examHub/hubContent';
import { longDay, plural, shortDay } from '../plan/formatDay';

interface Props {
  /** The learner's exam day as a local `YYYY-MM-DD`; '' without a usable date. */
  examDay: string;
  /** Whole local days to go (0 = today, negative = passed); null without a date. */
  daysLeft: number | null;
  /** Whether the coach plans around the date (the learner's goal is an exam). */
  planned: boolean;
  cycle: SyllabusCycle;
  year: number | null;
  onSave: (day: string) => void;
  onClear: () => void;
}

const SHELL = 'flex flex-col gap-5 rounded-card border border-hairline bg-surface p-[clamp(20px,3cqw,28px)]';

/**
 * The exam-date countdown: days to go, the coach's stage, and the date field.
 * It never guesses a date and it never invents an exam day the learner did not
 * enter: speaking tests are held before the written papers, so the note says to
 * use the date the school gave.
 */
export function HubCountdown({ examDay, daysLeft, planned, cycle, year, onSave, onClear }: Props) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const hasDate = examDay !== '' && daysLeft !== null;
  const passed = hasDate && daysLeft < 0;
  const showField = !hasDate || passed || editing;

  return (
    <section aria-label="Your exam countdown" className={SHELL} data-testid="hub-countdown">
      {hasDate && !passed ? (
        <Running examDay={examDay} daysLeft={daysLeft} />
      ) : (
        <div className="flex items-start gap-4">
          <span
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-control ${passed ? 'bg-surface-recessed text-ink-muted' : 'bg-action-soft text-action-text'}`}
            aria-hidden="true"
          >
            {passed ? <Flag size={20} /> : <CalendarClock size={20} />}
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-title text-ink">{passed ? 'Your exam date has passed' : 'When is your exam?'}</h2>
            <p className="text-body-s text-ink-muted [text-wrap:pretty]" data-testid="hub-countdown-empty">
              {passed
                ? `It was ${longDay(examDay)}. If another exam is coming, add its date and the countdown starts again.`
                : 'Add the date and this page counts the days, names the stage you are in and follows the right syllabus.'}
            </p>
          </div>
        </div>
      )}

      {showField && <DateField min={localDay()} initial={passed ? '' : examDay} onSave={(d) => { onSave(d); setEditing(false); }} onCancel={hasDate && !passed ? () => setEditing(false) : undefined} />}

      {hasDate && !passed && !editing && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => setEditing(true)} data-testid="hub-date-edit">
            Change date
          </Button>
          <Button variant="quiet" size="sm" onClick={() => navigate('/plan')} data-testid="hub-open-plan">
            Open My Plan
          </Button>
          <Button variant="quiet" size="sm" onClick={onClear} data-testid="hub-date-clear">
            Remove date
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-1.5 border-t border-hairline pt-4 text-body-s text-ink-muted [text-wrap:pretty]">
        <p>
          <strong className="font-semibold text-ink">Which date?</strong> Speaking tests are held before the main exam series, so
          use the date of your Paper 3 speaking test if your school has given it, and your first written paper otherwise.
        </p>
        {hasDate && year !== null && (
          <p data-testid="hub-cycle-note">
            Your exam is in {year}, so this page follows the {cycle.replace('-', '–')} syllabus.
            {isBeyondPublishedCycles(year) && ' Cambridge has not published a syllabus for that year yet, so check for a newer one.'}
          </p>
        )}
        {hasDate && !passed && !planned && (
          <p data-testid="hub-unplanned-note">
            Your goal isn’t set to an exam, so Home and My Plan don’t plan around this date.{' '}
            <button type="button" className="font-semibold text-action-text underline underline-offset-2" onClick={() => navigate('/onboarding?from=profile')}>
              Update goals
            </button>
          </p>
        )}
      </div>
    </section>
  );
}

function Running({ examDay, daysLeft }: { examDay: string; daysLeft: number }) {
  const reduced = useReducedMotion();
  const stage = stageForDaysLeft(daysLeft);
  const stageIndex = COUNTDOWN_STAGES.findIndex((s) => s.id === stage.id);
  const next = COUNTDOWN_STAGES[stageIndex + 1];
  const nextStart = next && next.startsDaysBefore !== null ? dayBefore(examDay, next.startsDaysBefore) : null;
  const weeks = Math.floor(daysLeft / 7);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="flex flex-col gap-0.5">
          {daysLeft === 0 ? (
            <span className="font-numeral text-num-l text-ink" data-testid="hub-days-left">Today</span>
          ) : (
            <span className="flex items-baseline gap-2">
              <CountUp value={daysLeft} className="font-numeral text-num-xl text-ink" data-testid="hub-days-left" />
              <span className="text-body-s text-ink-muted">{daysLeft === 1 ? 'day to go' : 'days to go'}</span>
            </span>
          )}
          <span className="text-[13px] text-ink-subtle">Exam · {longDay(examDay)}</span>
        </div>
        {daysLeft >= 7 && (
          <span className="text-body-s text-ink-muted">
            {plural(weeks, 'week')}
            {daysLeft % 7 > 0 ? ` and ${plural(daysLeft % 7, 'day')}` : ''}
          </span>
        )}
      </div>

      <ol aria-label="Stages to your exam" className="grid grid-cols-5 gap-1.5">
        {COUNTDOWN_STAGES.map((s, i) => {
          const done = i < stageIndex;
          const here = i === stageIndex;
          return (
            <li key={s.id} className="flex flex-col gap-1.5" aria-current={here ? 'step' : undefined} data-testid={`hub-stage-${s.id}`}>
              <span className="block h-1.5 overflow-hidden rounded-pill bg-track" aria-hidden="true">
                <motion.span
                  className="block h-full rounded-pill bg-action"
                  initial={reduced ? false : { width: 0 }}
                  animate={{ width: done || here ? '100%' : '0%' }}
                  transition={fill(0.08 * i)}
                />
              </span>
              <span className={`text-caption ${here ? 'font-semibold text-action-text' : 'text-ink-subtle'}`}>{s.title}</span>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col gap-1">
        <span className="inline-flex w-fit items-center rounded-pill bg-action-soft px-3 py-1 text-[13px] font-semibold text-action-text" data-testid="hub-stage-now">
          You are in: {stage.title}
        </span>
        <p className="text-body-s text-ink [text-wrap:pretty]">{stage.focus.charAt(0).toUpperCase() + stage.focus.slice(1)}.</p>
        {next && nextStart && (
          <p className="text-[13px] text-ink-subtle" data-testid="hub-next-stage">
            Next: {next.title} from {shortDay(nextStart)}.
          </p>
        )}
      </div>
    </div>
  );
}

function DateField({
  min,
  initial,
  onSave,
  onCancel,
}: {
  min: string;
  initial: string;
  onSave: (day: string) => void;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState(initial);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= min;
  const error = value !== '' && /^\d{4}-\d{2}-\d{2}$/.test(value) && value < min ? 'Pick today or a day to come.' : null;
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave(value);
      }}
    >
      <div className="min-w-[200px] flex-1 sm:max-w-[260px]">
        <TextField label="Exam date" type="date" min={min} value={value} error={error} onChange={(e) => setValue(e.target.value)} data-testid="hub-date-input" />
      </div>
      <Button type="submit" size="md" disabled={!valid} data-testid="hub-date-save">
        Save date
      </Button>
      {onCancel && (
        <Button variant="quiet" onClick={onCancel}>
          Cancel
        </Button>
      )}
    </form>
  );
}
