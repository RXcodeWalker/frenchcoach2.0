import { useMemo, useState } from 'react';
import {
  MAX_SUPPORTED_NUMBER,
  NUMBER_PRESETS,
  TOOLS_LIST,
  numberToFrench,
  type NumberDialect,
} from '../../../data/reference/tools';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { SpeakButton } from './SpeakButton';
import { ToolsShell } from './ToolsShell';

const TOOL = TOOLS_LIST.find((t) => t.slug === 'number-converter')!;

export function NumberConverterPage() {
  const [rawInput, setRawInput] = useState('1984');
  const [dialect, setDialect] = useState<NumberDialect>('france');

  const parsed = useMemo(() => {
    const cleaned = rawInput.replace(/[\s,._]/g, '');
    if (cleaned === '') return { error: 'Enter any whole number from 0 to 999,999,999,999.' };
    if (!/^\d+$/.test(cleaned)) return { error: 'Please enter digits only (0–9).' };
    const n = Number(cleaned);
    if (!Number.isSafeInteger(n) || n > MAX_SUPPORTED_NUMBER) {
      return { error: 'Numbers up to 999,999,999,999 are supported.' };
    }
    return { result: numberToFrench(n, dialect) };
  }, [rawInput, dialect]);

  return (
    <ToolsShell tool={TOOL}>
      <section
        aria-label="Number converter"
        className="rounded-2xl border mk-hairline p-6 md:p-7 space-y-6"
        style={{ background: 'var(--mk-surface)' }}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex-1 min-w-[220px]">
            <label htmlFor="french-number-input" className="block text-sm font-semibold mb-2">
              Enter a number (0 – 999,999,999+)
            </label>
            <input
              id="french-number-input"
              type="text"
              inputMode="numeric"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="e.g. 80 or 2026"
              className="mk-focus w-full rounded-xl border mk-hairline-strong px-4 py-3 text-lg font-medium min-h-[44px]"
              style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
            />
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">French variety</legend>
            <div
              className="inline-flex rounded-xl border mk-hairline p-1 gap-1"
              style={{ background: 'var(--mk-card)' }}
            >
              <button
                type="button"
                onClick={() => setDialect('france')}
                aria-pressed={dialect === 'france'}
                className="mk-focus rounded-lg px-3.5 py-2 text-sm font-medium min-h-[44px] transition-colors"
                style={{
                  background: dialect === 'france' ? 'var(--mk-accent-strong)' : 'transparent',
                  color: dialect === 'france' ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                }}
              >
                France
              </button>
              <button
                type="button"
                onClick={() => setDialect('belgium-swiss')}
                aria-pressed={dialect === 'belgium-swiss'}
                className="mk-focus rounded-lg px-3.5 py-2 text-sm font-medium min-h-[44px] transition-colors"
                style={{
                  background:
                    dialect === 'belgium-swiss' ? 'var(--mk-accent-strong)' : 'transparent',
                  color:
                    dialect === 'belgium-swiss' ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                }}
              >
                Belgium / Switzerland
              </button>
            </div>
          </fieldset>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide mr-1" style={FAINT}>
            Try:
          </span>
          {NUMBER_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setRawInput(String(preset))}
              className="mk-focus rounded-lg border mk-hairline px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--mk-accent)]"
              style={{ background: 'var(--mk-card)', color: 'var(--mk-ink-muted)' }}
            >
              {preset.toLocaleString('en-US')}
            </button>
          ))}
        </div>

        {parsed.error ? (
          <p
            role="alert"
            className="rounded-xl border px-4 py-3 text-sm font-medium"
            style={{ borderColor: 'var(--mk-bad)', color: 'var(--mk-bad)' }}
          >
            {parsed.error}
          </p>
        ) : (
          parsed.result && (
            <div className="space-y-5">
              <div
                className="rounded-xl border mk-hairline p-5 flex flex-wrap items-center justify-between gap-4"
                style={{ background: 'var(--mk-card)' }}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                    In French ({dialect === 'france' ? 'France' : 'Belgium / Switzerland'})
                  </p>
                  <p className="font-display text-2xl md:text-3xl leading-snug">
                    <Fr>{parsed.result.words}</Fr>
                  </p>
                </div>
                <SpeakButton text={parsed.result.words} label="Listen in French" />
              </div>

              {parsed.result.dialectNote && (
                <p
                  className="rounded-xl border px-4 py-3 text-sm leading-relaxed"
                  style={{
                    borderColor: 'var(--mk-accent)',
                    background: 'var(--mk-accent-soft)',
                    color: 'var(--mk-ink)',
                  }}
                >
                  {parsed.result.dialectNote}
                </p>
              )}

              <div>
                <h2 className="font-display text-xl mb-3">How it is built</h2>
                <ul className="space-y-2">
                  {parsed.result.breakdown.map((step, i) => (
                    <li
                      key={`${step.value}-${i}`}
                      className="rounded-xl border mk-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      style={{ background: 'var(--mk-card)' }}
                    >
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                          {step.value}
                        </span>
                        <p className="text-base font-semibold">
                          <Fr>{step.french}</Fr>
                        </p>
                      </div>
                      <p className="text-sm sm:text-right max-w-md" style={MUTED}>
                        {step.rule}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        )}
      </section>
    </ToolsShell>
  );
}
