import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { CHEAT_SHEET_SEO } from '../../config/publicGuideSeo';
import {
  OPINION_STARTERS,
  PREP_CHECKLIST,
  QUESTION_WORD_DECODER,
  SURVIVAL_VERBS,
  TIME_MARKERS,
} from '../../data/seo/cheatSheet';
import { CHEAT_SHEET_PATH, IGCSE_PATH, MARKING_PATH, ROLEPLAY_HUB_PATH } from '../../data/seo/pathConstants';
import { Eyebrow, Fr, LinkCard, PracticePanel } from './parts';
import { FAINT, MUTED } from './styles';

// /igcse-french-speaking/cheat-sheet — 10-minute prep checklist, question-word
// decoder, 14-verb 3-tense survival table, time markers, and opinion starters.

export function CheatSheet() {
  return (
    <MarketingLayout
      route={CHEAT_SHEET_PATH}
      seo={CHEAT_SHEET_SEO}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'IGCSE French Speaking Exam', href: IGCSE_PATH },
        { label: '10-minute prep & 3-tense cheat sheet' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-14">
        <header>
          <Eyebrow>IGCSE French speaking · cheat sheet</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">
            10-minute prep &amp; 3-tense cheat sheet
          </h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            Everything you need to keep at your fingertips before Paper 3: a minute-by-minute plan for the
            10-minute role-play preparation, the ten question words examiners ask most, fourteen survival verbs
            across the key tenses, and ready-made time markers and opinion starters.
          </p>
          <p className="text-base leading-relaxed mt-4" style={MUTED}>
            Pair this sheet with the{' '}
            <a href={ROLEPLAY_HUB_PATH} className="mk-link">
              role-play examples
            </a>{' '}
            and read{' '}
            <a href={MARKING_PATH} className="mk-link">
              how the exam is marked
            </a>{' '}
            so you know why short, accurate replies score well.
          </p>
        </header>

        <section aria-labelledby="prep-checklist">
          <h2 id="prep-checklist" className="font-display text-2xl mb-3 scroll-mt-24">
            1. Minute-by-minute 10-minute role-play checklist
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Ten minutes go fast if you try to compose whole speeches. Use the clock in four focused blocks so
            you walk in knowing your register, your tense cues, and your opening verbs.
          </p>
          <ol className="space-y-4">
            {PREP_CHECKLIST.map((stage) => (
              <li
                key={stage.id}
                className="rounded-2xl border mk-hairline p-6"
                style={{ background: 'var(--mk-surface)' }}
              >
                <p className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--mk-accent)' }}>
                  {stage.window}
                </p>
                <h3 className="text-xl font-semibold mb-2">{stage.title}</h3>
                <p className="text-base leading-relaxed mb-4" style={MUTED}>
                  {stage.summary}
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed" style={MUTED}>
                  {stage.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ul>
                {stage.note && (
                  <p
                    className="text-xs leading-relaxed mt-4 pl-3 border-l-2"
                    style={{ borderColor: 'var(--mk-accent)', ...FAINT }}
                  >
                    {stage.note}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="question-words">
          <h2 id="question-words" className="font-display text-2xl mb-3 scroll-mt-24">
            2. Question-word decoder (the 10 cues to catch first)
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            In the role play, catching the very first question word tells you the exact shape of the answer. A
            short, direct reply that matches the question word is worth full marks.
          </p>
          <div
            className="rounded-xl border mk-hairline overflow-x-auto"
            style={{ background: 'var(--mk-surface)' }}
          >
            <table className="w-full min-w-[680px] text-left text-sm border-collapse">
              <thead>
                <tr className="border-b mk-hairline" style={FAINT}>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Question word
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    What to give
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Example cue &amp; reply
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Watch out for
                  </th>
                </tr>
              </thead>
              <tbody>
                {QUESTION_WORD_DECODER.map((item) => (
                  <tr key={item.word} className="border-b mk-hairline last:border-b-0 align-top">
                    <th scope="row" className="py-3.5 px-4 font-normal whitespace-nowrap">
                      <Fr className="block font-semibold text-base">{item.word}</Fr>
                      <span className="block text-xs mt-0.5" style={MUTED}>
                        {item.meaning}
                      </span>
                    </th>
                    <td className="py-3.5 px-4 leading-relaxed" style={MUTED}>
                      {item.answerNeeded}
                    </td>
                    <td className="py-3.5 px-4 leading-relaxed">
                      <Fr as="span" className="block">
                        « {item.examinerCue} »
                      </Fr>
                      <Fr as="span" className="block font-semibold mt-1" style={{ color: 'var(--mk-accent)' }}>
                        → {item.modelReply}
                      </Fr>
                    </td>
                    <td className="py-3.5 px-4 leading-relaxed text-xs" style={MUTED}>
                      {item.watchOut}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="survival-verbs">
          <h2 id="survival-verbs" className="font-display text-2xl mb-3 scroll-mt-24">
            3. 3-tense survival verb table (14 essential verbs)
          </h2>
          <p className="text-base leading-relaxed mb-3" style={MUTED}>
            To handle past, present, and future questions reliably, keep these fourteen high-frequency verbs in
            both <Fr className="font-semibold">je</Fr> and <Fr className="font-semibold">nous</Fr>. Together, the
            five columns cover the present, the two past tenses (<Fr>passé composé</Fr> for events,{' '}
            <Fr>imparfait</Fr> for background), the near future, and polite conditional requests.
          </p>
          <p className="text-sm leading-relaxed mb-6" style={FAINT}>
            Note on <Fr className="font-semibold">falloir</Fr>: it is an impersonal verb and exists only in the{' '}
            <Fr>il</Fr> form (<Fr>il faut, il fallait…</Fr>) — there is no <Fr>je</Fr> or <Fr>nous</Fr> form.
          </p>
          <div
            className="rounded-xl border mk-hairline overflow-x-auto"
            style={{ background: 'var(--mk-surface)' }}
          >
            <table className="w-full min-w-[760px] text-left text-sm border-collapse">
              <thead>
                <tr className="border-b mk-hairline" style={FAINT}>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Verb
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Présent
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Passé composé
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Imparfait
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Futur proche
                  </th>
                  <th scope="col" className="py-3 px-4 font-semibold">
                    Conditionnel
                  </th>
                </tr>
              </thead>
              <tbody>
                {SURVIVAL_VERBS.map((v) => {
                  const cells = [v.present, v.passeCompose, v.imparfait, v.futurProche, v.conditionnel];
                  return (
                    <tr key={v.infinitive} className="border-b mk-hairline last:border-b-0 align-top">
                      <th scope="row" className="py-3.5 px-4 font-normal">
                        <Fr className="block font-semibold text-base">{v.infinitive}</Fr>
                        <span className="block text-xs mt-0.5" style={MUTED}>
                          {v.meaning}
                        </span>
                      </th>
                      {cells.map((cell, idx) => (
                        <td key={idx} className="py-3.5 px-4 whitespace-nowrap">
                          {v.impersonal ? (
                            <>
                              <Fr className="block font-medium">{cell.je}</Fr>
                              <span className="block text-xs mt-0.5" style={FAINT}>
                                il only
                              </span>
                            </>
                          ) : (
                            <>
                              <Fr className="block font-medium">{cell.je}</Fr>
                              <Fr className="block text-xs mt-0.5" style={MUTED}>
                                {cell.nous}
                              </Fr>
                            </>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <h3 className="text-lg font-semibold mt-6 mb-3">Quick accuracy reminders for these verbs</h3>
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {SURVIVAL_VERBS.filter((v) => v.note).map((v) => (
              <li
                key={v.infinitive}
                className="rounded-xl border mk-hairline p-3.5 text-sm leading-relaxed"
                style={{ background: 'var(--mk-surface)' }}
              >
                <Fr className="font-semibold">{v.infinitive}</Fr>
                <span style={MUTED}> — {v.note}</span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="time-markers">
          <h2 id="time-markers" className="font-display text-2xl mb-3 scroll-mt-24">
            4. High-frequency time markers (Past, Present, Future)
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            Starting an answer with a clear time marker buys you half a second to pick the right verb tense and
            shows the examiner straight away that you are shifting time frames on purpose.
          </p>
          <div className="grid gap-4 md:grid-cols-3">
            {TIME_MARKERS.map((group) => (
              <article
                key={group.id}
                className="rounded-2xl border mk-hairline p-5 flex flex-col"
                style={{ background: 'var(--mk-surface)' }}
              >
                <h3 className="text-lg font-semibold mb-1.5">{group.title}</h3>
                <p className="text-xs leading-relaxed mb-4" style={MUTED}>
                  {group.tenseTip}
                </p>
                <dl className="space-y-3 text-sm">
                  {group.markers.map((m) => (
                    <div key={m.fr} className="border-t mk-hairline pt-2.5">
                      <dt>
                        <Fr className="font-semibold">{m.fr}</Fr>
                      </dt>
                      <dd className="text-xs mt-0.5" style={MUTED}>
                        {m.en} · <span style={{ color: 'var(--mk-accent)' }}>{m.tense}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="opinion-starters">
          <h2 id="opinion-starters" className="font-display text-2xl mb-3 scroll-mt-24">
            5. Nuanced opinion starters
          </h2>
          <p className="text-base leading-relaxed mb-6" style={MUTED}>
            In the two topic conversations, moving beyond <Fr>j’aime</Fr> and <Fr>c’est bien</Fr> into balanced,
            justified views helps lift both Communication and Quality of Language.
          </p>
          <div className="space-y-5">
            {OPINION_STARTERS.map((group) => (
              <article
                key={group.id}
                className="rounded-2xl border mk-hairline p-6"
                style={{ background: 'var(--mk-surface)' }}
              >
                <h3 className="text-lg font-semibold mb-1">{group.title}</h3>
                <p className="text-sm leading-relaxed mb-4" style={MUTED}>
                  {group.lead}
                </p>
                <dl className="space-y-2.5 text-sm">
                  {group.items.map((item) => (
                    <div
                      key={item.fr}
                      className="grid gap-1 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] border-t mk-hairline pt-2.5"
                    >
                      <dt>
                        <Fr className="font-semibold">{item.fr}</Fr>
                        <span className="block text-xs mt-0.5" style={MUTED}>
                          {item.en}
                        </span>
                      </dt>
                      <dd className="text-xs sm:text-sm leading-relaxed" style={MUTED}>
                        {item.usage}
                      </dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </div>
        </section>

        <PracticePanel
          heading="Practise these verbs and questions out loud"
          body="Run a role play or answer topic questions in your own voice and get feedback on your tenses and phrasing. Free to start, no card needed."
          button="Start practising free"
          cta="igcse_page_start"
        />

        <section aria-labelledby="keep-going">
          <h2 id="keep-going" className="font-display text-2xl mb-4">
            Keep going
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <LinkCard
              href={ROLEPLAY_HUB_PATH}
              title="Role-play examples"
              sub="Six practice role plays with examiner questions and short model replies"
            />
            <LinkCard
              href={MARKING_PATH}
              title="How the exam is marked"
              sub="Where the 40 marks come from, with worked role-play marks"
            />
            <LinkCard
              href={IGCSE_PATH}
              title="IGCSE French speaking exam guide"
              sub="The full structure of Paper 3 from prep to the two conversations"
            />
          </div>
        </section>
      </div>
    </MarketingLayout>
  );
}
