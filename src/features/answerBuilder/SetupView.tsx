import { motion, useReducedMotion } from 'framer-motion';
import { Languages, Play } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { Stat } from '../../components/ui/Stat';
import { enter, enterReduced } from '../../components/motion/variants';
import { levelCounts, type Level, type SlotKind } from '../../data/answerBuilder';
import { BUILD_ORDER, PRACTICES, roundLength, type Practice, type Setup } from './engine';
import { STRUCTURES } from './structures';

interface Props {
  setup: Setup;
  onChange: (next: Setup) => void;
  /** Answers built on this device so far. */
  built: number;
  /** A part that has tripped the learner lately, and the practice that drills it. */
  suggestion: { slot: SlotKind; practice: Practice } | null;
  onStart: () => void;
}

const LEVEL_NOTES: Record<Level, { label: string; note: string }> = {
  A2: { label: 'Everyday', note: 'A2' },
  B1: { label: 'Confident', note: 'B1' },
};

export function SetupView({ setup, onChange, built, suggestion, onStart }: Props) {
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;
  const counts = levelCounts();
  const n = roundLength(setup.practice);

  return (
    <div className="flex flex-col gap-4">
      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-action-text">Develop your answer</p>
        <h2 className="mt-2 text-title text-ink">Turn a short answer into a developed one</h2>
        <p className="mt-1.5 text-[15px] font-light leading-[1.6] text-ink-muted">
          One plain sentence gives the listener very little. Build the answer part by part, see what each part adds, then say it aloud.
          It doesn’t earn XP or count towards your streak, and it never judges your answer: it counts what is in it.
        </p>
        <ol className="mt-4 grid gap-3 md:grid-cols-2" data-testid="ab-parts">
          {BUILD_ORDER.map((slot, i) => (
            <li key={slot} className="flex gap-3 rounded-control bg-surface-recessed p-3">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-action-soft font-numeral text-[14px] text-action-text">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-ink">{STRUCTURES[slot].label}</p>
                <p className="mt-0.5 text-[13px] font-normal leading-[1.45] text-ink-muted">{STRUCTURES[slot].does}</p>
                <p className="mt-0.5 text-[13px] leading-[1.45] text-ink-subtle" lang="fr">{STRUCTURES[slot].signals}</p>
              </div>
            </li>
          ))}
        </ol>
      </motion.section>

      <motion.section variants={item} className="flex flex-col gap-5 rounded-card border border-hairline bg-surface p-5 shadow-card">
        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Level</p>
          <Segmented<Level>
            label="Level"
            value={setup.level}
            onChange={level => onChange({ ...setup, level })}
            height={60}
            testIdPrefix="ab-level"
            options={(['A2', 'B1'] as const).map(l => ({ id: l, label: LEVEL_NOTES[l].label, note: `${LEVEL_NOTES[l].note} · ${counts[l]} questions` }))}
          />
          <p className="mt-1.5 text-[13px] text-ink-subtle">
            {setup.level === 'A2'
              ? 'Everyday questions. The second time frame is the passé composé or the futur proche.'
              : 'Opinion questions with richer phrases (À mon avis, puisque) and the futur simple.'}
          </p>
        </div>

        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">What to build</p>
          <div role="group" aria-label="What to build" className="grid gap-2 sm:grid-cols-2">
            {PRACTICES.map(p => {
              const on = setup.practice === p.id;
              const suggested = suggestion?.practice === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange({ ...setup, practice: p.id })}
                  data-testid={`ab-practice-${p.id}`}
                  className={`flex min-h-14 flex-col items-start gap-0.5 rounded-control border px-3.5 py-2.5 text-left transition-colors duration-state ease-smooth active:scale-[.98]
                    ${on ? 'border-action bg-action-soft text-action-text' : 'border-hairline-strong text-ink-muted hover:bg-track hover:text-ink'}`}
                >
                  <span className="text-[14px] font-semibold">{p.label}</span>
                  <span className="text-[13px] font-normal">{p.note}</span>
                  {suggested && (
                    <span className="text-[12px] font-semibold uppercase" data-testid="ab-suggested">
                      Worth another go: {STRUCTURES[suggestion.slot].label.toLowerCase()}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {setup.practice !== 'whole' && (
            <p className="mt-1.5 text-[13px] text-ink-subtle">The other parts are built for you, so you only choose this one, {n} times.</p>
          )}
        </div>

        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Help</p>
          <button
            type="button"
            aria-pressed={setup.english}
            onClick={() => onChange({ ...setup, english: !setup.english })}
            data-testid="ab-english-toggle"
            className={`flex h-11 items-center gap-2 rounded-pill border px-3.5 text-[13px] font-semibold transition-colors duration-state ease-smooth active:scale-[.97]
              ${setup.english ? 'border-action bg-action-soft text-action-text' : 'border-hairline-strong text-ink-muted hover:bg-track hover:text-ink'}`}
          >
            <Languages size={16} aria-hidden="true" />
            English under the French
          </button>
        </div>
      </motion.section>

      <motion.div variants={item} className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Stat role="neutral" title="Answers you have built on this device">
          <span data-testid="ab-built-total">{built}</span> {built === 1 ? 'answer' : 'answers'} built so far
        </Stat>
        <Button size="lg" onClick={onStart} className="sm:min-w-[220px]" data-testid="ab-start">
          <Play size={16} aria-hidden="true" />
          Start · {n} answers
        </Button>
      </motion.div>
    </div>
  );
}
