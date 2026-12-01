import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { allChecklistItems, checklistGroups, type ChecklistItem, type SyllabusCycle } from '../../features/examHub/hubContent';
import { clearChecklistTicks, getChecklistTicks, readAutoChecks, setChecklistTick } from '../../features/examHub/hubState';

/**
 * The exam checklist. Learner ticks are stored locally; items the app can know
 * (an exam date, the guide, a drill, a practice or counted exam) tick
 * themselves from the learner's own history and can't be ticked by hand.
 * `examDate` is read again whenever the countdown above changes it.
 */
export function HubChecklist({ cycle, examDate }: { cycle: SyllabusCycle; examDate: string }) {
  const navigate = useNavigate();
  const [ticks, setTicks] = useState(getChecklistTicks);
  const auto = useMemo(() => {
    void examDate; // read again after the countdown saves or removes a date
    return readAutoChecks();
  }, [examDate]);
  const groups = checklistGroups(cycle);
  const all = allChecklistItems(cycle);

  const isDone = (item: ChecklistItem) => (item.auto ? auto[item.auto] : ticks[item.id] === true);
  const doneCount = all.filter(isDone).length;
  const anyTicked = Object.keys(ticks).length > 0;

  return (
    <div className="flex flex-col gap-5" data-testid="hub-checklist">
      <div className="flex flex-col gap-2 rounded-card border border-hairline bg-surface p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-section text-ink" data-testid="hub-checklist-count">
            <span className="font-numeral">{doneCount}</span> of <span className="font-numeral">{all.length}</span> done
          </span>
          {anyTicked && (
            <Button variant="quiet" size="sm" onClick={() => setTicks(clearChecklistTicks())} data-testid="hub-checklist-clear">
              Clear my ticks
            </Button>
          )}
        </div>
        <span className="block h-1.5 overflow-hidden rounded-pill bg-track" role="progressbar" aria-valuemin={0} aria-valuemax={all.length} aria-valuenow={doneCount} aria-label="Checklist progress">
          <span className="block h-full rounded-pill bg-action transition-[width] duration-state ease-smooth" style={{ width: `${(doneCount / all.length) * 100}%` }} />
        </span>
      </div>

      {groups.map((g) => (
        <div key={g.id} className="flex flex-col gap-2" data-testid={`hub-checklist-group-${g.id}`}>
          <h3 className="text-section text-ink">{g.title}</h3>
          <ul className="flex flex-col gap-2">
            {g.items.map((item) => {
              const done = isDone(item);
              return (
                <li key={item.id} className="flex items-start gap-3 rounded-card border border-hairline bg-surface p-3" data-testid={`hub-check-${item.id}`}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={item.text}
                    disabled={Boolean(item.auto)}
                    onClick={() => setTicks(setChecklistTick(item.id, !done))}
                    data-testid={`hub-tick-${item.id}`}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-control border transition-colors duration-state ease-smooth
                      ${done ? 'border-action bg-action text-action-ink' : 'border-hairline-strong bg-surface'}
                      ${item.auto ? 'cursor-default' : 'hover:border-action'}`}
                  >
                    {done && <Check size={14} strokeWidth={3} aria-hidden="true" />}
                  </button>
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={`text-body-base ${done ? 'text-ink-muted' : 'text-ink'}`}>{item.text}</span>
                    {item.hint && <span className="text-body-s text-ink-subtle [text-wrap:pretty]">{item.hint}</span>}
                    {item.auto && done && <span className="text-caption font-semibold text-action-text">Done in the app</span>}
                  </div>
                  {item.go && !done && (
                    <Button variant="secondary" size="sm" onClick={() => navigate(item.go!.path)} className="shrink-0">
                      {item.go.label}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
