import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Search } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { enter, enterReduced } from '../../components/motion/variants';
import { TWINS } from '../../data/genderDetective';
import type { Noun } from '../../data/genderDetective';
import { isCracked } from '../gameKit/store';
import { MIN_FOCUSED, canPlay, phraseOf, type Context } from './engine';
import { guideRows, type GuideFilter, type GuideRow } from './guide';
import { GenderTag, HearButton, StrengthTag, TrailDots } from './parts';

interface Props {
  trails: Readonly<Record<string, string>>;
  ctx: Context;
  canHear: boolean;
  /** Start a drill on one rule. */
  onDrill: (ruleId: string) => void;
}

const FILTERS: { id: GuideFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'm', label: 'Masculine' },
  { id: 'f', label: 'Feminine' },
  { id: 'tricky', label: 'Tricky' },
  { id: 'meaning', label: 'By meaning' },
];

const phrase = (n: Noun) => phraseOf(n);

/**
 * The field guide: every rule the game teaches, how far to trust it, words that
 * show it and the ones that break it, how you are doing on it, and a button to
 * drill it. The trust labels are this app's own rule of thumb (UNVALIDATED): no
 * official source grades French gender rules, and the guide says so.
 */
export function GuideView({ trails, ctx, canHear, onDrill }: Props) {
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;
  const [filter, setFilter] = useState<GuideFilter>('all');
  const [query, setQuery] = useState('');
  const rows = guideRows(filter, query);

  return (
    <PageShell maxWidth="md" gap={16}>
      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-action-text">Field guide</p>
        <h2 className="mt-2 text-title text-ink">The clues, and who breaks them</h2>
        <p className="mt-1.5 text-[15px] font-light leading-[1.6] text-ink-muted">
          A noun’s ending often tells you its gender. Each rule below shows how far to trust it. The trust labels are this app’s own rule of thumb, not an official grading, and endings are a guide, not a guarantee.
        </p>
        <div className="mt-4 flex flex-col gap-3">
          <Segmented<GuideFilter> label="Show rules" value={filter} onChange={setFilter} height={36} testIdPrefix="gender-guide-filter" options={FILTERS} />
          <label className="flex h-11 items-center gap-2 rounded-control border border-hairline-strong bg-surface px-3 text-[14px] text-ink-muted focus-within:border-action">
            <Search size={16} aria-hidden="true" />
            <span className="sr-only">Find a rule or a word</span>
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Try -age, tion or voyage"
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="none"
              data-testid="gender-guide-search"
              className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-subtle"
            />
          </label>
        </div>
      </motion.section>

      {rows.length === 0 && (
        <motion.p variants={item} className="rounded-card border border-hairline bg-surface p-5 text-[14px] text-ink-muted" data-testid="gender-guide-empty">
          No rule or word matches “{query.trim()}”. Try just the last few letters.
        </motion.p>
      )}

      {rows.map(row => (
        <RuleCard key={row.rule.id} row={row} trail={trails[row.rule.id]} ctx={ctx} canHear={canHear} onDrill={onDrill} />
      ))}

      {filter === 'all' && query.trim() === '' && (
        <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card" data-testid="gender-guide-twins">
          <h3 className="text-section text-ink">Twin words</h3>
          <p className="mt-1 text-[14px] leading-[1.5] text-ink-muted">Same spelling, different gender, different meaning. Learn each as a pair.</p>
          <ul className="mt-3 divide-y divide-hairline">
            {TWINS.map(t => (
              <li key={t.id} className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:gap-4">
                <p className="w-24 shrink-0 text-[16px] font-semibold text-ink" lang="fr">{t.fr}</p>
                <p className="text-[14px] text-ink-muted"><span lang="fr" className="font-semibold text-ink">un</span> {t.m}</p>
                <p className="text-[14px] text-ink-muted"><span lang="fr" className="font-semibold text-ink">une</span> {t.f}</p>
              </li>
            ))}
          </ul>
        </motion.section>
      )}
    </PageShell>
  );
}

function RuleCard({ row, trail, ctx, canHear, onDrill }: { row: GuideRow; trail: string | undefined; ctx: Context; canHear: boolean; onDrill: (ruleId: string) => void }) {
  const reduced = useReducedMotion();
  const { rule } = row;
  const cracked = isCracked(trail);
  const drillable = canPlay({ mode: 'call', level: 'B1', pace: 'steady', focus: 'rule', ruleId: rule.id }, ctx);

  return (
    <motion.section
      variants={reduced ? enterReduced : enter}
      className="flex flex-col gap-3 rounded-card border border-hairline bg-surface p-5 shadow-card"
      data-testid={`gender-rule-${rule.id}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-section text-ink" lang={rule.kind === 'ending' ? 'fr' : 'en'}>{rule.label}</h3>
        <div className="flex flex-wrap items-center gap-2">
          <GenderTag gender={rule.gender} />
          <StrengthTag strength={rule.strength} />
        </div>
      </div>
      <p className="text-[14px] leading-[1.55] text-ink-muted">{rule.tip}</p>

      <div>
        <p className="mb-1 text-eyebrow uppercase text-ink-subtle">{rule.gender === null ? 'Both ways' : 'Follows the rule'}</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {row.examples.map(n => (
            <li key={n.id} className="flex items-center gap-1.5 text-[14px] text-ink">
              <span lang="fr">{phrase(n)}</span>
              <span className="text-[12px] text-ink-subtle" lang="en">{n.en}</span>
            </li>
          ))}
        </ul>
      </div>

      {row.exceptions.length > 0 && (
        <div>
          <p className="mb-1 text-eyebrow uppercase text-ink-subtle">Breaks the rule</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1" data-testid={`gender-exceptions-${rule.id}`}>
            {row.exceptions.map(n => (
              <li key={n.id} className="flex items-center gap-1.5 text-[14px] text-ink">
                <span lang="fr" className="font-semibold">{phrase(n)}</span>
                <span className="text-[12px] text-ink-subtle" lang="en">{n.en}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
        <div className="flex flex-wrap items-center gap-3">
          <TrailDots trail={trail} />
          {cracked && (
            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-progress-text" data-testid={`gender-cracked-${rule.id}`}>
              <Check size={12} aria-hidden="true" /> Cracked
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {row.examples[0] && <HearButton text={phrase(row.examples[0])} disabled={!canHear} />}
          <Button variant="secondary" size="sm" disabled={!drillable} onClick={() => onDrill(rule.id)} data-testid={`gender-drill-rule-${rule.id}`}>
            {drillable ? 'Drill this rule' : `Needs ${MIN_FOCUSED}+ words`}
          </Button>
        </div>
      </div>
    </motion.section>
  );
}
