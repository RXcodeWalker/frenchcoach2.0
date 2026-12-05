import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  HUB_PATH,
  PREPOSITION_CATEGORY_BY_ID,
  PREPOSITION_PATTERNS,
  getPrepositionPatternBySlug,
  getSeoForPath,
  prepositionPath,
  type PrepositionPattern,
} from '../../../data/reference/prepositions';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';
import { PrepositionDiagram } from './PrepositionDiagram';
import { PrepositionDrill } from './PrepositionDrill';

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

/** Leaf page for one French preposition or verb-case pattern at `/prepositions/:pattern`. */
export function PrepositionPatternScreen({ slug }: { slug: string }) {
  const pattern = getPrepositionPatternBySlug(slug);
  if (!pattern) return <PrepositionNotFound />;

  const path = prepositionPath(pattern.slug);
  const category = PREPOSITION_CATEGORY_BY_ID[pattern.category];
  const related = pattern.relatedSlugs
    .map((s) => getPrepositionPatternBySlug(s))
    .filter((p): p is PrepositionPattern => p !== undefined);

  const practiceTo = pattern.learnTopic
    ? `/learn?topic=${encodeURIComponent(pattern.learnTopic)}`
    : '/learn';

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French Prepositions & Verb-Case Atlas', href: HUB_PATH },
        { label: pattern.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>
            {category.title} · {pattern.level}
          </Eyebrow>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight">
            {pattern.title}
          </h1>

          <p className="text-sm font-medium" style={FAINT}>
            <Fr>{pattern.frTitle}</Fr>
          </p>

          <div className="flex flex-wrap gap-2">
            {pattern.keyPrepositions.map((prep) => (
              <span
                key={prep}
                className="mk-chip rounded-full px-3 py-1 text-xs font-semibold"
              >
                <Fr>{prep}</Fr>
              </span>
            ))}
          </div>

          <p className="text-lg leading-relaxed" style={MUTED}>
            {pattern.summary}
          </p>

          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wide mb-1.5"
              style={{ color: 'var(--mk-accent)' }}
            >
              Core pattern
            </p>
            <p className="text-base font-semibold leading-relaxed" style={{ color: 'var(--mk-ink)' }}>
              {pattern.formula}
            </p>
          </div>
        </header>

        <section id="visual-diagram" className="space-y-4">
          <h2 className="font-display text-2xl">Visual mental model</h2>
          <PrepositionDiagram
            kind={pattern.diagramKind}
            title={pattern.title}
            caption={pattern.diagramCaption}
          />
        </section>

        <section id="explanation" className="space-y-4">
          <h2 className="font-display text-2xl">How it works &amp; key rules</h2>
          <p className="text-base leading-relaxed" style={MUTED}>
            {pattern.explanation}
          </p>

          <div
            className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-3"
            style={{ background: 'var(--mk-surface)' }}
          >
            <h3 className="text-sm font-semibold uppercase tracking-wide" style={FAINT}>
              Key rules to remember
            </h3>
            <ul className="space-y-2.5">
              {pattern.keyRules.map((rule) => (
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

          <div className="mk-card rounded-2xl p-5 md:p-6 space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide" style={FAINT}>
              Watch out for this common trap
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div
                className="rounded-xl border p-4 space-y-1"
                style={{ borderColor: 'var(--mk-bad)', background: 'var(--mk-surface)' }}
              >
                <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-bad)' }}>
                  Avoid
                </span>
                <p className="text-base font-medium">
                  <Fr className="mk-mark-bad">{pattern.commonMistake.wrongFr}</Fr>
                </p>
              </div>
              <div
                className="rounded-xl border p-4 space-y-2"
                style={{ borderColor: 'var(--mk-good)', background: 'var(--mk-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-good)' }}>
                    Say instead
                  </span>
                  <AudioSpeakButton text={pattern.commonMistake.rightFr} label="Listen" compact />
                </div>
                <p className="text-base font-medium">
                  <Fr className="mk-mark-good">{pattern.commonMistake.rightFr}</Fr>
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed" style={MUTED}>
              {pattern.commonMistake.why}
            </p>
          </div>
        </section>

        <section id="pairings" className="space-y-4">
          <h2 className="font-display text-2xl">{pattern.pairingsTitle}</h2>
          <div className="grid gap-3.5 sm:grid-cols-2">
            {pattern.pairings.map((row) => (
              <article
                key={row.french}
                className="mk-card rounded-2xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Fr as="span" className="font-display text-lg font-bold" style={{ color: 'var(--mk-accent)' }}>
                      {row.french}
                    </Fr>
                    <AudioSpeakButton
                      text={row.pairAudioFr ?? row.french}
                      label="Pair"
                      compact
                    />
                  </div>
                  <p className="text-sm leading-relaxed" style={MUTED}>
                    {row.usage}
                  </p>
                </div>

                <div
                  className="rounded-xl border mk-hairline p-3.5 space-y-1.5"
                  style={{ background: 'var(--mk-surface)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Fr as="p" className="text-sm font-medium leading-relaxed flex-1">
                      {row.exampleFr}
                    </Fr>
                    <AudioSpeakButton text={row.exampleFr} label="Listen" compact />
                  </div>
                  <p className="text-xs leading-relaxed" style={FAINT}>
                    {row.exampleEn}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="examples" className="space-y-4">
          <h2 className="font-display text-2xl">French examples with audio</h2>
          <div className="space-y-3.5">
            {pattern.examples.map((ex) => (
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

        <section id="drill" className="space-y-4">
          <h2 className="font-display text-2xl">Interactive fill-in-the-blank drill</h2>
          <PrepositionDrill items={pattern.drill} />
        </section>

        <PracticePanel
          heading={`Practise ${pattern.title.split(':')[0]} out loud`}
          body="Speak freely to an AI French coach and get instant feedback on your prepositions, verb links, and pronunciation. Free to start, no card needed."
          button="Start practising free"
          cta="grammar_page_start"
          to={practiceTo}
        />

        <section id="related" className="space-y-4">
          <h2 className="font-display text-2xl">Keep exploring</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={prepositionPath(rel.slug)}
                title={rel.title}
                sub={`${rel.level} · ${rel.summary}`}
              />
            ))}
            <LinkCard
              href={HUB_PATH}
              title={`All ${PREPOSITION_PATTERNS.length} preposition guides`}
              sub="Browse the French Prepositions & Verb-Case Atlas by category"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function PrepositionNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl">Preposition guide not found</h1>
        <p className="text-base leading-relaxed" style={MUTED}>
          There is no preposition guide at that address. Browse all {PREPOSITION_PATTERNS.length} guides in the{' '}
          <a href={HUB_PATH} className="mk-link underline">
            French Prepositions &amp; Verb-Case Atlas
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
