import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  ALL_VERBS,
  CATEGORY_META,
  CONJUGATE_HUB_PATH,
  CONJUGATE_HUB_SEO,
  conjugateVerbPath,
  normalizeVerbQuery,
  type AuxiliaryVerb,
  type VerbCategory,
  type VerbEntry,
} from '../../../data/reference/conjugate';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

const GROUP_ORDER: readonly VerbCategory[] = [
  'irregular',
  'stem-changing',
  'reflexive',
  'regular-er',
  'regular-ir',
  'regular-re',
];

function VerbDirectoryCard({ verb }: { verb: VerbEntry }) {
  const presentPreview = verb.tenses.present.forms[0]?.display ?? '';

  return (
    <a
      href={conjugateVerbPath(verb.slug)}
      className="mk-focus group block rounded-xl border mk-hairline p-4 transition-colors hover:border-[var(--mk-accent)]"
      style={{ background: 'var(--mk-card)' }}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <Fr className="font-display text-lg font-bold mk-link">{verb.infinitive}</Fr>
        <span
          className="text-[11px] font-semibold px-2 py-0.5 rounded-full border mk-hairline shrink-0"
          style={{
            color: verb.auxiliary === 'être' ? 'var(--mk-good)' : 'var(--mk-ink-muted)',
            background: 'var(--mk-surface)',
          }}
        >
          {verb.auxiliary}
        </span>
      </div>
      <p className="text-sm mb-2.5" style={MUTED}>
        {verb.english}
      </p>
      <p className="text-xs flex flex-wrap items-center gap-x-2 gap-y-1" style={FAINT}>
        <Fr>{presentPreview}</Fr>
        <span aria-hidden="true">·</span>
        <Fr>p.p. {verb.pastParticiple}</Fr>
      </p>
    </a>
  );
}

/** /conjugate — searchable, filterable directory of essential French verbs. */
export function ConjugateHub() {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | VerbCategory>('all');
  const [auxFilter, setAuxFilter] = useState<'all' | AuxiliaryVerb>('all');

  const normalizedQuery = normalizeVerbQuery(query);
  const isFiltered = normalizedQuery.length > 0 || categoryFilter !== 'all' || auxFilter !== 'all';

  const filteredVerbs = useMemo(() => {
    return ALL_VERBS.filter((verb) => {
      if (categoryFilter !== 'all' && verb.category !== categoryFilter) return false;
      if (auxFilter !== 'all' && verb.auxiliary !== auxFilter) return false;
      if (!normalizedQuery) return true;
      const hayFr = normalizeVerbQuery(verb.infinitive);
      const haySlug = verb.slug.toLowerCase();
      const hayEn = normalizeVerbQuery(verb.english);
      return (
        hayFr.includes(normalizedQuery) ||
        haySlug.includes(normalizedQuery) ||
        hayEn.includes(normalizedQuery)
      );
    });
  }, [auxFilter, categoryFilter, normalizedQuery]);

  const groupedVerbs = useMemo(() => {
    return GROUP_ORDER.map((category) => ({
      category,
      meta: CATEGORY_META[category],
      verbs: ALL_VERBS.filter((v) => v.category === category),
    })).filter((g) => g.verbs.length > 0);
  }, []);

  const resetFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setAuxFilter('all');
  };

  return (
    <MarketingLayout
      route={CONJUGATE_HUB_PATH}
      seo={CONJUGATE_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Conjugator' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>French reference · verb conjugator</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French Verb Conjugator
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            Full conjugation tables for {ALL_VERBS.length} essential French verbs across seven tenses, with
            highlighted irregular stems, audio playback on every form, contextual example sentences, and a quick
            drill on every page.
          </p>
        </header>

        <section
          aria-labelledby="conjugate-filter-heading"
          className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-4"
          style={{ background: 'var(--mk-surface)' }}
        >
          <h2 id="conjugate-filter-heading" className="font-display text-xl">
            Search and filter verbs
          </h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={FAINT}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search French or English (e.g. être, prendre, to go)…"
                aria-label="Search French verbs by infinitive or English meaning"
                className="mk-focus w-full rounded-xl border mk-hairline-strong pl-10 pr-9 py-2.5 text-sm"
                style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="mk-focus absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded"
                  style={FAINT}
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0" role="group" aria-label="Filter by auxiliary verb">
              {(['all', 'avoir', 'être'] as const).map((aux) => {
                const active = auxFilter === aux;
                return (
                  <button
                    key={aux}
                    type="button"
                    onClick={() => setAuxFilter(aux)}
                    aria-pressed={active}
                    className="mk-focus rounded-xl border px-3 py-2 text-xs font-semibold transition-colors"
                    style={{
                      borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                      background: active ? 'var(--mk-accent-soft)' : 'var(--mk-card)',
                      color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                    }}
                  >
                    {aux === 'all' ? 'All auxiliaries' : `aux: ${aux}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by verb group">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              aria-pressed={categoryFilter === 'all'}
              className="mk-focus rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: categoryFilter === 'all' ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                background: categoryFilter === 'all' ? 'var(--mk-accent-soft)' : 'var(--mk-card)',
                color: categoryFilter === 'all' ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
              }}
            >
              All ({ALL_VERBS.length})
            </button>
            {GROUP_ORDER.map((category) => {
              const count = ALL_VERBS.filter((v) => v.category === category).length;
              const active = categoryFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setCategoryFilter(category)}
                  aria-pressed={active}
                  className="mk-focus rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: active ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
                    background: active ? 'var(--mk-accent-soft)' : 'var(--mk-card)',
                    color: active ? 'var(--mk-accent)' : 'var(--mk-ink-muted)',
                  }}
                >
                  {CATEGORY_META[category].shortLabel} ({count})
                </button>
              );
            })}
          </div>
        </section>

        {isFiltered ? (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl">
                Matching verbs ({filteredVerbs.length})
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="mk-link mk-focus text-sm font-semibold"
              >
                Reset filters
              </button>
            </div>

            {filteredVerbs.length === 0 ? (
              <div
                className="rounded-2xl border mk-hairline p-8 text-center space-y-3"
                style={{ background: 'var(--mk-surface)' }}
              >
                <p className="text-base font-semibold">No verbs matched “{query}”.</p>
                <p className="text-sm" style={MUTED}>
                  Try searching by infinitive without accents (e.g. etre, ecrire, connaitre) or clear your filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mk-cta-secondary mk-focus rounded-xl border mk-hairline-strong px-4 py-2 text-sm font-semibold"
                >
                  Show all {ALL_VERBS.length} verbs
                </button>
              </div>
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {filteredVerbs.map((verb) => (
                  <li key={verb.slug}>
                    <VerbDirectoryCard verb={verb} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <div className="space-y-12">
            {groupedVerbs.map(({ category, meta, verbs }) => (
              <section key={category} id={`group-${category}`} className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl mb-1">
                    {meta.label} ({verbs.length})
                  </h2>
                  <p className="text-sm leading-relaxed" style={MUTED}>
                    {meta.description}
                  </p>
                </div>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {verbs.map((verb) => (
                    <li key={verb.slug}>
                      <VerbDirectoryCard verb={verb} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <PracticePanel
          heading="Use these verbs in real spoken French"
          body="Practise speaking across everyday topics, build sentences across tenses, and get instant feedback on what you said."
          button="Start practising free"
          cta="conjugate_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
