import type { AbbreviationEntry } from './types';

export const CLIPPED_WORD_ENTRIES: readonly AbbreviationEntry[] = [
  {
    slug: 'restau',
    shortForm: 'restau',
    fullForm: 'restaurant',
    formalEquivalent: 'le restaurant',
    englishMeaning: 'Restaurant',
    category: 'clipped',
    register: 'casual',
    pronunciationTip: 'Pronounced rès-to (/ʁɛs.to/). Masculine: un restau, le restau (also spelled "resto").',
    usageNote:
      'Used constantly in everyday spoken French ("On se fait un restau ce soir ?"). Both spellings "restau" and "resto" appear in casual messages.',
    pitfall:
      'Keep "restaurant" in formal writing, travel reviews, or exam essays.',
    examples: [
      {
        fr: 'On va au restau italien près du canal ce soir ?',
        en: 'Shall we go to the Italian restaurant near the canal tonight?',
      },
      {
        fr: 'Je connais un super petit restau pas cher.',
        en: 'I know a great little inexpensive restaurant.',
      },
    ],
    related: ['apero', 'cine', 'sympa'],
    tags: ['food', 'spoken', 'going-out'],
  },
  {
    slug: 'cine',
    shortForm: 'ciné',
    fullForm: 'cinéma',
    formalEquivalent: 'le cinéma',
    englishMeaning: 'Cinema / Movie theatre',
    category: 'clipped',
    register: 'casual',
    pronunciationTip: 'Pronounced si-né (/si.ne/). Masculine: le ciné, un ciné.',
    usageNote:
      'Standard spoken shortcut when making plans with friends ("Tu veux aller au ciné ?").',
    pitfall:
      'When talking about film as an art form or industry ("le cinéma français"), use the full word "cinéma", not "ciné".',
    examples: [
      {
        fr: 'On va au ciné voir le dernier film de science-fiction ?',
        en: 'Shall we go to the cinema to see the latest sci-fi film?',
      },
      {
        fr: 'La séance de ciné commence à 20 h 30.',
        en: 'The movie screening starts at 8:30 p.m.',
      },
    ],
    related: ['restau', 'tele', 'metro'],
    tags: ['leisure', 'spoken', 'going-out'],
  },
  {
    slug: 'fac',
    shortForm: 'fac',
    fullForm: 'faculté',
    formalEquivalent: "l'université",
    englishMeaning: 'University / College',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced fak (/fak/). Feminine: la fac.',
    usageNote:
      'Almost every French student says "aller à la fac" rather than "aller à l’université" in speech.',
    pitfall:
      'Always feminine ("la fac", "à la fac"). Also note that "faculté" originally meant a university department/faculty, whereas "la fac" means university in general.',
    examples: [
      {
        fr: 'Je vais à la fac en vélo tous les matins.',
        en: 'I go to university by bike every morning.',
      },
      {
        fr: 'Elle étudie le droit à la fac de Bordeaux.',
        en: 'She is studying law at Bordeaux University.',
      },
    ],
    related: ['bac', 'prof', 'dico'],
    tags: ['education', 'student-life', 'spoken'],
  },
  {
    slug: 'apero',
    shortForm: 'apéro',
    fullForm: 'apéritif',
    formalEquivalent: "l'apéritif",
    englishMeaning: 'Pre-dinner drinks and snacks',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced a-pé-ro (/a.pe.ʁo/). Masculine: un apéro, l’apéro.',
    usageNote:
      'A cornerstone of French social life: friends gather before dinner for drinks, olives, crisps, or charcuterie ("prendre l’apéro", "faire un apéro").',
    pitfall:
      'Do not confuse "apéro" (pre-dinner drinks) with "apéritif" on a formal restaurant menu, though they mean the same thing.',
    examples: [
      {
        fr: 'Tu viens prendre l’apéro chez nous vendredi soir ?',
        en: 'Are you coming over for pre-dinner drinks on Friday night?',
      },
      {
        fr: 'J’apporte des cacahuètes et du jus pour l’apéro.',
        en: "I'm bringing peanuts and juice for apéro.",
      },
    ],
    related: ['restau', 'bref', 'appart'],
    tags: ['food', 'social', 'culture'],
  },
  {
    slug: 'sympa',
    shortForm: 'sympa',
    fullForm: 'sympathique',
    formalEquivalent: 'sympathique / agréable',
    englishMeaning: 'Nice, friendly, pleasant',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced sɛ̃-pa (/sɛ̃.pa/). Invariable in the singular; takes "-s" in the plural ("sympas").',
    usageNote:
      'Far more common in speech than "sympathique". Describes people ("Il est très sympa"), places ("un café sympa"), or gestures ("C’est sympa de ta part").',
    pitfall:
      'Never add an "-e" for feminine ("elle est sympa", NOT "elle est sympate"), though it takes "-s" in the plural ("ils sont sympas").',
    examples: [
      {
        fr: 'Nos nouveaux voisins sont vraiment sympas.',
        en: 'Our new neighbours are really nice.',
      },
      {
        fr: 'C’est super sympa de m’aider à déménager.',
        en: "It's really nice of you to help me move.",
      },
    ],
    related: ['bg', 'restau', 'prof'],
    tags: ['adjectives', 'everyday', 'people'],
  },
  {
    slug: 'metro',
    shortForm: 'métro',
    fullForm: 'métropolitain (chemin de fer métropolitain)',
    formalEquivalent: 'le métro',
    englishMeaning: 'Subway / Underground train',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced mé-tro (/me.tʁo/). Masculine: le métro.',
    usageNote:
      'Clipped from "Chemin de fer métropolitain" over a century ago, "métro" is now the completely standard word in both speech and formal writing.',
    pitfall:
      'Say "en métro" (by metro) or "prendre le métro" (take the metro), not "avec le métro".',
    examples: [
      {
        fr: 'Le dernier métro passe à minuit trente.',
        en: 'The last metro runs at 12:30 a.m.',
      },
      {
        fr: 'Je préfère prendre le métro quand il pleut.',
        en: 'I prefer taking the metro when it rains.',
      },
    ],
    related: ['ratp', 'velo', 'tgv'],
    tags: ['transport', 'city', 'everyday'],
  },
  {
    slug: 'velo',
    shortForm: 'vélo',
    fullForm: 'vélocipède',
    formalEquivalent: 'la bicyclette / le vélo',
    englishMeaning: 'Bicycle / Bike',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced vé-lo (/ve.lo/). Masculine: un vélo, le vélo.',
    usageNote:
      'Originating as a 19th-century apocope of "vélocipède", "vélo" is now the normal word everywhere, far more common than "bicyclette".',
    pitfall:
      'Use "à vélo" or "en vélo" ("aller au travail à vélo"); "faire du vélo" means to go cycling.',
    examples: [
      {
        fr: 'Il fait du vélo tous les dimanches matin.',
        en: 'He goes cycling every Sunday morning.',
      },
      {
        fr: 'J’ai garé mon vélo devant la bibliothèque.',
        en: 'I parked my bike in front of the library.',
      },
    ],
    related: ['metro', 'fac', 'kilo'],
    tags: ['transport', 'sport', 'everyday'],
  },
  {
    slug: 'photo',
    shortForm: 'photo',
    fullForm: 'photographie',
    formalEquivalent: 'la photographie',
    englishMeaning: 'Photo / Photograph',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced fo-to (/fɔ.to/). Feminine: une photo, la photo.',
    usageNote:
      'Completely standard in everyday speech and writing ("prendre une photo"). The full word "photographie" is mainly used for the art form or formal contexts.',
    pitfall:
      'Remember it stays feminine ("une belle photo", "cette photo") even though it ends in "-o", because "photographie" is feminine.',
    examples: [
      {
        fr: 'Tu peux nous prendre en photo devant la tour Eiffel ?',
        en: 'Can you take a photo of us in front of the Eiffel Tower?',
      },
      {
        fr: 'Cette photo est un peu floue.',
        en: 'This photo is a bit blurry.',
      },
    ],
    related: ['tele', 'cine', 'ordi'],
    tags: ['media', 'everyday', 'gender-trap'],
  },
  {
    slug: 'prof',
    shortForm: 'prof',
    fullForm: 'professeur',
    formalEquivalent: 'le professeur / la professeure',
    englishMeaning: 'Teacher / Professor',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced prɔf (/pʁɔf/). Both masculine ("le prof") and feminine ("la prof").',
    usageNote:
      'Used by students and parents alike when referring to a teacher ("mon prof de maths", "la prof d’anglais").',
    pitfall:
      'Never address a teacher directly as "Prof !" — say "Monsieur" or "Madame". Use "prof" only when talking about them in the third person.',
    examples: [
      {
        fr: 'Notre prof d’histoire explique toujours très clairement.',
        en: 'Our history teacher always explains very clearly.',
      },
      {
        fr: 'La prof de français nous a donné peu de devoirs.',
        en: 'The French teacher gave us very little homework.',
      },
    ],
    related: ['fac', 'maths', 'bac'],
    tags: ['education', 'people', 'spoken'],
  },
  {
    slug: 'appart',
    shortForm: 'appart',
    fullForm: 'appartement',
    formalEquivalent: "l'appartement",
    englishMeaning: 'Apartment / Flat',
    category: 'clipped',
    register: 'casual',
    pronunciationTip: 'Pronounced a-part (/a.paʁt/). Masculine: un appart, l’appart.',
    usageNote:
      'Very common in casual conversation when talking about housing, flatshares ("coloc"), or moving ("J’ai trouvé un nouvel appart").',
    pitfall:
      'Use the full word "appartement" in rental contracts, formal emails to landlords, and exams.',
    examples: [
      {
        fr: 'On organise une pendaison de crémaillère dans notre nouvel appart.',
        en: "We're throwing a housewarming party in our new flat.",
      },
      {
        fr: 'Son appart donne sur une petite cour calme.',
        en: 'Her apartment overlooks a quiet little courtyard.',
      },
    ],
    related: ['hlm', 'cdi', 'apero'],
    tags: ['housing', 'spoken', 'daily-life'],
  },
  {
    slug: 'ordi',
    shortForm: 'ordi',
    fullForm: 'ordinateur',
    formalEquivalent: "l'ordinateur",
    englishMeaning: 'Computer / Laptop',
    category: 'clipped',
    register: 'casual',
    pronunciationTip: 'Pronounced or-di (/ɔʁ.di/). Masculine: un ordi, l’ordi.',
    usageNote:
      'Heard constantly at home, school, and casual offices ("Mon ordi n’a plus de batterie").',
    pitfall:
      'Keep "ordinateur" (or "ordinateur portable") in formal writing, IT tickets, and exam essays.',
    examples: [
      {
        fr: 'J’ai oublié mon chargeur d’ordi à la maison.',
        en: 'I forgot my laptop charger at home.',
      },
      {
        fr: 'Mon ordi rame depuis la dernière mise à jour.',
        en: 'My computer has been sluggish since the last update.',
      },
    ],
    related: ['tele', 'frigo', 'dico'],
    tags: ['tech', 'spoken', 'daily-life'],
  },
  {
    slug: 'tele',
    shortForm: 'télé',
    fullForm: 'télévision',
    formalEquivalent: 'la télévision',
    englishMeaning: 'TV / Television',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced té-lé (/te.le/). Feminine: la télé, une télé.',
    usageNote:
      'Used almost universally in speech ("regarder la télé", "passer à la télé") for both the TV set and television broadcasting.',
    pitfall:
      'Always feminine ("allumer la télé") because "télévision" is feminine.',
    examples: [
      {
        fr: 'Il n’y a rien d’intéressant à la télé ce soir.',
        en: "There's nothing interesting on TV tonight.",
      },
      {
        fr: 'Les enfants n’ont pas le droit de regarder la télé avant les devoirs.',
        en: "The children aren't allowed to watch TV before homework.",
      },
    ],
    related: ['pub', 'cine', 'ordi'],
    tags: ['media', 'home', 'everyday'],
  },
  {
    slug: 'frigo',
    shortForm: 'frigo',
    fullForm: 'réfrigérateur (de Frigidaire)',
    formalEquivalent: 'le réfrigérateur',
    englishMeaning: 'Fridge / Refrigerator',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced fri-go (/fʁi.ɡo/). Masculine: le frigo, un frigo.',
    usageNote:
      'Derived from the brand name Frigidaire, "frigo" has become the everyday French word for a fridge; "réfrigérateur" sounds stiff or technical in casual speech.',
    pitfall:
      'Never say "le frigidaire" in formal writing; use "le réfrigérateur" in technical specs or formal essays.',
    examples: [
      {
        fr: 'Mets le lait au frigo pour qu’il reste frais.',
        en: 'Put the milk in the fridge so it stays fresh.',
      },
      {
        fr: 'Le frigo est vide, il faut faire les courses.',
        en: 'The fridge is empty, we need to go grocery shopping.',
      },
    ],
    related: ['ordi', 'appart', 'apero'],
    tags: ['home', 'food', 'everyday'],
  },
  {
    slug: 'pub',
    shortForm: 'pub',
    fullForm: 'publicité',
    formalEquivalent: 'la publicité',
    englishMeaning: 'Ad / Commercial / Advertising',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced pyb (/pyb/), NOT like an English "pub" (/pʌb/). Feminine: une pub, la pub.',
    usageNote:
      'Used for TV commercials, online ads, flyers, and the advertising industry ("travailler dans la pub").',
    pitfall:
      'Do not confuse "une pub" (an advertisement, feminine) with "un pub" (an Irish/British-style bar, masculine, pronounced /pœb/).',
    examples: [
      {
        fr: 'Il y a trop de pub avant les vidéos sur Internet.',
        en: 'There are too many ads before videos on the internet.',
      },
      {
        fr: 'J’ai vu une pub amusante à la télé hier.',
        en: 'I saw a funny commercial on TV yesterday.',
      },
    ],
    related: ['tele', 'cine', 'photo'],
    tags: ['media', 'gender-trap', 'everyday'],
  },
  {
    slug: 'manif',
    shortForm: 'manif',
    fullForm: 'manifestation',
    formalEquivalent: 'la manifestation',
    englishMeaning: 'Protest / Demonstration / March',
    category: 'clipped',
    register: 'casual',
    pronunciationTip: 'Pronounced ma-nif (/ma.nif/). Feminine: une manif, la manif.',
    usageNote:
      'Very common in French news and everyday conversation ("faire une manif", "aller en manif"). Also gives the verb "manifester".',
    pitfall:
      'Use "manifestation" in formal journalism, essays, and official reports.',
    examples: [
      {
        fr: 'Les rues du centre-ville sont bloquées à cause de la manif.',
        en: 'The city-centre streets are blocked because of the protest.',
      },
      {
        fr: 'Des milliers de personnes ont participé à la manif pacifique.',
        en: 'Thousands of people took part in the peaceful demonstration.',
      },
    ],
    related: ['ratp', 'sncf', 'ue'],
    tags: ['society', 'politics', 'spoken'],
  },
  {
    slug: 'dico',
    shortForm: 'dico',
    fullForm: 'dictionnaire',
    formalEquivalent: 'le dictionnaire',
    englishMeaning: 'Dictionary',
    category: 'clipped',
    register: 'casual',
    pronunciationTip: 'Pronounced di-ko (/di.ko/). Masculine: un dico, le dico.',
    usageNote:
      'Everyday school and home shorthand for a dictionary ("Cherche ce mot dans le dico !").',
    pitfall:
      'Use "dictionnaire" in formal academic writing.',
    examples: [
      {
        fr: 'Tu peux me prêter ton dico d’anglais ?',
        en: 'Can you lend me your English dictionary?',
      },
      {
        fr: 'En cas de doute sur l’orthographe, vérifie dans le dico.',
        en: 'When in doubt about spelling, check in the dictionary.',
      },
    ],
    related: ['prof', 'fac', 'maths'],
    tags: ['education', 'books', 'spoken'],
  },
  {
    slug: 'maths',
    shortForm: 'math / maths',
    fullForm: 'mathématiques',
    formalEquivalent: 'les mathématiques',
    englishMeaning: 'Maths / Mathematics',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced mat (/mat/) — the final "-s" is silent. Always plural: les maths.',
    usageNote:
      'Both "maths" (preferred in modern French) and "math" exist, always taking plural articles ("j’aime les maths", "un cours de maths").',
    pitfall:
      'Do not pronounce the "th" like English /θ/ or sound the final "s"; pronounce it simply as /mat/.',
    examples: [
      {
        fr: 'J’ai un contrôle de maths demain matin.',
        en: 'I have a maths test tomorrow morning.',
      },
      {
        fr: 'Elle est très forte en maths et en physique.',
        en: 'She is very good at maths and physics.',
      },
    ],
    related: ['prof', 'bac', 'dico'],
    tags: ['education', 'school', 'pronunciation-trap'],
  },
  {
    slug: 'kilo',
    shortForm: 'kilo',
    fullForm: 'kilogramme',
    formalEquivalent: 'le kilogramme',
    englishMeaning: 'Kilogram / Kilo',
    category: 'clipped',
    register: 'everyday',
    pronunciationTip: 'Pronounced ki-lo (/ki.lo/). Masculine: un kilo, deux kilos.',
    usageNote:
      'Universal in markets, cooking, and everyday speech ("un kilo de pommes", "perdre deux kilos").',
    pitfall:
      'Remember "un kilo" means kilogram (weight), whereas "un kilomètre" is often shortened to "un kil" or written "km", not "kilo".',
    examples: [
      {
        fr: 'Je voudrais un kilo de tomates bien mûres, s’il vous plaît.',
        en: 'I would like a kilo of ripe tomatoes, please.',
      },
      {
        fr: 'Ma valise pèse vingt-trois kilos.',
        en: 'My suitcase weighs twenty-three kilos.',
      },
    ],
    related: ['restau', 'frigo', 'velo'],
    tags: ['shopping', 'food', 'everyday'],
  },
];
