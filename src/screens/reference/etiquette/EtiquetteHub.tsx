import { useState } from 'react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  ETIQUETTE_CATEGORIES,
  ETIQUETTE_HUB_PATH,
  ETIQUETTE_HUB_SEO,
  ETIQUETTE_SITUATIONS,
  etiquettePath,
  getEtiquetteSituationsByCategory,
  type EtiquetteCategoryId,
} from '../../../data/reference/etiquette';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { TuVousDecisionTree } from './TuVousDecisionTree';

type CategoryFilter = 'all' | EtiquetteCategoryId;

export function EtiquetteHub() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');

  const visibleCategories =
    selectedCategory === 'all'
      ? ETIQUETTE_CATEGORIES
      : ETIQUETTE_CATEGORIES.filter((c) => c.id === selectedCategory);

  return (
    <MarketingLayout
      route={ETIQUETTE_HUB_PATH}
      seo={ETIQUETTE_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Etiquette & Politeness' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>Etiquette &amp; politeness guide</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French etiquette &amp; politeness guide
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {ETIQUETTE_SITUATIONS.length} practical situation guides covering <Fr>tu</Fr> vs. <Fr>vous</Fr>,{' '}
            <Fr>bonjour</Fr> and <Fr>bonsoir</Fr> timing, bakeries, cafés, metro travel, host families, polite
            softeners, and formal French emails—each with audio phrases, realistic dialogues, and quick self-checks.
          </p>
        </header>

        <TuVousDecisionTree />

        <nav aria-label="Filter etiquette situations" className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            aria-pressed={selectedCategory === 'all'}
            className="mk-focus px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors"
            style={
              selectedCategory === 'all'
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
            All situations ({ETIQUETTE_SITUATIONS.length})
          </button>
          {ETIQUETTE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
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
                {cat.title}
              </button>
            );
          })}
        </nav>

        <div className="space-y-12">
          {visibleCategories.map((cat) => {
            const situations = getEtiquetteSituationsByCategory(cat.id);
            return (
              <section key={cat.id} id={cat.id} className="space-y-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                    <Fr>{cat.frTitle}</Fr>
                  </p>
                  <h2 className="font-display text-2xl md:text-3xl leading-snug">{cat.title}</h2>
                  <p className="text-sm md:text-base leading-relaxed mt-1 max-w-2xl" style={MUTED}>
                    {cat.description}
                  </p>
                </div>

                <ul className="grid gap-4 md:grid-cols-3">
                  {situations.map((sit) => (
                    <li key={sit.slug}>
                      <a
                        href={etiquettePath(sit.slug)}
                        className="mk-card mk-focus flex flex-col h-full rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-xs font-medium" style={{ color: 'var(--mk-accent)' }}>
                            <Fr>{sit.frTitle}</Fr>
                          </span>
                          <span className="text-xs shrink-0" style={FAINT}>
                            {sit.readingTime}
                          </span>
                        </div>
                        <h3 className="font-display text-lg leading-snug mk-link mb-2">{sit.title}</h3>
                        <p className="text-sm leading-relaxed mb-4 flex-1" style={MUTED}>
                          {sit.summary}
                        </p>
                        <p className="text-xs font-semibold pt-3 border-t mk-hairline" style={FAINT}>
                          {sit.phrases.length} key phrases · {sit.dosAndDonts.length} do’s &amp; don’ts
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
          heading="Practise polite French in real conversations"
          body="Put tu vs. vous, polite softeners, and everyday café and shop dialogues into spoken practice—with clear feedback on every answer."
          button="Start practising free"
          cta="culture_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

export { EtiquetteHub as HubScreen };
