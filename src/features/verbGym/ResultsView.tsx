import { motion, useReducedMotion } from 'framer-motion';
import { CheckCheck, Flame, Target, Trophy, Volume2 } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Button } from '../../components/ui/Button';
import { PlayIconButton } from '../../components/ui/PlayButton';
import { StatTile } from '../../components/ui/StatTile';
import { CountUp } from '../../components/motion/CountUp';
import { celebrate, enter, enterReduced } from '../../components/motion/variants';
import { findVerb } from '../../data/verbs';
import { conjugate } from '../../domain/conjugation/conjugate';
import { TTS } from '../../services/tts/ttsService';
import { useSfxOnChange } from '../../services/sound/useSfx';
import { MIN_SLIPS } from './drill';
import { MIN_ANSWERS, type Summary } from './game';
import { FORM_INFO } from './forms';
import { Stars } from './parts';
import type { Best } from './store';

interface Props {
  summary: Summary;
  best: Best | null;
  newStreak: boolean;
  newCorrect: boolean;
  /** Whether the browser can say French (adds a play button to each slip). */
  canHear: boolean;
  onAgain: () => void;
  onDrill: () => void;
  onSetup: () => void;
  onExit: () => void;
}

const VERDICT = ['Keep going: it gets easier.', 'A good start.', 'Solid.', 'Automatic.'] as const;

/**
 * The end of a run: honest numbers, how each tense went, and — the part that
 * teaches — every (verb, tense) that was missed, with a voice, plus a drill made
 * only of those.
 */
export function ResultsView({ summary, best, newStreak, newCorrect, canHear, onAgain, onDrill, onSetup, onExit }: Props) {
  useSfxOnChange('complete', true, 200);
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;
  const percent = Math.round(summary.accuracy * 100);
  const { slips } = summary;
  const newBest = newStreak || newCorrect;

  return (
    <PageShell maxWidth="md" gap={16}>
      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <div className="flex items-center justify-between gap-3">
          <p className="text-eyebrow uppercase text-ink-subtle">Run over</p>
          {newBest && (
            <motion.span variants={celebrate} initial="hidden" animate="show" className="inline-flex h-7 items-center gap-1.5 rounded-pill bg-reward-soft px-2.5 text-[13px] font-semibold text-reward-text" data-testid="verbgym-new-best">
              <Trophy size={14} aria-hidden="true" />
              New best
            </motion.span>
          )}
        </div>
        <div className="mt-2 flex items-center gap-3">
          <p className="font-numeral text-num-xl text-ink" data-testid="verbgym-final-score"><CountUp value={summary.score} grouped /></p>
          <Stars value={summary.stars} size={22} />
        </div>
        <p className="mt-1 text-[14px] text-ink-muted" data-testid="verbgym-verdict">
          {summary.counts ? VERDICT[summary.stars] : `Answer ${MIN_ANSWERS} to earn stars and a best.`}
          {best && !newCorrect && best.correct > 0 ? ` Your best is ${best.correct} right in a run.` : ''}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatTile icon={<Target size={16} className="text-info-text" aria-hidden="true" />} value={`${percent}%`} label="Right" />
          <StatTile icon={<CheckCheck size={16} className="text-progress-text" aria-hidden="true" />} value={`${summary.right} of ${summary.answered}`} label="Fully right" />
          <StatTile icon={<Flame size={16} className="text-streak-text" aria-hidden="true" />} value={summary.bestStreak} label="Best clean streak" />
          <StatTile icon={<Trophy size={16} className="text-ink-muted" aria-hidden="true" />} value={summary.slips.length} label="To practise again" />
        </div>
      </motion.section>

      {summary.byForm.length > 0 && (
        <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
          <h2 className="text-section text-ink">How each tense went</h2>
          <ul className="mt-3 flex flex-col gap-3" data-testid="verbgym-by-form">
            {summary.byForm.map(t => {
              const pct = Math.round((t.credit / t.n) * 100);
              return (
                <li key={t.form} className="flex items-center gap-3">
                  <p className="w-40 shrink-0 text-[14px] text-ink">{FORM_INFO[t.form].fr}</p>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-pill bg-track" role="img" aria-label={`${pct}% right`}>
                    <div className="h-full rounded-pill bg-progress" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="w-24 shrink-0 text-right text-[13px] text-ink-muted"><span className="font-numeral">{pct}%</span> of {t.n}</p>
                </li>
              );
            })}
          </ul>
        </motion.section>
      )}

      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <h2 className="text-section text-ink">To practise again</h2>
        {slips.length === 0 ? (
          <p className="mt-2 text-[14px] text-ink-muted">Nothing missed. Try the next level, or a tense you have not chosen yet.</p>
        ) : (
          <>
            <p className="mt-1 text-[13px] text-ink-subtle">
              {slips.length} to look at. They are now in My slips: get one right twice in a row and it leaves.
            </p>
            <ul className="mt-3 divide-y divide-hairline" data-testid="verbgym-review">
              {slips.map(a => {
                const verb = findVerb(a.q.inf);
                const c = verb ? conjugate(verb, a.q.form, a.q.subject) : null;
                return (
                  <li key={`${a.q.inf}|${a.q.form}|${a.q.subject}`} className="flex items-start gap-3 py-3">
                    {canHear && c && (
                      <PlayIconButton prominent size={16} label={`Hear “${c.phrase}”`} icon={<Volume2 size={16} aria-hidden="true" />} play={() => TTS.speak(c.phrase)} />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-semibold text-ink" lang="fr">{c?.phrase ?? a.q.inf}</p>
                      <p className="text-[13px] text-ink-muted">
                        {FORM_INFO[a.q.form].fr} of <span lang="fr">{a.q.inf}</span>{verb ? ` (${verb.en})` : ''}
                      </p>
                      {a.given.trim() !== '' && a.q.mode !== 'hear-spell' && a.q.mode !== 'hear-tense' && (
                        <p className="mt-1 text-[13px] text-ink-subtle">You gave <span lang="fr" className="text-ink-muted">“{a.given.trim()}”</span>.</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </motion.section>

      <motion.div variants={item} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button size="lg" onClick={onAgain} className="sm:min-w-[180px]" data-testid="verbgym-again">Keep going</Button>
        {slips.length >= MIN_SLIPS && (
          <Button variant="secondary" size="lg" onClick={onDrill} data-testid="verbgym-drill">Drill these {slips.length}</Button>
        )}
        <div className="flex gap-2 sm:ml-auto">
          <Button variant="quiet" size="md" onClick={onSetup}>Change settings</Button>
          <Button variant="quiet" size="md" onClick={onExit}>Back to Explore</Button>
        </div>
      </motion.div>
    </PageShell>
  );
}
