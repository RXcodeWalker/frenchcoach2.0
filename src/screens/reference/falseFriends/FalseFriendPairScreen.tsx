import { MarketingLayout } from '../../../components/layout/MarketingLayout';
import {
  FALSE_FRIEND_PAIRS,
  HUB_PATH,
  falseFriendPath,
  getFalseFriendPair,
  getSeoForPath,
  type ComparisonSide,
  type FalseFriendKind,
  type FalseFriendPair,
} from '../../../data/reference/falseFriends';
import { Eyebrow, Fr, LinkCard, PracticePanel } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import { AudioSpeakButton } from '../grammar/AudioSpeakButton';
import { SpotTheTrapQuiz } from './SpotTheTrapQuiz';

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

function ComparisonCard({
  side,
  badge,
  isTrap,
}: {
  side: ComparisonSide;
  badge: string;
  isTrap: boolean;
}) {
  return (
    <article
      className="rounded-2xl border p-5 md:p-6 space-y-3"
      style={{
        borderColor: isTrap ? 'var(--mk-bad)' : 'var(--mk-accent)',
        background: 'var(--mk-surface)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="text-[11px] font-semibold uppercase tracking-wide px-2.5 py-0.5 rounded-full"
          style={{
            background: isTrap
              ? 'color-mix(in srgb, var(--mk-bad) 12%, transparent)'
              : 'var(--mk-accent-soft)',
            color: isTrap ? 'var(--mk-bad)' : 'var(--mk-accent)',
          }}
        >
          {badge}
        </span>
        <span className="text-xs font-medium" style={FAINT}>
          {side.partOfSpeech}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-2xl leading-snug">
          {side.lang === 'fr' ? <Fr>{side.term}</Fr> : side.term}
        </h3>
        {side.lang === 'fr' && <AudioSpeakButton text={side.term} label="Listen" compact />}
      </div>

      <p className="text-xs font-mono" style={FAINT}>
        {side.ipa} · <span className="font-sans italic">{side.pronunciationHint}</span>
      </p>

      <p className="text-sm md:text-base leading-relaxed" style={MUTED}>
        <strong style={{ color: 'var(--mk-ink)' }}>Meaning:</strong> {side.meaning}
      </p>

      {side.frenchEquivalent && (
        <div
          className="rounded-xl border p-3 flex flex-wrap items-center justify-between gap-2"
          style={{
            borderColor: 'var(--mk-good)',
            background: 'color-mix(in srgb, var(--mk-good) 10%, transparent)',
          }}
        >
          <p className="text-xs md:text-sm">
            <span className="font-semibold" style={{ color: 'var(--mk-good)' }}>
              Say this in French instead:{' '}
            </span>
            <Fr className="font-semibold">{side.frenchEquivalent}</Fr>
          </p>
          <AudioSpeakButton
            text={side.frenchEquivalent.split('/')[0].trim()}
            label="Listen"
            compact
          />
        </div>
      )}
    </article>
  );
}

function kindLabel(kind: FalseFriendKind): string {
  return kind === 'false-friend' ? 'English–French False Friend' : 'French–French Confusable';
}

/** Leaf page for one false friend or confusable pair at `/false-friends/:pair`. */
export function FalseFriendPairScreen({ slug }: { slug: string }) {
  const pair = getFalseFriendPair(slug);
  if (!pair) return <FalseFriendNotFound />;

  const path = falseFriendPath(pair.slug);
  const related = pair.relatedSlugs
    .map((s) => getFalseFriendPair(s))
    .filter((p): p is FalseFriendPair => p !== undefined);

  const badgeA = pair.kind === 'false-friend' ? 'French word' : 'Option A (French)';
  const badgeB = pair.kind === 'false-friend' ? 'English trap' : 'Option B (French)';

  return (
    <MarketingLayout
      route={path}
      seo={getSeoForPath(path)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'French False Friends & Confusables Lab', href: HUB_PATH },
        { label: pair.title },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-12">
        <header className="space-y-4">
          <Eyebrow>
            {kindLabel(pair.kind)} · {pair.level}
          </Eyebrow>
          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl leading-tight">
            {pair.title}
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            {pair.summary}
          </p>

          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
              Quick memory rule
            </p>
            <p className="text-base font-semibold leading-relaxed" style={{ color: 'var(--mk-ink)' }}>
              {pair.memoryTip}
            </p>
          </div>
        </header>

        <section id="comparison" className="space-y-4">
          <h2 className="font-display text-2xl">Side-by-side comparison</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <ComparisonCard side={pair.sideA} badge={badgeA} isTrap={false} />
            <ComparisonCard
              side={pair.sideB}
              badge={badgeB}
              isTrap={pair.kind === 'false-friend'}
            />
          </div>
        </section>

        <section id="why-mixed-up" className="space-y-4">
          <h2 className="font-display text-2xl">Why learners mix them up</h2>
          <div className="mk-card rounded-2xl p-5 md:p-6">
            <p className="text-base leading-relaxed" style={MUTED}>
              {pair.whyMixedUp}
            </p>
          </div>
        </section>

        <section id="examples" className="space-y-4">
          <h2 className="font-display text-2xl">French examples with audio</h2>
          <div className="space-y-3.5">
            {pair.examples.map((ex) => {
              const label =
                pair.kind === 'false-friend'
                  ? ex.illustrates === 'A'
                    ? pair.sideA.term
                    : pair.sideB.frenchEquivalent ?? pair.sideB.term
                  : ex.illustrates === 'A'
                    ? pair.sideA.term
                    : pair.sideB.term;

              return (
                <article key={ex.fr} className="mk-card rounded-2xl p-5 md:p-6 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                      style={{ background: 'var(--mk-accent-soft)', color: 'var(--mk-accent)' }}
                    >
                      <Fr>{label}</Fr>
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <AudioSpeakButton text={ex.fr} label="Listen" compact />
                      <AudioSpeakButton text={ex.fr} label="0.75x" rate={0.72} compact />
                    </div>
                  </div>
                  <p className="text-lg font-medium leading-relaxed">
                    {renderHighlightedFrench(ex.fr, ex.highlight)}
                  </p>
                  <p className="text-sm leading-relaxed" style={MUTED}>
                    {ex.en}
                  </p>
                  {ex.note && (
                    <p className="text-xs leading-relaxed pt-1 border-t mk-hairline" style={FAINT}>
                      {ex.note}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section id="quiz" className="space-y-4">
          <h2 className="font-display text-2xl">Spot the Trap mini-quiz</h2>
          <SpotTheTrapQuiz questions={pair.quiz} />
        </section>

        <PracticePanel
          heading={`Practise ${pair.sideA.term} in real speech`}
          body="Speak freely to an AI French coach and get instant feedback on your vocabulary, grammar, and pronunciation. Free to start, no card needed."
          button="Start practising free"
          cta="mistakes_page_start"
          to="/learn"
        />

        <section id="related" className="space-y-4">
          <h2 className="font-display text-2xl">Keep going</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((rel) => (
              <LinkCard
                key={rel.slug}
                href={falseFriendPath(rel.slug)}
                title={rel.title}
                sub={`${rel.level} · ${rel.summary}`}
              />
            ))}
            <LinkCard
              href={HUB_PATH}
              title={`All ${FALSE_FRIEND_PAIRS.length} false friends & confusables`}
              sub="Browse the full French False Friends & Confusables Lab"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}

function FalseFriendNotFound() {
  return (
    <MarketingLayout route="/404">
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl">Pair not found</h1>
        <p className="text-base leading-relaxed" style={MUTED}>
          There is no false friend or confusable guide at that address. Browse all {FALSE_FRIEND_PAIRS.length} pairs in
          the{' '}
          <a href={HUB_PATH} className="mk-link underline">
            French False Friends &amp; Confusables Lab
          </a>
          .
        </p>
      </div>
    </MarketingLayout>
  );
}
