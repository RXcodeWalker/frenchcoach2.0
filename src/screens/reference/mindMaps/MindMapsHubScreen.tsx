import { useMemo, useState } from 'react';
import { Network, Search } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  HUB_PATH,
  MIND_MAPS_HUB_SEO,
  MIND_MAP_BRANCHES,
  MIND_MAP_TOPICS,
  mindMapPath,
  type MindMapCefrLevel,
  type MindMapTopic,
} from '../../../data/reference/mindMaps';
import { Eyebrow, Fr, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';

const LEVEL_FILTERS: readonly ('ALL' | MindMapCefrLevel)[] = ['ALL', 'A1', 'A2', 'B1'];

function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function countTopicNodes(topic: MindMapTopic): number {
  return MIND_MAP_BRANCHES.reduce((sum, branch) => sum + topic.branches[branch.id].length, 0);
}

function topicMatchesQuery(topic: MindMapTopic, needle: string): boolean {
  if (!needle) return true;
  const haystacks = [
    topic.title,
    topic.frTitle,
    topic.summary,
    topic.igcseArea,
    ...MIND_MAP_BRANCHES.flatMap((b) =>
      topic.branches[b.id].flatMap((node) => [node.fr, node.en]),
    ),
  ];
  return haystacks.some((text) => normalizeSearch(text).includes(needle));
}

/** `/mind-maps`: searchable directory of all 12 visual French topic mind maps. */
export function MindMapsHubScreen() {
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | MindMapCefrLevel>('ALL');

  const needle = normalizeSearch(query);

  const filteredTopics = useMemo(() => {
    return MIND_MAP_TOPICS.filter((topic) => {
      if (levelFilter !== 'ALL' && topic.level !== levelFilter) return false;
      return topicMatchesQuery(topic, needle);
    });
  }, [levelFilter, needle]);

  const totalNodes = useMemo(
    () => MIND_MAP_TOPICS.reduce((sum, topic) => sum + countTopicNodes(topic), 0),
    [],
  );

  return (
    <MarketingLayout
      route={HUB_PATH}
      seo={MIND_MAPS_HUB_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Topic Mind Maps' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>Reference · Topic Mind Maps</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight">
            French Topic Mind Maps
          </h1>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {MIND_MAP_TOPICS.length} interactive visual mind maps covering {totalNodes} high-value French words and
            speaking chunks from A1 to B1. Every map organises a topic into four colour-coded branches you can click to
            hear out loud.
          </p>

          <div className="flex flex-wrap gap-2 pt-1" aria-label="Mind map branch legend">
            {MIND_MAP_BRANCHES.map((branch) => (
              <span
                key={branch.id}
                className="inline-flex items-center gap-2 rounded-full border mk-hairline px-3.5 py-1.5 text-xs font-medium"
                style={{ background: branch.softBg, borderColor: branch.accentColor, color: 'var(--mk-ink)' }}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full"
                  style={{ background: branch.accentColor }}
                />
                <span>
                  <Fr>{branch.frLabel}</Fr> · {branch.label}
                </span>
              </span>
            ))}
          </div>
        </header>

        <section aria-label="Filter topic mind maps" className="mk-card rounded-2xl p-5 space-y-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto]">
            <label className="relative block">
              <span className="sr-only">Search topic mind maps</span>
              <Search
                className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={FAINT}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topics or French words (e.g. famille, vacances, recyclage, s’entendre)…"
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
              Showing <strong style={{ color: 'var(--mk-ink)' }}>{filteredTopics.length}</strong> of{' '}
              {MIND_MAP_TOPICS.length} topic mind maps
            </span>
            <span>Click any mind map to explore its radial branches and French audio</span>
          </div>
        </section>

        {filteredTopics.length === 0 ? (
          <div className="mk-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-semibold">No topic mind maps match “{query}”.</p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setLevelFilter('ALL');
              }}
              className="mk-cta mk-focus rounded-full px-5 py-2 text-sm font-semibold"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <section className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b mk-hairline pb-3">
              <h2 className="font-display text-2xl flex items-center gap-2">
                <Network className="w-5 h-5" style={{ color: 'var(--mk-accent)' }} aria-hidden="true" />
                <span>
                  {filteredTopics.length === MIND_MAP_TOPICS.length
                    ? `All ${MIND_MAP_TOPICS.length} topic mind maps`
                    : `Matching mind maps (${filteredTopics.length})`}
                </span>
              </h2>
              <span className="text-xs font-medium" style={FAINT}>
                4 branches per topic · interactive SVG + audio
              </span>
            </div>

            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTopics.map((topic) => {
                const nodeCount = countTopicNodes(topic);
                return (
                  <li key={topic.slug}>
                    <a
                      href={mindMapPath(topic.slug)}
                      className="mk-card mk-focus flex flex-col h-full rounded-2xl p-5 transition-colors hover:border-[var(--mk-accent)]"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                          {topic.igcseArea.split('·')[0].trim()}
                        </span>
                        <span
                          className="shrink-0 text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                          style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                        >
                          {topic.level}
                        </span>
                      </div>

                      <h3 className="font-display text-xl mk-link leading-snug">{topic.title}</h3>
                      <p className="text-sm font-medium mt-0.5" style={FAINT}>
                        <Fr>{topic.frTitle}</Fr>
                      </p>

                      <p className="text-sm leading-relaxed mt-3 mb-4 flex-1" style={MUTED}>
                        {topic.summary}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {MIND_MAP_BRANCHES.map((branch) => {
                          const sample = topic.branches[branch.id][0];
                          return (
                            <span
                              key={branch.id}
                              className="inline-flex items-center gap-1.5 rounded-full border mk-hairline px-2 py-0.5 text-[11px]"
                              style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink-muted)' }}
                            >
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ background: branch.accentColor }}
                              />
                              <Fr>{sample.fr}</Fr>
                            </span>
                          );
                        })}
                      </div>

                      <div className="pt-3 border-t mk-hairline flex items-center justify-between text-xs font-semibold" style={FAINT}>
                        <span>{nodeCount} nodes · 4 branches</span>
                        <span style={{ color: 'var(--mk-accent)' }}>Explore map →</span>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <PracticePanel
          heading="Turn mind-map vocabulary into spoken French"
          body="Practise answering real speaking prompts out loud on any of these topics and get clear feedback on your grammar, vocabulary, and pronunciation."
          button="Start practising free"
          cta="topics_hub_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
