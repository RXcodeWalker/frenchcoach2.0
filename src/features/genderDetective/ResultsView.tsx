import { motion, useReducedMotion } from 'framer-motion';
import { CheckCheck, Search, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Button } from '../../components/ui/Button';
import { StatTile } from '../../components/ui/StatTile';
import { CountUp } from '../../components/motion/CountUp';
import { celebrate, enter, enterReduced } from '../../components/motion/variants';
import { useSfxOnChange } from '../../services/sound/useSfx';
import { RULES_BY_ID } from '../../domain/gender/rules';
import { Stars } from '../gameKit/parts';
import type { Best } from '../gameKit/store';
import { MIN_FOCUSED, type Summary } from './engine';
import { HearButton } from './parts';
import { revealFor } from './reveal';

interface Props {
  summary: Summary;
  blitz: boolean;
  best: Best | null;
  newBest: boolean;
  /** Rule ids cracked for the first time in this round. */
  newlyCracked: readonly string[];
  /** How many words are in my case file now. */
  slipCount: number;
  canHear: boolean;
  onAgain: () => void;
  onDrillSlips: () => void;
  onDrillRule: (ruleId: string) => void;
  onGuide: () => void;
  onSetup: () => void;
  onExit: () => void;
}

const VERDICT = ['Keep investigating: the clues get easier.', 'A good start, detective.', 'Sharp work.', 'Case closed. Flawless.'] as const;
const ENDED = { clock: 'Time’s up.', strikes: 'Three strikes.', finished: '' } as const;

/**
 * The end of a round: the score and stars, four honest numbers, the rules cracked
 * for the first time, and every word that was missed with the rule it comes
 * under — each one a button for drilling that rule.
 */
export function ResultsView({ summary, blitz, best, newBest, newlyCracked, slipCount, canHear, onAgain, onDrillSlips, onDrillRule, onGuide, onSetup, onExit }: Props) {
  useSfxOnChange('complete', true, 200);
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;
  const percent = Math.round(summary.accuracy * 100);

  const seen = new Set<string>();
  const misses = summary.misses.filter(a => {
    if (seen.has(a.question.id)) return false;
    seen.add(a.question.id);
    return true;
  });
  const weakRules = [...summary.byRule.entries()].filter(([id, v]) => v.right < v.tried && RULES_BY_ID.has(id)).map(([id]) => RULES_BY_ID.get(id)!);

  return (
    <PageShell maxWidth="md" gap={16}>
      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <p className="text-eyebrow uppercase text-ink-subtle">{blitz ? `${ENDED[summary.endedBy ?? 'finished']} Round over` : 'Round over'}</p>
          {newBest && (
            <motion.span variants={celebrate} initial="hidden" animate="show" className="inline-flex h-7 items-center gap-1.5 rounded-pill bg-reward-soft px-2.5 text-[13px] font-semibold text-reward-text">
              <Trophy size={14} aria-hidden="true" />
              New best
            </motion.span>
          )}
        </div>
        <div className="mt-2 flex items-center gap-3">
          <p className="font-numeral text-num-xl text-ink" data-testid="gender-final-score">
            <CountUp value={summary.score} grouped />
          </p>
          <Stars value={summary.stars} size={22} />
        </div>
        <p className="mt-1 text-[14px] text-ink-muted" data-testid="gender-verdict-line">
          {VERDICT[summary.stars]}
          {best && !newBest ? ` Your best here is ${best.score}.` : ''}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatTile icon={<Target size={16} className="text-info-text" aria-hidden="true" />} value={blitz ? summary.right : `${percent}%`} label={blitz ? 'Right answers' : 'Right, no clues'} />
          <StatTile icon={<CheckCheck size={16} className="text-progress-text" aria-hidden="true" />} value={`${summary.right} of ${summary.answered}`} label="Answered right" />
          <StatTile icon={<Trophy size={16} className="text-ink-muted" aria-hidden="true" />} value={summary.bestStreak} label="Best run" />
          <StatTile icon={<Zap size={16} className="text-action-text" aria-hidden="true" />} value={`${summary.caught} of ${summary.exceptionsSeen}`} label="Exceptions caught" />
        </div>

        {newlyCracked.length > 0 && (
          <div className="mt-4 flex gap-3 rounded-control bg-progress-soft p-3 text-[14px] leading-[1.5] text-progress-text" data-testid="gender-cracked-now">
            <Sparkles size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p>
              {newlyCracked.length === 1 ? 'Rule cracked: ' : 'Rules cracked: '}
              <span className="font-semibold">{newlyCracked.map(id => RULES_BY_ID.get(id)?.label ?? id).join(', ')}</span>
            </p>
          </div>
        )}
      </motion.section>

      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h2 className="text-section text-ink">Evidence to go over</h2>
        {misses.length === 0 ? (
          <p className="mt-2 text-[14px] text-ink-muted">No slips this round. Try the next level, or hunt only exceptions.</p>
        ) : (
          <>
            <p className="mt-1 text-[13px] text-ink-subtle">
              {misses.length} {misses.length === 1 ? 'word' : 'words'} to look at. They are in your case file now: get one right twice in a row and it leaves.
            </p>
            <ul className="mt-3 divide-y divide-hairline" data-testid="gender-review">
              {misses.map(a => {
                const r = revealFor(a);
                return (
                  <li key={a.question.id} className="flex items-start gap-3 py-3">
                    <HearButton text={r.phrase} disabled={!canHear} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-semibold text-ink" lang="fr">{r.phrase}</p>
                      <p className="text-[13px] text-ink-muted">{r.answerLine}</p>
                      <p className="mt-1 text-[13px] leading-[1.5] text-ink-subtle">{r.ruleLine}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
        {weakRules.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Drill a rule that tripped you</p>
            <div className="flex flex-wrap gap-2">
              {weakRules.map(rule => (
                <button
                  key={rule.id}
                  type="button"
                  onClick={() => onDrillRule(rule.id)}
                  data-testid={`gender-drill-${rule.id}`}
                  className="flex h-11 items-center gap-2 rounded-pill border border-hairline-strong px-3.5 text-[13px] font-semibold text-ink-muted transition-colors duration-state ease-smooth hover:bg-track hover:text-ink active:scale-[.97]"
                >
                  <Search size={14} aria-hidden="true" />
                  {rule.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.section>

      <motion.div variants={item} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button size="lg" onClick={onAgain} className="sm:min-w-[180px]" data-testid="gender-again">Play again</Button>
        {slipCount >= MIN_FOCUSED && (
          <Button variant="secondary" size="lg" onClick={onDrillSlips} data-testid="gender-drill-slips">
            Drill my case file · {slipCount}
          </Button>
        )}
        <div className="flex gap-2 sm:ml-auto">
          <Button variant="quiet" size="md" onClick={onGuide}>Field guide</Button>
          <Button variant="quiet" size="md" onClick={onSetup}>Change settings</Button>
          <Button variant="quiet" size="md" onClick={onExit}>Back to Explore</Button>
        </div>
      </motion.div>
    </PageShell>
  );
}
