import { useState } from 'react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  CULTURE_ARTICLES,
  CULTURE_HUB_PATH,
  CULTURE_HUB_SEO,
  CULTURE_PILLARS,
  culturePath,
  getCultureArticlesByPillar,
  type CulturePillarId,
} from '../../../data/reference/culture';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { CulturePillarIcon } from './CulturePillarIcon';

type PillarFilter = 'all' | CulturePillarId;

export function CultureHub() {
  const [selectedPillar, setSelectedPillar] = useState<PillarFilter>('all');

  const visiblePillars =
    selectedPillar === 'all' ? CULTURE_PILLARS : CULTURE_PILLARS.filter((p) => p.id === selectedPillar);

  return (
    <MarketingLayout
      route={CULTURE_HUB_PATH}
      seo={CULTURE_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French & Francophone Culture' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>Cultural reference hub</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French &amp; Francophone culture guide
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {CULTURE_ARTICLES.length} cultural guides across six pillars—food, festivals, music &amp; cinema, regions
            of France, the wider Francophone world, and school life. Every guide pairs real cultural context with audio
            vocabulary, comparison notes, and speaking-practice prompts.
          </p>
        </header>

        <nav aria-label="Filter cultural pillars" className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedPillar('all')}
            aria-pressed={selectedPillar === 'all'}
            className="mk-focus px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors"
            style={
              selectedPillar === 'all'
                ? {
                    background: 'var(--mk-accent-strong)',
                    color: 'var(--mk-accent-ink)',
                    borderColor: 'var(--mk-accent-strong)',
                  }
                : {
                    background: 'var(--mk-surface)',
                    color: 'var(--mk-ink-muted)',
                    borderColor: 'var(--mk-hairline-strong)',
                  }
            }
          >
            All 6 pillars ({CULTURE_ARTICLES.length})
          </button>
          {CULTURE_PILLARS.map((pillar) => {
            const active = selectedPillar === pillar.id;
            return (
              <button
                key={pillar.id}
                type="button"
                onClick={() => setSelectedPillar(pillar.id)}
                aria-pressed={active}
                className="mk-focus px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors"
                style={
                  active
                    ? {
                        background: 'var(--mk-accent-strong)',
                        color: 'var(--mk-accent-ink)',
                        borderColor: 'var(--mk-accent-strong)',
                      }
                    : {
                        background: 'var(--mk-surface)',
                        color: 'var(--mk-ink-muted)',
                        borderColor: 'var(--mk-hairline-strong)',
                      }
                }
              >
                {pillar.title}
              </button>
            );
          })}
        </nav>

        <div className="space-y-12">
          {visiblePillars.map((pillar) => {
            const articles = getCultureArticlesByPillar(pillar.id);
            return (
              <section key={pillar.id} id={pillar.id} className="space-y-5">
                <div className="flex items-start gap-4">
                  <CulturePillarIcon pillar={pillar.id} label={pillar.title} />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                      <Fr>{pillar.frTitle}</Fr>
                    </p>
                    <h2 className="font-display text-2xl md:text-3xl leading-snug">{pillar.title}</h2>
                    <p className="text-sm md:text-base leading-relaxed mt-1 max-w-2xl" style={MUTED}>
                      {pillar.description}
                    </p>
                  </div>
                </div>

                <ul className="grid gap-4 md:grid-cols-3">
                  {articles.map((article) => (
                    <li key={article.slug}>
                      <a
                        href={culturePath(article.slug)}
                        className="mk-card mk-focus flex flex-col h-full rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-medium" style={{ color: 'var(--mk-accent)' }}>
                            <Fr>{article.frTitle}</Fr>
                          </span>
                          <span className="text-xs shrink-0" style={FAINT}>
                            {article.readingTime}
                          </span>
                        </div>
                        <h3 className="font-display text-lg leading-snug mk-link mb-2">{article.title}</h3>
                        <p className="text-sm leading-relaxed mb-4 flex-1" style={MUTED}>
                          {article.summary}
                        </p>
                        <p className="text-xs font-semibold pt-3 border-t mk-hairline" style={FAINT}>
                          {article.vocab.length} vocab items · {article.speakingPrompts.length} speaking{' '}
                          {article.speakingPrompts.length === 1 ? 'prompt' : 'prompts'}
                        </p>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <PracticePanel
          heading="Turn cultural knowledge into confident French"
          body="Practise answering questions about French food, school life, festivals, and Francophone countries out loud—with clear feedback on every answer."
          button="Start practising free"
          cta="culture_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
