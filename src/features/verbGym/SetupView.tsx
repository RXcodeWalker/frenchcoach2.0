import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Ear, Keyboard, Mic, Play, Trophy } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Segmented } from '../../components/ui/Segmented';
import { Stat } from '../../components/ui/Stat';
import { enter, enterReduced } from '../../components/motion/variants';
import { VERBS } from '../../data/verbs';
import type { FormId, Level } from '../../domain/conjugation/types';
import { LEVELS } from '../../domain/conjugation/types';
import { buildPairs, canStart, MIN_SLIPS, POOLS, type Mode, type PoolId, type Setup } from './drill';
import { FORM_INFO, FORM_ORDER, FORM_PRESETS, formsForLevel } from './forms';
import { Stars } from './parts';
import type { Best } from './store';
import type { VoiceStatus } from './audio';

interface Props {
  setup: Setup;
  onChange: (next: Setup) => void;
  best: Best | null;
  slipIds: ReadonlySet<string>;
  /** Share of credit per tense over every run on this device. */
  tallies: Partial<Record<FormId, { n: number; credit: number }>>;
  sayOk: boolean;
  sayWhy: string;
  voice: VoiceStatus;
  onStart: () => void;
}

const RULES = [
  { Icon: Keyboard, title: 'Type it', body: 'Spell the form. Accents count, and a wrong answer is explained.' },
  { Icon: Mic, title: 'Say it', body: 'Say the phrase aloud. Silent endings (mange, manges, mangent) are one sound, and you are told so.' },
  { Icon: Ear, title: 'Hear it', body: 'Hear a form, then pick what you heard or name its tense. Choices never sound alike.' },
] as const;

const LEVEL_NOTES: Record<Level, string> = { A1: 'Essentials', A2: 'Everyday', B1: 'Confident', B2: 'Advanced' };
const NEW_AT: Record<Level, string> = {
  A1: 'present, passé composé, futur proche, imperative',
  A2: 'adds imparfait, futur simple, past participle',
  B1: 'adds conditional, plus-que-parfait, subjunctive, present participle',
  B2: 'adds futur antérieur, past conditional, past subjunctive, passé simple',
};

export function SetupView({ setup, onChange, best, slipIds, tallies, sayOk, sayWhy, voice, onStart }: Props) {
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;

  const pairs = useMemo(() => buildPairs(setup, slipIds), [setup, slipIds]);
  const ready = canStart(setup, pairs) && (setup.mode !== 'hear' || voice === 'ready');
  const slipPairs = useMemo(() => buildPairs({ ...setup, focus: 'slips' }, slipIds).length, [setup, slipIds]);
  const poolCounts = useMemo(() => {
    const out = {} as Record<PoolId, number>;
    for (const p of POOLS) {
      out[p.id] = VERBS.filter(v => LEVELS.indexOf(v.level) <= LEVELS.indexOf(setup.level) && (!p.tag || v.tags.includes(p.tag))).length;
    }
    return out;
  }, [setup.level]);

  const toggleForm = (f: FormId) => {
    const forms = setup.forms.includes(f) ? setup.forms.filter(x => x !== f) : FORM_ORDER.filter(x => x === f || setup.forms.includes(x));
    onChange({ ...setup, forms });
  };
  const hearOk = voice === 'ready';

  return (
    <div className="flex flex-col gap-4">
      <motion.section variants={item} className="rounded-card border border-hairline bg-surface p-5 shadow-card">
        <p className="text-eyebrow uppercase text-action-text">Conjugation gym</p>
        <h2 className="mt-2 text-title text-ink">Every verb, every tense, until it is automatic</h2>
        <p className="mt-1.5 text-[15px] font-light leading-[1.6] text-ink-muted">
          {VERBS.length} verbs and 15 forms, and the drill never runs out. Just for fun: it doesn’t earn XP or count towards your streak.
        </p>
        <ul className="mt-4 grid gap-3 md:grid-cols-3">
          {RULES.map(({ Icon, title, body }) => (
            <li key={title} className="flex gap-3 rounded-control bg-surface-recessed p-3">
              <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-action-soft text-action-text">
                <Icon size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-ink">{title}</p>
                <p className="mt-0.5 text-[13px] font-normal leading-[1.45] text-ink-muted">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </motion.section>

      <motion.section variants={item} className="flex flex-col gap-5 rounded-card border border-hairline bg-surface p-5 shadow-card">
        <div>
          <p className="mb-2 text-eyebrow uppercase text-ink-subtle">How you answer</p>
          <Segmented<Mode>
            label="How you answer"
            value={setup.mode}
            onChange={mode => onChange({ ...setup, mode })}
            height={60}
            testIdPrefix="verbgym-mode"
            options={[
              { id: 'type', label: 'Type it', note: 'Spell the form' },
              { id: 'say', label: 'Say it', note: sayOk ? 'Say it aloud' : 'Not available', disabled: !sayOk },
              { id: 'hear', label: 'Hear it', note: hearOk ? 'Pick what you heard' : 'Not available', disabled: !hearOk },
              { id: 'mixed', label: 'Mixed', note: 'All you can' },
            ]}
          />
          {!sayOk && <p className="mt-1.5 text-[13px] text-ink-subtle" data-testid="verbgym-say-why">Say it is off: {sayWhy}</p>}
          {voice === 'none' && <p className="mt-1.5 text-[13px] text-ink-subtle">Hear it is off: this device has no French voice in its speech settings.</p>}
        </div>

        {!setup.only && (
          <div>
            <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Level</p>
              <Segmented<Level>
                label="Level"
                value={setup.level}
                onChange={level => onChange({ ...setup, level, forms: formsForLevel(level) })}
                height={60}
                testIdPrefix="verbgym-level"
                options={LEVELS.map(l => ({ id: l, label: LEVEL_NOTES[l], note: l }))}
              />
              <p className="mt-1.5 text-[13px] text-ink-subtle">{NEW_AT[setup.level]}. Verbs at this level and easier.</p>
          </div>
        )}

          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-eyebrow uppercase text-ink-subtle">Tenses · {setup.forms.length} chosen</p>
              <div className="flex flex-wrap gap-1.5">
                {FORM_PRESETS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onChange({ ...setup, forms: p.forms })}
                    data-testid={`verbgym-preset-${p.id}`}
                    className="h-8 rounded-pill border border-hairline-strong px-3 text-[13px] font-semibold text-ink-muted transition-colors duration-state ease-smooth hover:bg-track hover:text-ink"
                  >
                    {p.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => onChange({ ...setup, forms: formsForLevel(setup.level) })}
                  data-testid="verbgym-preset-level"
                  className="h-8 rounded-pill border border-hairline-strong px-3 text-[13px] font-semibold text-ink-muted transition-colors duration-state ease-smooth hover:bg-track hover:text-ink"
                >
                  All at my level
                </button>
              </div>
            </div>
            <div role="group" aria-label="Tenses" className="flex flex-wrap gap-2">
              {FORM_ORDER.map(f => {
                const on = setup.forms.includes(f);
                const t = tallies[f];
                const pct = t && t.n >= 5 ? Math.round((t.credit / t.n) * 100) : null;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleForm(f)}
                    data-testid={`verbgym-form-${f}`}
                    className={`flex h-11 items-center gap-2 rounded-pill border px-3.5 text-[13px] font-semibold transition-colors duration-state ease-smooth active:scale-[.97]
                      ${on ? 'border-action bg-action-soft text-action-text' : 'border-hairline-strong text-ink-muted hover:bg-track hover:text-ink'}`}
                  >
                    {FORM_INFO[f].fr}
                    {pct !== null && <span className={`font-numeral ${on ? 'text-action-text' : 'text-ink-subtle'}`} title="Your accuracy so far">{pct}%</span>}
                  </button>
                );
              })}
            </div>
          </div>

        {!setup.only && (
            <div>
              <p className="mb-2 text-eyebrow uppercase text-ink-subtle">Verbs</p>
              <div role="group" aria-label="Verbs" className="flex flex-wrap gap-2">
                {POOLS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={setup.pool === p.id && setup.focus === 'any'}
                    onClick={() => onChange({ ...setup, pool: p.id, focus: 'any' })}
                    data-testid={`verbgym-pool-${p.id}`}
                    title={p.note}
                    className={`flex h-11 items-center gap-2 rounded-pill border px-3.5 text-[13px] font-semibold transition-colors duration-state ease-smooth active:scale-[.97]
                      ${setup.pool === p.id && setup.focus === 'any' ? 'border-action bg-action-soft text-action-text' : 'border-hairline-strong text-ink-muted hover:bg-track hover:text-ink'}`}
                  >
                    {p.label}
                    <span className={`font-numeral ${setup.pool === p.id && setup.focus === 'any' ? 'text-action-text' : 'text-ink-subtle'}`}>{poolCounts[p.id]}</span>
                  </button>
                ))}
                {(slipPairs >= MIN_SLIPS || setup.focus === 'slips') && (
                  <button
                    type="button"
                    aria-pressed={setup.focus === 'slips'}
                    onClick={() => onChange({ ...setup, focus: setup.focus === 'slips' ? 'any' : 'slips' })}
                    data-testid="verbgym-focus-slips"
                    className={`flex h-11 items-center gap-2 rounded-pill border px-3.5 text-[13px] font-semibold transition-colors duration-state ease-smooth active:scale-[.97]
                      ${setup.focus === 'slips' ? 'border-action bg-action-soft text-action-text' : 'border-hairline-strong text-ink-muted hover:bg-track hover:text-ink'}`}
                  >
                    My slips
                    <span className={`font-numeral ${setup.focus === 'slips' ? 'text-action-text' : 'text-ink-subtle'}`}>{slipPairs}</span>
                  </button>
                )}
              </div>
              <p className="mt-2 text-[13px] leading-[1.5] text-ink-subtle">
                {setup.focus === 'slips'
                  ? 'Verbs and tenses you missed before, from every level. Get one right twice in a row and it leaves the list.'
                  : POOLS.find(p => p.id === setup.pool)?.note}
              </p>
            </div>
        )}
        {setup.only && (
          <p className="text-[14px] text-ink-muted" data-testid="verbgym-only">
            Drilling one verb: <span lang="fr" className="font-semibold text-ink">{setup.only}</span>, in the tenses you chose.
            <button type="button" className="ml-2 font-semibold text-action-text underline" onClick={() => onChange({ ...setup, only: undefined })}>Back to all verbs</button>
          </p>
        )}
      </motion.section>

      {setup.mode === 'hear' && voice === 'none' && (
        <motion.div variants={item} role="alert" className="flex gap-3 rounded-card border border-correction bg-correction-soft p-4 text-[14px] leading-[1.5] text-correction-text">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>This device can’t speak French, so there is nothing to hear. An English voice reading French would teach the wrong sound. Pick Type it.</p>
        </motion.div>
      )}

      <motion.div variants={item} className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {best && (best.correct > 0 || best.streak > 0) ? (
            <Stat role="neutral" soft icon={<Trophy size={14} />}>
              Best: {best.correct > 0 ? `${best.correct} right in a run` : ''}{best.correct > 0 && best.streak > 0 ? ' · ' : ''}{best.streak > 0 ? `${best.streak} in a row` : ''}
            </Stat>
          ) : (
            <Stat role="neutral">No best yet on this setting</Stat>
          )}
          {best && best.correct > 0 && <Stars value={best.stars} size={16} />}
        </div>
        <Button size="lg" onClick={onStart} disabled={!ready} className="sm:min-w-[220px]" data-testid="verbgym-start">
          <Play size={16} aria-hidden="true" />
          {ready ? `Start · ${pairs.length.toLocaleString('en-GB')} to practise` : setup.forms.length === 0 && !setup.only ? 'Choose a tense' : 'Start'}
        </Button>
      </motion.div>
    </div>
  );
}
