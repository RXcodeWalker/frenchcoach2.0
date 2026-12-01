import { useMemo, useState } from 'react';
import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { getPublicToolsSeo } from '../../config/publicToolsSeo';
import { numberToFrenchWords, ordinalToFrenchWords, parseIntegerInput } from '../../domain/frenchTools/numberFrench';
import { TOOL_NUMBERS_PATH, TOOLS_HUB_PATH } from '../../data/publicTools/paths';
import { Eyebrow, Fr, PracticePanel } from '../publicContent/parts';
import { MUTED } from '../publicContent/styles';
import { SpeakFrenchButton } from './SpeakFrenchButton';

export function NumberTool() {
  const [raw, setRaw] = useState('');
  const [ordinal, setOrdinal] = useState(false);
  const [feminine, setFeminine] = useState(false);

  const n = parseIntegerInput(raw);
  const french = useMemo(() => {
    if (n === null || n < 0) return '';
    if (ordinal) return ordinalToFrenchWords(n, feminine);
    return numberToFrenchWords(n);
  }, [n, ordinal, feminine]);

  return (
    <MarketingLayout
      route={TOOL_NUMBERS_PATH}
      seo={getPublicToolsSeo(TOOL_NUMBERS_PATH)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Free French tools', href: TOOLS_HUB_PATH },
        { label: 'Number converter' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-10">
        <header>
          <Eyebrow>Free tool</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">French number converter</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Enter a whole number from 0 to 999,999 and see it in French words — useful when an examiner or a listening
            passage uses large numbers.
          </p>
        </header>

        <section className="rounded-xl border mk-hairline p-6 space-y-4" style={{ background: 'var(--mk-surface)' }}>
          <label className="block">
            <span className="text-sm font-semibold">Number</span>
            <input
              type="text"
              inputMode="numeric"
              className="mt-1 w-full rounded-lg border mk-hairline px-3 py-2 text-base"
              placeholder="e.g. 1990"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={ordinal} onChange={(e) => setOrdinal(e.target.checked)} />
              Ordinal (1er, 2e…)
            </label>
            {ordinal && (
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={feminine} onChange={(e) => setFeminine(e.target.checked)} />
                Feminine form (première, …)
              </label>
            )}
          </div>
          {n !== null && n >= 0 && french && (
            <div>
              <p className="text-sm font-semibold mb-1">In French</p>
              <Fr as="p" className="text-2xl font-display">
                {french}
              </Fr>
              <div className="mt-3">
                <SpeakFrenchButton text={french} />
              </div>
            </div>
          )}
          {raw.trim() && (n === null || n < 0 || !french) && (
            <p className="text-sm" style={MUTED}>
              Enter a whole number between 0 and 999,999.
            </p>
          )}
        </section>

        <PracticePanel
          heading="Say numbers in real answers"
          body="Learn topics include questions where you describe quantities, dates and scores — practise answering out loud in French Coach."
          button="Start practising free"
          cta="tools_numbers_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}