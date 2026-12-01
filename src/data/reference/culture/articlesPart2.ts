import type { CultureArticle } from './types';

export const CULTURE_ARTICLES_PART_2: readonly CultureArticle[] = [
  // ── Pillar 4: Regions of France ──────────────────────────────────────────────
  {
    slug: 'paris-and-ile-de-france',
    pillar: 'regions',
    title: 'Paris & Île-de-France: Beyond the Postcards',
    frTitle: 'Paris et l’Île-de-France au quotidien',
    summary:
      'How France’s capital is organised into twenty spiral « arrondissements », how the metro shapes daily life, and what lies beyond the Périphérique.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'The twenty spiral « arrondissements »',
        paragraphs: [
          'Paris is divided into 20 administrative districts called « arrondissements », spiralling clockwise outward from the 1er arrondissement around the Louvre. Addresses tell locals immediately which neighbourhood you mean: 75005 is the Latin Quarter, while 75018 is Montmartre.',
          'The Seine splits the city into « la Rive Gauche » (Left Bank, historically famous for universities and bookshops) and « la Rive Droite » (Right Bank, home to business districts, theatres, and major boulevards).',
        ],
        highlightFr: 'J’habite dans le onzième arrondissement, tout près d’une station de métro.',
        highlightEn: 'I live in the eleventh district, right next to a metro station.',
      },
      {
        heading: 'The metro, Vélib’, and « la banlieue »',
        paragraphs: [
          'Nearly every Parisian street sits within a five-minute walk of one of the city’s 300+ metro stations, supplemented by RER express trains connecting the wider Île-de-France suburbs (« la banlieue ») and bike-sharing docks (« Vélib’ »).',
        ],
      },
    ],
    vocab: [
      { fr: 'un arrondissement', en: 'an administrative city district' },
      { fr: 'la Rive Gauche / Droite', en: 'the Left / Right Bank of the Seine' },
      { fr: 'la banlieue', en: 'the suburbs surrounding a city' },
      { fr: 'le titre de transport', en: 'travel ticket / pass (Navigo)' },
      { fr: 'un quartier animé', en: 'a lively neighbourhood' },
    ],
    didYouKnow: [
      {
        title: 'Why the rest of France is called « la province »',
        detail:
          'Because Paris has long been France’s political and rail hub, Parisians often refer to everywhere outside Île-de-France as « en province » or « en région »—though locals outside Paris increasingly prefer « en région ».',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Préférez-vous vivre dans une grande ville comme Paris ou à la campagne ? Pourquoi ?',
        en: 'Do you prefer living in a big city like Paris or in the countryside? Why?',
        hint: 'Give two pros and one con using « d’un côté… mais d’un autre côté… ».',
      },
    ],
    related: ['brittany-normandy-and-the-atlantic-coast', 'provence-alps-and-lyon-gastronomy', 'french-cafe-and-boulangerie-culture'],
  },
  {
    slug: 'brittany-normandy-and-the-atlantic-coast',
    pillar: 'regions',
    title: 'Brittany, Normandy & the Atlantic Coast',
    frTitle: 'La Bretagne, la Normandie et la côte atlantique',
    summary:
      'Explore Celtic traditions in Brittany, dramatic tides at Mont-Saint-Michel, buckwheat galettes, and historic coastal towns.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Celtic heritage in « la Bretagne »',
        paragraphs: [
          'Jutting into the Atlantic Ocean, Brittany (« la Bretagne ») has a fierce regional identity shaped by Celtic roots, striped sailor shirts (« la marinière »), and its own historic language, « le breton », visible on bilingual road signs.',
          'Food lovers flock here for savoury buckwheat pancakes (« les galettes de sarrasin ») served with bowls of dry apple cider (« du cidre ») and salted-butter caramel (« caramel au beurre salé »).',
        ],
        highlightFr: 'En Bretagne, on mange des galettes salées avec un bol de cidre bien frais.',
        highlightEn: 'In Brittany, people eat savoury buckwheat crêpes with a bowl of chilled cider.',
      },
      {
        heading: 'Normandy: Mont-Saint-Michel & living history',
        paragraphs: [
          'Just across the regional border in Normandy (« la Normandie ») rises the island abbey of Mont-Saint-Michel, surrounded by Europe’s highest tides. Normandy is also celebrated for its apple orchards, dairy cheeses (Camembert), and the historic 1944 D-Day landing beaches (« les plages du Débarquement »).',
        ],
      },
    ],
    vocab: [
      { fr: 'la marée haute / basse', en: 'high tide / low tide' },
      { fr: 'une galette de sarrasin', en: 'savoury buckwheat crêpe' },
      { fr: 'le beurre demi-sel', en: 'lightly salted butter' },
      { fr: 'la côte sauvage', en: 'the rugged coastline' },
      { fr: 'bilingue', en: 'bilingual (French & Breton signs)' },
    ],
    didYouKnow: [
      {
        title: '« Le Gwenn-ha-Du » flies everywhere in Brittany',
        detail:
          'Brittany’s black-and-white striped flag (« Gwenn-ha-Du », meaning “white and black” in Breton) is proudly flown at festivals, stadiums, and even concerts across the world.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Quelle région de France aimeriez-vous visiter pendant les vacances ? Qu’est-ce que vous y feriez ?',
        en: 'Which region of France would you like to visit during the holidays? What would you do there?',
        hint: 'Use conditional verbs: « J’aimerais aller en… », « Je visiterais… », « Je goûterais… ».',
      },
    ],
    related: ['paris-and-ile-de-france', 'provence-alps-and-lyon-gastronomy', 'galette-des-rois-chandeleur-and-seasonal-traditions'],
  },
  {
    slug: 'provence-alps-and-lyon-gastronomy',
    pillar: 'regions',
    title: 'Lyon, Provence & the Mediterranean South',
    frTitle: 'Lyon, les Alpes et la Provence',
    summary:
      'From Lyon’s cosy « bouchons » and Alpine ski resorts to lavender fields, cicadas, and afternoon games of pétanque in the Midi.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Lyon: France’s culinary crossroads',
        paragraphs: [
          'Sitting where the Rhône and Saône rivers meet, Lyon is often called the gastronomic capital of France. Its historic Silk Workers’ district (« la Croix-Rousse ») and Old Lyon (« le Vieux-Lyon ») are famous for hidden passageways called « traboules » and family-run restaurants known as « bouchons lyonnais ».',
        ],
      },
      {
        heading: '« Le Midi »: Provence, pétanque, and the mistral wind',
        paragraphs: [
          'Further south in Provence and along the Côte d’Azur (« le Midi »), summers bring fields of purple lavender, olive groves, the buzz of cicadas (« les cigales »), and shaded village squares where neighbours play « la pétanque ».',
          'Locals here speak with a warm, melodic southern accent—pronouncing final silent -e endings clearly, so « une petite baguette » sounds rhythmic and musical.',
        ],
        highlightFr: 'Dans le Sud, on joue souvent à la pétanque sous les platanes en fin d’après-midi.',
        highlightEn: 'In the South, people often play pétanque under the plane trees in the late afternoon.',
      },
    ],
    vocab: [
      { fr: 'un bouchon lyonnais', en: 'traditional cosy restaurant in Lyon' },
      { fr: 'la pétanque', en: 'southern French metal-boules game' },
      { fr: 'le mistral', en: 'strong cold northern wind blowing down the Rhône valley' },
      { fr: 'la lavande', en: 'lavender' },
      { fr: 'les randonnées en montagne', en: 'mountain hikes' },
    ],
    didYouKnow: [
      {
        title: 'Why the Alps and Pyrenees divide France’s climate',
        detail:
          'Because France spans Atlantic, continental, Alpine, and Mediterranean climate zones, a three-hour TGV train ride takes you from rainy northern plains to snowy Alps or sunny Mediterranean beaches.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Préférez-vous la mer ou la montagne pour les vacances ? Expliquez votre choix.',
        en: 'Do you prefer the sea or the mountains for holidays? Explain your choice.',
        hint: 'Contrast activities (« se baigner », « faire du ski », « faire de la randonnée ») and weather.',
      },
    ],
    related: ['paris-and-ile-de-france', 'brittany-normandy-and-the-atlantic-coast', 'regional-french-cuisine-and-meals'],
  },

  // ── Pillar 5: The Francophone World ──────────────────────────────────────────
  {
    slug: 'quebec-and-french-in-north-america',
    pillar: 'francophone',
    title: 'Québec & French in North America',
    frTitle: 'Le Québec et le français en Amérique du Nord',
    summary:
      'Discover how over eight million French speakers in Québec protect their language, coin creative French tech words, and use « tu » warmly.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'A vibrant French-speaking society in North America',
        paragraphs: [
          'In Canada, French is an official language alongside English, and in the province of Québec it is the sole official language. From the cobblestone streets of Old Québec City to multicultural Montréal, road signs, cafés, universities, and cinema thrive in French.',
        ],
      },
      {
        heading: 'Québécois vocabulary & protecting French from anglicisms',
        paragraphs: [
          'Interestingly, France often borrows English words like « le week-end », « un parking », or « faire du shopping », whereas Québec invents crisp French equivalents: « la fin de semaine », « un stationnement », and « magasiner ».',
          'Québécois speakers also use « tu » earlier in shops and cafés than Parisians do—a sign of warmth rather than disrespect—and say « Bienvenue ! » to mean “You’re welcome!” (alongside « De rien »).',
        ],
        highlightFr: 'En fin de semaine, je vais magasiner au centre-ville avec mes amis.',
        highlightEn: 'This weekend, I’m going shopping downtown with my friends. (Québec French)',
      },
    ],
    vocab: [
      { fr: 'la fin de semaine', en: 'the weekend (Québec)', note: 'France often says « le week-end »' },
      { fr: 'magasiner', en: 'to go shopping (Québec)', note: 'France says « faire les magasins »' },
      { fr: 'un dépanneur', en: 'corner convenience store (Québec)' },
      { fr: 'un courriel', en: 'an email (coined in Québec!)', note: 'Now official across French' },
      { fr: 'la poutine', en: 'classic Québec dish of fries, cheese curds, and gravy' },
    ],
    didYouKnow: [
      {
        title: '« Courriel » was born in Québec',
        detail:
          'Blending « courrier » and « électronique », Québec’s Office québécois de la langue française coined « courriel » in the 1990s—and it proved so useful that France adopted it too.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Pourquoi est-il utile de parler français ailleurs qu’en France, par exemple au Canada ?',
        en: 'Why is it useful to speak French outside France, for example in Canada?',
        hint: 'Mention travel, culture, work opportunities, and understanding different accents.',
      },
    ],
    related: ['north-and-west-africa-maghreb-to-dakar', 'belgium-switzerland-and-caribbean-dom-tom', 'french-chanson-to-modern-pop-and-rap'],
  },
  {
    slug: 'north-and-west-africa-maghreb-to-dakar',
    pillar: 'francophone',
    title: 'Francophone Africa: Dakar, Abidjan & the Maghreb',
    frTitle: 'L’Afrique francophone et la francophonie',
    summary:
      'Why Africa is the fastest-growing centre of the French-speaking world—and how African and Maghrebi voices enrich contemporary French.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Where most future French speakers live',
        paragraphs: [
          'More than 320 million people speak French globally, and over half of daily French speakers live on the African continent—across West and Central Africa (Senegal, Côte d’Ivoire, Cameroon, Democratic Republic of the Congo) as well as North Africa’s Maghreb (Morocco, Algeria, Tunisia).',
          'In many African cities, French thrives alongside vibrant national languages such as Wolof in Dakar, Lingala in Kinshasa, or Darija Arabic and Amazigh in Casablanca and Algiers.',
        ],
        highlightFr: 'À Dakar comme à Abidjan, la langue française se mélange avec les langues locales et crée des expressions très vivantes.',
        highlightEn: 'In Dakar as in Abidjan, French blends with local languages and creates very lively expressions.',
      },
      {
        heading: 'Culture, hospitality, and shared vocabulary',
        paragraphs: [
          'Senegalese culture celebrates « la teranga »—deep, generous hospitality toward guests—while North African cuisine (couscous, tajine, mint tea) and words like « kiffer » or « toubib » (doctor) have become everyday parts of life in France too.',
        ],
      },
    ],
    vocab: [
      { fr: 'la francophonie', en: 'the French-speaking community worldwide' },
      { fr: 'le plurilinguisme', en: 'speaking multiple languages daily' },
      { fr: 'l’accueil (m.) / l’hospitalité', en: 'welcome / hospitality' },
      { fr: 'un échange culturel', en: 'a cultural exchange' },
      { fr: 'enrichissant(e)', en: 'enriching / rewarding' },
    ],
    didYouKnow: [
      {
        title: 'International Day of La Francophonie (20 March)',
        detail:
          'Every year on 20 March, the Organisation internationale de la Francophonie (OIF)—representing dozens of member states across five continents—celebrates linguistic diversity, literature, and youth exchanges in French.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Aimeriez-vous visiter un pays francophone hors d’Europe ? Lequel et pourquoi ?',
        en: 'Would you like to visit a French-speaking country outside Europe? Which one and why?',
        hint: 'Name a country (le Maroc, le Sénégal, le Canada…) and mention food, music, or landscapes.',
      },
    ],
    related: ['quebec-and-french-in-north-america', 'belgium-switzerland-and-caribbean-dom-tom', 'french-chanson-to-modern-pop-and-rap'],
  },
  {
    slug: 'belgium-switzerland-and-caribbean-dom-tom',
    pillar: 'francophone',
    title: 'Belgium, Switzerland & the French Caribbean',
    frTitle: 'Belgique, Suisse et Outre-mer',
    summary:
      'Meet « septante » and « nonante », Swiss « huitante », and the Creole-French islands of Guadeloupe, Martinique, and La Réunion.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Belgium & Switzerland: simpler numbers and « GSM »',
        paragraphs: [
          'Cross the border into Belgium (Wallonia and Brussels) or French-speaking Switzerland (« la Suisse romande ») and counting becomes much simpler: instead of « soixante-dix » (70) and « quatre-vingt-dix » (90), Belgians and Swiss speakers say « septante » and « nonante »! Western Switzerland also uses « huitante » for 80.',
          'Belgians also famously call a mobile phone « un GSM » and celebrate their own iconic comic-book and fry-stand (« friterie ») traditions.',
        ],
        highlightFr: 'En Belgique et en Suisse, on dit septante au lieu de soixante-dix.',
        highlightEn: 'In Belgium and Switzerland, people say “septante” instead of “soixante-dix”.',
      },
      {
        heading: 'French overseas territories (« les Outre-mer »)',
        paragraphs: [
          'France itself extends across the Atlantic, Indian, and Pacific Oceans through overseas departments and territories (« DROM-COM ») such as Martinique, Guadeloupe, French Guiana, and La Réunion. Here French coexists with vibrant Creole languages, spicy island cuisine (« le colombo », « les accras »), and colourful pre-Lent carnivals.',
        ],
      },
    ],
    vocab: [
      { fr: 'septante / nonante', en: '70 / 90 (Belgium & Switzerland)' },
      { fr: 'huitante', en: '80 (French-speaking Switzerland)' },
      { fr: 'les Outre-mer', en: 'French overseas departments and territories' },
      { fr: 'le créole', en: 'Creole language spoken alongside French' },
      { fr: 'le carnaval', en: 'traditional music-and-costume street carnival' },
    ],
    didYouKnow: [
      {
        title: 'France’s longest land border is with Brazil!',
        detail:
          'Because French Guiana (« la Guyane ») in South America is a full French region—using the euro and voting in French elections—France shares a 730 km border with Brazil.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Connaissez-vous des différences entre le français de France et celui d’autres pays ?',
        en: 'Do you know any differences between French from France and French from other countries?',
        hint: 'Give two concrete examples such as « septante/nonante » or Québec’s « fin de semaine ».',
      },
    ],
    related: ['quebec-and-french-in-north-america', 'north-and-west-africa-maghreb-to-dakar', 'francophone-comics-bande-dessinee'],
  },

  // ── Pillar 6: School Life in France ──────────────────────────────────────────
  {
    slug: 'inside-a-french-lycee-and-college',
    pillar: 'school',
    title: 'Inside a French Collège & Lycée',
    frTitle: 'Au collège et au lycée en France',
    summary:
      'Why French school years count backwards from 6e to Terminale, how « la rentrée » works, and why there are no school uniforms.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Counting down from « la sixième » to « la terminale »',
        paragraphs: [
          'After primary school (« l’école primaire »), students enter middle school—« le collège » (ages 11–15)—starting in « la sixième » (6e) and moving down to « la troisième » (3e). High school—« le lycée » (ages 15–18)—runs from « la seconde » through « la première » to the final year, « la terminale ».',
        ],
      },
      {
        heading: 'Longer days, « la cantine », and no uniforms',
        paragraphs: [
          'A typical lycée timetable runs from 08:00 or 08:30 until 17:00 or 18:00, with a generous lunch break of one to two hours. Most students eat a warm multi-course meal at « la cantine » (the school canteen).',
          'State schools in mainland France do not require school uniforms (« l’uniforme scolaire »), and the school year always opens in early September with « la rentrée ».',
        ],
        highlightFr: 'En France, la journée au lycée finit souvent vers dix-sept heures, mais la pause déjeuner est longue.',
        highlightEn: 'In France, the lycée day often finishes around 5 p.m., but the lunch break is long.',
      },
    ],
    vocab: [
      { fr: 'le collège / le lycée', en: 'middle school (11–15) / high school (15–18)' },
      { fr: 'la rentrée', en: 'back-to-school start in September' },
      { fr: 'l’emploi du temps (m.)', en: 'school timetable' },
      { fr: 'la cantine', en: 'school canteen / cafeteria' },
      { fr: 'le CDI', en: 'school library & documentation centre' },
      { fr: 'la cour de récréation', en: 'school playground / courtyard' },
    ],
    didYouKnow: [
      {
        title: '« Un collège » is NOT a university!',
        detail:
          'One of the biggest false friends for learners: « le collège » is middle school for 11-to-15-year-olds. University is « l’université » or « la fac » (la faculté).',
        comparison: 'UK Year 7–10 / US Grades 6–9 = « le collège ».',
      },
    ],
    speakingPrompts: [
      {
        fr: 'En quoi votre école est-elle différente d’un collège ou d’un lycée français ?',
        en: 'How is your school different from a French collège or lycée?',
        hint: 'Compare uniforms, timetable hours, lunch breaks, and school holidays.',
      },
    ],
    related: ['grading-baccalaureat-and-laicite', 'extracurriculars-and-teen-life-in-france', 'regional-french-cuisine-and-meals'],
  },
  {
    slug: 'grading-baccalaureat-and-laicite',
    pillar: 'school',
    title: 'The /20 Grading Scale, Le Bac & Laïcité',
    frTitle: 'Les notes sur vingt, le bac et la laïcité',
    summary:
      'How French marks out of 20 work, what « avoir la moyenne » means, and why philosophy opens the famous Baccalauréat.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Marked out of 20—and why 16/20 is brilliant',
        paragraphs: [
          'French teachers grade homework and exams out of 20 (« sur vingt »). Reaching 10/20 is « avoir la moyenne » (passing); 12–13 is solid; 14–15 is very good; and 16/20 or higher earns « mention très bien »—a score teachers reserve for outstanding work rather than handing out 19 or 20 easily.',
        ],
        highlightFr: 'J’ai eu quinze sur vingt à mon contrôle d’histoire, je suis vraiment content !',
        highlightEn: 'I got fifteen out of twenty on my history test—I’m really happy!',
      },
      {
        heading: '« Le Bac » and « la laïcité »',
        paragraphs: [
          'At 18, lycée students sit « le baccalauréat » (« le bac »), the national diploma granting access to university, famously opened with a four-hour philosophy exam (« la philo ») across France on the same morning.',
          'State schools follow « la laïcité » (secularism): schools welcome students of every background while keeping classrooms neutral regarding religious or political symbols.',
        ],
      },
    ],
    vocab: [
      { fr: 'avoir la moyenne', en: 'to score at least 10/20 (pass mark)' },
      { fr: 'un contrôle / un DS', en: 'a class test / supervised exam' },
      { fr: 'le baccalauréat (le bac)', en: 'French school-leaving diploma (age 18)' },
      { fr: 'la mention', en: 'honours distinction (Assez bien, Bien, Très bien)' },
      { fr: 'la laïcité', en: 'French principle of secularism in public life' },
    ],
    didYouKnow: [
      {
        title: '« Le bac » turns 215+ years old',
        detail:
          'Created by Napoleon in 1808, the Baccalauréat remains a major family milestone in France—results day in early July fills news broadcasts across the country.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Quelles matières préférez-vous à l’école et quels examens passez-vous cette année ?',
        en: 'Which subjects do you prefer at school and what exams are you taking this year?',
        hint: 'Give reasons with « parce que c’est passionnant / utile pour mon avenir ».',
      },
    ],
    related: ['inside-a-french-lycee-and-college', 'extracurriculars-and-teen-life-in-france', 'bastille-day-and-republic-celebrations'],
  },
  {
    slug: 'extracurriculars-and-teen-life-in-france',
    pillar: 'school',
    title: 'Teen Life, Wednesday Afternoons & Hobbies',
    frTitle: 'Le mercredi après-midi et les loisirs des jeunes',
    summary:
      'Why French schools historically keep Wednesday afternoons light, how local clubs (« les associations ») replace school sports teams, and the Year 10 work placement.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Clubs in town rather than school varsity teams',
        paragraphs: [
          'Unlike British or American schools that run dozens of after-school clubs and varsity teams on campus, French collèges and lycées focus mainly on academic classes. Sport, music, drama, and art usually take place in town-run « associations » or « MJC » (Maisons des Jeunes et de la Culture), often on Wednesday afternoons (« le mercredi après-midi ») or Saturday mornings.',
        ],
        highlightFr: 'Le mercredi après-midi, je n’ai pas cours, donc je fais du foot dans le club de ma ville.',
        highlightEn: 'On Wednesday afternoons I don’t have class, so I play football at my town’s club.',
      },
      {
        heading: '« Le stage de troisième »',
        paragraphs: [
          'In « la troisième » (around age 14–15), every French pupil spends one week doing « un stage d’observation » in a real workplace—a bakery, vet clinic, newspaper, or pharmacy—to discover working life and write a short report.',
        ],
      },
    ],
    vocab: [
      { fr: 'le mercredi après-midi', en: 'Wednesday afternoon (traditionally lighter/free)' },
      { fr: 'une association sportive', en: 'a local community sports club' },
      { fr: 'les loisirs (m. pl.)', en: 'free-time activities / hobbies' },
      { fr: 'un stage d’observation', en: 'short school work-experience placement' },
      { fr: 'faire du bénévolat', en: 'to do volunteer work' },
    ],
    didYouKnow: [
      {
        title: 'Two-week seasonal breaks by Zone A, B, C',
        detail:
          'Aside from the eight-week summer holiday (« les grandes vacances »), France splits the country into three zones (A, B, C) for winter and spring two-week holidays so ski slopes and motorways don’t jam all at once.',
      },
    ],
    speakingPrompts: [
      {
        fr: 'Qu’est-ce que vous aimez faire pendant votre temps libre le mercredi ou le week-end ?',
        en: 'What do you like doing in your free time on Wednesdays or at the weekend?',
        hint: 'Use « faire de » for sports/instruments and « jouer à » for games, plus frequency words like « souvent ».',
      },
    ],
    related: ['inside-a-french-lycee-and-college', 'grading-baccalaureat-and-laicite', 'francophone-comics-bande-dessinee'],
  },
];
