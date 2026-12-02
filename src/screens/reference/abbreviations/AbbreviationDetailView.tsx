import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Volume2 } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  ABBREVIATIONS_HUB_PATH,
  ABBREVIATION_CATEGORY_FR,
  ABBREVIATION_CATEGORY_LABEL,
  abbreviationPath,
  getAbbreviationEntry,
  getSeoForPath,
  type AbbreviationEntry,
} from '../../../data/reference/abbreviations';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { RegisterBadge } from './RegisterBadge';
import { speakFrench, stopFrenchAudio } from './speech';

export function AbbreviationDetailView({ slug }: { slug: string }) {
  const entry: AbbreviationEntry | undefined = getAbbreviationEntry(slug);
  const [activeExample, setActiveExample] = useState<number | null>(null);
  const runIdRef = useRef(0);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      stopFrenchAudio();
    };
  }, [slug]);

  if (!entry) return <AbbreviationNotFound />;

  const path = abbreviationPath(entry.slug);
  const related = entry.related
    .map((s) => getAbbreviationEntry(s))
    .filter((item): item is AbbreviationEntry => item !== undefined);

  const playText = async (text: string, exampleIndex: number | null = null) => {
    runIdRef.current += 1;
    const id = runIdRef.current;
    setActiveExample(exampleIndex);
    await speakFrench(text);
    if (runIdRef.current === id) {
      setActiveExample(null);
    }
  };

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Acronyms, Texting & Spoken Shortcuts', href: ABBREVIATIONS_HUB_PATH },
        { label: entry.shortForm },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Eyebrow>
              <Fr>{ABBREVIATION_CATEGORY_FR[entry.category]}</Fr>
            </Eyebrow>
            <RegisterBadge register={entry.register} />
            <span className="text-xs font-medium" style={FAINT}>
              {ABBREVIATION_CATEGORY_LABEL[entry.category]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-4xl md:text-5xl leading-tight">
              <Fr>{entry.shortForm}</Fr>
            </h1>
            <button
              type="button"
              onClick={() => void playText(entry.shortForm)}
              aria-label={`Listen to ${entry.shortForm} in French`}
              className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border mk-hairline-strong text-xs font-semibold"
            >
              <Volume2 size={15} aria-hidden="true" />
              Listen to shortcut
            </button>
          </div>

          <dl className="grid gap-3 sm:grid-cols-3 pt-1">
            <div className="rounded-xl border mk-hairline p-4 flex flex-col justify-between gap-2" style={{ background: 'var(--mk-surface)' }}>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                  Full French form
                </dt>
                <dd className="text-base font-semibold">
                  <Fr>{entry.fullForm}</Fr>
                </dd>
              </div>
              <button
                type="button"
                onClick={() => void playText(entry.fullForm)}
                aria-label={`Listen to full form ${entry.fullForm} in French`}
                className="mk-cta-secondary mk-focus self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border mk-hairline-strong text-xs font-semibold"
              >
                <Volume2 size={13} aria-hidden="true" />
                Listen to full form
              </button>
            </div>

            <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
              <dt className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                Formal equivalent
              </dt>
              <dd className="text-base font-medium">
                <Fr>{entry.formalEquivalent}</Fr>
              </dd>
            </div>

            <div
              className="rounded-xl border p-4"
              style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
            >
              <dt className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                English meaning
              </dt>
              <dd className="text-base font-semibold">{entry.englishMeaning}</dd>
            </div>
          </dl>
        </header>

        <section
          id="pronunciation"
          className="rounded-2xl border mk-hairline p-6"
          style={{ background: 'var(--mk-surface)' }}
        >
          <h2 className="font-display text-2xl mb-2">How it sounds aloud</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            {entry.pronunciationTip}
          </p>
        </section>

        <section id="examples" className="space-y-4">
          <div>
            <h2 className="font-display text-2xl">Examples in context</h2>
            <p className="text-sm mt-1" style={FAINT}>
              Tap the speaker button on any sentence to hear how it sounds in French.
            </p>
          </div>

          <div className="space-y-3">
            {entry.examples.map((ex, index) => {
              const isActive = activeExample === index;
              return (
                <div
                  key={`${entry.slug}-ex-${index}`}
                  className="rounded-2xl border p-4 md:p-5 flex items-start justify-between gap-4 transition-colors"
                  style={
                    isActive
                      ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                      : { borderColor: 'var(--mk-hairline)', background: 'var(--mk-card)' }
                  }
                >
                  <div className="space-y-1 flex-1">
                    <Fr as="p" className="text-base md:text-lg font-medium leading-snug">
                      {ex.fr}
                    </Fr>
                    <p className="text-sm leading-relaxed" style={MUTED}>
                      {ex.en}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void playText(ex.fr, index)}
                    aria-label={`Play example ${index + 1} in French`}
                    className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border mk-hairline-strong"
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section id="usage" className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border mk-hairline p-6" style={{ background: 'var(--mk-surface)' }}>
            <h2 className="font-display text-2xl mb-3">Usage notes</h2>
            <p className="text-base leading-relaxed" style={MUTED}>
              {entry.usageNote}
            </p>
          </div>

          <div className="rounded-2xl border mk-hairline p-6" style={{ background: 'var(--mk-card)' }}>
            <h2 className="font-display text-2xl mb-3 inline-flex items-center gap-2">
              <AlertTriangle size={20} aria-hidden="true" style={{ color: 'var(--mk-warn)' }} />
              Common pitfall
            </h2>
            <p className="text-base leading-relaxed" style={MUTED}>
              {entry.pitfall}
            </p>
          </div>
        </section>

        <section id="related">
          <h2 className="font-display text-2xl mb-4">Related shortcuts</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <LinkCard
                key={item.slug}
                href={abbreviationPath(item.slug)}
                title={item.shortForm}
                sub={`${item.fullForm} — ${item.englishMeaning}`}
              />
            ))}
            <LinkCard
              href={ABBREVIATIONS_HUB_PATH}
              title="All French shortcuts"
              sub="Browse acronyms, texting slang, and spoken clipped words"
            />
          </div>
        </section>

        <PracticePanel
          heading={`Practise using « ${entry.shortForm} » in context`}
          body="Try using natural French shortcuts and full forms appropriately in spoken scenarios with instant feedback."
          button="Start practising free"
          cta="words_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

function AbbreviationNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Shortcut not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no French abbreviation or shortcut at that address. Browse the full guide in{' '}
          <a href={ABBREVIATIONS_HUB_PATH} className="mk-link">
            French Acronyms, Texting &amp; Spoken Shortcuts
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
