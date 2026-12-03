import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  HUB_PATH,
  SPELLING_CATEGORIES,
  SPELLING_HUB_SEO,
  SPELLING_RULES,
  spellingPath,
  type SpellingCategoryId,
} from '../../../data/reference/spelling';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

/** `/spelling`: searchable, category-filterable French Spelling, Accents & Silent-Letter Guide. */
export function SpellingHubScreen() {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | SpellingCategoryId>('ALL');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredRules = useMemo(() => {
    return SPELLING_RULES.filter((r) => {
      if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      return (
        r.title.toLowerCase().includes(normalizedQuery) ||
        r.frTitle.toLowerCase().includes(normalizedQuery) ||
        r.summary.toLowerCase().includes(normalizedQuery) ||
        r.pattern.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [categoryFilter, normalizedQuery]);

  const visibleCategories = useMemo(() => {
    return SPELLING_CATEGORIES.map((cat) => ({
      category: cat,
      rules: filteredRules.filter((r) => r.category === cat.id),
    })).filter((group) => group.rules.length > 0);
  }, [filteredRules]);

  return (
    <MarketingLayout
      route={HUB_PATH}
      seo={SPELLING_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Spelling, Accents & Silent-Letter Guide' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>Reference · Orthography &amp; Pronunciation</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight">
            French Spelling, Accents &amp; Silent-Letter Guide
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {SPELLING_RULES.length} clear, practical guides to French accents, silent letters, consonant pairs, and
            everyday homophones—with IPA transcriptions, French audio, common traps, and quick drills.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {SPELLING_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--mk-accent)]"
              >
                {cat.title}
              </a>
            ))}
          </div>
        </header>

        <section aria-label="Filter spelling guides" className="mk-card rounded-2xl p-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search spelling rules</span>
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={FAINT}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search é/è, circonflexe, CaReFuL, ou/où, cedilla, elision…"
                className="mk-focus w-full rounded-xl border mk-hairline-strong pl-10 pr-4 py-2.5 text-sm"
                style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink)' }}
              />
            </label>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by category">
              <button
                type="button"
                onClick={() => setCategoryFilter('ALL')}
                aria-pressed={categoryFilter === 'ALL'}
                className="mk-focus rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors"
                style={{
                  background: categoryFilter === 'ALL' ? 'var(--mk-accent-strong)' : 'var(--mk-surface)',
                  color: categoryFilter === 'ALL' ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                  borderColor: categoryFilter === 'ALL' ? 'var(--mk-accent-strong)' : 'var(--mk-hairline-strong)',
                }}
              >
                All ({SPELLING_RULES.length})
              </button>
              {SPELLING_CATEGORIES.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    aria-pressed={active}
                    className="mk-focus rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors"
                    style={{
                      background: active ? 'var(--mk-accent-strong)' : 'var(--mk-surface)',
                      color: active ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                      borderColor: active ? 'var(--mk-accent-strong)' : 'var(--mk-hairline-strong)',
                    }}
                  >
                    {cat.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={FAINT}>
            <span>
              Showing <strong style={{ color: 'var(--mk-ink)' }}>{filteredRules.length}</strong> of{' '}
              {SPELLING_RULES.length} guides
            </span>
          </div>
        </section>

        {visibleCategories.length === 0 ? (
          <div className="mk-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-semibold">No spelling rules match “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('ALL');
              }}
              className="mk-cta mk-focus rounded-full px-5 py-2 text-sm font-semibold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {visibleCategories.map(({ category, rules }) => (
              <section key={category.id} id={category.id} className="space-y-4">
                <div className="border-b mk-hairline pb-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl">{category.title}</h2>
                    <span className="text-xs font-medium" style={FAINT}>
                      <Fr>{category.frTitle}</Fr> · {rules.length} {rules.length === 1 ? 'rule' : 'rules'}
                    </span>
                  </div>
                  <p className="text-sm mt-1" style={MUTED}>
                    {category.description}
                  </p>
                </div>

                <ul className="grid gap-3.5 sm:grid-cols-2">
                  {rules.map((rule) => (
                    <li key={rule.slug}>
                      <a
                        href={spellingPath(rule.slug)}
                        className="mk-focus block h-full rounded-2xl border mk-hairline p-5 transition-colors hover:border-[var(--mk-accent)]"
                        style={{ background: 'var(--mk-surface)' }}
                      >
                        <h3 className="text-base font-semibold mk-link leading-snug mb-1.5">{rule.title}</h3>
                        <p className="text-sm leading-relaxed mb-2.5" style={MUTED}>
                          {rule.summary}
                        </p>
                        <p className="text-xs font-mono truncate" style={FAINT}>
                          {rule.pattern}
                        </p>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <PracticePanel
          heading="Put French spelling and pronunciation into practice"
          body="Practise speaking French out loud with an AI coach and get instant feedback on your pronunciation, grammar, and word choice."
          button="Start practising free"
          cta="grammar_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
