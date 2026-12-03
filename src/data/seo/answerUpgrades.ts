import type { SubTopic, TopicArea } from '../exam/bank/types';

/**
 * Worked "answer upgrades" for IGCSE French (0520) topic conversations
 * (/igcse-french-speaking/answer-upgrades).
 *
 * Six prompts spanning all five syllabus areas (A–E), each shown at three
 * levels — Short / Minimal, Solid, and Developed / High-Communication — with
 * English translations and concrete notes on what changed between tiers.
 */

export interface UpgradeNote {
  /** Verbatim French fragment from the upgraded tier. */
  fr: string;
  /** Plain-English note on what changed and why it communicates better. */
  why: string;
}

export interface AnswerTier {
  level: 'basic' | 'developing' | 'strong';
  label: 'Short / Minimal' | 'Solid' | 'Developed / High-Communication';
  /** Short summary of what this tier demonstrates. */
  summary: string;
  /** Spoken French response. */
  fr: string;
  /** Natural English translation. */
  en: string;
  /** Empty on `basic`; 2–3 concrete upgrade notes on `developing` and `strong`. */
  changes: readonly UpgradeNote[];
}

export interface AnswerUpgradePrompt {
  id: string;
  topicTitle: string;
  areas: readonly TopicArea[];
  subTopics: readonly SubTopic[];
  question: string;
  questionEn: string;
  /** Always ordered: basic -> developing -> strong. */
  tiers: readonly [AnswerTier, AnswerTier, AnswerTier];
}

export interface UpgradeLever {
  title: string;
  detail: string;
  exampleFr: string;
}

export const UPGRADE_LEVERS: readonly UpgradeLever[] = [
  {
    title: '1. Justify every opinion',
    detail: 'Never leave a preference on its own. Follow any view immediately with a reason.',
    exampleFr: 'parce que · car · ce qui me plaît, c’est que',
  },
  {
    title: '2. Shift time frames cleanly',
    detail: 'Anchor a present habit with a real past example, a future plan, or a « si » hypothesis.',
    exampleFr: 'Hier, j’ai… · L’année prochaine, je vais… · Si on pouvait…',
  },
  {
    title: '3. Add concrete detail',
    detail: 'Swap vague nouns (« des choses », « bien ») for who, when, where, and one specific example.',
    exampleFr: 'le samedi matin · avec mon cousin · au club',
  },
  {
    title: '4. Balance and connect ideas',
    detail: 'Link points naturally and show a second side instead of stopping after one clause.',
    exampleFr: 'D’un côté… de l’autre côté… · Par contre · En plus',
  },
];

export const ANSWER_UPGRADES: readonly AnswerUpgradePrompt[] = [
  {
    id: 'school-routine',
    topicTitle: 'School & Daily Routine',
    areas: ['A', 'D'],
    subTopics: ['Time expressions', 'Education'],
    question: 'Comment se passe une journée typique à ton école ?',
    questionEn: 'What is a typical day at your school like?',
    tiers: [
      {
        level: 'basic',
        label: 'Short / Minimal',
        summary: 'One short sentence in the present tense with no opinion or time sequence.',
        fr: 'Je vais à l’école à huit heures et j’ai six cours par jour.',
        en: 'I go to school at eight o’clock and I have six lessons a day.',
        changes: [],
      },
      {
        level: 'developing',
        label: 'Solid',
        summary: 'Adds a clear daily sequence, a favourite subject, and one justified reason.',
        fr: 'D’habitude, j’arrive au collège à huit heures et demie. Le matin, j’ai quatre cours et ma matière préférée est la biologie parce que le professeur est très sympa. L’après-midi, je déjeune à la cantine avec mes amis avant de rentrer chez moi.',
        en: 'Usually, I arrive at school at eight-thirty. In the morning, I have four lessons and my favourite subject is biology because the teacher is really nice. In the afternoon, I have lunch in the canteen with my friends before going home.',
        changes: [
          {
            fr: 'D’habitude… Le matin… L’après-midi…',
            why: 'Time markers turn a single bare fact into a structured daily routine.',
          },
          {
            fr: 'ma matière préférée est la biologie parce que',
            why: 'Introduces a personal preference and backs it up immediately with a specific reason.',
          },
          {
            fr: 'avant de rentrer chez moi',
            why: 'Uses « avant de » + infinitive to join two actions smoothly in one sentence.',
          },
        ],
      },
      {
        level: 'strong',
        label: 'Developed / High-Communication',
        summary: 'Balances positives and drawbacks across three time frames, ending with a conditional wish.',
        fr: 'En général, ma journée commence à huit heures et demie avec les sciences ou les langues, ce qui me plaît beaucoup parce que j’aime travailler en groupe. Par contre, je trouve les journées parfois longues quand on a beaucoup de devoirs le soir. Hier, par exemple, nous avons fait une expérience fascinante en chimie, alors que demain je vais réviser pour mon contrôle de maths. Si l’école commençait une heure plus tard, je serais moins fatigué(e) et je me concentrerais mieux en classe.',
        en: 'In general, my day starts at eight-thirty with sciences or languages, which I really enjoy because I like working in groups. On the other hand, I sometimes find the days long when we have a lot of homework in the evening. Yesterday, for example, we did a fascinating experiment in chemistry, whereas tomorrow I am going to revise for my maths test. If school started an hour later, I would be less tired and I would concentrate better in class.',
        changes: [
          {
            fr: 'ce qui me plaît beaucoup… Par contre',
            why: 'Uses « ce qui » to comment on a whole clause, then adds contrast with a realistic drawback.',
          },
          {
            fr: 'Hier, par exemple, nous avons fait… alors que demain je vais réviser',
            why: 'Moves naturally from routine present into both perfect past and near future in one breath.',
          },
          {
            fr: 'Si l’école commençait… je serais… et je me concentrerais',
            why: 'Closes with a « si » + imperfect + conditional sentence to express a hypothetical improvement.',
          },
        ],
      },
    ],
  },
  {
    id: 'free-time-hobbies',
    topicTitle: 'Free Time & Hobbies',
    areas: ['B'],
    subTopics: ['Leisure time'],
    question: 'Qu’est-ce que tu aimes faire pendant ton temps libre, et pourquoi ?',
    questionEn: 'What do you like doing in your free time, and why?',
    tiers: [
      {
        level: 'basic',
        label: 'Short / Minimal',
        summary: 'Names two activities with no context, frequency, or reason.',
        fr: 'Pendant mon temps libre, je joue au tennis et j’écoute de la musique.',
        en: 'In my free time, I play tennis and I listen to music.',
        changes: [],
      },
      {
        level: 'developing',
        label: 'Solid',
        summary: 'Adds who, when, a personal reason, and a second evening habit.',
        fr: 'Pendant mon temps libre, je joue souvent au tennis avec mon cousin le samedi matin parce que ça me détend après l’école. De plus, le soir, j’écoute de la musique française ou je regarde une série sur mon ordinateur.',
        en: 'In my free time, I often play tennis with my cousin on Saturday mornings because it relaxes me after school. In addition, in the evening, I listen to French music or watch a series on my computer.',
        changes: [
          {
            fr: 'avec mon cousin le samedi matin',
            why: 'Adds concrete detail (who with and when) so the hobby sounds real rather than rehearsed.',
          },
          {
            fr: 'parce que ça me détend',
            why: 'Explains the benefit using a reflexive verb (« se détendre ») instead of stopping at « c’est bien ».',
          },
          {
            fr: 'De plus, le soir',
            why: 'Links a second activity cleanly with a natural connector and time phrase.',
          },
        ],
      },
      {
        level: 'strong',
        label: 'Developed / High-Communication',
        summary: 'Uses object pronouns, weather contrast, a past achievement, and a future conditional aim.',
        fr: 'Ce qui me passionne le plus, c’est le tennis : j’en fais deux fois par semaine au club depuis trois ans, car ça me permet de rester en forme et de voir mes amis. Cependant, quand il pleut, je préfère rester chez moi pour lire des romans policiers ou écouter des podcasts. Le week-end dernier, par exemple, j’ai participé à un tournoi local et j’ai même gagné deux matchs, ce qui m’a vraiment motivé(e). À l’avenir, j’aimerais aussi apprendre à jouer de la guitare si j’ai assez de temps libre.',
        en: 'What I am most passionate about is tennis: I have been playing it twice a week at the club for three years, because it lets me stay in shape and see my friends. However, when it rains, I prefer staying at home to read detective novels or listen to podcasts. Last weekend, for example, I took part in a local tournament and even won two matches, which really motivated me. In the future, I would also like to learn to play the guitar if I have enough free time.',
        changes: [
          {
            fr: 'j’en fais deux fois par semaine… depuis trois ans',
            why: 'Combines the pronoun « en » (avoiding repetition) with « depuis » + present for an ongoing habit.',
          },
          {
            fr: 'Le week-end dernier… j’ai participé… ce qui m’a vraiment motivé(e)',
            why: 'Backs up the claim with a concrete past event in the perfect tense and a personal reaction.',
          },
          {
            fr: 'j’aimerais aussi apprendre à jouer de la guitare si j’ai assez de temps libre',
            why: 'Shifts into the conditional plus a « si » + present condition to look ahead.',
          },
        ],
      },
    ],
  },
  {
    id: 'holidays-past-trip',
    topicTitle: 'Holidays & Past Trip',
    areas: ['A', 'E'],
    subTopics: ['Travel and transport', 'Countries, nationalities and languages'],
    question: 'Où es-tu allé(e) pendant tes dernières vacances, et comment était le voyage ?',
    questionEn: 'Where did you go during your last holidays, and how was the trip?',
    tiers: [
      {
        level: 'basic',
        label: 'Short / Minimal',
        summary: 'States destination and companions in one short sentence without describing the trip.',
        fr: 'L’année dernière, je suis allé(e) en France avec ma famille.',
        en: 'Last year, I went to France with my family.',
        changes: [],
      },
      {
        level: 'developing',
        label: 'Solid',
        summary: 'Adds transport, weather, activities, and a reason in both perfect and imperfect tenses.',
        fr: 'En juillet dernier, je suis allé(e) en Espagne avec ma famille et nous avons pris l’avion. Il faisait très chaud tous les jours, donc nous sommes souvent allé(e)s à la plage. J’ai beaucoup aimé cet endroit parce que la nourriture était délicieuse.',
        en: 'Last July, I went to Spain with my family and we took the plane. It was very hot every day, so we often went to the beach. I really liked that place because the food was delicious.',
        changes: [
          {
            fr: 'nous avons pris l’avion',
            why: 'Adds transport detail and handles both auxiliaries accurately (« suis allé(e) » vs « avons pris »).',
          },
          {
            fr: 'Il faisait très chaud… la nourriture était délicieuse',
            why: 'Uses the imperfect tense to paint the scene alongside perfect-tense events.',
          },
          {
            fr: 'donc… parce que',
            why: 'Connects weather to action (« donc ») and opinion to cause (« parce que »).',
          },
        ],
      },
      {
        level: 'strong',
        label: 'Developed / High-Communication',
        summary: 'Contrasts a minor setback with cultural detail, habitual past, and a future travel plan.',
        fr: 'L’été dernier, j’ai eu la chance de passer dix jours au Maroc avec mes parents, et c’était une expérience inoubliable. Même si le vol avait un peu de retard au départ, l’accueil était très chaleureux et j’ai adoré découvrir la culture locale dans les marchés. Tous les matins, j’essayais de parler français avec les habitants, ce qui m’a permis de pratiquer en dehors de l’école. L’année prochaine, j’aimerais voyager au Canada parce que je voudrais voir de nouveaux paysages et connaître d’autres traditions.',
        en: 'Last summer, I had the chance to spend ten days in Morocco with my parents, and it was an unforgettable experience. Even though the flight was a bit delayed at the start, the welcome was very warm and I loved discovering the local culture in the markets. Every morning, I tried to speak French with local people, which allowed me to practise outside school. Next year, I would like to travel to Canada because I would like to see new landscapes and get to know other traditions.',
        changes: [
          {
            fr: 'Même si le vol avait un peu de retard… l’accueil était très chaleureux',
            why: 'Uses « même si » to contrast a small hitch with a positive outcome instead of only saying « c’était super ».',
          },
          {
            fr: 'Tous les matins, j’essayais de parler français… ce qui m’a permis de',
            why: 'Uses the imperfect for a repeated past habit and links it to a concrete benefit.',
          },
          {
            fr: 'L’année prochaine, j’aimerais voyager… parce que je voudrais',
            why: 'Pivots smoothly to future ambitions with conditional verbs and cultural vocabulary.',
          },
        ],
      },
    ],
  },
  {
    id: 'healthy-living',
    topicTitle: 'Healthy Living',
    areas: ['A'],
    subTopics: ['Food and drink', 'The human body and health'],
    question: 'Est-ce que tu mènes une vie saine ? Qu’est-ce que tu pourrais changer ?',
    questionEn: 'Do you lead a healthy lifestyle? What could you change?',
    tiers: [
      {
        level: 'basic',
        label: 'Short / Minimal',
        summary: 'Replies only to the first half of the question and gives no change to make.',
        fr: 'Oui, je mange des fruits et je fais du sport.',
        en: 'Yes, I eat fruit and I do sport.',
        changes: [],
      },
      {
        level: 'developing',
        label: 'Solid',
        summary: 'Answers both halves with a specific food contrast and a realistic improvement.',
        fr: 'En général, je fais attention à ma santé : je mange beaucoup de légumes et je bois de l’eau au lieu de boire des sodas. Par contre, je mange parfois du chocolat quand je suis stressé(e), donc je pourrais manger moins de sucre.',
        en: 'In general, I look after my health: I eat plenty of vegetables and I drink water instead of drinking fizzy drinks. On the other hand, I sometimes eat chocolate when I am stressed, so I could eat less sugar.',
        changes: [
          {
            fr: 'au lieu de boire des sodas',
            why: 'Uses « au lieu de » + infinitive to turn a general claim into a specific healthy choice.',
          },
          {
            fr: 'Par contre, je mange parfois du chocolat quand je suis stressé(e)',
            why: 'Shows nuance by admitting a realistic habit rather than claiming to be perfect.',
          },
          {
            fr: 'donc je pourrais manger moins de sucre',
            why: 'Answers the second part of the question directly using the conditional « je pourrais ».',
          },
        ],
      },
      {
        level: 'strong',
        label: 'Developed / High-Communication',
        summary: 'Weighs two sides, links a recent change to present results, and adds a subjunctive goal.',
        fr: 'Je dirais que mon mode de vie est assez sain, même s’il n’est pas parfait. D’un côté, j’essaie de cuisiner des repas équilibrés avec mes parents et je vais à l’école à vélo pour faire de l’exercice. De l’autre côté, je me couche souvent trop tard en semaine à cause des écrans, ce qui me fatigue le matin. Récemment, j’ai commencé à courir deux fois par semaine et je me sens déjà mieux ; à l’avenir, il faudrait vraiment que je dorme au moins huit heures par nuit.',
        en: 'I would say that my lifestyle is fairly healthy, even if it is not perfect. On the one hand, I try to cook balanced meals with my parents and I cycle to school to get some exercise. On the other hand, I often go to bed too late on weekdays because of screens, which makes me tired in the morning. Recently, I started running twice a week and I already feel better; in the future, I really ought to sleep at least eight hours a night.',
        changes: [
          {
            fr: 'Je dirais que… D’un côté… De l’autre côté',
            why: 'Frames a measured judgment and organises good habits and bad habits clearly.',
          },
          {
            fr: 'Récemment, j’ai commencé à courir… et je me sens déjà mieux',
            why: 'Connects a recent past step (perfect tense) to a present result.',
          },
          {
            fr: 'il faudrait vraiment que je dorme',
            why: 'Upgrades « je pourrais » to « il faudrait que » + subjunctive for a clear future resolution.',
          },
        ],
      },
    ],
  },
  {
    id: 'environment-local-area',
    topicTitle: 'Environment & Local Area',
    areas: ['C'],
    subTopics: ['The natural world, the environment, the climate and the weather', 'The built environment'],
    question: 'Qu’est-ce qu’il y a comme problèmes d’environnement dans ta région, et que fais-tu pour aider ?',
    questionEn: 'What environmental problems are there in your area, and what do you do to help?',
    tiers: [
      {
        level: 'basic',
        label: 'Short / Minimal',
        summary: 'Gives one general problem and one short action with no explanation.',
        fr: 'Il y a beaucoup de pollution dans ma ville et je recycle le plastique.',
        en: 'There is a lot of pollution in my town and I recycle plastic.',
        changes: [],
      },
      {
        level: 'developing',
        label: 'Solid',
        summary: 'Specifies the local cause and uses precise household verbs with a clear purpose.',
        fr: 'Dans ma région, le plus grand problème est la circulation, parce que trop de gens prennent la voiture tous les jours. Chez moi, nous trions les déchets et j’éteins toujours les lumières quand je sors d’une pièce pour économiser de l’énergie.',
        en: 'In my region, the biggest problem is traffic, because too many people take the car every day. At home, we sort our rubbish and I always turn off the lights when I leave a room to save energy.',
        changes: [
          {
            fr: 'le plus grand problème est la circulation, parce que',
            why: 'Moves from generic « pollution » to a concrete local issue using a superlative and a cause.',
          },
          {
            fr: 'nous trions les déchets et j’éteins toujours les lumières',
            why: 'Uses accurate topic verbs (« trier », « éteindre ») and a frequency adverb.',
          },
          {
            fr: 'pour économiser de l’énergie',
            why: 'States the purpose of the habit clearly with « pour » + infinitive.',
          },
        ],
      },
      {
        level: 'strong',
        label: 'Developed / High-Communication',
        summary: 'Links infrastructure to pollution, gives past community action, and proposes a conditional policy fix.',
        fr: 'Dans ma ville, on souffre surtout de la pollution de l’air, car les transports en commun ne sont pas assez fréquents et les rues manquent de pistes cyclables. Personnellement, j’essaie de marcher autant que possible et j’utilise une gourde réutilisable au lieu d’acheter des bouteilles en plastique. Le mois dernier, j’ai aussi participé à une journée de nettoyage dans notre parc avec mon lycée, et nous avons ramassé énormément de déchets. À mon avis, si la mairie améliorait les lignes de bus, beaucoup plus d’habitants laisseraient leur voiture à la maison.',
        en: 'In my town, we suffer mainly from air pollution, because public transport is not frequent enough and the streets lack cycle lanes. Personally, I try to walk as much as possible and I use a reusable water bottle instead of buying plastic bottles. Last month, I also took part in a clean-up day in our park with my school, and we picked up a huge amount of rubbish. In my opinion, if the town council improved the bus routes, many more residents would leave their cars at home.',
        changes: [
          {
            fr: 'les rues manquent de pistes cyclables',
            why: 'Connects environmental issues to local town planning using « manquer de » accurately.',
          },
          {
            fr: 'Le mois dernier, j’ai aussi participé… et nous avons ramassé',
            why: 'Adds a real past-tense example in both first-person singular and plural (« nous »).',
          },
          {
            fr: 'si la mairie améliorait… beaucoup plus d’habitants laisseraient',
            why: 'Proposes a solution beyond the home using « si » + imperfect + conditional in the third person.',
          },
        ],
      },
    ],
  },
  {
    id: 'future-plans-work',
    topicTitle: 'Future Plans & Work',
    areas: ['D', 'E'],
    subTopics: ['Education', 'Work', 'Countries, nationalities and languages'],
    question: 'Quels sont tes projets pour l’avenir après tes examens ?',
    questionEn: 'What are your plans for the future after your exams?',
    tiers: [
      {
        level: 'basic',
        label: 'Short / Minimal',
        summary: 'Relies only on « je veux » with no detail on subjects, reasons, or next steps.',
        fr: 'Après mes examens, je veux aller à l’université et trouver un bon travail.',
        en: 'After my exams, I want to go to university and find a good job.',
        changes: [],
      },
      {
        level: 'developing',
        label: 'Solid',
        summary: 'Sequences short-term study and longer-term career aims with varied future verbs.',
        fr: 'Après mes examens, je vais continuer mes études au lycée pendant deux ans. Ensuite, j’espère aller à l’université pour étudier l’économie ou les langues, parce que j’aimerais travailler dans une entreprise internationale et voyager un peu.',
        en: 'After my exams, I am going to continue my studies at sixth form for two years. After that, I hope to go to university to study economics or languages, because I would like to work in an international company and travel a bit.',
        changes: [
          {
            fr: 'je vais continuer… j’espère aller… j’aimerais travailler',
            why: 'Replaces repeated « je veux » with near future, « espérer » + infinitive, and conditional.',
          },
          {
            fr: 'pendant deux ans. Ensuite',
            why: 'Separates immediate post-exam steps from longer-term plans clearly.',
          },
          {
            fr: 'parce que j’aimerais travailler dans une entreprise internationale',
            why: 'Connects subject choices to a clear career motivation.',
          },
        ],
      },
      {
        level: 'strong',
        label: 'Developed / High-Communication',
        summary: 'Blends a conditional plan, past work-experience evidence, simple future verbs, and realistic nuance.',
        fr: 'Tout d’abord, si j’ai de bonnes notes cet été, je vais entrer au lycée pour étudier les langues et l’économie, car ce sont des matières qui ouvrent beaucoup de portes. L’été dernier, j’ai fait un stage d’une semaine dans un office de tourisme, et cette expérience m’a montré que j’adore communiquer avec des personnes de différents pays. À l’avenir, j’espère donc décrocher un poste à l’étranger, peut-être en Suisse ou en France, où je pourrai utiliser le français tous les jours. Bien sûr, ce ne sera pas facile au début, mais je suis prêt(e) à travailler dur pour réaliser ce projet.',
        en: 'First of all, if I get good grades this summer, I am going to start sixth form to study languages and economics, because they are subjects that open many doors. Last summer, I did a one-week work placement in a tourist office, and that experience showed me that I love communicating with people from different countries. In the future, I therefore hope to land a job abroad, perhaps in Switzerland or France, where I will be able to use French every day. Of course, it won’t be easy at first, but I am ready to work hard to achieve this goal.',
        changes: [
          {
            fr: 'si j’ai de bonnes notes… je vais entrer… qui ouvrent beaucoup de portes',
            why: 'Pairs a real « si » condition with a relative clause (« qui ») to explain why the subjects matter.',
          },
          {
            fr: 'L’été dernier, j’ai fait un stage… cette expérience m’a montré que',
            why: 'Supports future career aims with concrete past-tense evidence.',
          },
          {
            fr: 'où je pourrai utiliser… ce ne sera pas facile',
            why: 'Uses irregular simple-future forms (« pourrai », « sera ») alongside realistic reflection.',
          },
        ],
      },
    ],
  },
];
