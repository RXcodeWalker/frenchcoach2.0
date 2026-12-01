import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  GRAMMAR_CATEGORY_BY_ID,
  GRAMMAR_POINTS,
  HUB_PATH,
  getGrammarPoint,
  getSeoForPath,
  grammarPath,
  type GrammarPoint,
} from '../../../data/reference/grammar';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from './AudioSpeakButton';
import { GrammarQuiz } from './GrammarQuiz';
import { GrammarSpeakingDrill } from './GrammarSpeakingDrill';

function renderHighlightedFrench(fr: string, highlight: string) {
  const parts = highlight
    .split(' … ')
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return <Fr>{fr}</Fr>;

  const nodes: Array<{ text: string; highlighted: boolean }> = [];
  let cursor = 0;

  for (const part of parts) {
    const idx = fr.indexOf(part, cursor);
    if (idx === -1) continue;
    if (idx > cursor) {
      nodes.push({ text: fr.slice(cursor, idx), highlighted: false });
    }
    nodes.push({ text: part, highlighted: true });
    cursor = idx + part.length;
  }

  if (cursor < fr.length) {
    nodes.push({ text: fr.slice(cursor), highlighted: false });
  }

  if (nodes.length === 0) return <Fr>{fr}</Fr>;

  return (
    <Fr>
      {nodes.map((node, i) =>
        node.highlighted ? (
          <span
            key={i}
            className="font-semibold underline decoration-2 underline-offset-4 rounded px-0.5"
            style={{
              textDecorationColor: 'var(--mk-accent)',
              background: 'var(--mk-accent-soft)',
            }}
          >
            {node.text}
          </span>
        ) : (
          <span key={i}>{node.text}</span>
        ),
      )}
    </Fr>
  );
}

/** Leaf page for one French grammar guide at `/grammar/:point`. */
export function GrammarPointScreen({ slug }: { slug: string }) {
  const point = getGrammarPoint(slug);
  if (!point) return <GrammarNotFound />;

  const path = grammarPath(point.slug);
  const category = GRAMMAR_CATEGORY_BY_ID[point.category];
  const related = point.relatedSlugs
    .map((s) => getGrammarPoint(s))
    .filter((p): p is GrammarPoint => p !== undefined);

  const practiceTo = point.speakingDrill.learnTopic
    ? `/learn?topic=${encodeURIComponent(point.speakingDrill.learnTopic)}`
    : '/learn';

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Grammar Academy', href: HUB_PATH },
        { label: point.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Eyebrow>
              {category.title} · {point.level}
            </Eyebrow>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight">
            {point.title}
          </h1>
          {point.frTitle && (
            <p className="text-sm font-medium" style={FAINT}>
              <Fr>{point.frTitle}</Fr>
            </p>
          )}
          <p className="text-lg leading-relaxed" style={MUTED}>
            {point.summary}
          </p>

          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
              Core pattern
            </p>
            <p className="text-base font-semibold leading-relaxed" style={{ color: 'var(--mk-ink)' }}>
              {point.formula}
            </p>
          </div>
        </header>

        <section id="explanation" className="space-y-4">
          <h2 className="font-display text-2xl">How it works</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            {point.explanation}
          </p>

          <div className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-3" style={{ background: 'var(--mk-surface)' }}>
            <h3 className="text-sm font-semibold uppercase tracking-wide" style={FAINT}>
              Key rules to remember
            </h3>
            <ul className="space-y-2.5">
              {point.keyRules.map((rule) => (
                <li
                  key={rule}
                  className="text-sm md:text-base leading-relaxed pl-3.5 border-l-2"
                  style={{ borderColor: 'var(--mk-accent)', ...MUTED }}
                >
                  {rule}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="examples" className="space-y-4">
          <h2 className="font-display text-2xl">French examples with audio</h2>
          <div className="space-y-3.5">
            {point.examples.map((ex) => (
              <article
                key={ex.fr}
                className="mk-card rounded-2xl p-5 md:p-6 flex flex-col gap-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <p className="text-lg font-medium leading-relaxed flex-1 min-w-[220px]">
                    {renderHighlightedFrench(ex.fr, ex.highlight)}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <AudioSpeakButton text={ex.fr} label="Listen" compact />
                    <AudioSpeakButton text={ex.fr} label="0.75x" rate={0.72} compact />
                  </div>
                </div>
                <p className="text-sm leading-relaxed" style={MUTED}>
                  {ex.en}
                </p>
                {ex.note && (
                  <p className="text-xs leading-relaxed pt-1 border-t mk-hairline" style={FAINT}>
                    {ex.note}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="speaking-drill" className="space-y-4">
          <h2 className="font-display text-2xl">Interactive speaking drill</h2>
          <GrammarSpeakingDrill drill={point.speakingDrill} />
        </section>

        <section id="quiz" className="space-y-4">
          <h2 className="font-display text-2xl">Quick-check mini-quiz</h2>
          <GrammarQuiz questions={point.quiz} />
        </section>

        <PracticePanel
          heading={`Practise ${point.title.split(':')[0]} out loud`}
          body="Speak freely to an AI French coach and get instant feedback on your grammar, vocabulary, and pronunciation. Free to start, no card needed."
          button="Start practising free"
          cta="grammar_page_start"
          to={practiceTo}
        />

        <section id="related" className="space-y-4">
          <h2 className="font-display text-2xl">Keep going</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={grammarPath(rel.slug)}
                title={rel.title}
                sub={`${rel.level} · ${rel.summary}`}
              />
            ))}
            <LinkCard
              href={HUB_PATH}
              title={`All ${GRAMMAR_POINTS.length} grammar guides`}
              sub="Browse French Grammar Academy by topic or level"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function GrammarNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl">Grammar guide not found</h1>
        <p className="text-base leading-relaxed" style={MUTED}>
          There is no grammar guide at that address. Browse all {GRAMMAR_POINTS.length} guides in the{' '}
          <a href={HUB_PATH} className="mk-link underline">
            French Grammar Academy
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
