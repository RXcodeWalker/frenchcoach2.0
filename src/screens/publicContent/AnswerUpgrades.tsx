import type { CSSProperties } from 'react';
import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { ANSWER_UPGRADES_SEO } from '../../config/publicGuideSeo';
import { ANSWER_UPGRADES, UPGRADE_LEVERS, type AnswerTier } from '../../data/seo/answerUpgrades';
import {
  ANSWER_UPGRADES_PATH,
  IGCSE_PATH,
  MARKING_PATH,
  MISTAKES_PATH,
  TOPICS_HUB_PATH,
} from '../../data/seo/pathConstants';
import { AREA_NAMES } from '../../data/seo/syllabus';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

// /igcse-french-speaking/answer-upgrades. Six IGCSE speaking prompts spanning
// Syllabus Areas A–E, each shown side-by-side at three levels with English
// translations and concrete notes on what changed in each upgrade.

function tierCardStyle(level: AnswerTier['level']): CSSProperties {
  if (level === 'strong') {
    return {
      background: 'color-mix(in srgb, var(--mk-good) 7%, var(--mk-surface))',
      borderColor: 'color-mix(in srgb, var(--mk-good) 45%, transparent)',
    };
  }
  if (level === 'developing') {
    return {
      background: 'var(--mk-surface)',
      borderColor: 'color-mix(in srgb, var(--mk-accent) 40%, transparent)',
    };
  }
  return {
    background: 'var(--mk-surface)',
  };
}

function tierBadgeStyle(level: AnswerTier['level']): CSSProperties {
  if (level === 'strong') return { color: 'var(--mk-good)' };
  if (level === 'developing') return { color: 'var(--mk-accent)' };
  return FAINT;
}

function TierCard({ tier, stepLabel }: { tier: AnswerTier; stepLabel: string }) {
  return (
    <div className="rounded-xl border mk-hairline p-4 md:p-5 flex flex-col" style={tierCardStyle(tier.level)}>
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold uppercase tracking-wide" style={tierBadgeStyle(tier.level)}>
          {tier.label}
        </span>
        <span className="text-xs" style={FAINT}>
          {stepLabel}
        </span>
      </div>

      <p className="text-xs leading-relaxed mb-3" style={MUTED}>
        {tier.summary}
      </p>

      <Fr as="p" className="text-base leading-relaxed font-semibold mb-2">
        {tier.fr}
      </Fr>
      <p className="text-sm leading-relaxed mb-4" style={MUTED}>
        {tier.en}
      </p>

      {tier.changes.length > 0 && (
        <div className="mt-auto pt-3 border-t mk-hairline">
          <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
            What changed &amp; why it works
          </p>
          <ul className="space-y-2">
            {tier.changes.map((c) => (
              <li key={c.fr} className="text-xs leading-relaxed" style={MUTED}>
                <Fr className="font-semibold" style={{ color: 'var(--mk-ink)' }}>
                  « {c.fr} »
                </Fr>{' '}
                — {c.why}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AnswerUpgrades() {
  return (
    <MarketingLayout
      route={ANSWER_UPGRADES_PATH}
      seo={ANSWER_UPGRADES_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: 'Answer upgrades' },
      ]}
    >
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header className="max-w-4xl">
          <Eyebrow>IGCSE French speaking</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            How to upgrade your IGCSE French speaking answers
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            In the topic conversations, one short sentence rarely gives the examiner enough to credit. Comparing a
            minimal answer with a solid one and a developed one side by side shows exactly what changes — without
            memorising speeches.
          </p>
          <p className="text-base leading-relaxed mt-4" style={MUTED}>
            To see how Communication and Quality of Language are assessed across both conversations, read{' '}
            <a href={MARKING_PATH} className="mk-link">
              how the exam is marked
            </a>{' '}
            and{' '}
            <a href={MISTAKES_PATH} className="mk-link">
              common mistakes in IGCSE French speaking
            </a>
            .
          </p>
        </header>

        <section aria-labelledby="upgrade-levers">
          <h2 id="upgrade-levers" className="font-display text-2xl mb-4 scroll-mt-24">
            Four habits that lift an answer
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {UPGRADE_LEVERS.map((lever) => (
              <div
                key={lever.title}
                className="rounded-xl border mk-hairline p-4"
                style={{ background: 'var(--mk-surface)' }}
              >
                <p className="text-base font-semibold mb-1">{lever.title}</p>
                <p className="text-sm leading-relaxed mb-2" style={MUTED}>
                  {lever.detail}
                </p>
                <Fr as="p" className="text-xs font-semibold" style={{ color: 'var(--mk-accent)' }}>
                  {lever.exampleFr}
                </Fr>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="worked-upgrades" className="space-y-10">
          <div className="max-w-4xl">
            <h2 id="worked-upgrades" className="font-display text-2xl mb-2 scroll-mt-24">
              Six worked upgrades across Areas A–E
            </h2>
            <p className="text-base leading-relaxed" style={MUTED}>
              Read the question first, say your own reply out loud, then compare all three versions side by side. Notice
              how the strongest answers stay realistic for A2–B1 spoken French while linking ideas across time frames.
            </p>
          </div>

          {ANSWER_UPGRADES.map((prompt, index) => {
            const areaLine = prompt.areas.map((a) => `Area ${a}: ${AREA_NAMES[a]}`).join(' · ');
            const [basic, developing, strong] = prompt.tiers;
            return (
              <article
                key={prompt.id}
                aria-labelledby={`prompt-${prompt.id}`}
                className="rounded-2xl border mk-hairline p-5 md:p-6 space-y-5"
                style={{ background: 'var(--mk-card)' }}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
                    {areaLine} — {prompt.subTopics.join('; ')}
                  </p>
                  <h3 id={`prompt-${prompt.id}`} className="font-display text-2xl mb-2 scroll-mt-24">
                    {index + 1}. {prompt.topicTitle}
                  </h3>
                  <Fr as="p" className="text-lg font-semibold leading-snug">
                    « {prompt.question} »
                  </Fr>
                  <p className="text-sm mt-1" style={FAINT}>
                    {prompt.questionEn}
                  </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-3 items-stretch">
                  <TierCard tier={basic} stepLabel="Baseline" />
                  <TierCard tier={developing} stepLabel="Upgrade 1" />
                  <TierCard tier={strong} stepLabel="Upgrade 2" />
                </div>
              </article>
            );
          })}
        </section>

        <section aria-labelledby="practise-next">
          <h2 id="practise-next" className="font-display text-2xl mb-4 scroll-mt-24">
            Where to practise next
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={TOPICS_HUB_PATH}
              title="Topics and model answers"
              sub="16 topics with present, opinion, past and future models"
            />
            <LinkCard
              href={MARKING_PATH}
              title="How the exam is marked"
              sub="How Communication and Quality of Language divide the 40 marks"
            />
            <LinkCard
              href={MISTAKES_PATH}
              title="Common mistakes"
              sub="Agreement, être or avoir, tense choice and answers that stop early"
            />
            <LinkCard
              href={IGCSE_PATH}
              title="IGCSE French speaking exam guide"
              sub="Full format, timings and preparation overview"
            />
          </div>
        </section>

        <PracticePanel
          heading="Practise upgrading your own answers"
          body="Speak an answer out loud and get feedback on what to expand, which tense to fix, and how to push it higher. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}
