import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { WRITING_CROSSOVER_SEO } from '../../config/publicGuideSeo';
import {
  COMMAND_WORDS,
  CROSSOVER_PILLARS,
  FORMAT_TEMPLATES,
  TRANSFORMATIONS,
} from '../../data/seo/writingCrossover';
import { IGCSE_PATH, MISTAKES_PATH, TOPICS_HUB_PATH, WRITING_CROSSOVER_PATH } from '../../data/seo/pathConstants';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

// /igcse-french-speaking/writing-crossover — how Paper 3 speaking prep
// transfers directly to Paper 4 (80–90 word and 130–140 word writing tasks).

export function WritingCrossover() {
  return (
    <MarketingLayout
      route={WRITING_CROSSOVER_PATH}
      seo={WRITING_CROSSOVER_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: 'Speaking to Paper 4 writing' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>IGCSE French · Paper 3 to Paper 4</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            From speaking prep to Paper 4 writing
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Preparing for IGCSE French speaking (Paper 3) already builds most of what you need for Paper 4 writing —
            both the 80–90 word task and the 130–140 word extended task. They share the same syllabus topics, the
            same three time frames, and the same habit of explaining opinions with reasons. The difference is turning
            spoken flow into crisp, accurately spelt written French.
          </p>
          <p className="text-base leading-relaxed mt-4" style={MUTED}>
            Use the{' '}
            <a href={TOPICS_HUB_PATH} className="mk-link">
              16 topic pages
            </a>{' '}
            for core vocabulary and sentence shapes, and check{' '}
            <a href={MISTAKES_PATH} className="mk-link">
              common mistakes
            </a>{' '}
            for agreements and auxiliaries that become visible once written down.
          </p>
        </header>

        <section aria-labelledby="why-it-transfers">
          <h2 id="why-it-transfers" className="font-display text-2xl mb-3 scroll-mt-24">
            Why Paper 3 speaking prep transfers directly to Paper 4
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Whether you are writing 80–90 words to a friend or 130–140 words for an article or formal letter, the
            core ingredients come straight from your spoken preparation. Four adjustments turn spoken fluency into
            strong written pages.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {CROSSOVER_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="rounded-2xl border mk-hairline p-5 flex flex-col justify-between"
                style={{ background: 'var(--mk-surface)' }}
              >
                <div>
                  <h3 className="text-lg font-semibold mb-2">{pillar.title}</h3>
                  <p className="text-sm leading-relaxed mb-4" style={MUTED}>
                    {pillar.shared}
                  </p>
                </div>
                <p
                  className="text-xs leading-relaxed pl-3 border-l-2"
                  style={{ borderColor: 'var(--mk-accent)', ...MUTED }}
                >
                  <strong style={{ color: 'var(--mk-ink)' }}>Written polish:</strong> {pillar.writtenTwist}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="transformations">
          <h2 id="transformations" className="font-display text-2xl mb-3 scroll-mt-24">
            Four worked transformations: spoken answer to written paragraph
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Compare how a natural spoken reply handles the idea out loud with how the same content is tightened for
            Paper 4: fillers disappear, connectors carry the logic, and silent endings, accents, and punctuation are
            checked.
          </p>
          <div className="space-y-6">
            {TRANSFORMATIONS.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border mk-hairline p-6"
                style={{ background: 'var(--mk-surface)' }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                  <h3 className="text-xl font-semibold">
                    {item.topic} (<Fr>{item.frTopic}</Fr>)
                  </h3>
                  <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                    {item.targetTask}
                  </span>
                </div>

                <div className="space-y-4 mb-5">
                  <div className="rounded-xl border mk-hairline p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={FAINT}>
                      Spoken answer (Paper 3 style)
                    </p>
                    <Fr as="p" className="text-base leading-relaxed" style={MUTED}>
                      « {item.spoken} »
                    </Fr>
                  </div>

                  <div
                    className="rounded-xl border p-4"
                    style={{ borderColor: 'var(--mk-accent)', background: 'var(--mk-accent-soft)' }}
                  >
                    <p
                      className="text-xs font-semibold uppercase tracking-wide mb-1.5"
                      style={{ color: 'var(--mk-accent)' }}
                    >
                      Written paragraph (Paper 4 style)
                    </p>
                    <Fr as="p" className="text-base leading-relaxed font-medium">
                      {item.written}
                    </Fr>
                  </div>
                </div>

                <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
                  What changed from speaking to writing
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed" style={MUTED}>
                  {item.changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="format-templates">
          <h2 id="format-templates" className="font-display text-2xl mb-3 scroll-mt-24">
            Paper 4 format templates: email, formal letter, and short article
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Once your verbs and topic ideas are ready from speaking practice, match your opening, transitions, and
            sign-off to the text type asked for on the page.
          </p>
          <div className="space-y-6">
            {FORMAT_TEMPLATES.map((tpl) => (
              <article
                key={tpl.id}
                className="rounded-2xl border mk-hairline p-6"
                style={{ background: 'var(--mk-surface)' }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                  <h3 className="text-xl font-semibold">{tpl.title}</h3>
                  <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--mk-accent)' }}>
                    {tpl.register}
                  </span>
                </div>
                <p className="text-sm leading-relaxed mb-5" style={MUTED}>
                  {tpl.bestFor}
                </p>

                <div className="grid gap-5 md:grid-cols-3 mb-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
                      Openings
                    </p>
                    <dl className="space-y-2.5 text-sm">
                      {tpl.openings.map((o) => (
                        <div key={o.fr} className="border-t mk-hairline pt-2">
                          <dt>
                            <Fr className="font-semibold">{o.fr}</Fr>
                          </dt>
                          <dd className="text-xs mt-0.5" style={MUTED}>
                            {o.en}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
                      Transitions
                    </p>
                    <dl className="space-y-2.5 text-sm">
                      {tpl.transitions.map((t) => (
                        <div key={t.fr} className="border-t mk-hairline pt-2">
                          <dt>
                            <Fr className="font-semibold">{t.fr}</Fr>
                          </dt>
                          <dd className="text-xs mt-0.5" style={MUTED}>
                            {t.en}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={FAINT}>
                      Sign-offs
                    </p>
                    <dl className="space-y-2.5 text-sm">
                      {tpl.signOffs.map((s) => (
                        <div key={s.fr} className="border-t mk-hairline pt-2">
                          <dt>
                            <Fr className="font-semibold">{s.fr}</Fr>
                          </dt>
                          <dd className="text-xs mt-0.5" style={MUTED}>
                            {s.en}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                <p
                  className="text-xs leading-relaxed pl-3 border-l-2"
                  style={{ borderColor: 'var(--mk-accent)', ...MUTED }}
                >
                  {tpl.tip}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="command-words">
          <h2 id="command-words" className="font-display text-2xl mb-3 scroll-mt-24">
            Paper 4 command-word glossary
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Paper 4 bullet points start with an instruction verb in French. Reading the verb carefully tells you
            both what content to include and which tense or structure the bullet expects.
          </p>
          <div
            className="rounded-xl border mk-hairline overflow-x-auto"
            style={{ background: 'var(--mk-surface)' }}
          >
            <table className="w-full min-w-[680px] text-left text-sm border-collapse">
              <thead>
                <tr className="border-b mk-hairline" style={FAINT}>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Command verb
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    What it asks for
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Tense &amp; structure expected
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMMAND_WORDS.map((c) => (
                  <tr key={c.verb} className="border-b mk-hairline last:border-b-0 align-top">
                    <th scope="row" className="py-3.5 px-4 font-normal whitespace-nowrap">
                      <Fr className="block font-semibold text-base">{c.verb}</Fr>
                      <span className="block text-xs mt-0.5" style={MUTED}>
                        {c.meaning}
                      </span>
                    </th>
                    <td className="py-3.5 px-4 leading-relaxed" style={MUTED}>
                      <span>{c.whatItAsks}</span>
                      <Fr as="span" className="block text-xs mt-1.5" style={FAINT}>
                        e.g. « {c.exampleFr} »
                      </Fr>
                    </td>
                    <td className="py-3.5 px-4 leading-relaxed" style={MUTED}>
                      {c.tenseAndStructure}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <PracticePanel
          heading="Build the French out loud first"
          body="Practise answering topic questions in your own words, then turn your spoken ideas into clean Paper 4 paragraphs. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
        />

        <section aria-labelledby="keep-going">
          <h2 id="keep-going" className="font-display text-2xl mb-4">
            Keep going
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={TOPICS_HUB_PATH}
              title="Topics and model answers"
              sub="16 topics with four model answers each — ready to adapt into written paragraphs"
            />
            <LinkCard
              href={MISTAKES_PATH}
              title="Common mistakes"
              sub="Agreement, être or avoir, tense choice and short answers, with fixes"
            />
            <LinkCard
              href={IGCSE_PATH}
              title="IGCSE French speaking exam guide"
              sub="How Paper 3 is structured and where each part fits"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}
