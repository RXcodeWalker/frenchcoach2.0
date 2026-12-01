import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  IDIOM_ENTRIES,
  IDIOM_REGISTER_LABEL,
  IDIOMS_HUB_PATH,
  IDIOMS_HUB_SEO,
  idiomPath,
  type IdiomRegister,
} from '../../../data/reference/idioms';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { IdiomIllustration } from './IdiomIllustration';
import { RegisterBadge } from './RegisterBadge';

type FilterKind = 'all' | IdiomRegister;

const FILTERS: readonly { id: FilterKind; label: string }[] = [
  { id: 'all', label: `All (${IDIOM_ENTRIES.length})` },
  {
    id: 'idiom',
    label: `${IDIOM_REGISTER_LABEL.idiom} (${IDIOM_ENTRIES.filter((e) => e.register === 'idiom').length})`,
  },
  {
    id: 'slang',
    label: `${IDIOM_REGISTER_LABEL.slang} (${IDIOM_ENTRIES.filter((e) => e.register === 'slang').length})`,
  },
  {
    id: 'verlan',
    label: `${IDIOM_REGISTER_LABEL.verlan} (${IDIOM_ENTRIES.filter((e) => e.register === 'verlan').length})`,
  },
];

export function IdiomsHub() {
  const [filter, setFilter] = useState<FilterKind>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return IDIOM_ENTRIES.filter((entry) => {
      if (filter !== 'all' && entry.register !== filter) return false;
      if (!q) return true;
      return (
        entry.expression.toLowerCase().includes(q) ||
        entry.meaning.toLowerCase().includes(q) ||
        entry.literal.toLowerCase().includes(q) ||
        (entry.verlanSource?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [filter, query]);

  return (
    <MarketingLayout
      route={IDIOMS_HUB_PATH}
      seo={IDIOMS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Idioms, Slang & Verlan' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header>
          <Eyebrow>French reference gallery</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            French idioms, everyday slang &amp; verlan
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {IDIOM_ENTRIES.length} illustrated expressions that real French speakers use every day—from classic
            proverbs to casual youth slang and backwards <Fr>verlan</Fr>. Each guide gives the literal image, real
            meaning, origin story, and spoken dialogue with audio.
          </p>
        </header>

        <section
          aria-label="Register guide"
          className="rounded-2xl border mk-hairline p-6 grid gap-5 md:grid-cols-3"
          style={{ background: 'var(--mk-surface)' }}
        >
          <div>
            <h2 className="font-display text-lg mb-1">Classic idioms</h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Colourful metaphors safe across everyday conversation, storytelling, and IGCSE/DELF speaking exams.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg mb-1">Everyday slang</h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Informal verbs and phrases (<Fr>kiffer</Fr>, <Fr>galérer</Fr>, <Fr>bosser</Fr>) heard among friends,
              students, and French TV.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg mb-1">Verlan (l’envers)</h2>
            <p className="text-sm leading-relaxed" style={MUTED}>
              Syllable-inverted French (<Fr>fou → ouf</Fr>, <Fr>lourd → relou</Fr>, <Fr>maestro → Stromae</Fr>) born in
              urban speech and now everywhere.
            </p>
          </div>
        </section>

        <section aria-label="Browse expressions" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by register">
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
              <span className="sr-only">Search idioms, slang, or meanings</span>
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
                No expressions match “{query}”.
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
                    href={idiomPath(entry.slug)}
                    className="mk-card mk-focus flex flex-col h-full rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="mb-3 overflow-hidden rounded-xl">
                      <IdiomIllustration slug={entry.slug} label={entry.expression} />
                    </div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <RegisterBadge register={entry.register} />
                      {entry.verlanSource && (
                        <span className="text-xs font-medium" style={FAINT}>
                          ← <Fr>{entry.verlanSource}</Fr>
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg leading-snug mk-link mb-1">
                      <Fr>{entry.expression}</Fr>
                    </h3>
                    <p className="text-sm leading-relaxed mb-1.5" style={{ color: 'var(--mk-ink)' }}>
                      {entry.meaning}
                    </p>
                    <p className="text-xs leading-relaxed mt-auto pt-2 border-t mk-hairline" style={FAINT}>
                      Literally: “{entry.literal}”
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <PracticePanel
          heading="Use natural French idioms out loud"
          body="Hear yourself speak French in realistic conversations and get clear feedback on vocabulary, grammar, and fluency."
          button="Start practising free"
          cta="idioms_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
