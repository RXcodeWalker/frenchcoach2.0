import { useMemo, useState } from 'react';
import { MarketingLayout } from '../../components/layout/MarketingLayout';
import { getPublicToolsSeo } from '../../config/publicToolsSeo';
import { guessNounGender } from '../../domain/frenchTools/guessGender';
import { TOOL_GENDER_PATH, TOOLS_HUB_PATH } from '../../data/publicTools/paths';
import { Eyebrow, Fr, PracticePanel } from '../publicContent/parts';
import { MUTED } from '../publicContent/styles';

export function GenderTool() {
  const [word, setWord] = useState('');
  const result = useMemo(() => guessNounGender(word), [word]);

  const article =
    result.guess === 'masculine' ? 'le' : result.guess === 'feminine' ? 'la' : 'le/la';

  return (
    <MarketingLayout
      route={TOOL_GENDER_PATH}
      seo={getPublicToolsSeo(TOOL_GENDER_PATH)}
      breadcrumb={[
        { label: 'Home', href: '/' },
        { label: 'Free French tools', href: TOOLS_HUB_PATH },
        { label: 'Gender guesser' },
      ]}
    >
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-10 md:py-14 space-y-10">
        <header>
          <Eyebrow>Free tool</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl leading-tight mb-4">French gender guesser</h1>
          <p className="text-lg leading-relaxed" style={MUTED}>
            A <strong>guess from the ending</strong>, not a dictionary. French gender must be learnt with the article;
            use this only as a pattern reminder for revision.
          </p>
        </header>

        <section className="rounded-xl border mk-hairline p-6 space-y-4" style={{ background: 'var(--mk-surface)' }}>
          <label className="block">
            <span className="text-sm font-semibold">French noun</span>
            <input
              type="text"
              className="mt-1 w-full rounded-lg border mk-hairline px-3 py-2 text-base"
              placeholder="e.g. liberté"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              lang="fr"
            />
          </label>
          {word.trim() && (
            <div>
              <p className="text-sm font-semibold">Likely pattern</p>
              <Fr as="p" className="text-2xl font-display mt-1">
                {article} {word.trim().toLowerCase()}
              </Fr>
              <p className="text-sm mt-2" style={MUTED}>
                {result.reason}
              </p>
            </div>
          )}
        </section>

        <p className="text-sm leading-relaxed" style={MUTED}>
          Exceptions are common (<Fr>le problème</Fr>, <Fr>la mer</Fr> …). When it matters in the exam, learn the word
          with <Fr>un/une</Fr> or <Fr>le/la</Fr> from the start.
        </p>

        <PracticePanel
          heading="Practise agreement in real answers"
          body="French Coach feedback often nudges you on gender agreement — practise full spoken answers in Learn."
          button="Start practising free"
          cta="tools_gender_start"
          to="/learn"
        />
      </div>
    </MarketingLayout>
  );
}