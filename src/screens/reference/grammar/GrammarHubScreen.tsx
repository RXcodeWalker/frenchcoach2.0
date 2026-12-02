import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  GRAMMAR_CATEGORIES,
  GRAMMAR_HUB_SEO,
  GRAMMAR_POINTS,
  HUB_PATH,
  grammarPath,
  type GrammarCategoryId,
  type GrammarLevel,
} from '../../../data/reference/grammar';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

const LEVEL_FILTERS: readonly ('ALL' | GrammarLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2'];

/** /grammar: searchable, filterable directory of all 120 A1–B2 French grammar guides. */
export function GrammarHubScreen() {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | GrammarLevel>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | GrammarCategoryId>('ALL');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPoints = useMemo(() => {
    return GRAMMAR_POINTS.filter((p) => {
      if (levelFilter !== 'ALL' && p.level !== levelFilter) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (!normalizedQuery) return true;
      return (
        p.title.toLowerCase().includes(normalizedQuery) ||
        (p.frTitle?.toLowerCase().includes(normalizedQuery) ?? false) ||
        p.summary.toLowerCase().includes(normalizedQuery) ||
        p.formula.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [categoryFilter, levelFilter, normalizedQuery]);

  const visibleCategories = useMemo(() => {
    return GRAMMAR_CATEGORIES.map((cat) => ({
      category: cat,
      points: filteredPoints.filter((p) => p.category === cat.id),
    })).filter((group) => group.points.length > 0);
  }, [filteredPoints]);

  return (
    <MarketingLayout
      route={HUB_PATH}
      seo={GRAMMAR_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Grammar Academy' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>Reference · Grammar Academy</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight">
            French Grammar Academy
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {GRAMMAR_POINTS.length} concise, learner-friendly French grammar guides from A1 to B2. Every page gives you
            the core formula, French audio examples, a speaking drill, and a quick-check quiz.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {GRAMMAR_CATEGORIES.map((cat) => (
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

        <section aria-label="Filter grammar guides" className="mk-card rounded-2xl p-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search grammar guides</span>
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={FAINT}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tenses, pronouns, negation, depuis, subjunctive…"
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

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs" style={FAINT}>
            <span>
              Showing <strong style={{ color: 'var(--mk-ink)' }}>{filteredPoints.length}</strong> of{' '}
              {GRAMMAR_POINTS.length} guides
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="grammar-cat-filter" className="font-medium">
                Topic:
              </label>
              <select
                id="grammar-cat-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | GrammarCategoryId)}
                className="mk-focus rounded-lg border mk-hairline-strong px-2.5 py-1 text-xs"
                style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
              >
                <option value="ALL">All 7 topics</option>
                {GRAMMAR_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {visibleCategories.length === 0 ? (
          <div className="mk-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-semibold">No grammar guides match “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLevelFilter('ALL');
                setCategoryFilter('ALL');
              }}
              className="mk-cta mk-focus rounded-full px-5 py-2 text-sm font-semibold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {visibleCategories.map(({ category, points }) => (
              <section key={category.id} id={category.id} className="space-y-4">
                <div className="border-b mk-hairline pb-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl">{category.title}</h2>
                    <span className="text-xs font-medium" style={FAINT}>
                      <Fr>{category.frTitle}</Fr> · {points.length} guides
                    </span>
                  </div>
                  <p className="text-sm mt-1" style={MUTED}>
                    {category.description}
                  </p>
                </div>

                <ul className="grid gap-3.5 sm:grid-cols-2">
                  {points.map((point) => (
                    <li key={point.slug}>
                      <a
                        href={grammarPath(point.slug)}
                        className="mk-focus block h-full rounded-2xl border mk-hairline p-5 transition-colors hover:border-[var(--mk-accent)]"
                        style={{ background: 'var(--mk-surface)' }}
                      >
                        <div className="flex items-start justify-between gap-3 mb-1.5">
                          <h3 className="text-base font-semibold mk-link leading-snug">{point.title}</h3>
                          <span
                            className="shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                            style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                          >
                            {point.level}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed mb-2.5" style={MUTED}>
                          {point.summary}
                        </p>
                        <p className="text-xs font-mono truncate" style={FAINT}>
                          {point.formula}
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
          heading="Turn grammar rules into spoken French"
          body="Practise answering real speaking prompts out loud and get instant feedback on your tense choice, agreement, and structure."
          button="Start practising free"
          cta="grammar_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
