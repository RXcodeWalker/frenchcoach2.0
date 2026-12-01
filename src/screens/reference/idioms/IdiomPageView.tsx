import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, Square, Volume2 } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  IDIOM_REGISTER_FR,
  IDIOMS_HUB_PATH,
  getIdiomEntry,
  getIdiomsSeo,
  idiomPath,
  type IdiomEntry,
} from '../../../data/reference/idioms';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { IdiomIllustration } from './IdiomIllustration';
import { RegisterBadge } from './RegisterBadge';
import { speakFrench, stopFrenchAudio } from './speech';

export function IdiomPageView({ slug }: { slug: string }) {
  const entry: IdiomEntry | undefined = getIdiomEntry(slug);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [playingAll, setPlayingAll] = useState(false);
  const runIdRef = useRef(0);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      stopFrenchAudio();
    };
  }, [slug]);

  if (!entry) return <IdiomNotFound />;

  const path = idiomPath(entry.slug);
  const related = entry.related
    .map((s) => getIdiomEntry(s))
    .filter((item): item is IdiomEntry => item !== undefined);

  const handlePlayLine = async (index: number, text: string, pitch?: number) => {
    runIdRef.current += 1;
    const id = runIdRef.current;
    setPlayingAll(false);
    setActiveLine(index);
    await speakFrench(text, { pitch });
    if (runIdRef.current === id) {
      setActiveLine(null);
    }
  };

  const handlePlayAll = async () => {
    if (playingAll) {
      runIdRef.current += 1;
      stopFrenchAudio();
      setPlayingAll(false);
      setActiveLine(null);
      return;
    }

    runIdRef.current += 1;
    const id = runIdRef.current;
    setPlayingAll(true);

    for (let i = 0; i < entry.dialogue.length; i += 1) {
      if (runIdRef.current !== id) break;
      setActiveLine(i);
      const line = entry.dialogue[i];
      await speakFrench(line.fr, { pitch: line.pitch });
    }

    if (runIdRef.current === id) {
      setPlayingAll(false);
      setActiveLine(null);
    }
  };

  return (
    <MarketingLayout
      route={path}
      seo={getIdiomsSeo(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Idioms, Slang & Verlan', href: IDIOMS_HUB_PATH },
        { label: entry.expression },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="grid gap-8 md:grid-cols-[1.15fr_0.85fr] items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <Eyebrow>
                <Fr>{IDIOM_REGISTER_FR[entry.register]}</Fr>
              </Eyebrow>
              <RegisterBadge register={entry.register} />
            </div>

            <div className="flex flex-wrap items-center gap-3 mb-4">
              <h1 className="font-display text-4xl md:text-5xl leading-tight">
                <Fr>{entry.expression}</Fr>
              </h1>
              <button
                type="button"
                onClick={() => {
                  runIdRef.current += 1;
                  setPlayingAll(false);
                  setActiveLine(null);
                  void speakFrench(entry.expression);
                }}
                aria-label={`Listen to ${entry.expression} in French`}
                className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border mk-hairline-strong text-xs font-semibold"
              >
                <Volume2 size={15} aria-hidden="true" />
                Listen
              </button>
            </div>

            {entry.verlanSource && (
              <div
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border mk-hairline text-sm mb-4"
                style={{ background: 'var(--mk-surface)' }}
              >
                <span style={FAINT}>Verlan inversion:</span>
                <Fr className="font-semibold">{entry.verlanSource}</Fr>
                <ArrowRight size={14} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
                <Fr className="font-semibold" style={{ color: 'var(--mk-accent)' }}>
                  {entry.expression.toLowerCase()}
                </Fr>
              </div>
            )}

            <dl className="grid gap-3 sm:grid-cols-2 mt-2">
              <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
                <dt className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
                  Literal meaning
                </dt>
                <dd className="text-base font-medium">“{entry.literal}”</dd>
              </div>
              <div
                className="rounded-xl border p-4"
                style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
              >
                <dt className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: 'var(--mk-accent)' }}>
                  Real meaning
                </dt>
                <dd className="text-base font-semibold">{entry.meaning}</dd>
              </div>
            </dl>
          </div>

          <div className="mk-card rounded-2xl p-3">
            <IdiomIllustration slug={entry.slug} label={entry.expression} />
          </div>
        </header>

        <section id="usage">
          <h2 className="font-display text-2xl mb-3">How native speakers use it</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            {entry.usageNote}
          </p>
        </section>

        <section
          id="origin"
          className="rounded-2xl border mk-hairline p-6 md:p-7"
          style={{ background: 'var(--mk-surface)' }}
        >
          <h2 className="font-display text-2xl mb-3">Origin story</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            {entry.origin}
          </p>
        </section>

        <section id="dialogue" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl">In conversation</h2>
              <p className="text-sm mt-1" style={FAINT}>
                Listen to the full exchange or tap any line to hear it on its own.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handlePlayAll()}
              className="mk-cta mk-focus inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold"
            >
              {playingAll ? (
                <>
                  <Square size={14} aria-hidden="true" />
                  Stop dialogue
                </>
              ) : (
                <>
                  <Play size={14} aria-hidden="true" />
                  Play dialogue
                </>
              )}
            </button>
          </div>

          <div className="space-y-3">
            {entry.dialogue.map((line, index) => {
              const isActive = activeLine === index;
              return (
                <div
                  key={`${line.speaker}-${index}`}
                  className="rounded-2xl border p-4 md:p-5 flex items-start justify-between gap-4 transition-colors"
                  style={
                    isActive
                      ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                      : { borderColor: 'var(--mk-hairline)', background: 'var(--mk-card)' }
                  }
                >
                  <div className="space-y-1 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                      {line.speaker}
                    </p>
                    <Fr as="p" className="text-base md:text-lg font-medium leading-snug">
                      {line.fr}
                    </Fr>
                    <p className="text-sm leading-relaxed" style={MUTED}>
                      {line.en}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handlePlayLine(index, line.fr, line.pitch)}
                    aria-label={`Play line by ${line.speaker}`}
                    className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border mk-hairline-strong"
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <section id="related">
          <h2 className="font-display text-2xl mb-4">Related expressions</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <LinkCard
                key={item.slug}
                href={idiomPath(item.slug)}
                title={item.expression}
                sub={item.meaning}
              />
            ))}
            <LinkCard
              href={IDIOMS_HUB_PATH}
              title="All idioms, slang & verlan"
              sub="Browse the complete illustrated gallery"
            />
          </div>
        </section>

        <PracticePanel
          heading={`Practise using « ${entry.expression} »`}
          body="Try weaving idiomatic French into your speaking answers and get instant feedback on fluency and register."
          button="Start practising free"
          cta="idioms_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

function IdiomNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Idiom not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no French expression at that address. Browse every idiom, slang word, and verlan guide in the{' '}
          <a href={IDIOMS_HUB_PATH} className="mk-link">
            Idiom Gallery
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
