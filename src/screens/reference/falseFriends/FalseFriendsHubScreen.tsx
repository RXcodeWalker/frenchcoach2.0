import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  FALSE_FRIEND_PAIRS,
  FALSE_FRIENDS_HUB_SEO,
  HUB_PATH,
  falseFriendPath,
  type FalseFriendKind,
  type FalseFriendLevel,
} from '../../../data/reference/falseFriends';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

const LEVEL_FILTERS: readonly ('ALL' | FalseFriendLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2'];

const KIND_SECTIONS: ReadonlyArray<{
  kind: FalseFriendKind;
  id: string;
  title: string;
  frTitle: string;
  description: string;
}> = [
  {
    kind: 'false-friend',
    id: 'english-french-false-friends',
    title: 'English–French False Friends',
    frTitle: 'Les faux amis',
    description:
      'Words that look or sound identical to English words — but mean something completely different in French.',
  },
  {
    kind: 'confusable',
    id: 'french-french-confusables',
    title: 'French–French Confusables',
    frTitle: 'Les mots confondus',
    description:
      'French word pairs that translate to the same English word, yet follow distinct rules in French.',
  },
];

/** /false-friends: searchable, filterable directory of French false friends and confusable pairs. */
export function FalseFriendsHubScreen() {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | FalseFriendLevel>('ALL');
  const [kindFilter, setKindFilter] = useState<'ALL' | FalseFriendKind>('ALL');

  const normalizedQuery = query.trim().toLowerCase();

  const filteredPairs = useMemo(() => {
    return FALSE_FRIEND_PAIRS.filter((p) => {
      if (levelFilter !== 'ALL' && p.level !== levelFilter) return false;
      if (kindFilter !== 'ALL' && p.kind !== kindFilter) return false;
      if (!normalizedQuery) return true;
      return (
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.summary.toLowerCase().includes(normalizedQuery) ||
        p.sideA.term.toLowerCase().includes(normalizedQuery) ||
        p.sideB.term.toLowerCase().includes(normalizedQuery) ||
        p.sideA.meaning.toLowerCase().includes(normalizedQuery) ||
        p.sideB.meaning.toLowerCase().includes(normalizedQuery) ||
        (p.sideB.frenchEquivalent?.toLowerCase().includes(normalizedQuery) ?? false)
      );
    });
  }, [kindFilter, levelFilter, normalizedQuery]);

  const visibleGroups = useMemo(() => {
    return KIND_SECTIONS.map((sec) => ({
      section: sec,
      pairs: filteredPairs.filter((p) => p.kind === sec.kind),
    })).filter((g) => g.pairs.length > 0);
  }, [filteredPairs]);

  return (
    <MarketingLayout
      route={HUB_PATH}
      seo={FALSE_FRIENDS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French False Friends & Confusables Lab' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>Reference · False Friends &amp; Confusables</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight">
            French False Friends &amp; Confusables Lab
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {FALSE_FRIEND_PAIRS.length} high-frequency traps where English instincts lead you astray — plus tricky
            French-to-French pairs. Compare meanings side by side, listen to French audio examples, and test yourself
            with a Spot the Trap quiz.
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            {KIND_SECTIONS.map((sec) => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                className="mk-chip mk-focus rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors hover:border-[var(--mk-accent)]"
              >
                {sec.title}
              </a>
            ))}
          </div>
        </header>

        <section aria-label="Filter false friends and confusables" className="mk-card rounded-2xl p-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search false friends and confusables</span>
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={FAINT}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search actuellement, attendre, savoir, journée, librairie…"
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
              Showing <strong style={{ color: 'var(--mk-ink)' }}>{filteredPairs.length}</strong> of{' '}
              {FALSE_FRIEND_PAIRS.length} pairs
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="ff-kind-filter" className="font-medium">
                Type:
              </label>
              <select
                id="ff-kind-filter"
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value as 'ALL' | FalseFriendKind)}
                className="mk-focus rounded-lg border mk-hairline-strong px-2.5 py-1 text-xs"
                style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
              >
                <option value="ALL">All types</option>
                <option value="false-friend">English–French False Friends</option>
                <option value="confusable">French–French Confusables</option>
              </select>
            </div>
          </div>
        </section>

        {visibleGroups.length === 0 ? (
          <div className="mk-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-semibold">No pairs match “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLevelFilter('ALL');
                setKindFilter('ALL');
              }}
              className="mk-cta mk-focus rounded-full px-5 py-2 text-sm font-semibold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {visibleGroups.map(({ section, pairs }) => (
              <section key={section.id} id={section.id} className="space-y-4">
                <div className="border-b mk-hairline pb-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-2xl">{section.title}</h2>
                    <span className="text-xs font-medium" style={FAINT}>
                      <Fr>{section.frTitle}</Fr> · {pairs.length} pairs
                    </span>
                  </div>
                  <p className="text-sm mt-1" style={MUTED}>
                    {section.description}
                  </p>
                </div>

                <ul className="grid gap-3.5 sm:grid-cols-2">
                  {pairs.map((pair) => (
                    <li key={pair.slug}>
                      <a
                        href={falseFriendPath(pair.slug)}
                        className="mk-focus block h-full rounded-2xl border mk-hairline p-5 transition-colors hover:border-[var(--mk-accent)]"
                        style={{ background: 'var(--mk-surface)' }}
                      >
                        <div className="flex items-start justify-between gap-3 mb-1.5">
                          <h3 className="text-base font-semibold mk-link leading-snug">{pair.title}</h3>
                          <span
                            className="shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                            style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                          >
                            {pair.level}
                          </span>
                        </div>
                        <p className="text-sm leading-relaxed mb-3" style={MUTED}>
                          {pair.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs pt-2 border-t mk-hairline" style={FAINT}>
                          <span>
                            <strong style={{ color: 'var(--mk-ink)' }}>{pair.sideA.term}</strong> ({pair.sideA.partOfSpeech})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            <strong style={{ color: 'var(--mk-ink)' }}>{pair.sideB.term}</strong> ({pair.sideB.partOfSpeech})
                          </span>
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <PracticePanel
          heading="Use these words accurately in conversation"
          body="Speak freely with an AI French coach and get instant feedback when a false friend slips into your sentence."
          button="Start practising free"
          cta="mistakes_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
