import type { AbbreviationEntry } from './types';

export const ACRONYM_ENTRIES: readonly AbbreviationEntry[] = [
  {
    slug: 'tgv',
    shortForm: 'TGV',
    fullForm: 'Train à Grande Vitesse',
    formalEquivalent: 'le train à grande vitesse',
    englishMeaning: 'French high-speed train',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Spelled out letter by letter: té-gé-vé (/te.ʒe.ve/). Masculine: un TGV, le TGV.',
    usageNote:
      'Used universally in both casual conversation and official timetables. In French, you travel "en TGV" (by TGV) or "dans le TGV" (on the TGV).',
    pitfall:
      'Never say "un train TGV" — that repeats the word "train" twice. Just say "un TGV" or "le TGV de 8 h 15".',
    examples: [
      {
        fr: 'Je prends le TGV pour Lyon demain matin.',
        en: 'I am taking the high-speed train to Lyon tomorrow morning.',
      },
      {
        fr: 'Le trajet en TGV dure seulement deux heures.',
        en: 'The TGV journey takes only two hours.',
      },
      {
        fr: 'Tu as réservé ta place dans le TGV ?',
        en: 'Have you booked your seat on the TGV?',
      },
    ],
    related: ['sncf', 'ratp', 'metro'],
    tags: ['transport', 'travel', 'france'],
  },
  {
    slug: 'sncf',
    shortForm: 'SNCF',
    fullForm: 'Société Nationale des Chemins de fer Français',
    formalEquivalent: 'la Société nationale des chemins de fer français',
    englishMeaning: 'French national railway company',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Spelled out letter by letter: ès-èn-cé-èf (/ɛs.ɛn.se.ɛf/). Feminine: la SNCF.',
    usageNote:
      'The state-owned railway operator for intercity, regional (TER), and high-speed (TGV) trains across France. Always takes feminine articles because "société" is feminine.',
    pitfall:
      'Learners often omit the article or make it masculine; in French you must say "la SNCF", not "SNCF" alone or "le SNCF".',
    examples: [
      {
        fr: 'La SNCF annonce des travaux sur la ligne ce week-end.',
        en: 'SNCF is announcing engineering works on the line this weekend.',
      },
      {
        fr: 'J’ai acheté mon billet sur le site de la SNCF.',
        en: 'I bought my ticket on the SNCF website.',
      },
    ],
    related: ['tgv', 'ratp', 'metro'],
    tags: ['transport', 'institutions', 'travel'],
  },
  {
    slug: 'ratp',
    shortForm: 'RATP',
    fullForm: 'Régie Autonome des Transports Parisiens',
    formalEquivalent: 'la Régie autonome des transports parisiens',
    englishMeaning: 'Paris public transit authority (metro, buses, trams)',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Spelled out letter by letter: èr-a-té-pé (/ɛʁ.a.te.pe/). Feminine: la RATP.',
    usageNote:
      'Operates the Paris Metro, most Paris buses, tramways, and parts of the RER network. Feminine because "régie" is feminine.',
    pitfall:
      'Do not confuse RATP (Paris urban transit) with SNCF (national trains, though both co-operate parts of the RER).',
    examples: [
      {
        fr: 'L’application de la RATP indique le prochain métro en temps réel.',
        en: 'The RATP app shows the next metro in real time.',
      },
      {
        fr: 'Il y a une grève à la RATP jeudi.',
        en: 'There is a strike at the RATP on Thursday.',
      },
    ],
    related: ['metro', 'sncf', 'tgv'],
    tags: ['paris', 'transport', 'institutions'],
  },
  {
    slug: 'bac',
    shortForm: 'BAC',
    fullForm: 'Baccalauréat',
    formalEquivalent: 'le baccalauréat',
    englishMeaning: 'French national high-school diploma / university entrance exam',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Pronounced as a single word: bak (/bak/). Usually written lowercase "le bac".',
    usageNote:
      'The milestone exam taken at the end of "lycée" (around age 18) that qualifies students for university. Everyday speech almost always uses "le bac" rather than "le baccalauréat".',
    pitfall:
      'In French, "passer le bac" means to sit/take the exam, NOT to pass it! Passing is "avoir le bac" or "réussir le bac". Also distinguish "le bac" (diploma) from "la BAC" (Brigade Anti-Criminalité, an anti-crime police unit).',
    examples: [
      {
        fr: 'Ma sœur passe le bac de français en juin.',
        en: 'My sister is taking the French baccalaureate exam in June.',
      },
      {
        fr: 'Il a eu son bac avec mention très bien.',
        en: 'He passed his bac with highest honours.',
      },
      {
        fr: 'Après le bac, elle veut aller à la fac de médecine.',
        en: 'After the bac, she wants to go to medical school.',
      },
    ],
    related: ['fac', 'prof', 'dico'],
    tags: ['education', 'exams', 'france'],
  },
  {
    slug: 'rdv',
    shortForm: 'RDV',
    fullForm: 'Rendez-vous',
    formalEquivalent: 'un rendez-vous',
    englishMeaning: 'Appointment, meeting, or date',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Written shorthand only; when reading aloud, say the full word "rendez-vous" (/ʁɑ̃.de.vu/).',
    usageNote:
      'Seen everywhere on clinic signs, calendars, emails, and text messages ("RDV à 14 h"). Works for doctor appointments, business meetings, and social meetups.',
    pitfall:
      'Do not pronounce the letters "èr-dé-vé" aloud in normal conversation — French speakers read "RDV" as "rendez-vous".',
    examples: [
      {
        fr: 'J’ai RDV chez le dentiste à 15 h.',
        en: 'I have a dentist appointment at 3 p.m.',
      },
      {
        fr: 'On se donne RDV devant le ciné ?',
        en: 'Shall we meet up in front of the cinema?',
      },
    ],
    related: ['svp', 'cc', 'dacc'],
    tags: ['daily-life', 'calendar', 'writing'],
  },
  {
    slug: 'svp',
    shortForm: 'SVP',
    fullForm: "S'il vous plaît",
    formalEquivalent: "s'il vous plaît",
    englishMeaning: 'Please (formal or plural)',
    category: 'acronym',
    register: 'formal',
    pronunciationTip: 'Written shorthand only; read aloud as "s’il vous plaît" (/sil vu plɛ/).',
    usageNote:
      'Common on public signs ("Merci de fermer la porte SVP"), forms, and quick work emails. For informal "tu" contexts, people write "STP" (s’il te plaît).',
    pitfall:
      'Avoid "SVP" in very formal letters or essays — write "s’il vous plaît" or "je vous prie de bien vouloir..." in full.',
    examples: [
      {
        fr: 'Merci de patienter ici, SVP.',
        en: 'Please wait here.',
      },
      {
        fr: 'Pouvez-vous me renvoyer le RIB, SVP ?',
        en: 'Could you resend me the bank details, please?',
      },
    ],
    related: ['rdv', 'bjr', 'rib'],
    tags: ['politeness', 'writing', 'signs'],
  },
  {
    slug: 'rib',
    shortForm: 'RIB',
    fullForm: "Relevé d'Identité Bancaire",
    formalEquivalent: "le relevé d'identité bancaire",
    englishMeaning: 'French bank account details slip (IBAN / BIC)',
    category: 'acronym',
    register: 'formal',
    pronunciationTip: 'Pronounced as a single word: rib (/ʁib/). Masculine: un RIB.',
    usageNote:
      'Essential in French admin: employers, landlords, phone companies, and the CAF all ask for your RIB to set up direct debits or pay you.',
    pitfall:
      'Never translate RIB word-for-word when asking someone in French; "un RIB" is the universal term used by banks and employers.',
    examples: [
      {
        fr: 'Vous pouvez télécharger votre RIB depuis l’application de la banque.',
        en: 'You can download your bank details slip from the bank app.',
      },
      {
        fr: 'L’entreprise a besoin de mon RIB pour verser mon salaire.',
        en: 'The company needs my bank details to pay my salary.',
      },
    ],
    related: ['caf', 'cdi', 'smic'],
    tags: ['admin', 'banking', 'work'],
  },
  {
    slug: 'caf',
    shortForm: 'CAF',
    fullForm: "Caisse d'Allocations Familiales",
    formalEquivalent: "la Caisse d'allocations familiales",
    englishMeaning: 'French family & housing benefits office',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Pronounced as a single word: kaf (/kaf/). Feminine: la CAF.',
    usageNote:
      'Administers family allowances, student housing aid (APL), and social support in France. Almost every university student in France deals with "la CAF".',
    pitfall:
      'Always use the feminine article ("la CAF", "à la CAF") because "caisse" is feminine.',
    examples: [
      {
        fr: 'Les étudiants étrangers peuvent demander une aide au logement à la CAF.',
        en: 'International students can apply for housing assistance from the CAF.',
      },
      {
        fr: 'Mon dossier à la CAF a enfin été validé.',
        en: 'My CAF file has finally been approved.',
      },
    ],
    related: ['rib', 'hlm', 'fac'],
    tags: ['admin', 'housing', 'france'],
  },
  {
    slug: 'smic',
    shortForm: 'SMIC',
    fullForm: 'Salaire Minimum Interprofessionnel de Croissance',
    formalEquivalent: 'le salaire minimum',
    englishMeaning: 'French legal minimum wage',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Pronounced as a single word: smik (/smik/). Masculine: le SMIC.',
    usageNote:
      'Used in news, politics, and everyday talk about salaries ("être payé au SMIC", "gagner le SMIC"). Also gives rise to the informal noun "smicard(e)" (someone earning minimum wage).',
    pitfall:
      'Say "être au SMIC" or "toucher le SMIC", not "avoir un SMIC".',
    examples: [
      {
        fr: 'Le SMIC a été revalorisé en janvier.',
        en: 'The minimum wage was raised in January.',
      },
      {
        fr: 'Pour son premier emploi, il était payé au SMIC.',
        en: 'For his first job, he was paid minimum wage.',
      },
    ],
    related: ['cdd', 'cdi', 'pdg'],
    tags: ['work', 'economy', 'france'],
  },
  {
    slug: 'pdg',
    shortForm: 'PDG',
    fullForm: 'Président-Directeur Général',
    formalEquivalent: 'le président-directeur général / la présidente-directrice générale',
    englishMeaning: 'CEO (Chief Executive Officer)',
    category: 'acronym',
    register: 'formal',
    pronunciationTip: 'Spelled out letter by letter: pé-dé-gé (/pe.de.ʒe/). Can be "le PDG" or "la PDG".',
    usageNote:
      'Standard business and media term for the head of a company. In modern French, "la PDG" is used for women.',
    pitfall:
      'Do not pronounce it as a word; always spell out P-D-G.',
    examples: [
      {
        fr: 'La PDG de l’entreprise a présenté les résultats annuels.',
        en: 'The company CEO presented the annual results.',
      },
      {
        fr: 'Le PDG répondra aux questions des journalistes à midi.',
        en: 'The CEO will answer journalists’ questions at noon.',
      },
    ],
    related: ['cdi', 'cdd', 'smic'],
    tags: ['business', 'work', 'formal'],
  },
  {
    slug: 'cdd',
    shortForm: 'CDD',
    fullForm: 'Contrat à Durée Déterminée',
    formalEquivalent: 'un contrat à durée déterminée',
    englishMeaning: 'Fixed-term employment contract',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Spelled out letter by letter: cé-dé-dé (/se.de.de/). Masculine: un CDD.',
    usageNote:
      'Crucial in French job hunting and housing rentals: a CDD has an explicit end date (e.g., 6 months or 1 year), unlike a permanent CDI.',
    pitfall:
      'Always masculine ("un CDD") because "contrat" is masculine.',
    examples: [
      {
        fr: 'J’ai signé un CDD de six mois pour remplacer un collègue.',
        en: 'I signed a six-month fixed-term contract to cover for a colleague.',
      },
      {
        fr: 'Son CDD se termine fin août, mais il espère un CDI.',
        en: 'His fixed-term contract ends at the end of August, but he is hoping for a permanent one.',
      },
    ],
    related: ['cdi', 'smic', 'rib'],
    tags: ['work', 'contracts', 'france'],
  },
  {
    slug: 'cdi',
    shortForm: 'CDI',
    fullForm: 'Contrat à Durée Indéterminée',
    formalEquivalent: 'un contrat à durée indéterminée',
    englishMeaning: 'Permanent (open-ended) employment contract',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Spelled out letter by letter: cé-dé-i (/se.de.i/). Masculine: un CDI.',
    usageNote:
      'The gold standard of French employment contracts; landlords and banks often ask if you are "en CDI" before approving a lease or mortgage.',
    pitfall:
      'Say "être en CDI" or "décrocher un CDI", not "être dans un CDI".',
    examples: [
      {
        fr: 'Elle vient de décrocher un CDI dans une agence d’architecture.',
        en: 'She has just landed a permanent contract at an architecture firm.',
      },
      {
        fr: 'Avec un CDI, il est beaucoup plus facile de louer un appart.',
        en: 'With a permanent contract, it is much easier to rent an apartment.',
      },
    ],
    related: ['cdd', 'appart', 'rib'],
    tags: ['work', 'contracts', 'housing'],
  },
  {
    slug: 'jo',
    shortForm: 'JO',
    fullForm: 'Jeux Olympiques',
    formalEquivalent: 'les Jeux olympiques',
    englishMeaning: 'The Olympic Games',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Spelled out letter by letter: gi-o (/ʒi.o/). Always plural: les JO.',
    usageNote:
      'Used in journalism, conversation, and headlines ("les JO de Paris 2024", "pendant les JO"). Always plural.',
    pitfall:
      'Do not use a singular article ("le JO"); it is always "les JO" because "Jeux" is plural.',
    examples: [
      {
        fr: 'Les JO de Paris ont attiré des millions de spectateurs.',
        en: 'The Paris Olympics attracted millions of spectators.',
      },
      {
        fr: 'Tu vas regarder la cérémonie d’ouverture des JO ?',
        en: 'Are you going to watch the Olympic opening ceremony?',
      },
    ],
    related: ['onu', 'ue', 'tele'],
    tags: ['sport', 'media', 'culture'],
  },
  {
    slug: 'onu',
    shortForm: 'ONU',
    fullForm: 'Organisation des Nations Unies',
    formalEquivalent: "l'Organisation des Nations unies",
    englishMeaning: 'United Nations (UN)',
    category: 'acronym',
    register: 'formal',
    pronunciationTip: 'Pronounced as a single word: o-nu (/ɔ.ny/). Feminine: l’ONU.',
    usageNote:
      'Standard term in French news, essays, and DELF/IGCSE discussions on global affairs.',
    pitfall:
      'Remember that in French, "UN" is "l’ONU" (not "les UN"). Pronounced "o-nu" rather than spelled out.',
    examples: [
      {
        fr: 'Le siège de l’ONU se trouve à New York.',
        en: 'The UN headquarters is located in New York.',
      },
      {
        fr: 'L’ONU a publié un nouveau rapport sur le climat.',
        en: 'The UN has published a new report on climate.',
      },
    ],
    related: ['ue', 'jo', 'pdg'],
    tags: ['politics', 'institutions', 'formal'],
  },
  {
    slug: 'ue',
    shortForm: 'UE',
    fullForm: 'Union Européenne',
    formalEquivalent: "l'Union européenne",
    englishMeaning: 'European Union (EU)',
    category: 'acronym',
    register: 'formal',
    pronunciationTip: 'Spelled out letter by letter: u-e (/y.ø/). Feminine: l’UE.',
    usageNote:
      'Common in news, economics, and exam essays. Always takes the elided article "l’UE" because "Union" starts with a vowel and is feminine.',
    pitfall:
      'Do not confuse "l’UE" (European Union) with "les États-Unis" (US, often abbreviated "les É.-U." or "les USA").',
    examples: [
      {
        fr: 'La France est l’un des pays fondateurs de l’UE.',
        en: 'France is one of the founding countries of the EU.',
      },
      {
        fr: 'L’UE compte aujourd’hui vingt-sept États membres.',
        en: 'The EU currently has twenty-seven member states.',
      },
    ],
    related: ['onu', 'jo', 'smic'],
    tags: ['politics', 'europe', 'formal'],
  },
  {
    slug: 'hlm',
    shortForm: 'HLM',
    fullForm: 'Habitation à Loyer Modéré',
    formalEquivalent: 'un logement social',
    englishMeaning: 'Social housing / subsidized public housing',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Spelled out letter by letter: ach-èl-èm (/aʃ.ɛl.ɛm/). Usually masculine ("un HLM") or plural ("les HLM").',
    usageNote:
      'Refers to government-subsidized apartments allocated based on income. In everyday speech, people say "vivre dans un HLM" or "faire une demande de HLM".',
    pitfall:
      'Even though "habitation" is feminine, "un HLM" is very commonly masculine in modern usage (referring to the building, "un immeuble HLM"), though "une HLM" also exists.',
    examples: [
      {
        fr: 'La mairie construit de nouveaux HLM près de la gare.',
        en: 'The city council is building new social housing near the station.',
      },
      {
        fr: 'Il a grandi dans un HLM en banlieue parisienne.',
        en: 'He grew up in public housing in the Paris suburbs.',
      },
    ],
    related: ['caf', 'appart', 'smic'],
    tags: ['housing', 'society', 'france'],
  },
  {
    slug: 'samu',
    shortForm: 'SAMU',
    fullForm: "Service d'Aide Médicale Urgente",
    formalEquivalent: "le Service d'aide médicale urgente",
    englishMeaning: 'French emergency medical service (dial 15)',
    category: 'acronym',
    register: 'everyday',
    pronunciationTip: 'Pronounced as a single word: sa-mu (/sa.my/). Masculine: le SAMU.',
    usageNote:
      'In France, dialling 15 connects you to the SAMU for medical emergencies (whereas 18 is "les pompiers", 17 is police, and 112 is the EU emergency number).',
    pitfall:
      'Always pronounced as a word ("le SAMU"), never spelled out S-A-M-U.',
    examples: [
      {
        fr: 'En cas d’urgence médicale, appelez le SAMU au 15.',
        en: 'In case of a medical emergency, call the SAMU on 15.',
      },
      {
        fr: 'Le SAMU est arrivé en moins de dix minutes.',
        en: 'The emergency medical team arrived in under ten minutes.',
      },
    ],
    related: ['caf', 'rdv', 'sncf'],
    tags: ['health', 'emergency', 'france'],
  },
];
