import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Shuffle, Sparkles } from 'lucide-react';
import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  HUB_PATH,
  MIND_MAP_BRANCHES,
  MIND_MAP_BRANCH_BY_ID,
  MIND_MAP_TOPICS,
  getMindMapTopic,
  getSeoForPath,
  mindMapPath,
  type MindMapBranchId,
  type MindMapNode,
  type MindMapTopic,
} from '../../../data/reference/mindMaps';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';
import { MindMapSvg } from './MindMapSvg';

interface IndexedNode {
  branchId: MindMapBranchId;
  node: MindMapNode;
}

function flattenTopicNodes(topic: MindMapTopic): IndexedNode[] {
  return MIND_MAP_BRANCHES.flatMap((branch) =>
    topic.branches[branch.id].map((node) => ({
      branchId: branch.id,
      node,
    })),
  );
}

/** Leaf page for one French topic mind map at `/mind-maps/:topic`. */
export function MindMapTopicScreen({ slug }: { slug: string }) {
  const topic = getMindMapTopic(slug);
  if (!topic) return <MindMapNotFound />;
  return <MindMapTopicLoaded key={topic.slug} topic={topic} />;
}

function MindMapTopicLoaded({ topic }: { topic: MindMapTopic }) {
  const path = mindMapPath(topic.slug);
  const allNodes = useMemo(() => flattenTopicNodes(topic), [topic]);

  const [selectedNodeId, setSelectedNodeId] = useState<string>(() => topic.branches.nouns[0].id);
  const [branchFilter, setBranchFilter] = useState<'all' | MindMapBranchId>('all');

  // "Build a sentence" state: one selected item index per branch + optional free-text sentence
  const [builderIndices, setBuilderIndices] = useState<Record<MindMapBranchId, number>>({
    nouns: 0,
    verbs: 0,
    adjectives: 0,
    opinions: 0,
  });
  const [customSentence, setCustomSentence] = useState('');
  const [showSample, setShowSample] = useState(true);

  const selectedIndex = Math.max(
    0,
    allNodes.findIndex((entry) => entry.node.id === selectedNodeId),
  );
  const selectedEntry = allNodes[selectedIndex] ?? allNodes[0];
  const selectedBranchMeta = MIND_MAP_BRANCH_BY_ID[selectedEntry.branchId];

  const visibleBranches =
    branchFilter === 'all'
      ? MIND_MAP_BRANCHES
      : MIND_MAP_BRANCHES.filter((b) => b.id === branchFilter);

  const relatedTopics = topic.relatedSlugs
    .map((relSlug) => getMindMapTopic(relSlug))
    .filter((t): t is MindMapTopic => t !== undefined);

  const pickedOpinion = topic.branches.opinions[builderIndices.opinions] ?? topic.branches.opinions[0];
  const pickedVerb = topic.branches.verbs[builderIndices.verbs] ?? topic.branches.verbs[0];
  const pickedNoun = topic.branches.nouns[builderIndices.nouns] ?? topic.branches.nouns[0];
  const pickedAdj = topic.branches.adjectives[builderIndices.adjectives] ?? topic.branches.adjectives[0];

  const combinedPreview = `${pickedOpinion.fr} · ${pickedVerb.fr} · ${pickedNoun.fr} · ${pickedAdj.fr}`;
  const speakTargetSentence = customSentence.trim() || `${pickedOpinion.fr}, ${pickedNoun.fr}, ${pickedVerb.fr}, ${pickedAdj.fr}`;

  const handleStepNode = (delta: -1 | 1) => {
    const nextIdx = (selectedIndex + delta + allNodes.length) % allNodes.length;
    setSelectedNodeId(allNodes[nextIdx].node.id);
  };

  const handleShuffleCombo = () => {
    setBuilderIndices({
      nouns: (builderIndices.nouns + 1) % topic.branches.nouns.length,
      verbs: (builderIndices.verbs + 2) % topic.branches.verbs.length,
      adjectives: (builderIndices.adjectives + 3) % topic.branches.adjectives.length,
      opinions: (builderIndices.opinions + 1) % topic.branches.opinions.length,
    });
  };

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Topic Mind Maps', href: HUB_PATH },
        { label: topic.title },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>
            Topic Mind Map · {topic.igcseArea} · {topic.level}
          </Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight">
            {topic.title}
          </h1>
          <p className="text-xl font-medium" style={{ color: 'var(--mk-accent)' }}>
            <Fr>{topic.frTitle}</Fr>
          </p>
          <p className="text-lg leading-relaxed max-w-3xl" style={MUTED}>
            {topic.intro}
          </p>

          <div
            className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4"
            style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
          >
            <div className="space-y-1 flex-1 min-w-[230px]">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                Central speaking question
              </p>
              <Fr as="p" className="text-lg font-semibold leading-snug">
                {topic.centralQuestionFr}
              </Fr>
              <p className="text-sm" style={MUTED}>
                {topic.centralQuestionEn}
              </p>
            </div>
            <AudioSpeakButton text={topic.centralQuestionFr} label="Hear question" compact />
          </div>
        </header>

        <section id="mind-map" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl">Interactive radial mind map</h2>
            <p className="text-xs font-medium" style={FAINT}>
              {allNodes.length} clickable nodes · click any branch hub to filter
            </p>
          </div>

          <MindMapSvg
            topic={topic}
            selectedNodeId={selectedEntry.node.id}
            activeBranch={branchFilter}
            onSelectNode={(node) => setSelectedNodeId(node.id)}
            onSelectBranch={(branch) => setBranchFilter(branch)}
          />

          {/* Selected Node Inspector */}
          <div
            aria-live="polite"
            className="mk-card rounded-2xl p-5 md:p-6 space-y-4"
            style={{ borderColor: selectedBranchMeta.accentColor }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ background: selectedBranchMeta.badgeBg, color: '#FFFFFF' }}
                >
                  {selectedBranchMeta.frLabel} · {selectedBranchMeta.label}
                </span>
                <span className="text-xs font-medium" style={FAINT}>
                  Node {selectedIndex + 1} of {allNodes.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStepNode(-1)}
                  aria-label="Previous mind map node"
                  className="mk-cta-secondary mk-focus inline-flex items-center gap-1 rounded-full border mk-hairline-strong px-3 py-1.5 text-xs font-semibold"
                >
                  <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepNode(1)}
                  aria-label="Next mind map node"
                  className="mk-cta-secondary mk-focus inline-flex items-center gap-1 rounded-full border mk-hairline-strong px-3 py-1.5 text-xs font-semibold"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl leading-snug">
                  <Fr>{selectedEntry.node.fr}</Fr>
                </h3>
                <p className="text-base mt-0.5" style={MUTED}>
                  {selectedEntry.node.en}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <AudioSpeakButton text={selectedEntry.node.fr} label="Listen" />
                <AudioSpeakButton text={selectedEntry.node.fr} label="0.75x" rate={0.72} compact />
              </div>
            </div>

            {selectedEntry.node.exampleFr && (
              <div
                className="rounded-xl border mk-hairline p-4 flex flex-wrap items-start justify-between gap-3"
                style={{ background: 'var(--mk-surface)' }}
              >
                <div className="space-y-1 flex-1 min-w-[220px]">
                  <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                    In a full sentence
                  </p>
                  <Fr as="p" className="text-base font-medium leading-relaxed">
                    {selectedEntry.node.exampleFr}
                  </Fr>
                  {selectedEntry.node.exampleEn && (
                    <p className="text-sm" style={MUTED}>
                      {selectedEntry.node.exampleEn}
                    </p>
                  )}
                </div>
                <AudioSpeakButton text={selectedEntry.node.exampleFr} label="Hear example" compact />
              </div>
            )}
          </div>
        </section>

        {/* Accessible, keyboard-navigable 4-branch directory */}
        <section id="branches" className="space-y-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl">All four branches &amp; audio cards</h2>
            <p className="text-sm" style={MUTED}>
              Filter by branch or listen to every word and example sentence.
            </p>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter mind map branches">
            <button
              type="button"
              onClick={() => setBranchFilter('all')}
              aria-pressed={branchFilter === 'all'}
              className="mk-focus rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors"
              style={{
                background: branchFilter === 'all' ? 'var(--mk-accent-strong)' : 'var(--mk-surface)',
                color: branchFilter === 'all' ? 'var(--mk-accent-ink)' : 'var(--mk-ink-muted)',
                borderColor: branchFilter === 'all' ? 'var(--mk-accent-strong)' : 'var(--mk-hairline-strong)',
              }}
            >
              All 4 branches ({allNodes.length})
            </button>
            {MIND_MAP_BRANCHES.map((branch) => {
              const active = branchFilter === branch.id;
              const count = topic.branches[branch.id].length;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setBranchFilter(branch.id)}
                  aria-pressed={active}
                  className="mk-focus inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold border transition-colors"
                  style={{
                    background: active ? branch.badgeBg : 'var(--mk-surface)',
                    color: active ? '#FFFFFF' : 'var(--mk-ink)',
                    borderColor: active ? branch.badgeBg : branch.accentColor,
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-full"
                    style={{ background: active ? '#FFFFFF' : branch.accentColor }}
                  />
                  <span>
                    {branch.frLabel} ({count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-8">
            {visibleBranches.map((branch) => {
              const nodes = topic.branches[branch.id];
              return (
                <div
                  key={branch.id}
                  id={`branch-${branch.id}`}
                  className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-4"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b mk-hairline pb-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ background: branch.accentColor }}
                      />
                      <h3 className="font-display text-xl">
                        <Fr>{branch.frLabel}</Fr> · {branch.label}
                      </h3>
                    </div>
                    <span className="text-xs font-medium" style={FAINT}>
                      {branch.description}
                    </span>
                  </div>

                  <ul className="grid gap-3.5 sm:grid-cols-2">
                    {nodes.map((node) => {
                      const isSelected = node.id === selectedEntry.node.id;
                      return (
                        <li
                          key={node.id}
                          className="rounded-xl border p-4 space-y-2.5 transition-colors"
                          style={{
                            background: isSelected ? branch.softBg : 'var(--mk-card)',
                            borderColor: isSelected ? branch.accentColor : 'var(--mk-hairline)',
                          }}
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <button
                                type="button"
                                onClick={() => setSelectedNodeId(node.id)}
                                className="mk-focus text-left font-semibold text-base mk-link rounded"
                              >
                                <Fr>{node.fr}</Fr>
                              </button>
                              <p className="text-sm" style={MUTED}>
                                {node.en}
                              </p>
                            </div>
                            <AudioSpeakButton text={node.fr} label="Listen" compact />
                          </div>

                          {node.exampleFr && (
                            <div className="pt-2 border-t mk-hairline space-y-1.5">
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <Fr as="p" className="text-sm leading-relaxed flex-1 min-w-[180px]">
                                  {node.exampleFr}
                                </Fr>
                                <AudioSpeakButton text={node.exampleFr} label="Example" compact />
                              </div>
                              {node.exampleEn && (
                                <p className="text-xs leading-relaxed" style={FAINT}>
                                  {node.exampleEn}
                                </p>
                              )}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>

        {/* Build a sentence studio */}
        <section id="sentence-builder" className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl flex items-center gap-2">
              <Sparkles className="w-5 h-5" style={{ color: 'var(--mk-accent)' }} aria-hidden="true" />
              <span>Build a sentence from the mind map</span>
            </h2>
            <button
              type="button"
              onClick={handleShuffleCombo}
              className="mk-cta-secondary mk-focus inline-flex items-center gap-1.5 rounded-full border mk-hairline-strong px-3.5 py-1.5 text-xs font-semibold"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pick new combo</span>
            </button>
          </div>

          <div className="mk-card rounded-2xl p-5 md:p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-base font-medium">{topic.sentenceBuilder.promptEn}</p>
              <p className="text-xs font-mono" style={FAINT}>
                Pattern: {topic.sentenceBuilder.frameFr}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(['opinions', 'verbs', 'nouns', 'adjectives'] as const).map((branchId) => {
                const branch = MIND_MAP_BRANCH_BY_ID[branchId];
                const items = topic.branches[branchId];
                const currentIdx = builderIndices[branchId];
                return (
                  <label key={branchId} className="block space-y-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--mk-ink)' }}>
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full"
                        style={{ background: branch.accentColor }}
                      />
                      <span>{branch.frLabel}</span>
                    </span>
                    <select
                      value={currentIdx}
                      onChange={(e) =>
                        setBuilderIndices((prev) => ({
                          ...prev,
                          [branchId]: Number(e.target.value),
                        }))
                      }
                      aria-label={`Choose ${branch.label} for your sentence`}
                      className="mk-focus w-full rounded-xl border mk-hairline-strong px-3 py-2 text-sm"
                      style={{ background: 'var(--mk-surface)', color: 'var(--mk-ink)' }}
                    >
                      {items.map((item, idx) => (
                        <option key={item.id} value={idx}>
                          {item.fr} ({item.en})
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>

            <div className="rounded-xl border mk-hairline p-4 space-y-3" style={{ background: 'var(--mk-surface)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide" style={FAINT}>
                  Your chosen ingredients
                </p>
                <AudioSpeakButton text={speakTargetSentence} label="Hear sentence" compact />
              </div>
              <p className="text-sm font-semibold">
                <Fr>{combinedPreview}</Fr>
              </p>
              <label className="block space-y-1.5">
                <span className="sr-only">Write your own French sentence using these mind map words</span>
                <textarea
                  rows={2}
                  value={customSentence}
                  onChange={(e) => setCustomSentence(e.target.value)}
                  placeholder={`Type or say your own French sentence here (e.g. ${topic.sentenceBuilder.frameFr})…`}
                  className="mk-focus w-full rounded-xl border mk-hairline-strong p-3 text-sm"
                  style={{ background: 'var(--mk-card)', color: 'var(--mk-ink)' }}
                />
              </label>
            </div>

            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold uppercase tracking-wide" style={FAINT}>
                  Sample response using the mind map
                </h3>
                <button
                  type="button"
                  onClick={() => setShowSample((s) => !s)}
                  className="mk-cta-secondary mk-focus rounded-full border mk-hairline-strong px-3 py-1 text-xs font-semibold"
                >
                  {showSample ? 'Hide sample answer' : 'Show sample answer'}
                </button>
              </div>

              {showSample && (
                <div className="rounded-xl border mk-hairline p-4 space-y-2" style={{ background: 'var(--mk-surface)' }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <Fr as="p" className="text-base font-medium leading-relaxed flex-1 min-w-[220px]">
                      {topic.sentenceBuilder.sampleFr}
                    </Fr>
                    <AudioSpeakButton text={topic.sentenceBuilder.sampleFr} label="Hear sample" compact />
                  </div>
                  <p className="text-sm leading-relaxed" style={MUTED}>
                    {topic.sentenceBuilder.sampleEn}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        <PracticePanel
          heading={`Practise “${topic.title}” out loud`}
          body="Speak freely to an AI French coach on this topic and get instant feedback on your vocabulary range, grammar, and pronunciation. Free to start, no card needed."
          button="Start practising free"
          cta="topic_page_start"
          to={`/learn?topic=${encodeURIComponent(topic.learnKey)}`}
        />

        <section id="related" className="space-y-4">
          <h2 className="font-display text-2xl">Keep going</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {relatedTopics.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={mindMapPath(rel.slug)}
                title={rel.title}
                sub={`${rel.frTitle} · ${rel.level}`}
              />
            ))}
            <LinkCard
              href={HUB_PATH}
              title={`All ${MIND_MAP_TOPICS.length} topic mind maps`}
              sub="Browse French Topic Mind Maps by theme or CEFR level"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function MindMapNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl">Topic mind map not found</h1>
        <p className="text-base leading-relaxed" style={MUTED}>
          There is no French topic mind map at that address. Browse all {MIND_MAP_TOPICS.length} maps in{' '}
          <a href={HUB_PATH} className="mk-link underline">
            French Topic Mind Maps
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
