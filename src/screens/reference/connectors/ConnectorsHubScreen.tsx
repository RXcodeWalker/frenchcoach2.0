import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  CONNECTOR_CATEGORIES,
  CONNECTORS_HUB_SEO,
  HUB_PATH,
  connectorCategoryPath,
  type ConnectorLevel,
  type ConnectorRegister,
} from '../../../data/reference/connectors';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';

const LEVEL_FILTERS: readonly ('ALL' | ConnectorLevel)[] = ['ALL', 'A2', 'B1', 'B2'];
const REGISTER_FILTERS: readonly ('ALL' | ConnectorRegister)[] = ['ALL', 'spoken', 'neutral', 'formal'];

const REGISTER_LABELS: Record<ConnectorRegister, string> = {
  spoken: 'Spoken',
  neutral: 'Neutral',
  formal: 'Formal',
};

const TOTAL_CONNECTORS = CONNECTOR_CATEGORIES.reduce((sum, cat) => sum + cat.connectors.length, 0);

/** /connectors: searchable, filterable library of French connectors and opinion starters. */
export function ConnectorsHubScreen() {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | ConnectorLevel>('ALL');
  const [registerFilter, setRegisterFilter] = useState<'ALL' | ConnectorRegister>('ALL');

  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = normalizedQuery !== '' || levelFilter !== 'ALL' || registerFilter !== 'ALL';

  const filteredGroups = useMemo(() => {
    return CONNECTOR_CATEGORIES.map((category) => {
      const connectors = category.connectors.filter((item) => {
        if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
        if (registerFilter !== 'ALL' && item.register !== registerFilter) return false;
        if (!normalizedQuery) return true;
        return (
          item.fr.toLowerCase().includes(normalizedQuery) ||
          item.en.toLowerCase().includes(normalizedQuery) ||
          item.grammarNote.toLowerCase().includes(normalizedQuery) ||
          item.exampleFr.toLowerCase().includes(normalizedQuery) ||
          item.exampleEn.toLowerCase().includes(normalizedQuery) ||
          category.title.toLowerCase().includes(normalizedQuery)
        );
      });
      return { category, connectors };
    }).filter((group) => group.connectors.length > 0);
  }, [levelFilter, normalizedQuery, registerFilter]);

  const matchingCount = useMemo(
    () => filteredGroups.reduce((sum, group) => sum + group.connectors.length, 0),
    [filteredGroups],
  );

  return (
    <MarketingLayout
      route={HUB_PATH}
      seo={CONNECTORS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Connectors & Opinion Starters' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>Reference · Discourse &amp; Fluency</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight">
            French Connectors &amp; Opinion Starters
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {TOTAL_CONNECTORS} essential French linking words, opinion starters, and subjunctive triggers across{' '}
            {CONNECTOR_CATEGORIES.length} categories (A2–B2). Filter by level or register, hear native pronunciation,
            and compare basic vs upgraded sentences.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {CONNECTOR_CATEGORIES.map((cat) => (
              <a
                key={cat.slug}
                href={connectorCategoryPath(cat.slug)}
                className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--mk-accent)]"
              >
                {cat.title}
              </a>
            ))}
          </div>
        </header>

        <section aria-label="Filter connectors and opinion starters" className="mk-card rounded-2xl p-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search connectors and opinion starters</span>
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={FAINT}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search cependant, bien que, à mon avis, therefore, subjunctive…"
                className="mk-focus w-full rounded-xl border mk-hairline-strong pl-10 pr-4 py-2.5 text-sm"
                style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink)' }}
              />
            </label>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by CEFR level">
              {LEVEL_FILTERS.map((lvl) => {
                const active = levelFilter === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    aria-pressed={active}
                    className="mk-focus rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors"
                    style={{
                      background: active ? 'var(--mk-accent-strong)' : 'var(--mk-surface)',
                      color: active ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                      borderColor: active ? 'var(--mk-accent-strong)' : 'var(--mk-hairline-strong)',
                    }}
                  >
                    {lvl === 'ALL' ? 'All levels' : lvl}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <span style={FAINT}>
              Showing <strong style={{ color: 'var(--mk-ink)' }}>{matchingCount}</strong> of {TOTAL_CONNECTORS}{' '}
              connectors across {filteredGroups.length} categories
            </span>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by register">
              <span className="font-medium mr-1" style={FAINT}>
                Register:
              </span>
              {REGISTER_FILTERS.map((reg) => {
                const active = registerFilter === reg;
                return (
                  <button
                    key={reg}
                    type="button"
                    onClick={() => setRegisterFilter(reg)}
                    aria-pressed={active}
                    className="mk-focus rounded-full px-3 py-1 text-xs font-medium border transition-colors"
                    style={{
                      background: active ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                    }}
                  >
                    {reg === 'ALL' ? 'All registers' : REGISTER_LABELS[reg]}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {filteredGroups.length === 0 ? (
          <div className="mk-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-semibold">No connectors match your current filters.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLevelFilter('ALL');
                setRegisterFilter('ALL');
              }}
              className="mk-cta mk-focus rounded-full px-5 py-2 text-sm font-semibold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            <section aria-labelledby="categories-heading" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="categories-heading" className="font-display text-2xl">
                  Browse by category
                </h2>
                <span className="text-xs font-medium" style={FAINT}>
                  {filteredGroups.length} categories · click any card for sentence upgrades &amp; audio
                </span>
              </div>

              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredGroups.map(({ category, connectors }) => (
                  <li key={category.slug}>
                    <a
                      href={connectorCategoryPath(category.slug)}
                      className="mk-focus flex flex-col justify-between h-full rounded-2xl border mk-hairline p-5 transition-colors hover:border-[var(--mk-accent)]"
                      style={{ background: 'var(--mk-surface)' }}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-base font-semibold mk-link leading-snug">{category.title}</h3>
                          <span
                            className="shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                            style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                          >
                            {connectors.length}
                          </span>
                        </div>
                        <p className="text-xs font-medium" style={FAINT}>
                          <Fr>{category.frTitle}</Fr>
                        </p>
                        <p className="text-sm leading-relaxed" style={MUTED}>
                          {category.summary}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-4 mt-4 border-t mk-hairline">
                        {connectors.slice(0, 4).map((item) => (
                          <span
                            key={item.fr}
                            className="rounded-full px-2.5 py-0.5 text-xs border mk-hairline"
                            style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
                          >
                            <Fr>{item.fr}</Fr>
                          </span>
                        ))}
                        {connectors.length > 4 && (
                          <span className="text-xs self-center pl-1" style={FAINT}>
                            +{connectors.length - 4} more
                          </span>
                        )}
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>

            {isFiltering && (
              <section aria-labelledby="matching-connectors-heading" className="space-y-6">
                <h2 id="matching-connectors-heading" className="font-display text-2xl">
                  Matching connectors ({matchingCount})
                </h2>

                <div className="space-y-8">
                  {filteredGroups.map(({ category, connectors }) => (
                    <div key={category.slug} className="space-y-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b mk-hairline pb-2">
                        <h3 className="text-lg font-semibold">
                          <a href={connectorCategoryPath(category.slug)} className="mk-link mk-focus">
                            {category.title}
                          </a>
                        </h3>
                        <span className="text-xs" style={FAINT}>
                          {connectors.length} matching
                        </span>
                      </div>

                      <ul className="grid gap-3 sm:grid-cols-2">
                        {connectors.map((item) => (
                          <li
                            key={`${category.slug}-${item.fr}`}
                            className="mk-card rounded-2xl p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <p className="text-base font-semibold">
                                  <Fr>{item.fr}</Fr>
                                </p>
                                <p className="text-sm" style={MUTED}>
                                  {item.en}
                                </p>
                              </div>
                              <AudioSpeakButton text={item.fr} label="Listen" compact />
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                              <span
                                className="rounded-full px-2.5 py-0.5"
                                style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                              >
                                {item.level}
                              </span>
                              <span
                                className="rounded-full px-2.5 py-0.5 border mk-hairline-strong"
                                style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink-muted)' }}
                              >
                                {REGISTER_LABELS[item.register]}
                              </span>
                              <span
                                className="rounded-full px-2.5 py-0.5 border mk-hairline"
                                style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink-muted)' }}
                              >
                                {item.grammarNote}
                              </span>
                            </div>

                            <p className="text-xs leading-relaxed pt-1 border-t mk-hairline" style={MUTED}>
                              <Fr>{item.exampleFr}</Fr>
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <PracticePanel
          heading="Use these connectors in real French conversation"
          body="Practise speaking with an AI French coach and get instant feedback on how naturally you link ideas, justify opinions, and use the subjunctive."
          button="Start practising free"
          cta="grammar_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
