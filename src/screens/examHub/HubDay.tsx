import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { SCHEDULE_FACTS, daySteps, type SyllabusCycle } from '../../features/examHub/hubContent';
import { Bullets, SourceTag } from './HubBits';

/**
 * "What happens on the day": the speaking test as a timeline from the
 * preparation room to the last answer, then when each paper is held. Times
 * are the notes' own "about" values; a real test can run short or long.
 */
export function HubDay({ cycle }: { cycle: SyllabusCycle }) {
  const navigate = useNavigate();
  const steps = daySteps(cycle);
  return (
    <div className="flex flex-col gap-5">
      <ol className="flex flex-col" data-testid="hub-day-steps">
        {steps.map((s, i) => (
          <li key={s.id} className="flex gap-3" data-testid={`hub-day-${s.id}`}>
            <div className="flex flex-col items-center" aria-hidden="true">
              <span
                className={`mt-1 h-3 w-3 shrink-0 rounded-pill border-2 ${s.marked ? 'border-action bg-action' : 'border-hairline-strong bg-surface'}`}
              />
              {i < steps.length - 1 && <span className="w-px flex-1 bg-hairline" />}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2 pb-5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="font-numeral text-label text-ink-muted">{s.when}</span>
                <h3 className="text-section text-ink">{s.title}</h3>
                {s.length && <span className="text-caption text-ink-subtle">{s.length}</span>}
                <span className={`text-caption ${s.marked ? 'font-semibold text-action-text' : 'text-ink-subtle'}`}>
                  {s.marked ? 'Marked' : 'Not marked'}
                </span>
              </div>
              <Bullets items={s.body} />
              <SourceTag>{s.source}</SourceTag>
            </div>
          </li>
        ))}
      </ol>
      <p className="text-body-s text-ink-muted [text-wrap:pretty]">
        The test lasts about 10 minutes but doesn’t have to last exactly that: the times above are the notes’ “about” values.
      </p>

      <div className="flex flex-col gap-3 rounded-card border border-action bg-action-soft p-4 sm:flex-row sm:items-center" data-testid="hub-day-sim">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-section text-ink">Rehearse it in Exam Sim</h3>
          <p className="text-body-s text-ink-muted [text-wrap:pretty]">
            Exam Sim runs this order with Henri as your examiner: a real 10:00 preparation countdown, topics hidden until each
            conversation starts, no pausing and no help.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => navigate('/exam')} className="shrink-0 self-start sm:self-center">
          Choose an exam <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-section text-ink">When the papers happen</h3>
        <ul className="grid gap-3 md:grid-cols-3">
          {SCHEDULE_FACTS.map((f) => (
            <li key={f.title} className="flex flex-col gap-1 rounded-card border border-hairline bg-surface p-4">
              <span className="text-label text-ink">{f.title}</span>
              <span className="text-body-s text-ink-muted [text-wrap:pretty]">{f.body}</span>
            </li>
          ))}
        </ul>
        <SourceTag>Syl p.9, p.19, p.50 (2028–2030: p.28)</SourceTag>
      </div>
    </div>
  );
}
