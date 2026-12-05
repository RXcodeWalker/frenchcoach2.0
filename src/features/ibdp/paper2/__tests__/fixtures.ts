import type { ListeningSet, ListeningText } from '../../../../data/ibdp/listeningTypes';

const speakers = [
  { id: 's1', label: 'Personne 1', voice: 'sylvie', appAccent: 'Québec' },
  { id: 's2', label: 'Personne 2', voice: 'gerard', appAccent: 'Belgique' },
] as const;

function text(n: 'a' | 'b' | 'c', themeId: ListeningText['themeId']): ListeningText {
  const id = `l2-sl-9-${n}`;
  return {
    id,
    themeId,
    intro: 'Vous allez entendre une conversation.',
    appForm: 'conversation',
    speakers,
    lines: [
      { speaker: 's1', text: 'Je prends le train de huit heures.' },
      { speaker: 's2', text: 'Moi, je préfère le vélo pour aller au travail.' },
    ],
    items: [
      { id: `${id}-q01`, kind: 'short-answer', marks: 1, prompt: 'Comment Personne 1 voyage-t-elle ?', accept: ['(le) train'], appModel: 'le train', appLines: [0] },
      { id: `${id}-q02`, kind: 'who-says-what', marks: 1, statement: 'Cette personne aime le vélo.', answer: 's2', appLines: [0] },
      { id: `${id}-q03`, kind: 'multiple-choice-abc', marks: 1, stem: 'Le train part à…', options: ['sept heures.', 'huit heures.', 'neuf heures.'], answer: 1, appLines: [0] },
      {
        id: `${id}-q04`,
        kind: 'choose-n-true',
        marks: 2,
        statements: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'],
        answer: [0, 3],
        appLines: [0, 1],
      },
      { id: `${id}-q05`, kind: 'gap-fill', marks: 1, sentence: 'Elle prend le ___ à huit heures.', accept: ['train'], appModel: 'train', appLines: [0] },
    ],
    appEn: 'Two people talk about commuting.',
  };
}

export const FIXTURE_SET: ListeningSet = {
  id: 'l2-sl-9',
  level: 'SL',
  texts: [text('a', 'identities'), text('b', 'experiences'), text('c', 'human-ingenuity')],
};
export const FIXTURE_SET_2: ListeningSet = { ...FIXTURE_SET, id: 'l2-sl-8' };
