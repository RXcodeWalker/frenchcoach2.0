/**
 * "Speaking-to-Writing Paper 4 Crossover Guide" (/igcse-french-speaking/writing-crossover).
 *
 * Hand-written IGCSE French (0520) guide showing how Paper 3 speaking
 * preparation transfers directly to Paper 4 writing (the 80–90 word and
 * 130–140 word tasks):
 *  1. What carries over directly vs what needs a written polish
 *  2. 4 worked "Spoken Answer → Written Paragraph" transformations
 *     (Holidays, School, Healthy Lifestyle, Future Plans)
 *  3. 3 Paper 4 format templates (Email / Informal Letter, Formal Letter, Short Article)
 *  4. 9 examiner command-word glossary entries with expected tense and structure
 */

export interface CrossoverPillar {
  id: string;
  title: string;
  shared: string;
  writtenTwist: string;
}

export interface SpokenToWrittenExample {
  id: string;
  topic: string;
  frTopic: string;
  targetTask: string;
  spoken: string;
  written: string;
  changes: readonly string[];
}

export interface FormatTemplate {
  id: 'email' | 'formal-letter' | 'article';
  title: string;
  register: string;
  bestFor: string;
  openings: readonly { fr: string; en: string }[];
  transitions: readonly { fr: string; en: string }[];
  signOffs: readonly { fr: string; en: string }[];
  tip: string;
}

export interface CommandWordEntry {
  verb: string;
  meaning: string;
  whatItAsks: string;
  tenseAndStructure: string;
  exampleFr: string;
}

export const CROSSOVER_PILLARS: readonly CrossoverPillar[] = [
  {
    id: 'same-topics',
    title: 'The same 5 syllabus topic areas',
    shared:
      'Every topic you prepare for Paper 3 topic conversations — holidays, school, healthy living, free time, work, technology, and future plans — is the same material Paper 4 writing draws on.',
    writtenTwist:
      'Instead of improvising new ideas under time pressure, recycle the concrete examples and reasons you already say out loud.',
  },
  {
    id: 'same-tenses',
    title: 'The same 3 time frames (plus conditional)',
    shared:
      'Both the 80–90 word task and the 130–140 word task test past, present, and future or conditional structures — the exact verb toolkit built for speaking.',
    writtenTwist:
      'On paper, silent endings show: check -é vs -er, -ais vs -ai, third-person plural -ent, and être agreements (allé / allée / allés).',
  },
  {
    id: 'same-development',
    title: 'Opinions, reasons, and two-sided balance',
    shared:
      'Saying « parce que », giving a concrete detail, and weighing two sides (« d’un côté… de l’autre côté… ») lifts both spoken and written responses.',
    writtenTwist:
      'Replace spoken pauses and fillers (« euh », « tu vois », « voilà ») with clean written connectors (« cependant », « en revanche », « par conséquent »).',
  },
  {
    id: 'format-control',
    title: 'Covering every bullet + matching the format',
    shared:
      'Just like answering both halves of a two-part speaking question, Paper 4 asks you to address every bullet point clearly without wandering off-topic.',
    writtenTwist:
      'Give each bullet its own short paragraph, keep word counts focused (80–90 words for the shorter task; 130–140 words for the extended task), and match the opening and sign-off to the reader.',
  },
];

export const TRANSFORMATIONS: readonly SpokenToWrittenExample[] = [
  {
    id: 'holidays',
    topic: 'Holidays',
    frTopic: 'Les vacances',
    targetTask: '80–90 word email or blog paragraph',
    spoken:
      'Euh, l’été dernier, je suis allé en Espagne avec ma famille, tu vois, on a pris l’avion. Il faisait super chaud tous les jours et, euh, on est allés à la plage, on a mangé des glaces, c’était vraiment génial. Et puis, l’année prochaine, j’aimerais bien retourner là-bas parce que j’adore la mer, voilà.',
    written:
      'L’été dernier, j’ai passé deux semaines en Espagne avec ma famille. Nous avons pris l’avion tôt le matin, et comme il faisait très chaud chaque jour, nous sommes souvent allés à la plage. Le soir, nous mangions dans de petits restaurants près de la mer : c’était délicieux et très animé. Cependant, le voyage de retour a été un peu fatigant. L’année prochaine, j’aimerais y retourner avec mes amis, car l’ambiance là-bas me plaît énormément.',
    changes: [
      'Cut spoken fillers (« euh », « tu vois », « voilà ») and replaced informal « on » + « super » with « nous » and « très ».',
      'Replaced repeated « là-bas » with the pronoun « y » (« y retourner ») to show grammatical range.',
      'Separated finished events (passé composé: « j’ai passé », « nous sommes allés ») from repeated background description (imparfait: « il faisait », « nous mangions »).',
      'Checked visible written marks: plural agreement on « allés », circumflex on « plaît », and a clean space before the French colon (« : »).',
    ],
  },
  {
    id: 'school',
    topic: 'School',
    frTopic: 'L’école et les études',
    targetTask: '130–140 word letter or article body paragraph',
    spoken:
      'Mon collège, ben, il est assez grand et les profs sont sympas en général. J’aime bien la biologie parce que c’est intéressant et on fait des expériences, mais, euh, j’aime pas trop les devoirs le soir. La semaine dernière on a eu un gros contrôle de maths, c’était dur ! Mais si je travaille bien, je vais étudier les sciences plus tard.',
    written:
      'Mon collège est assez grand et l’ambiance y est très agréable, car les professeurs sont toujours prêts à nous aider. Ma matière préférée est la biologie ; non seulement le sujet est fascinant, mais nous faisons aussi beaucoup d’expériences en laboratoire. En revanche, je trouve que nous avons trop de devoirs le soir. La semaine dernière, par exemple, j’ai dû réviser tard pour un contrôle de mathématiques assez difficile. À l’avenir, si j’obtiens de bonnes notes, j’étudierai les sciences au lycée.',
    changes: [
      'Removed spoken pronoun doubling (« Mon collège, ben, il est… ») and casual shortcuts (« profs », « j’aime pas » without « ne »).',
      'Built tighter cohesion using « non seulement…, mais… aussi… » and « En revanche ».',
      'Added visible accuracy points: feminine agreement on « matière préférée », plural agreement on « prêts », and the circumflex on « j’ai dû ».',
      'Paired « si » + present (« si j’obtiens ») with the simple future (« j’étudierai ») instead of staying in the near future.',
    ],
  },
  {
    id: 'healthy-lifestyle',
    topic: 'Healthy lifestyle',
    frTopic: 'La santé et le mode de vie',
    targetTask: '130–140 word magazine article paragraph',
    spoken:
      'Alors, pour rester en forme, je fais du vélo le samedi avec mon frère, et j’essaie de manger des fruits, même si, bon, parfois je mange du chocolat quand je regarde la télé ! Avant, je faisais pas de sport du tout et j’étais souvent fatigué. Donc maintenant je dors plus et je bois beaucoup d’eau, c’est mieux pour la santé.',
    written:
      'Pour rester en bonne santé, il est essentiel de combiner l’exercice physique et une alimentation équilibrée. Chaque samedi, je fais du vélo avec mon frère et j’essaie de manger cinq fruits et légumes par jour, même si je mange parfois un peu de chocolat le soir. Autrefois, je ne pratiquais aucun sport ; par conséquent, je me sentais souvent fatigué en classe. Désormais, je me couche plus tôt et je bois davantage d’eau, ce qui m’aide à rester concentré toute la journée.',
    changes: [
      'Cut conversational markers (« Alors », « bon ») and restored the full two-part negative (« je ne pratiquais aucun sport »).',
      'Upgraded « donc » and « c’est mieux » to written connectors (« par conséquent », « désormais ») and the relative clause « ce qui m’aide à… ».',
      'Checked silent agreements and accents: « une alimentation équilibrée » (feminine), « Désormais », and « concentré ».',
      'Opened with an impersonal topic sentence (« il est essentiel de… ») to anchor an article paragraph cleanly.',
    ],
  },
  {
    id: 'future-plans',
    topic: 'Future plans',
    frTopic: 'Les projets d’avenir',
    targetTask: '80–90 word email or 130–140 word closing paragraph',
    spoken:
      'Après le lycée, euh, je pense que je vais aller à l’université pour étudier l’informatique, parce que j’aime bien les ordinateurs depuis longtemps. Plus tard, je voudrais travailler dans une grande entreprise ou peut-être voyager à l’étranger. Si j’avais assez d’argent, j’irais vivre au Canada un an, ce serait trop bien !',
    written:
      'Après mes examens, j’ai l’intention d’aller à l’université afin d’étudier l’informatique, car ce domaine me passionne depuis plusieurs années. À plus long terme, j’aimerais travailler dans une entreprise internationale et mettre mes langues étrangères en pratique. Si j’en avais la possibilité, je passerais même une année au Canada pour découvrir une autre culture. Bien sûr, ce projet demande beaucoup de travail, mais je suis prêt(e) à faire les efforts nécessaires pour réussir.',
    changes: [
      'Replaced spoken « euh » and « ce serait trop bien » with higher-value written phrases (« j’ai l’intention de », « afin d’étudier », « ce domaine me passionne »).',
      'Kept « depuis plusieurs années » accurately in the present tense (« me passionne ») rather than slipping into a past tense.',
      'Used the pronoun « en » inside the conditional frame (« Si j’en avais la possibilité, je passerais… »).',
      'Checked adjective agreements (« entreprise internationale », « langues étrangères », « prêt(e) ») and accents on « À » and « Bien sûr ».',
    ],
  },
];

export const FORMAT_TEMPLATES: readonly FormatTemplate[] = [
  {
    id: 'email',
    title: 'Email / Informal Letter',
    register: 'Informal (tu)',
    bestFor: 'Common in the 80–90 word task and personal 130–140 word choices (writing to a friend, penfriend, or cousin).',
    openings: [
      { fr: 'Salut Léa, / Cher Thomas, / Chère Emma,', en: 'Hi Léa, / Dear Thomas, / Dear Emma,' },
      { fr: 'Merci pour ton dernier e-mail. Ça m’a fait plaisir d’avoir de tes nouvelles !', en: 'Thanks for your last email. It was lovely to hear from you!' },
      { fr: 'Je t’écris pour te parler de…', en: 'I’m writing to tell you about…' },
    ],
    transitions: [
      { fr: 'D’abord, il faut que je te raconte…', en: 'First, I have to tell you about…' },
      { fr: 'En plus, figure-toi que…', en: 'Also, guess what…' },
      { fr: 'Et toi, qu’est-ce que tu en penses ? / Tu as des projets pour… ?', en: 'And you, what do you think? / Do you have plans for…?' },
    ],
    signOffs: [
      { fr: 'Écris-moi vite !', en: 'Write back soon!' },
      { fr: 'À bientôt, / Amitiés,', en: 'See you soon, / Best wishes,' },
    ],
    tip: 'Keep the tone friendly and personal: using « tu » verbs and asking your reader one short question at the end shows clear awareness of the audience.',
  },
  {
    id: 'formal-letter',
    title: 'Formal Letter',
    register: 'Formal (vous)',
    bestFor: 'Extended 130–140 word tasks addressed to a headteacher, manager, town council, or hotel.',
    openings: [
      { fr: 'Madame, Monsieur, / Monsieur le Directeur, / Madame la Directrice,', en: 'Dear Sir or Madam, / Dear Headteacher,' },
      { fr: 'Je vous écris au sujet de… / Je me permets de vous écrire afin de…', en: 'I am writing to you regarding… / I am writing to…' },
    ],
    transitions: [
      { fr: 'Tout d’abord, je voudrais souligner que…', en: 'First of all, I would like to point out that…' },
      { fr: 'De plus, il serait utile de…', en: 'Furthermore, it would be helpful to…' },
      { fr: 'Par conséquent, je vous propose de…', en: 'Consequently, I suggest that you/we…' },
    ],
    signOffs: [
      { fr: 'Je vous remercie d’avance de votre réponse.', en: 'Thank you in advance for your reply.' },
      { fr: 'Veuillez agréer, Madame, Monsieur, mes salutations distinguées.', en: 'Yours faithfully / sincerely,' },
    ],
    tip: 'Avoid contractions and casual slang (« super », « sympa », « salut »). Use polite conditionals such as « je voudrais » and « il serait utile de ».',
  },
  {
    id: 'article',
    title: 'Short Article / Blog Post',
    register: 'Neutral or semi-formal (nous / on / vous)',
    bestFor: '130–140 word tasks for a school magazine, youth forum, or travel blog comparing views.',
    openings: [
      { fr: 'De nos jours, tout le monde parle de… Mais qu’en pensent vraiment les jeunes ?', en: 'Nowadays, everyone talks about… But what do young people really think?' },
      { fr: 'Faut-il vraiment… ? Voici mon avis sur la question.', en: 'Should we really…? Here is my view on the question.' },
    ],
    transitions: [
      { fr: 'D’un côté, il est indéniable que…', en: 'On the one hand, it is undeniable that…' },
      { fr: 'D’un autre côté, il ne faut pas oublier que…', en: 'On the other hand, we must not forget that…' },
      { fr: 'En conclusion, pour ma part, je suis convaincu(e) que…', en: 'In conclusion, for my part, I am convinced that…' },
    ],
    signOffs: [
      { fr: 'Et vous, quel est votre avis ? N’hésitez pas à réagir !', en: 'And you, what is your view? Feel free to share your thoughts! (blog post)' },
      { fr: 'Il est temps d’agir dès maintenant pour changer les choses.', en: 'It is time to act right now to change things. (magazine closing line)' },
    ],
    tip: 'Open with a short title or hook question, balance two paragraphs (pros and cons or past vs present), and end with a clear takeaway rather than a letter sign-off.',
  },
];

export const COMMAND_WORDS: readonly CommandWordEntry[] = [
  {
    verb: 'Décrivez',
    meaning: 'Describe',
    whatItAsks: 'Give concrete details — location, size, routine, people, appearance, or atmosphere.',
    tenseAndStructure: 'Présent (or Imparfait if describing something in the past) with well-placed adjectives and accurate gender/number agreement.',
    exampleFr: 'Décrivez votre collège et vos matières préférées.',
  },
  {
    verb: 'Expliquez',
    meaning: 'Explain',
    whatItAsks: 'Give clear causes, reasons, or how something works — never leave a statement bare.',
    tenseAndStructure: 'Tense matching the bullet point, connected with parce que, car, puisque, c’est pourquoi, or pour / afin de + infinitive.',
    exampleFr: 'Expliquez pourquoi il est important de protéger l’environnement.',
  },
  {
    verb: 'Donnez votre opinion (sur…)',
    meaning: 'Give your opinion (on…)',
    whatItAsks: 'State your viewpoint directly and back it up with a reason or contrast.',
    tenseAndStructure: 'Présent or Conditionnel with À mon avis, Je trouve que, Ce qui me plaît, c’est… plus En revanche or D’un côté… de l’autre…',
    exampleFr: 'Donnez votre opinion sur les réseaux sociaux.',
  },
  {
    verb: 'Mentionnez',
    meaning: 'Mention / State',
    whatItAsks: 'Include a specific fact required by the prompt (who, when, where, price, or detail) without skipping it.',
    tenseAndStructure: 'Match the time frame of the bullet; one or two clear, accurate sentences cover it cleanly.',
    exampleFr: 'Mentionnez où vous êtes allé(e) et avec qui.',
  },
  {
    verb: 'Comparez',
    meaning: 'Compare',
    whatItAsks: 'Highlight similarities and differences between two places, habits, or time periods.',
    tenseAndStructure: 'Comparatives (plus… que, moins… que, aussi… que, meilleur que), linkers (tandis que, alors que), and Imparfait vs Présent for before vs now.',
    exampleFr: 'Comparez la vie en ville et la vie à la campagne.',
  },
  {
    verb: 'Racontez',
    meaning: 'Recount / Tell the story of',
    whatItAsks: 'Narrate a past experience in sequence with setting, main action, and how it turned out.',
    tenseAndStructure: 'Passé composé for main actions + Imparfait for weather, setting, and feelings, joined with d’abord, ensuite, finalement.',
    exampleFr: 'Racontez une journée mémorable pendant vos dernières vacances.',
  },
  {
    verb: 'Dites ce que vous avez fait',
    meaning: 'Say what you did',
    whatItAsks: 'Report completed past activities specifically — a classic spot where writing in the present loses clarity.',
    tenseAndStructure: 'Passé composé (check avoir vs être auxiliaries such as je suis parti(e), je me suis amusé(e)).',
    exampleFr: 'Dites ce que vous avez fait le week-end dernier.',
  },
  {
    verb: 'Parlez de vos projets',
    meaning: 'Talk about your plans',
    whatItAsks: 'Describe upcoming plans, intentions, or ambitions after exams or next year.',
    tenseAndStructure: 'Futur proche (je vais + infinitive), Futur simple (j’irai, je travaillerai), or Conditionnel (j’aimerais, je voudrais) + future time marker.',
    exampleFr: 'Parlez de vos projets pour l’été prochain.',
  },
  {
    verb: 'Justifiez (votre choix)',
    meaning: 'Justify (your choice)',
    whatItAsks: 'Defend a preference or decision with solid arguments and an example.',
    tenseAndStructure: 'Reason clauses (parce que, car, grâce à, à cause de) paired with concrete evidence (par exemple…).',
    exampleFr: 'Dites quel métier vous intéresse et justifiez votre choix.',
  },
];
