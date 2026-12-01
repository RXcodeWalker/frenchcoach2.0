import { useMemo, useState } from 'react';
import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { getPublicToolsSeo } from '../../config/publicToolsSeo';
import { MONTHS, dateToFrenchPhrase, timeToFrenchPhrase } from '../../domain/frenchTools/dateTimeFrench';
import { TOOL_DATES_PATH, TOOLS_HUB_PATH } from '../../data/publicTools/paths';
import { Eyebrow, Fr, PracticePanel } from '../publicContent/parts';
import { MUTED } from '../publicContent/styles';
import { SpeakFrenchButton } from './SpeakFrenchButton';

export function DatesTool() {
  const [day, setDay] = useState(21);
  const [month, setMonth] = useState(12);
  const [year, setYear] = useState(2026);
  const [hours, setHours] = useState(14);
  const [minutes, setMinutes] = useState(30);
  const [mode, setMode] = useState<'date' | 'time'>('date');

  const phrase = useMemo(() => {
    if (mode === 'date') return dateToFrenchPhrase(day, month, year);
    return timeToFrenchPhrase(hours, minutes);
  }, [mode, day, month, year, hours, minutes]);

  return (
    <MarketingLayout
      route={TOOL_DATES_PATH}
      seo={getPublicToolsSeo(TOOL_DATES_PATH)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Free French tools', href: TOOLS_HUB_PATH },
        { label: 'Date and time speaker' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-10">
        <header>
          <Eyebrow>Free tool</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">French date and time speaker</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Build a calendar date or a 24-hour clock time in French words, then listen with your browser’s French voice
            — handy for Paper 3 when you talk about birthdays, holidays or daily routine.
          </p>
        </header>

        <div className="flex gap-2 text-sm">
          <button
            type="button"
            className={`mk-focus rounded-lg px-3 py-1.5 border mk-hairline ${mode === 'date' ? 'font-semibold' : ''}`}
            onClick={() => setMode('date')}
          >
            Date
          </button>
          <button
            type="button"
            className={`mk-focus rounded-lg px-3 py-1.5 border mk-hairline ${mode === 'time' ? 'font-semibold' : ''}`}
            onClick={() => setMode('time')}
          >
            Time
          </button>
        </div>

        <section className="rounded-xl border mk-hairline p-6 space-y-4" style={{ background: 'var(--mk-surface)' }}>
          {mode === 'date' ? (
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block text-sm">
                Day
                <input
                  type="number"
                  min={1}
                  max={31}
                  className="mt-1 w-full rounded-lg border mk-hairline px-3 py-2"
                  value={day}
                  onChange={(e) => setDay(Number(e.target.value))}
                />
              </label>
              <label className="block text-sm">
                Month
                <select
                  className="mt-1 w-full rounded-lg border mk-hairline px-3 py-2"
                  value={month}
                  onChange={(e) => setMonth(Number(e.target.value))}
                >
                  {MONTHS.map((name, i) => (
                    <option key={name} value={i + 1}>
                      {name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm">
                Year
                <input
                  type="number"
                  min={1}
                  max={9999}
                  className="mt-1 w-full rounded-lg border mk-hairline px-3 py-2"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                />
              </label>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">
                Hours (0–23)
                <input
                  type="number"
                  min={0}
                  max={23}
                  className="mt-1 w-full rounded-lg border mk-hairline px-3 py-2"
                  value={hours}
                  onChange={(e) => setHours(Number(e.target.value))}
                />
              </label>
              <label className="block text-sm">
                Minutes
                <input
                  type="number"
                  min={0}
                  max={59}
                  className="mt-1 w-full rounded-lg border mk-hairline px-3 py-2"
                  value={minutes}
                  onChange={(e) => setMinutes(Number(e.target.value))}
                />
              </label>
            </div>
          )}

          {phrase && (
            <div>
              <p className="text-sm font-semibold">In French</p>
              <Fr as="p" className="text-2xl font-display mt-1">
                {phrase}
              </Fr>
              <div className="mt-3">
                <SpeakFrenchButton text={phrase} />
              </div>
            </div>
          )}
        </section>

        <PracticePanel
          heading="Use dates in spoken answers"
          body="Topic conversations often ask about holidays, birthdays or routine — practise answering with your own dates in Learn."
          button="Start practising free"
          cta="tools_dates_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}