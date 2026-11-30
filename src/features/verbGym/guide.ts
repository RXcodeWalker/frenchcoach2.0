import type { FormId, SubjectId } from '../../domain/conjugation/types';

/**
 * The Tense guide's content, written for this app. Every example names the
 * verb, form and subject it shows, and `verbGym.guide.test.ts` checks that the
 * French sentence really contains the form the engine produces — so the guide
 * cannot drift from the conjugator.
 */

export interface GuideExample {
  verb: string;
  subject: SubjectId | null;
  fr: string;
  en: string;
}

export interface GuideEntry {
  form: FormId;
  /** Words and phrases that usually point to this tense. */
  signals: string[];
  /** A trap learners meet with it. */
  watch: string;
  examples: GuideExample[];
}

export const GUIDE: GuideEntry[] = [
  {
    form: 'present',
    signals: ["aujourd'hui", 'en ce moment', "d'habitude", 'chaque jour', 'maintenant'],
    watch: 'French has no "I am eating": je mange covers both "I eat" and "I am eating".',
    examples: [
      { verb: 'habiter', subject: 'je', fr: "J'habite à Paris depuis deux ans.", en: "I've been living in Paris for two years." },
      { verb: 'finir', subject: 'nous', fr: 'Nous finissons à quatre heures.', en: 'We finish at four.' },
      { verb: 'faire', subject: 'elle', fr: 'Elle fait ses devoirs dans sa chambre.', en: 'She does her homework in her bedroom.' },
    ],
  },
  {
    form: 'passe-compose',
    signals: ['hier', 'la semaine dernière', 'ce matin', 'soudain', 'il y a trois jours', 'une fois'],
    watch: 'About seventeen verbs of movement and change, and every reflexive verb, take être. Then the participle agrees with the subject.',
    examples: [
      { verb: 'manger', subject: 'nous', fr: 'Hier soir, nous avons mangé des pâtes.', en: 'Last night we ate pasta.' },
      { verb: 'aller', subject: 'elle', fr: 'Samedi, elle est allée au cinéma.', en: 'On Saturday she went to the cinema.' },
      { verb: 'se lever', subject: 'je', fr: 'Ce matin, je me suis levé à sept heures.', en: 'This morning I got up at seven.' },
    ],
  },
  {
    form: 'imparfait',
    signals: ['autrefois', "quand j'étais petit", 'tous les étés', 'chaque dimanche', 'à cette époque-là', 'pendant que'],
    watch: 'Use it for the scene and the habit; use the passé composé for the thing that happened in it.',
    examples: [
      { verb: 'jouer', subject: 'je', fr: "Quand j'étais petit, je jouais dehors tous les jours.", en: 'When I was little, I played outside every day.' },
      { verb: 'habiter', subject: 'nous', fr: 'Autrefois, nous habitions à Lyon.', en: 'We used to live in Lyon.' },
      { verb: 'être', subject: 'il', fr: 'Il était tard et il pleuvait.', en: 'It was late and it was raining.' },
    ],
  },
  {
    form: 'plus-que-parfait',
    signals: ['déjà', 'avant', 'quand + passé composé', 'ce jour-là, il avait…'],
    watch: 'It is the "past of the past": the helper goes in the imparfait, the participle agrees as in the passé composé.',
    examples: [
      { verb: 'finir', subject: 'je', fr: "Quand tu as appelé, j'avais fini mes devoirs.", en: 'When you called, I had finished my homework.' },
      { verb: 'partir', subject: 'ils', fr: 'Quand nous sommes arrivés, ils étaient partis.', en: 'When we arrived, they had left.' },
      { verb: 'voir', subject: 'nous', fr: 'Nous avions vu ce film avant les vacances.', en: 'We had seen that film before the holidays.' },
    ],
  },
  {
    form: 'futur-proche',
    signals: ['demain', 'ce soir', 'bientôt', 'dans cinq minutes', 'la semaine prochaine'],
    watch: 'Only aller changes: je vais, tu vas, il va, nous allons, vous allez, ils vont. The second verb stays in the infinitive.',
    examples: [
      { verb: 'faire', subject: 'je', fr: 'Ce soir, je vais faire mes devoirs.', en: 'Tonight I am going to do my homework.' },
      { verb: 'regarder', subject: 'nous', fr: 'Nous allons regarder un film.', en: 'We are going to watch a film.' },
      { verb: 'pleuvoir', subject: 'il', fr: 'Il va pleuvoir demain.', en: 'It is going to rain tomorrow.' },
    ],
  },
  {
    form: 'futur-simple',
    signals: ["l'année prochaine", 'dans dix ans', 'un jour', 'quand + futur', 'dès que + futur'],
    watch: 'Keep the whole infinitive (-re loses only its e). A dozen verbs have an irregular stem: ir-, ser-, aur-, fer-, verr-, pourr-…',
    examples: [
      { verb: 'voyager', subject: 'je', fr: "L'été prochain, je voyagerai en Espagne.", en: 'Next summer I will travel to Spain.' },
      { verb: 'être', subject: 'tu', fr: 'Tu seras content demain.', en: 'You will be happy tomorrow.' },
      { verb: 'avoir', subject: 'elles', fr: 'Elles auront un examen en juin.', en: 'They will have an exam in June.' },
    ],
  },
  {
    form: 'futur-anterieur',
    signals: ['quand', 'dès que', 'aussitôt que', 'd’ici demain', 'avant que'],
    watch: 'After quand and dès que, French uses a future where English uses a present: "when I have finished" is quand j’aurai fini.',
    examples: [
      { verb: 'finir', subject: 'je', fr: "Quand j'aurai fini, je t'appellerai.", en: "When I've finished, I will call you." },
      { verb: 'arriver', subject: 'vous', fr: 'Dès que vous serez arrivés, appelez-moi.', en: 'As soon as you have arrived, call me.' },
      { verb: 'terminer', subject: 'il', fr: 'Demain à midi, il aura terminé son travail.', en: 'By noon tomorrow he will have finished his work.' },
    ],
  },
  {
    form: 'conditionnel',
    signals: ['si + imparfait', 'je voudrais', 'à ta place', 'pourriez-vous', 'ce serait'],
    watch: 'Same stem as the future, imparfait endings: je mangerai (will) but je mangerais (would). Never use it after si.',
    examples: [
      { verb: 'vouloir', subject: 'je', fr: "Je voudrais un café, s'il vous plaît.", en: 'I would like a coffee, please.' },
      { verb: 'voyager', subject: 'nous', fr: "Si on avait plus de temps, nous voyagerions plus.", en: 'If we had more time, we would travel more.' },
      { verb: 'pouvoir', subject: 'vous', fr: "Vous pourriez m'aider ?", en: 'Could you help me?' },
    ],
  },
  {
    form: 'conditionnel-passe',
    signals: ['si + plus-que-parfait', "j'aurais dû", 'à ta place, j’aurais…'],
    watch: 'The pair to learn: si + plus-que-parfait, … conditionnel passé (si j’avais su, je serais venu).',
    examples: [
      { verb: 'aimer', subject: 'je', fr: "J'aurais aimé venir avec vous.", en: 'I would have liked to come with you.' },
      { verb: 'faire', subject: 'tu', fr: 'Tu aurais fait la même chose.', en: 'You would have done the same thing.' },
      { verb: 'partir', subject: 'elle', fr: 'Elle serait partie plus tôt.', en: 'She would have left earlier.' },
    ],
  },
  {
    form: 'imperatif',
    signals: ['!', 'allez', "s'il te plaît", 'soyons'],
    watch: '-er verbs lose the s of tu (mange!). être, avoir, savoir and vouloir are irregular: sois, aie, sache, veuillez.',
    examples: [
      { verb: 'écouter', subject: 'tu', fr: 'Écoute bien, c’est important !', en: "Listen carefully, it's important!" },
      { verb: 'aller', subject: 'nous', fr: 'Allons au parc !', en: "Let's go to the park!" },
      { verb: 'prendre', subject: 'vous', fr: 'Prenez la deuxième rue à gauche.', en: 'Take the second street on the left.' },
    ],
  },
  {
    form: 'subjonctif',
    signals: ['il faut que', 'je veux que', 'bien que', 'pour que', 'avant que', 'je doute que', 'il est important que'],
    watch: 'Learn the trigger, not the translation. Most verbs use the ils stem; être, avoir, aller, faire, pouvoir, savoir, vouloir do not.',
    examples: [
      { verb: 'faire', subject: 'tu', fr: 'Il faut que tu fasses attention.', en: 'You must be careful.' },
      { verb: 'être', subject: 'vous', fr: "Je veux que vous soyez à l'heure.", en: 'I want you to be on time.' },
      { verb: 'aller', subject: 'je', fr: "Il est important que j'aille à la réunion.", en: 'It is important that I go to the meeting.' },
    ],
  },
  {
    form: 'subjonctif-passe',
    signals: ['content que', 'bien que', 'je doute que', 'il est dommage que'],
    watch: 'Use it when the subjunctive clause is finished before the main verb.',
    examples: [
      { verb: 'finir', subject: 'tu', fr: 'Je suis content que tu aies fini.', en: "I'm glad you have finished." },
      { verb: 'partir', subject: 'il', fr: "Bien qu'il soit parti tôt, il est arrivé en retard.", en: 'Although he left early, he arrived late.' },
      { verb: 'comprendre', subject: 'elle', fr: "Je doute qu'elle ait compris.", en: 'I doubt she understood.' },
    ],
  },
  {
    form: 'passe-simple',
    signals: ['novels', 'fairy tales', 'history books', 'il était une fois…'],
    watch: 'Recognise it when you read; do not use it when you speak or write about your own life. The il/ils forms are the common ones.',
    examples: [
      { verb: 'être', subject: 'il', fr: 'Il fut un grand roi.', en: 'He was a great king.' },
      { verb: 'aller', subject: 'elle', fr: "Elle alla à la porte et l'ouvrit.", en: 'She went to the door and opened it.' },
      { verb: 'avoir', subject: 'ils', fr: 'Ils eurent très peur.', en: 'They were very frightened.' },
    ],
  },
  {
    form: 'participe-present',
    signals: ['en + participe présent', 'ayant + participe passé'],
    watch: 'En marchant = while walking. It never changes for gender or number (unlike an adjective: une histoire amusante).',
    examples: [
      { verb: 'marcher', subject: null, fr: 'En marchant, il a pensé à son travail.', en: 'While walking, he thought about his work.' },
      { verb: 'travailler', subject: null, fr: 'Elle chante en travaillant.', en: 'She sings while working.' },
      { verb: 'avoir', subject: null, fr: 'Ayant fini, elle est partie.', en: 'Having finished, she left.' },
    ],
  },
  {
    form: 'participe-passe',
    signals: ['après avoir / être', 'le travail est…', 'les devoirs que j’ai…'],
    watch: 'With être, and with avoir when the object comes first, it agrees: les lettres que j’ai écrites.',
    examples: [
      { verb: 'finir', subject: null, fr: 'Le travail est fini.', en: 'The work is finished.' },
      { verb: 'prendre', subject: null, fr: "J'ai pris le bus ce matin.", en: 'I took the bus this morning.' },
      { verb: 'naître', subject: null, fr: 'Il est né à Paris.', en: 'He was born in Paris.' },
    ],
  },
];

/** The verbs of the "house of être" (DR MRS VANDERTRAMP), plus the common prefixed forms. */
export const ETRE_MOVERS: { inf: string; en: string; mnemonic: string }[] = [
  { inf: 'devenir', en: 'to become', mnemonic: 'D' },
  { inf: 'revenir', en: 'to come back', mnemonic: 'R' },
  { inf: 'monter', en: 'to go up', mnemonic: 'M' },
  { inf: 'rester', en: 'to stay', mnemonic: 'R' },
  { inf: 'sortir', en: 'to go out', mnemonic: 'S' },
  { inf: 'venir', en: 'to come', mnemonic: 'V' },
  { inf: 'aller', en: 'to go', mnemonic: 'A' },
  { inf: 'naître', en: 'to be born', mnemonic: 'N' },
  { inf: 'descendre', en: 'to go down', mnemonic: 'D' },
  { inf: 'entrer', en: 'to enter', mnemonic: 'E' },
  { inf: 'retourner', en: 'to go back', mnemonic: 'R' },
  { inf: 'tomber', en: 'to fall', mnemonic: 'T' },
  { inf: 'rentrer', en: 'to go home', mnemonic: 'R' },
  { inf: 'arriver', en: 'to arrive', mnemonic: 'A' },
  { inf: 'mourir', en: 'to die', mnemonic: 'M' },
  { inf: 'partir', en: 'to leave', mnemonic: 'P' },
  { inf: 'passer', en: 'to pass by', mnemonic: '+' },
];

/** The irregular future stems, each checked against the engine. */
export const FUTURE_STEMS: { inf: string; stem: string }[] = [
  { inf: 'aller', stem: 'ir' },
  { inf: 'avoir', stem: 'aur' },
  { inf: 'être', stem: 'ser' },
  { inf: 'faire', stem: 'fer' },
  { inf: 'savoir', stem: 'saur' },
  { inf: 'pouvoir', stem: 'pourr' },
  { inf: 'vouloir', stem: 'voudr' },
  { inf: 'devoir', stem: 'devr' },
  { inf: 'voir', stem: 'verr' },
  { inf: 'envoyer', stem: 'enverr' },
  { inf: 'venir', stem: 'viendr' },
  { inf: 'tenir', stem: 'tiendr' },
  { inf: 'courir', stem: 'courr' },
  { inf: 'mourir', stem: 'mourr' },
  { inf: 'falloir', stem: 'faudr' },
  { inf: 'pleuvoir', stem: 'pleuvr' },
];

/** The spelling changes that make a regular verb look irregular. Each example is checked against the engine. */
export interface SpellingRule {
  title: string;
  rule: string;
  verb: string;
  /** [form, subject, expected phrase] shown as the proof. */
  show: [FormId, SubjectId, string][];
}

export const SPELLING_RULES: SpellingRule[] = [
  { title: '-ger', rule: 'Keep the soft g: add an e before a or o.', verb: 'manger', show: [['present', 'nous', 'nous mangeons'], ['imparfait', 'je', 'je mangeais']] },
  { title: '-cer', rule: 'Keep the soft c: ç before a or o.', verb: 'commencer', show: [['present', 'nous', 'nous commençons'], ['imparfait', 'je', 'je commençais']] },
  { title: '-eler / -eter (double)', rule: 'Double the consonant when the ending is silent (and in the future).', verb: 'appeler', show: [['present', 'je', "j'appelle"], ['present', 'nous', 'nous appelons'], ['futur-simple', 'je', "j'appellerai"]] },
  { title: '-e_er (accent)', rule: 'Put a grave accent on the e when the ending is silent.', verb: 'acheter', show: [['present', 'je', "j'achète"], ['present', 'nous', 'nous achetons'], ['futur-simple', 'je', "j'achèterai"]] },
  { title: '-é_er (accent)', rule: 'é becomes è before a silent ending (but not in the future).', verb: 'préférer', show: [['present', 'je', 'je préfère'], ['present', 'nous', 'nous préférons'], ['futur-simple', 'je', 'je préférerai']] },
  { title: '-oyer / -uyer', rule: 'y becomes i before a silent ending.', verb: 'nettoyer', show: [['present', 'je', 'je nettoie'], ['present', 'nous', 'nous nettoyons'], ['futur-simple', 'je', 'je nettoierai']] },
  { title: '-ayer', rule: 'y may stay or become i: je paie and je paye are both right.', verb: 'payer', show: [['present', 'je', 'je paie'], ['present', 'nous', 'nous payons']] },
];
