import { useMemo, useState } from 'react';
import {
  GENDER_PRESETS,
  TOOLS_LIST,
  guessGender,
} from '../../../data/reference/tools';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { SpeakButton } from './SpeakButton';
import { ToolsShell } from './ToolsShell';

const TOOL = TOOLS_LIST.find((t) => t.slug === 'gender-guesser')!;

export function GenderGuesserPage() {
  const [noun, setNoun] = useState('problème');

  const outcome = useMemo(() => {
    const trimmed = noun.trim();
    if (!trimmed) return { error: 'Enter a French noun (with or without le / la / un / une).' };
    try {
      return { result: guessGender(trimmed) };
    } catch {
      return { error: 'Please enter a French noun.' };
    }
  }, [noun]);

  return (
    <ToolsShell tool={TOOL}>
      <section
        aria-label="Gender guesser"
        className="rounded-2xl border mk-hairline p-6 md:p-7 space-y-6"
        style={{ background: 'var(--mk-surface)' }}
      >
        <div>
          <label htmlFor="gender-noun-input" className="block text-sm font-semibold mb-2">
            Enter a French noun
          </label>
          <input
            id="gender-noun-input"
            type="text"
            value={noun}
            onChange={(e) => setNoun(e.target.value)}
            placeholder="e.g. maison, problème, université"
            className="mk-focus w-full rounded-xl border mk-hairline-strong px-4 py-3 text-lg font-medium min-h-[44px]"
            style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide mr-1" style={FAINT}>
            Try:
          </span>
          {GENDER_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setNoun(preset)}
              className="mk-focus rounded-lg border mk-hairline px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--mk-accent)]"
              style={{ background: 'var(--mk-card)', color: 'var(--mk-ink-muted)' }}
            >
              <Fr>{preset}</Fr>
            </button>
          ))}
        </div>

        {outcome.error ? (
          <p className="text-sm" style={MUTED}>
            {outcome.error}
          </p>
        ) : (
          outcome.result && (
            <div className="space-y-4">
              <div
                className="rounded-xl border mk-hairline p-5 flex flex-wrap items-center justify-between gap-4"
                style={{ background: 'var(--mk-card)' }}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full border"
                      style={{
                        borderColor:
                          outcome.result.gender === 'masculin'
                            ? 'var(--mk-accent)'
                            : 'var(--mk-good)',
                        color:
                          outcome.result.gender === 'masculin'
                            ? 'var(--mk-accent)'
                            : 'var(--mk-good)',
                      }}
                    >
                      {outcome.result.gender}
                    </span>
                    <span className="text-xs font-medium" style={FAINT}>
                      {outcome.result.confidence === 'exact'
                        ? 'Known word / exception'
                        : outcome.result.confidence === 'high'
                          ? 'High-confidence ending rule'
                          : 'General ending pattern'}
                    </span>
                  </div>
                  <p className="font-display text-2xl md:text-3xl">
                    <Fr>{outcome.result.withDefinite}</Fr>
                    <span className="mx-2 text-lg font-normal" style={FAINT}>
                      /
                    </span>
                    <Fr>{outcome.result.withIndefinite}</Fr>
                  </p>
                </div>

                <SpeakButton
                  text={`${outcome.result.withDefinite}, ${outcome.result.withIndefinite}`}
                  label="Listen"
                />
              </div>

              <div
                className="rounded-xl border mk-hairline p-5 space-y-2"
                style={{ background: 'var(--mk-card)' }}
              >
                <h2 className="font-display text-lg">{outcome.result.ruleTitle}</h2>
                <p className="text-sm leading-relaxed" style={MUTED}>
                  {outcome.result.explanation}
                </p>
                {outcome.result.exceptionNote && (
                  <p className="text-xs leading-relaxed pt-1" style={FAINT}>
                    {outcome.result.exceptionNote}
                  </p>
                )}
              </div>
            </div>
          )
        )}
      </section>
    </ToolsShell>
  );
}
