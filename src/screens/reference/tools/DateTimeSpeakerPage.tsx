import { useMemo, useState } from 'react';
import {
  TOOLS_LIST,
  formatFrenchDateTime,
} from '../../../data/reference/tools';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { SpeakButton } from './SpeakButton';
import { ToolsShell } from './ToolsShell';

const TOOL = TOOLS_LIST.find((t) => t.slug === 'date-time-speaker')!;

const TIME_PRESETS = [
  { label: 'Noon (12:00)', time: '12:00' },
  { label: '2:15 PM', time: '14:15' },
  { label: '2:30 PM', time: '14:30' },
  { label: '2:45 PM', time: '14:45' },
  { label: 'Midnight (00:00)', time: '00:00' },
  { label: '9:30 PM', time: '21:30' },
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function DateTimeSpeakerPage() {
  // Deterministic initial values for SSR/prerender consistency
  const [isoDate, setIsoDate] = useState('2026-12-01');
  const [isoTime, setIsoTime] = useState('14:15');

  const handleNow = () => {
    const now = new Date();
    setIsoDate(`${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`);
    setIsoTime(`${pad2(now.getHours())}:${pad2(now.getMinutes())}`);
  };

  const formatted = useMemo(() => {
    try {
      return { result: formatFrenchDateTime(isoDate, isoTime) };
    } catch {
      return { error: 'Please select a valid date and time.' };
    }
  }, [isoDate, isoTime]);

  return (
    <ToolsShell tool={TOOL}>
      <section
        aria-label="Date and time speaker"
        className="rounded-2xl border mk-hairline p-6 md:p-7 space-y-6"
        style={{ background: 'var(--mk-surface)' }}
      >
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex-1 min-w-[180px]">
            <label htmlFor="french-date-input" className="block text-sm font-semibold mb-2">
              Date
            </label>
            <input
              id="french-date-input"
              type="date"
              value={isoDate}
              onChange={(e) => setIsoDate(e.target.value)}
              className="mk-focus w-full rounded-xl border mk-hairline-strong px-4 py-2.5 text-base min-h-[44px]"
              style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
            />
          </div>

          <div className="flex-1 min-w-[160px]">
            <label htmlFor="french-time-input" className="block text-sm font-semibold mb-2">
              Time
            </label>
            <input
              id="french-time-input"
              type="time"
              value={isoTime}
              onChange={(e) => setIsoTime(e.target.value)}
              className="mk-focus w-full rounded-xl border mk-hairline-strong px-4 py-2.5 text-base min-h-[44px]"
              style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
            />
          </div>

          <button
            type="button"
            onClick={handleNow}
            className="mk-focus mk-cta rounded-xl px-5 py-2.5 text-sm font-semibold min-h-[44px]"
          >
            Now
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide mr-1" style={FAINT}>
            Quick times:
          </span>
          {TIME_PRESETS.map((preset) => (
            <button
              key={preset.time}
              type="button"
              onClick={() => setIsoTime(preset.time)}
              className="mk-focus rounded-lg border mk-hairline px-2.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--mk-accent)]"
              style={{ background: 'var(--mk-card)', color: 'var(--mk-ink-muted)' }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {formatted.error ? (
          <p className="text-sm" style={MUTED}>
            {formatted.error}
          </p>
        ) : (
          formatted.result && (
            <div className="space-y-4">
              <div
                className="rounded-xl border mk-hairline p-5 flex flex-wrap items-center justify-between gap-4"
                style={{ background: 'var(--mk-card)' }}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                    French date
                  </p>
                  <p className="font-display text-2xl">
                    <Fr>{formatted.result.dateText}</Fr>
                  </p>
                  <p className="text-sm mt-1" style={MUTED}>
                    Spoken: <Fr>{formatted.result.dateSpoken}</Fr>
                  </p>
                </div>
                <SpeakButton text={formatted.result.dateSpoken} label="Hear date" />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div
                  className="rounded-xl border mk-hairline p-5 flex flex-col justify-between gap-4"
                  style={{ background: 'var(--mk-card)' }}
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                      12-hour conversational
                    </p>
                    <p className="font-display text-xl md:text-2xl">
                      <Fr>{formatted.result.time12h}</Fr>
                    </p>
                    {formatted.result.time12hWithPeriod !== formatted.result.time12h && (
                      <p className="text-sm mt-1" style={MUTED}>
                        Full: <Fr>{formatted.result.time12hWithPeriod}</Fr>
                      </p>
                    )}
                  </div>
                  <div>
                    <SpeakButton text={formatted.result.time12hWithPeriod} label="Hear 12h" compact />
                  </div>
                </div>

                <div
                  className="rounded-xl border mk-hairline p-5 flex flex-col justify-between gap-4"
                  style={{ background: 'var(--mk-card)' }}
                >
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                      24-hour official
                    </p>
                    <p className="font-display text-xl md:text-2xl">
                      <Fr>{formatted.result.time24h}</Fr>
                    </p>
                    <p className="text-sm mt-1" style={MUTED}>
                      Used on timetables, tickets, and news.
                    </p>
                  </div>
                  <div>
                    <SpeakButton text={formatted.result.time24h} label="Hear 24h" compact />
                  </div>
                </div>
              </div>

              <div
                className="rounded-xl border mk-hairline p-5 space-y-2"
                style={{ background: 'var(--mk-card)' }}
              >
                <h2 className="font-display text-lg">Grammar notes</h2>
                <ul className="list-disc pl-5 space-y-1 text-sm" style={MUTED}>
                  {formatted.result.notes.map((note) => (
                    <li key={note}>{note}</li>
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
