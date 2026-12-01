import { useEffect, useState } from 'react';
import { Lightbulb, MessageCircle, Volume2 } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  CULTURE_HUB_PATH,
  culturePath,
  getCultureArticle,
  getCulturePillar,
  getCultureSeo,
  type CultureArticle,
} from '../../../data/reference/culture';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { CulturePillarIcon } from './CulturePillarIcon';
import { speakFrench, stopFrenchAudio } from './speech';

export function CulturePageView({ slug }: { slug: string }) {
  const article: CultureArticle | undefined = getCultureArticle(slug);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});

  useEffect(() => {
    setRevealedHints({});
    setActiveAudioKey(null);
    return () => {
      stopFrenchAudio();
    };
  }, [slug]);

  if (!article) return <CultureNotFound />;

  const pillar = getCulturePillar(article.pillar);
  const path = culturePath(article.slug);
  const related = article.related
    .map((s) => getCultureArticle(s))
    .filter((a): a is CultureArticle => a !== undefined);

  const playAudio = async (key: string, text: string) => {
    setActiveAudioKey(key);
    await speakFrench(text);
    setActiveAudioKey((prev) => (prev === key ? null : prev));
  };

  return (
    <MarketingLayout
      route={path}
      seo={getCultureSeo(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French & Francophone Culture', href: CULTURE_HUB_PATH },
        { label: article.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <CulturePillarIcon pillar={pillar.id} label={pillar.title} />
            <div>
              <Eyebrow>
                {pillar.title} · {article.readingTime}
              </Eyebrow>
              <p className="text-sm font-medium -mt-2" style={MUTED}>
                <Fr>{article.frTitle}</Fr>
              </p>
            </div>
          </div>

          <h1 className="font-display text-4xl md:text-5xl leading-tight">{article.title}</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {article.summary}
          </p>
        </header>

        <div className="space-y-8">
          {article.sections.map((section, idx) => (
            <section key={section.heading} className="space-y-3">
              <h2 className="font-display text-2xl">{section.heading}</h2>
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="text-base leading-relaxed" style={MUTED}>
                  {p}
                </p>
              ))}
              {section.highlightFr && (
                <div
                  className="rounded-2xl border p-4 md:p-5 flex items-start justify-between gap-4 mt-3"
                  style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
                >
                  <div className="space-y-1">
                    <Fr as="p" className="text-base font-semibold leading-relaxed">
                      « {section.highlightFr} »
                    </Fr>
                    {section.highlightEn && (
                      <p className="text-sm leading-relaxed" style={MUTED}>
                        {section.highlightEn}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void playAudio(`quote-${idx}`, section.highlightFr!)}
                    aria-label="Listen to example French sentence"
                    className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full border mk-hairline-strong"
                    style={{ background: 'var(--mk-card)' }}
                  >
                    <Volume2 size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </section>
          ))}
        </div>

        <section id="vocabulary" className="space-y-4">
          <div>
            <h2 className="font-display text-2xl">Key French vocabulary</h2>
            <p className="text-sm mt-1" style={FAINT}>
              Tap the speaker button on any word or phrase to hear it in French.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {article.vocab.map((item, idx) => {
              const key = `vocab-${idx}`;
              const active = activeAudioKey === key;
              return (
                <li
                  key={item.fr}
                  className="rounded-xl border p-4 flex items-start justify-between gap-3 transition-colors"
                  style={
                    active
                      ? { borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }
                      : { borderColor: 'var(--mk-hairline)', background: 'var(--mk-surface)' }
                  }
                >
                  <div>
                    <p className="font-semibold text-base">
                      <Fr>{item.fr}</Fr>
                    </p>
                    <p className="text-sm mt-0.5" style={MUTED}>
                      {item.en}
                    </p>
                    {item.note && (
                      <p className="text-xs mt-1" style={FAINT}>
                        {item.note}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void playAudio(key, item.fr)}
                    aria-label={`Pronounce ${item.fr}`}
                    className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center justify-center w-9 h-9 rounded-full border mk-hairline-strong"
                    style={{ background: 'var(--mk-card)' }}
                  >
                    <Volume2 size={15} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section id="did-you-know" className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <Lightbulb size={22} aria-hidden="true" style={{ color: 'var(--mk-warn)' }} />
            Did you know? &amp; cultural comparisons
          </h2>
          <div className="grid gap-4">
            {article.didYouKnow.map((note) => (
              <article
                key={note.title}
                className="rounded-2xl border mk-hairline p-5 space-y-2"
                style={{ background: 'var(--mk-surface)' }}
              >
                <h3 className="font-display text-lg">{note.title}</h3>
                <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
                  {note.detail}
                </p>
                {note.comparison && (
                  <p className="text-xs md:text-sm leading-relaxed pt-2 border-t mk-hairline" style={FAINT}>
                    Comparison: {note.comparison}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="speaking-prompts" className="space-y-4">
          <h2 className="font-display text-2xl flex items-center gap-2">
            <MessageCircle size={22} aria-hidden="true" style={{ color: 'var(--mk-accent)' }} />
            Speaking-practice prompts
          </h2>
          <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
            Listen to each question, pause to answer out loud in French, and reveal the coaching tip if you want a
            structure idea.
          </p>
          <div className="space-y-4">
            {article.speakingPrompts.map((prompt, idx) => {
              const shown = Boolean(revealedHints[idx]);
              return (
                <article key={prompt.fr} className="mk-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                      <Fr as="p" className="text-base md:text-lg font-semibold leading-snug">
                        {prompt.fr}
                      </Fr>
                      <p className="text-sm" style={MUTED}>
                        {prompt.en}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void playAudio(`prompt-${idx}`, prompt.fr)}
                      aria-label={`Listen to speaking prompt ${idx + 1}`}
                      className="mk-cta-secondary mk-focus shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-full border mk-hairline-strong text-xs font-semibold"
                    >
                      <Volume2 size={14} aria-hidden="true" />
                      Hear question
                    </button>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => setRevealedHints((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                      aria-expanded={shown}
                      className="mk-link mk-focus text-xs font-semibold underline"
                    >
                      {shown ? 'Hide answer tip' : 'Show answer tip'}
                    </button>
                    {shown && (
                      <p className="text-sm leading-relaxed mt-2 pl-3 border-l-2" style={{ borderColor: 'var(--mk-accent)', ...MUTED }}>
                        {prompt.hint}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section id="related">
          <h2 className="font-display text-2xl mb-4">Keep exploring French culture</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <LinkCard
                key={item.slug}
                href={culturePath(item.slug)}
                title={item.title}
                sub={item.summary}
              />
            ))}
            <LinkCard
              href={CULTURE_HUB_PATH}
              title="All 6 cultural pillars"
              sub="Return to the Culture Hub"
            />
          </div>
        </section>

        <PracticePanel
          heading={`Practise talking about ${pillar.title.toLowerCase()}`}
          body="Answer spoken questions on everyday life and Francophone culture and get clear feedback on your French."
          button="Start practising free"
          cta="culture_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

function CultureNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center">
        <h1 className="font-display text-3xl mb-4">Culture guide not found</h1>
        <p className="text-base leading-relaxed mb-6" style={MUTED}>
          There is no cultural guide at that address. Browse all six pillars in the{' '}
          <a href={CULTURE_HUB_PATH} className="mk-link">
            Culture Hub
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
