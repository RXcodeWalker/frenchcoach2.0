import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  ABBREVIATIONS_HUB_PATH,
  ABBREVIATIONS_HUB_SEO,
  ABBREVIATION_CATEGORY_SHORT,
  ABBREVIATION_ENTRIES,
  abbreviationPath,
  type AbbreviationCategory,
} from '../../../data/reference/abbreviations';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { RegisterBadge } from './RegisterBadge';

type FilterKind = 'all' | AbbreviationCategory;

const FILTERS: readonly { id: FilterKind; label: string }[] = [
  { id: 'all', label: `All (${ABBREVIATION_ENTRIES.length})` },
  {
    id: 'acronym',
    label: `${ABBREVIATION_CATEGORY_SHORT.acronym} (${ABBREVIATION_ENTRIES.filter((e) => e.category === 'acronym').length})`,
  },
  {
    id: 'texting',
    label: `${ABBREVIATION_CATEGORY_SHORT.texting} (${ABBREVIATION_ENTRIES.filter((e) => e.category === 'texting').length})`,
  },
  {
    id: 'clipped',
    label: `${ABBREVIATION_CATEGORY_SHORT.clipped} (${ABBREVIATION_ENTRIES.filter((e) => e.category === 'clipped').length})`,
  },
];

export function AbbreviationsHub() {
  const [filter, setFilter] = useState<FilterKind>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ABBREVIATION_ENTRIES.filter((entry) => {
      if (filter !== 'all' && entry.category !== filter) return false;
      if (!q) return true;
      return (
        entry.shortForm.toLowerCase().includes(q) ||
        entry.fullForm.toLowerCase().includes(q) ||
        entry.englishMeaning.toLowerCase().includes(q) ||
        entry.formalEquivalent.toLowerCase().includes(q) ||
        entry.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [filter, query]);

  return (
    <MarketingLayout
      route={ABBREVIATIONS_HUB_PATH}
      seo={ABBREVIATIONS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Acronyms, Texting & Spoken Shortcuts' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>French shortcuts decoder</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French acronyms, texting &amp; spoken shortcuts
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {ABBREVIATION_ENTRIES.length} essential French shortcuts you actually meet in real life—from national
            institutions like <Fr>SNCF</Fr> and <Fr>CAF</Fr>, to chat abbreviations like <Fr>MDR</Fr> and{' '}
            <Fr>TKT</Fr>, to spoken clipped words (<Fr>apocopes</Fr>) like <Fr>restau</Fr> and <Fr>ordi</Fr>. Every
            guide includes audio, formal equivalents, and register warnings.
          </p>
        </header>

        <section
          aria-label="Category guide"
          className="rounded-2xl border mk-hairline p-6 grid gap-5 md:grid-cols-3"
          style={{ background: 'var(--mk-surface)' }}
        >
          <div>
            <h2 className="font-display text-lg mb-1">Everyday acronyms &amp; institutions</h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Public services, transport, work contracts, and admin terms (<Fr>TGV</Fr>, <Fr>RIB</Fr>, <Fr>CDI</Fr>,{' '}
              <Fr>SAMU</Fr>) heard in daily French life and news.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg mb-1">Texting &amp; internet slang</h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Chat shorthand (<Fr>MDR</Fr>, <Fr>TKT</Fr>, <Fr>JSP</Fr>, <Fr>CC</Fr>) with clear notes on when a
              shortcut is friendly versus too blunt for polite company.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg mb-1">Spoken clipped words (apocopes)</h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Everyday shortened nouns and adjectives (<Fr>ciné</Fr>, <Fr>fac</Fr>, <Fr>apéro</Fr>, <Fr>sympa</Fr>)
              that native speakers use far more often than the full word.
            </p>
          </div>
        </section>

        <section aria-label="Browse shortcuts" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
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
                    {f.label}
                  </button>
                );
              })}
            </div>

            <label className="relative block sm:w-64">
              <span className="sr-only">Search shortcuts, full forms, or meanings</span>
              <Search
                size={16}
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={FAINT}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search French or English…"
                className="mk-focus w-full rounded-full border mk-hairline-strong pl-9 pr-4 py-2 text-sm"
                style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
              />
            </label>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border mk-hairline p-8 text-center" style={{ background: 'var(--mk-surface)' }}>
              <p className="text-base mb-3" style={MUTED}>
                No shortcuts match “{query}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setQuery('');
                }}
                className="mk-cta-secondary mk-focus px-4 py-2 rounded-full border mk-hairline-strong text-sm font-semibold"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((entry) => (
                <li key={entry.slug}>
                  <a
                    href={abbreviationPath(entry.slug)}
                    className="mk-card mk-focus flex flex-col h-full rounded-2xl p-5 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <RegisterBadge register={entry.register} />
                      <span className="text-xs font-medium" style={FAINT}>
                        {ABBREVIATION_CATEGORY_SHORT[entry.category]}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl leading-snug mk-link mb-1">
                      <Fr>{entry.shortForm}</Fr>
                    </h3>
                    <p className="text-sm font-medium mb-2" style={{ color: 'var(--mk-ink)' }}>
                      <Fr>{entry.fullForm}</Fr>
                    </p>
                    <p className="text-sm leading-relaxed mt-auto pt-2.5 border-t mk-hairline" style={MUTED}>
                      {entry.englishMeaning}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <PracticePanel
          heading="Understand fast, everyday spoken French"
          body="Practise speaking and listening with natural French shortcuts in realistic conversations and get instant feedback."
          button="Start practising free"
          cta="words_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}

export { AbbreviationsHub as HubScreen };
