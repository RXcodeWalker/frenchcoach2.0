import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Play, Search, Shuffle, Trophy, X } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { Stat } from '../../components/ui/Stat';
import { enter, enterReduced, fill } from '../../components/motion/variants';
import { RULES_BY_ID } from '../../domain/gender/rules';
import type { GenderLevel } from '../../data/genderDetective';
import { Stars } from '../gameKit/parts';
import type { Best } from '../gameKit/store';
import { BLITZ_MS, MAX_STRIKES, STEADY_SIZE, canPlay, minimumFor, poolSize, type Context, type Focus, type Mode, type Pace, type Setup } from './engine';
import { RANKS, rankFor, RULE_COUNT } from './progress';

interface Props {
  setup: Setup;
  onChange: (next: Setup) => void;
  best: Best | null;
  ctx: Context;
  /** How many rules the learner has cracked. */
  cracked: number;
  onStart: () => void;
  onGuide: () => void;
}

const MODE_NOTES: Record<Mode, string> = {
  call: 'Un or une? Call the gender of a word.',
  breaker: 'Four words share an ending. One breaks the rule.',
  twins: 'Same spelling, two meanings: le tour or la tour?',
};

const LEVELS: { id: GenderLevel; label: string; note: string }[] = [
  { id: 'A1', label: 'Warm-up', note: 'A1' },
  { id: 'A2', label: 'Exam level', note: 'A2' },
  { id: 'B1', label: 'Stretch', note: 'B1' },
];

export function SetupView({ setup, onChange, best, ctx, cracked, onStart, onGuide }: Props) {
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;
  const rank = rankFor(cracked);
  const share = cracked / RULE_COUNT;

  const counts = useMemo(() => {
    const at = (focus: Focus) => poolSize({ ...setup, focus, ruleId: null }, ctx);
    return { any: at('any'), exceptions: at('exceptions'), slips: at('slips') };
  }, [setup, ctx]);

  const ready = canPlay(setup, ctx);
  const size = Math.min(STEADY_SIZE, poolSize(setup, ctx));
  const ruleLabel = setup.ruleId ? RULES_BY_ID.get(setup.ruleId)?.label : undefined;

  const focuses: { id: Focus; label: string; count: number; show: boolean }[] = [
    { id: 'any', label: 'Anything', count: counts.any, show: true },
    { id: 'exceptions', label: 'Exceptions', count: counts.exceptions, show: setup.mode === 'call' && counts.exceptions >= minimumFor({ ...setup, focus: 'exceptions' }) },
    { id: 'slips', label: 'My case file', count: counts.slips, show: counts.slips >= minimumFor({ ...setup, focus: 'slips' }) || setup.focus === 'slips' },
  ];

  return (
    <PageShell maxWidth="md" gap={16}>
      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-action-text">Grammar game</p>
        <h2 className="mt-2 text-title text-ink">Gender Detective</h2>
        <p className="mt-1.5 text-[15px] font-light leading-[1.6] text-ink-muted">
          French nouns often give their gender away in how they end. Learn the clues, then catch the words that break them. Just for fun: it doesn't earn XP or count towards your streak.
        </p>

        <div className="mt-4 rounded-control bg-surface-recessed p-4" data-testid="gender-casefile">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[15px] font-semibold text-ink">
              Case file: <span data-testid="gender-rank">{rank.name}</span>
            </p>
            <p className="font-numeral text-[14px] text-ink-muted">
              <span data-testid="gender-cracked">{cracked}</span> of {RULE_COUNT} rules cracked
            </p>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-pill bg-track" role="progressbar" aria-valuemin={0} aria-valuemax={RULE_COUNT} aria-valuenow={cracked} aria-label="Rules cracked">
            <motion.div className="h-full rounded-pill bg-progress" initial={false} animate={{ width: `${share * 100}%` }} transition={reduced ? { duration: 0 } : fill(0)} />
          </div>
          <p className="mt-2 text-[13px] leading-[1.5] text-ink-subtle">
            {rank.next
              ? `${rank.next.needs} more ${rank.next.needs === 1 ? 'rule' : 'rules'} to make ${rank.next.name}. A rule is cracked when you get most of its last answers right with no hint.`
              : `You have reached the top rank, ${RANKS[RANKS.length - 1].name}.`}
          </p>
        </div>

        <div className="mt-4">
          <Button variant="secondary" size="md" onClick={onGuide} data-testid="gender-open-guide">
            <BookOpen size={16} aria-hidden="true" />
            Open the field guide
          </Button>
        </div>
      </motion.section>

      <motion.section variants={item} className="flex flex-col gap-5 rounded-card border border-hairline bg-surface p-5 shadow-card">
        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">The case</p>
          <Segmented<Mode>
            label="The case"
            value={setup.mode}
            onChange={mode => onChange({ ...setup, mode, focus: 'any', ruleId: null })}
            height={60}
            testIdPrefix="gender-mode"
            options={[
              { id: 'call', label: 'Call it', note: 'Un or une' },
              { id: 'breaker', label: 'Rule-breaker', note: 'Spot the odd one' },
              { id: 'twins', label: 'Twin words', note: 'Two meanings' },
            ]}
          />
          <p className="mt-1.5 text-[13px] text-ink-subtle">{MODE_NOTES[setup.mode]}</p>
        </div>

        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Level</p>
          <Segmented<GenderLevel>
            label="Level"
            value={setup.level}
            onChange={level => onChange({ ...setup, level })}
            height={60}
            testIdPrefix="gender-level"
            options={LEVELS.map(l => ({ id: l.id, label: l.label, note: l.note, disabled: setup.focus === 'slips' || setup.focus === 'rule' }))}
          />
          {(setup.focus === 'slips' || setup.focus === 'rule') && <p className="mt-1.5 text-[13px] text-ink-subtle">This drill looks across every level.</p>}
        </div>

        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Pace</p>
          <Segmented<Pace>
            label="Pace"
            value={setup.pace}
            onChange={pace => onChange({ ...setup, pace })}
            height={60}
            testIdPrefix="gender-pace"
            options={[
              { id: 'steady', label: 'Steady', note: `${STEADY_SIZE} questions · hints` },
              { id: 'blitz', label: 'Beat the clock', note: `${BLITZ_MS / 1000} s · ${MAX_STRIKES} strikes` },
            ]}
          />
        </div>

        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Focus</p>
          <div role="group" aria-label="Focus" className="flex flex-wrap gap-2">
            {focuses
              .filter(f => f.show)
              .map(f => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={setup.focus === f.id}
                  onClick={() => onChange({ ...setup, focus: f.id, ruleId: null })}
                  data-testid={`gender-focus-${f.id}`}
                  className={`flex h-11 items-center gap-2 rounded-pill border px-3.5 text-[13px] font-semibold transition-colors duration-state ease-smooth active:scale-[.97]
                    ${setup.focus === f.id ? 'border-action bg-action-soft text-action-text' : 'border-hairline-strong text-ink-muted hover:bg-track hover:text-ink'}`}
                >
                  {f.label}
                  <span className={`font-numeral ${setup.focus === f.id ? 'text-action-text' : 'text-ink-subtle'}`}>{f.count}</span>
                </button>
              ))}
            {setup.focus === 'rule' && ruleLabel && (
              <button
                type="button"
                aria-pressed="true"
                title="Clear this drill"
                onClick={() => onChange({ ...setup, focus: 'any', ruleId: null })}
                data-testid="gender-focus-rule"
                className="flex h-11 items-center gap-2 rounded-pill border border-action bg-action-soft px-3.5 text-[13px] font-semibold text-action-text"
              >
                <Search size={14} aria-hidden="true" />
                Drill: {ruleLabel}
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="mt-2 text-[13px] leading-[1.5] text-ink-subtle">
            {setup.focus === 'exceptions'
              ? 'Only words that break their ending’s rule: la main, le côté, le stade.'
              : setup.focus === 'slips'
                ? 'Words you missed before. Get one right twice in a row and it leaves the file.'
                : setup.focus === 'rule'
                  ? 'Every word that follows this rule, and the ones that break it.'
                  : 'A mix across the rules. Exceptions turn up more often than they would by chance.'}
          </p>
        </div>
      </motion.section>

      <motion.div variants={item} className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {best ? (
            <Stat role="neutral" soft icon={<Trophy size={14} />}>
              Best {best.score} · {best.accuracy}%
            </Stat>
          ) : (
            <Stat role="neutral">No best yet on this setting</Stat>
          )}
          {best && <Stars value={best.stars} size={16} />}
        </div>
        <Button size="lg" onClick={onStart} disabled={!ready} className="sm:min-w-[200px]" data-testid="gender-start">
          {setup.pace === 'blitz' ? <Shuffle size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {setup.pace === 'blitz' ? `Start · ${BLITZ_MS / 1000} seconds` : `Start · ${size} questions`}
        </Button>
      </motion.div>
    </PageShell>
  );
}
