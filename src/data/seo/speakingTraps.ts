/**
 * "Speaking Traps: English-to-French Confusions" (/igcse-french-speaking/speaking-traps).
 *
 * Sixteen high-frequency spoken traps where translating word-for-word from
 * English produces the wrong French word, preposition, or structure.
 * Grouped into four categories for quick revision before speaking practice.
 */

export type SpeakingTrapCategoryId =
  | 'verbs-prepositions'
  | 'time-duration'
  | 'adjectives-adverbs'
  | 'everyday-expressions';

export interface SpeakingTrap {
  title: string;
  /** What learners commonly say by translating literally from English. */
  wrong: string;
  /** Natural French equivalent. */
  right: string;
  /** What the speaker meant to say. */
  english: string;
  /** Concise rule plus a memorable hook. */
  rule: string;
}

export interface SpeakingTrapCategory {
  id: SpeakingTrapCategoryId;
  title: string;
  lead: string;
  traps: readonly SpeakingTrap[];
}

export const SPEAKING_TRAP_CATEGORIES: readonly SpeakingTrapCategory[] = [
  {
    id: 'verbs-prepositions',
    title: 'Verbs and prepositions',
    lead:
      'Many everyday English verbs split into two different French verbs or need a different preposition depending on whether you mean a person, a place, a sport, or an instrument.',
    traps: [
      {
        title: 'Visiter vs. rendre visite à',
        wrong: 'J’ai visité ma grand-mère dimanche dernier.',
        right: 'J’ai rendu visite à ma grand-mère dimanche dernier.',
        english: 'I visited my grandmother last Sunday.',
        rule: 'Use « visiter » only for places, towns, and museums. For people, French uses « rendre visite à ». Memory hook: you visiter a ville, and rendre visite à a relative.',
      },
      {
        title: 'Jouer à vs. jouer de',
        wrong: 'Je joue le piano et mon frère joue du tennis.',
        right: 'Je joue du piano et mon frère joue au tennis.',
        english: 'I play the piano and my brother plays tennis.',
        rule: 'Use « jouer à » (au, à la, aux) for sports and games, and « jouer de » (du, de la, des) for musical instruments—never drop the preposition. Memory hook: à for an activity, de for a drum.',
      },
      {
        title: 'Penser à vs. penser de',
        wrong: 'Qu’est-ce que tu penses à ce film ?',
        right: 'Qu’est-ce que tu penses de ce film ?',
        english: 'What do you think of this film?',
        rule: '« Penser de » asks for or gives an opinion, while « penser à » means having someone or something on your mind (« je pense à mes vacances »). Memory hook: de asks for a view; à sends a thought to someone.',
      },
      {
        title: 'Manquer à (missing someone)',
        wrong: 'Je manque mes amis quand je suis en vacances.',
        right: 'Mes amis me manquent quand je suis en vacances.',
        english: 'I miss my friends when I’m on holiday.',
        rule: 'With people, « manquer » flips the English order: the person you miss is the subject, and you are the indirect object (me, te, lui, nous)—literally “my friends are missing to me”. Memory hook: put the missing person first.',
      },
      {
        title: 'Retourner vs. rentrer vs. revenir',
        wrong: 'Après les cours, je retourne à la maison à quatre heures.',
        right: 'Après les cours, je rentre à la maison à quatre heures.',
        english: 'After school, I go back home at four o’clock.',
        rule: 'Use « rentrer » for going back home (or back to your home country), « revenir » for coming back to where you are speaking now, and « retourner » for going back to another place. Memory hook: rentrer = re-enter home.',
      },
      {
        title: 'Connaître vs. savoir',
        wrong: 'Je sais bien Lyon et je connais nager.',
        right: 'Je connais bien Lyon et je sais nager.',
        english: 'I know Lyon well and I know how to swim.',
        rule: '« Connaître » is followed directly by a noun (a person, place, film, or book). Use « savoir » before an infinitive verb (“know how to”) or a clause (« je sais que… »). Memory hook: connaître + noun; savoir + verb or fact.',
      },
    ],
  },
  {
    id: 'time-duration',
    title: 'Time and duration',
    lead:
      'English reuses “for” and “time” in several ways that French separates strictly depending on whether an action is still continuing, finished, or counted.',
    traps: [
      {
        title: 'Depuis vs. pendant vs. pour',
        wrong: 'J’habite à Lyon pour cinq ans.',
        right: 'J’habite à Lyon depuis cinq ans.',
        english: 'I have lived in Lyon for five years (and still live there).',
        rule: 'Use « depuis » + present tense for something that began in the past and is still true now. Use « pendant » for a finished length of time, and « pour » for a planned stay in the future (« je pars pour deux semaines »). Memory hook: depuis = still now; pendant = finished; pour = future plan.',
      },
      {
        title: 'Temps vs. fois vs. heure',
        wrong: 'J’ai visité Paris trois temps, et le dernier temps il faisait froid.',
        right: 'J’ai visité Paris trois fois, et la dernière fois il faisait froid.',
        english: 'I visited Paris three times, and the last time it was cold.',
        rule: 'Use « l’heure » for clock time (« à quelle heure ? »), « le temps » for free time or the weather (« avoir le temps »), and « une fois » when counting occasions. Memory hook: count occasions with fois, check the clock with heure, spend temps.',
      },
      {
        title: 'An vs. année and jour vs. journée',
        wrong: 'J’ai passé un bon jour avec ma famille, et l’an prochain sera chargé.',
        right: 'J’ai passé une bonne journée avec ma famille, et l’année prochaine sera chargée.',
        english: 'I spent a great day with my family, and next year will be busy.',
        rule: 'Use the shorter masculine forms (« an », « jour ») after plain numbers (« quinze ans », « trois jours »). Use « année » and « journée » to talk about how the period felt or what happened during it (« toute la journée », « l’année dernière »). Memory hook: numbers take the short word; descriptions take -ée.',
      },
    ],
  },
  {
    id: 'adjectives-adverbs',
    title: 'Adjectives and adverbs',
    lead:
      'Small qualifiers such as “good/well”, “very/a lot”, and “so/also” get swapped easily when speaking fast, because English lets one word cover more than one job.',
    traps: [
      {
        title: 'Bon vs. bien',
        wrong: 'Elle parle français très bon et c’est une bien idée.',
        right: 'Elle parle français très bien et c’est une bonne idée.',
        english: 'She speaks French very well and it’s a good idea.',
        rule: '« Bon / bonne » is an adjective that describes a noun (« un bon film », « une bonne idée »). « Bien » is an adverb describing how an action is done (« parler bien », « cuisiner bien »). Memory hook: bon matches a noun; bien describes how it is done.',
      },
      {
        title: 'Beaucoup de vs. très',
        wrong: 'Il y a très de voitures et ce restaurant est beaucoup cher.',
        right: 'Il y a beaucoup de voitures et ce restaurant est très cher.',
        english: 'There are a lot of cars and this restaurant is very expensive.',
        rule: '« Très » goes before adjectives and adverbs (« très cher », « très vite »), while « beaucoup de » goes before nouns (« beaucoup de voitures »). Note that « très » never takes « de », and « beaucoup » never qualifies an adjective on its own. Memory hook: très + quality; beaucoup de + noun.',
      },
      {
        title: 'Aussi vs. si',
        wrong: 'Le trajet en bus était aussi long !',
        right: 'Le trajet en bus était si long !',
        english: 'The bus journey was so long!',
        rule: '« Aussi » means “also/too” (or “as” in « aussi grand que »)—saying « c’était aussi long » means “it was long too”. To say “so + adjective/adverb”, use « si » or « tellement ». Memory hook: aussi adds another item; si turns up the intensity.',
      },
    ],
  },
  {
    id: 'everyday-expressions',
    title: 'Everyday expressions',
    lead:
      'Even high-frequency phrases for describing people, using your senses, and making plans carry hidden traps if you translate each word directly from English.',
    traps: [
      {
        title: 'C’est vs. il est',
        wrong: 'Mon frère travaille à l’hôpital : il est un médecin, et c’est très patient.',
        right: 'Mon frère travaille à l’hôpital : il est médecin, et il est très patient.',
        english: 'My brother works at the hospital: he is a doctor, and he is very patient.',
        rule: 'Drop the article after « il/elle est » before a profession or nationality (« il est médecin »), and use « il/elle est + adjectif » for a specific person. Use « c’est » before a noun with an article (« c’est un bon médecin ») or for general comments (« c’est utile »). Memory hook: il/elle est + bare job or personal trait; c’est + article or general idea.',
      },
      {
        title: 'Entendre vs. écouter',
        wrong: 'Le soir, j’aime entendre de la musique dans ma chambre.',
        right: 'Le soir, j’aime écouter de la musique dans ma chambre.',
        english: 'In the evening, I like listening to music in my bedroom.',
        rule: '« Entendre » means “to hear” passively, whereas « écouter » means “to listen to” deliberately—and « écouter » needs no extra « à ». Memory hook: écouter = deliberate listening (think earphones); entendre = sound that reaches you.',
      },
      {
        title: 'Regarder vs. voir',
        wrong: 'Samedi soir, nous avons vu un match à la télé et regardé mes cousins au parc.',
        right: 'Samedi soir, nous avons regardé un match à la télé et vu mes cousins au parc.',
        english: 'On Saturday evening, we watched a match on TV and saw my cousins in the park.',
        rule: '« Regarder » means “to watch / look at” (with no preposition for “at”), while « voir » means “to see” people, sights, or a film at the cinema. Memory hook: you regarder a screen; you voir friends when you meet up.',
      },
      {
        title: 'Prendre une décision and faire attention',
        wrong: 'J’ai fait une décision importante, alors je vais payer attention en classe.',
        right: 'J’ai pris une décision importante, alors je vais faire attention en classe.',
        english: 'I made an important decision, so I am going to pay attention in class.',
        rule: 'French pairs verbs differently in fixed expressions: you « prendre » a decision (« prendre une décision ») and « faire » attention (« faire attention à »), never « payer attention ». Memory hook: prendre a decision, faire attention.',
      },
    ],
  },
];
