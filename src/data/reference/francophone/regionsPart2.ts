import type { FrancophoneRegion } from './types';

export const FRANCOPHONE_REGIONS_PART_2: readonly FrancophoneRegion[] = [
  {
    slug: 'west-central-africa',
    name: 'West & Central Africa',
    frName: 'L’Afrique de l’Ouest et centrale',
    macroArea: 'africa',
    countries: ['Senegal', 'Côte d’Ivoire', 'Cameroon', 'DRC', 'Mali', 'Benin'],
    speakerEstimate: '~140+ million speakers',
    tagline: 'Nouchi, Camfranglais, vibrant urban coinages, and the fastest-growing heart of global French',
    summary:
      'Discover West & Central African French (Senegal, Côte d’Ivoire, Cameroon, DRC): nouchi, camfranglais, gérer, ambianceur, ya fohi, and boubou.',
    overview: [
      'Sub-Saharan Africa is home to the largest and fastest-growing share of French speakers on Earth. From Dakar and Abidjan to Yaoundé and Kinshasa, French coexists with Wolof, Dioula, Lingala, Ewondo, and dozens of national languages.',
      'This multilingual energy has produced creative urban varieties—especially Ivorian Nouchi and Cameroonian Camfranglais—whose words increasingly enter global French music, football, and Parisian youth slang.',
    ],
    linguisticProfile: {
      contactLanguages: ['Wolof', 'Dioula / Bambara', 'Lingala', 'Ewondo', 'Pidgin English'],
      keyTraits: [
        'Syllable-timed rhythm with clear articulation of every syllable',
        'Urban youth hybrids: Nouchi (Côte d’Ivoire) and Camfranglais (Cameroon)',
        'Creative semantic extensions of standard French verbs (gérer, cadencer, fréquenter)',
        'Polite plural/respectful discourse and proverbs woven into everyday French',
      ],
      mutualIntelligibility:
        'Formal African French is crisp and universally understood; fast Nouchi or Camfranglais uses local slang and African-language borrowings.',
    },
    comparisons: [
      {
        regional: 'gérer (une situation / quelqu’un)',
        standard: 's’occuper de / maîtriser',
        english: 'to handle / sort out / take care of',
        register: 'everyday',
        note: 'Used broadly for solving problems, hosting guests, or courting someone.',
      },
      {
        regional: 'un ambianceur',
        standard: 'un fêtard / un animateur',
        english: 'someone who brings great energy to a party',
        register: 'colloquial',
        note: 'From Congolese and Ivorian music culture; "faire l’ambiance".',
      },
      {
        regional: 'cadencer',
        standard: 'mettre le rythme / danser avec style',
        english: 'to set the pace / dance in rhythm',
        register: 'colloquial',
        note: 'Popular across Central and West African music scenes.',
      },
      {
        regional: 'être en forme',
        standard: 'avoir belle allure / être élégant',
        english: 'to look sharp / be thriving',
        register: 'everyday',
        note: 'Can mean both good health and looking stylishly dressed.',
      },
      {
        regional: 'ya fohi (Nouchi)',
        standard: 'il n’y a pas de problème',
        english: 'no problem / don’t worry',
        register: 'slang',
        note: 'Iconic Ivorian Nouchi reassurance ("Y a fohi, on gère !").',
      },
      {
        regional: 'un boubou',
        standard: 'une tunique ample traditionnelle',
        english: 'a flowing traditional West African robe',
        register: 'everyday',
        note: 'From Wolof "mbubb", widely worn across West Africa.',
      },
      {
        regional: 'un maquis (Côte d’Ivoire)',
        standard: 'un restaurant-bar populaire en plein air',
        english: 'an open-air local eatery and bar',
        register: 'everyday',
        note: 'Central hub of Abidjan nightlife and grilled-fish dining.',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'Nouchi & Camfranglais urban mixing',
        category: 'pragmatics',
        detail:
          'In Abidjan, Nouchi blends French syntax with Dioula, Baoulé, and English words ("Enjailler" = to enjoy/celebrate). In Yaoundé and Douala, Camfranglais weaves French, English, and Cameroonian languages ("On va go au ndem").',
        exampleFr: 'Ya fohi, on va gérer ça ce soir au maquis.',
        exampleEn: 'No worries, we’ll sort that out tonight at the maquis.',
      },
      {
        title: 'Rolled/tapped r and clear vowel timing',
        category: 'pronunciation',
        detail:
          'Many West and Central African speakers pronounce /r/ as an alveolar tap or trill [ɾ/r] rather than a Parisian uvular [ʁ], and give equal rhythmic weight to each syllable.',
        exampleFr: 'Franchement, tu es vraiment en forme aujourd’hui !',
        exampleEn: 'Honestly, you’re looking really sharp today!',
      },
    ],
    culturalNotes: [
      {
        title: 'La SAPE (Sapologie) in Brazzaville & Kinshasa',
        detail:
          'The "Société des Ambianceurs et des Personnes Élégantes" celebrates high-fashion elegance, colour coordination, and poise as an art form in both Congos.',
      },
      {
        title: 'Teranga and hospitality',
        detail:
          'In Senegal, the Wolof concept of "teranga" (generous hospitality) shapes French greetings: conversations begin with unhurried inquiries about family and health.',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Ya fohi, mon frère, je gère l’organisation avec les ambianceurs.',
        standardFr: 'Pas de souci, mon ami, je m’occupe de l’organisation avec les animateurs.',
        en: 'No worries, my friend, I’m handling the setup with the party crew.',
        context: 'Preparing a celebration in Abidjan',
      },
      {
        regionalFr: 'Tu es vraiment en forme dans ton grand boubou aujourd’hui !',
        standardFr: 'Tu es vraiment très élégant dans ta belle tunique aujourd’hui !',
        en: 'You look really sharp in your grand boubou today!',
        context: 'Complimenting a friend at a Friday gathering in Dakar',
      },
    ],
    related: ['maghreb', 'caribbean-dom-tom', 'southern-france'],
  },
  {
    slug: 'maghreb',
    name: 'Maghreb French (Morocco, Algeria, Tunisia)',
    frName: 'Le français du Maghreb',
    macroArea: 'africa',
    countries: ['Morocco', 'Algeria', 'Tunisia'],
    speakerEstimate: '~35+ million speakers',
    tagline: 'French–Darija and Tamazight code-switching, iconic slang, and North African warmth',
    summary:
      'Explore Maghreb French across Morocco, Algeria, and Tunisia: Darija and Tamazight contact, kiffer, wesh, chouia, bled, hammam, baraka, and code-switching.',
    overview: [
      'Across Morocco, Algeria, and Tunisia, French operates as a vital language of higher education, commerce, media, and daily urban conversation alongside Maghrebi Arabic (Darija) and Tamazight (Amazigh/Berber).',
      'Speakers fluidly switch between French and Darija mid-sentence—a practice known as "francarabe" or code-switching—and North African words like kiffer, bled, chouia, and baraka have become staples of everyday French everywhere.',
    ],
    linguisticProfile: {
      contactLanguages: ['Maghrebi Arabic (Darija)', 'Tamazight (Amazigh)', 'Standard Arabic'],
      keyTraits: [
        'Seamless intra-sentential code-switching between French and Darija',
        'Apical rolled or tapped /r/ alongside standard French vowels',
        'Arabic and Amazigh loanwords deeply integrated into Metropolitan French too',
        'Expressive discourse markers ("wallah", "inshallah", "wesh", "normal")',
      ],
      mutualIntelligibility:
        'Maghreb French is crisp and widely understood across the Francophone world; heavy Darija code-switching requires familiarity with North African Arabic.',
    },
    comparisons: [
      {
        regional: 'kiffer',
        standard: 'adorer / aimer beaucoup',
        english: 'to love / really enjoy',
        register: 'slang',
        note: 'From Arabic "kayf" (pleasure/mood); now universal in French youth speech.',
      },
      {
        regional: 'wesh',
        standard: 'salut / quoi de neuf ?',
        english: 'hey / what’s up?',
        register: 'slang',
        note: 'From Algerian Darija "wash" (what?); used as a casual greeting.',
      },
      {
        regional: 'un chouia',
        standard: 'un petit peu',
        english: 'a tiny bit',
        register: 'colloquial',
        note: 'From Arabic "shwayya"; heard across France as well as the Maghreb.',
      },
      {
        regional: 'le bled',
        standard: 'le village / le pays d’origine',
        english: 'hometown / countryside / back home',
        register: 'colloquial',
        note: 'From Arabic "balad"; affectionate or humorous depending on context.',
      },
      {
        regional: 'un hammam',
        standard: 'un bain de vapeur traditionnel',
        english: 'a traditional steam bath',
        register: 'everyday',
        note: 'Central social and wellness institution across North Africa.',
      },
      {
        regional: 'la baraka',
        standard: 'la chance / la bénédiction',
        english: 'good fortune / blessing',
        register: 'everyday',
        note: '"Avoir la baraka" means to be remarkably lucky.',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'French–Darija code-switching',
        category: 'pragmatics',
        detail:
          'Speakers effortlessly alternate languages within a single clause—for example, using French technical nouns or connectors inside a Darija sentence, or inserting Darija greetings and intensifiers into French.',
        exampleFr: 'On se retrouve au café dans un chouia, d’accord ?',
        exampleEn: 'We’ll meet at the café in a little bit, okay?',
      },
      {
        title: 'Rolled r and emphatic consonants',
        category: 'pronunciation',
        detail:
          'Depending on speaker background, /r/ may be realized as a crisp alveolar trill [r] or uvular [ʁ], and nasal vowels tend to stay distinct and unmerged.',
        exampleFr: 'J’ai vraiment kiffé ce voyage dans le bled.',
        exampleEn: 'I really loved that trip back to the hometown.',
      },
    ],
    culturalNotes: [
      {
        title: 'Hospitality and mint tea',
        detail:
          'In Morocco, Algeria, and Tunisia, French conversations often unfold over sweet mint tea ("thé à la menthe") with generous invitations ("Marhaba ! Soyez les bienvenus").',
      },
      {
        title: 'Influence on Metropolitan French',
        detail:
          'Maghrebi-French culture—through cinema, rap, and everyday neighbourhood life—has enriched standard French with dozens of household words from "toubib" (doctor) to "clebs" (dog) and "kiffer".',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Wesh, tu viens au hammam avec nous ? On va kiffer !',
        standardFr: 'Salut, tu viens aux bains avec nous ? On va passer un super moment !',
        en: 'Hey, are you coming to the hammam with us? We’re going to love it!',
        context: 'Relaxed weekend plans in Casablanca or Algiers',
      },
      {
        regionalFr: 'Attends un chouia, il a toujours la baraka pour trouver une place.',
        standardFr: 'Attends un petit peu, il a toujours de la chance pour trouver une place.',
        en: 'Wait a tiny bit, he always has the luck to find a parking spot.',
        context: 'Arriving in a busy city centre',
      },
    ],
    related: ['west-central-africa', 'southern-france', 'caribbean-dom-tom'],
  },
  {
    slug: 'caribbean-dom-tom',
    name: 'Caribbean & Overseas France',
    frName: 'Les Antilles et les Outre-mer',
    macroArea: 'overseas-regional',
    countries: ['Martinique', 'Guadeloupe', 'French Guiana', 'Réunion', 'French Polynesia'],
    speakerEstimate: '~2.8 million speakers',
    tagline: 'Creole–French diglossia, island rhythm, zoreille, ti-punch, and gwoka/maloya heritage',
    summary:
      'Explore Caribbean and Overseas French (Martinique, Guadeloupe, Réunion): Creole-French contact, zoreille, doudou, ti-punch, and gwoka/maloya culture.',
    overview: [
      'Across France’s overseas departments and territories (DROM-COM)—from Martinique and Guadeloupe in the Caribbean to Réunion in the Indian Ocean—French thrives alongside French-based Creoles.',
      'This creative coexistence gives local French a warm, rhythmic cadence, softened /r/ consonants, and vivid Creole-rooted expressions used daily across generations.',
    ],
    linguisticProfile: {
      contactLanguages: ['Antillean Creole (Martinican/Guadeloupean)', 'Réunionese Creole', 'Guyanese Creole'],
      keyTraits: [
        'Softened or vocalized /r/ in syllable codas ("parler" -> softer glide)',
        'Intonation contours influenced by Creole prosody',
        'Everyday code-switching between Regional French and Creole',
        'Distinctive kinship and affectionate terms ("doudou", "boug", "marmaille")',
      ],
      mutualIntelligibility:
        'Regional French from the Antilles and Réunion is fully intelligible to Metropolitan speakers; pure Creole is a distinct language with its own grammar.',
    },
    comparisons: [
      {
        regional: 'un zoreille (or z’oreille)',
        standard: 'un Français de métropole',
        english: 'a mainland Metropolitan French person',
        register: 'colloquial',
        note: 'Playful term used in Réunion and the Antilles for newcomers from mainland France.',
      },
      {
        regional: 'doudou',
        standard: 'chéri(e) / mon cœur',
        english: 'sweetheart / darling',
        register: 'everyday',
        note: 'Warm Antillean term of affection used for partners, children, and close friends.',
      },
      {
        regional: 'un ti-punch',
        standard: 'un cocktail rhum-citron vert-sucre de canne',
        english: 'a classic rum, lime, and cane-sugar drink',
        register: 'everyday',
        note: 'Hospitality ritual in Martinique and Guadeloupe ("Chacun prépare sa propre mort").',
      },
      {
        regional: 'le gwoka / le maloya',
        standard: 'les musiques et danses traditionnelles',
        english: 'traditional Guadeloupean (gwoka) / Réunionese (maloya) music',
        register: 'everyday',
        note: 'Both are UNESCO-recognized Intangible Cultural Heritage traditions.',
      },
      {
        regional: 'lontan (Réunion / Antilles)',
        standard: 'autrefois / d’époque',
        english: 'long ago / traditional ("of olden times")',
        register: 'everyday',
        note: 'Used in phrases like "les fruits lontan" (heirloom island fruits).',
      },
      {
        regional: 'les marmailles (Réunion)',
        standard: 'les enfants',
        english: 'the kids / children',
        register: 'colloquial',
        note: 'Also used in older French; very common across Réunion.',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'Softened /r/ and rounded vowels',
        category: 'pronunciation',
        detail:
          'In Antillean French, /r/ before a consonant or at the end of a word is often softened toward a gentle glide (similar to [w] before rounded vowels), giving speech a smooth, flowing feel.',
        exampleFr: 'On écoute du gwoka sur la plage ce soir.',
        exampleEn: 'We’re listening to gwoka on the beach tonight.',
      },
      {
        title: 'Creole aspect markers echoed in French',
        category: 'grammar',
        detail:
          'Colloquial overseas French occasionally echoes Creole phrasing for immediacy or emphasis, such as repeating an adjective or using "déjà" and "même" for expressive focus.',
        exampleFr: 'C’est chaud-chaud aujourd’hui, doudou !',
        exampleEn: 'It’s really hot today, sweetheart!',
      },
    ],
    culturalNotes: [
      {
        title: 'Creole pride and Aimé Césaire',
        detail:
          'Martinican poet Aimé Césaire and Guadeloupean novelist Maryse Condé reshaped 20th-century Francophone literature, celebrating Caribbean identity within and beyond French.',
      },
      {
        title: 'Carry, colombo, and island markets',
        detail:
          'Food vocabulary travels seamlessly into French: "un colombo" in the Antilles and "un cari" in Réunion anchor Sunday family lunches.',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Viens prendre un ti-punch avec nous, doudou, on écoute du gwoka !',
        standardFr: 'Viens boire un verre avec nous, mon cœur, on écoute de la musique traditionnelle !',
        en: 'Come have a ti-punch with us, sweetheart, we’re listening to gwoka!',
        context: 'Evening gathering in Guadeloupe',
      },
      {
        regionalFr: 'Les marmailles adorent les histoires lontan et le maloya.',
        standardFr: 'Les enfants adorent les histoires d’autrefois et la musique traditionnelle.',
        en: 'The kids love old-time stories and maloya music.',
        context: 'Family weekend in Réunion',
      },
    ],
    related: ['acadia-louisiana', 'west-central-africa', 'quebec-canada'],
  },
  {
    slug: 'northern-france-alsace-brittany',
    name: 'Northern France, Alsace & Brittany',
    frName: 'Nord (Ch’ti), Alsace et Bretagne',
    macroArea: 'overseas-regional',
    countries: ['France (Lille, Strasbourg, Rennes, Brest)'],
    speakerEstimate: '~10 million speakers',
    tagline: 'Ch’ti warmth, Alsatian Germanic heritage, and Breton Celtic coastal traditions',
    summary:
      'Explore French in Northern France, Alsace, and Brittany: ch’ti, biloute, wassingue, kouign-amann, bretzel, flammekueche, and regional substrates.',
    overview: [
      'Beyond Paris and the Midi, northern, eastern, and western France each carry deep linguistic substrates—Picard (Ch’ti) in Hauts-de-France, Alsatian (Alemannic German) in Alsace, and Breton (a Celtic language) in Brittany.',
      'Even though nearly everyone speaks French daily, regional vocabulary, bakery names, and warm local greetings remain pillars of everyday life.',
    ],
    linguisticProfile: {
      contactLanguages: ['Picard (Ch’ti)', 'Alsatian (Alemannic)', 'Breton (Celtic)', 'Gallo'],
      keyTraits: [
        'Ch’ti / Picard palatalization ("ch" for standard "c/s": "ch’est" for "c’est")',
        'Alsatian stress-initial rhythm and Germanic culinary & household loanwords',
        'Breton-influenced intonation in western Brittany and Celtic place-name prefixes (Plou-, Ker-)',
        'Preservation of the /a/ vs /ɑ/ and open/closed /o/ contrasts in eastern France',
      ],
      mutualIntelligibility:
        'Regional French in all three areas is completely intelligible nationwide, with local words celebrated in food, festivals, and cinema.',
    },
    comparisons: [
      {
        regional: 'ch’ti / biloute (North)',
        standard: 'mon gars / mon ami',
        english: 'mate / buddy (affectionate northern term)',
        register: 'colloquial',
        note: 'Made famous nationwide by the 2008 comedy "Bienvenue chez les Ch’tis".',
      },
      {
        regional: 'une wassingue (North)',
        standard: 'une serpillière',
        english: 'a floor mop / cloth',
        register: 'everyday',
        note: 'From Flemish "wassching"; standard in Lille hardware shops.',
      },
      {
        regional: 'un kouign-amann (Brittany)',
        standard: 'un gâteau breton au beurre et au sucre',
        english: 'caramelized Breton butter-and-sugar pastry',
        register: 'everyday',
        note: 'Literally "butter cake" in Breton (pronounced roughly "kwin-a-man").',
      },
      {
        regional: 'une flammekueche (Alsace)',
        standard: 'une tarte flambée',
        english: 'thin Alsatian flatbread with crème fraîche, onions, and lardons',
        register: 'everyday',
        note: 'Shared around the table in Strasbourg winstubs.',
      },
      {
        regional: 'un bretzel (Alsace)',
        standard: 'un pain noué salé',
        english: 'a soft baked pretzel',
        register: 'everyday',
        note: 'Standard in every Alsatian bakery, often served warm with cheese.',
      },
      {
        regional: 'kenavo (Brittany)',
        standard: 'au revoir',
        english: 'goodbye (Breton)',
        register: 'everyday',
        note: 'Widely used as a friendly sign-off across Brittany.',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'Picard "ch" and open vowels in the North',
        category: 'pronunciation',
        detail:
          'In traditional Ch’ti-influenced French, standard "c/s" before e/i can shift toward "ch" ("ch’est bien"), and final consonants are crisply articulated.',
        exampleFr: 'Ch’est vraiment bien, biloute !',
        exampleEn: 'That’s really great, mate!',
      },
      {
        title: 'Alsace: stress and "tu viens avec ?"',
        category: 'grammar',
        detail:
          'In Alsace, calques from Alsatian German appear in casual French, such as "Tu viens avec ?" (from "Kommst du mit?") instead of "Tu viens avec moi ?".',
        exampleFr: 'On mange une flammekueche, tu viens avec ?',
        exampleEn: 'We’re eating a tarte flambée, are you coming along?',
      },
    ],
    culturalNotes: [
      {
        title: 'Kermesses, fest-noz, and Christmas markets',
        detail:
          'Each region has signature gatherings: northern "ducasses" (village fairs), Breton "fest-noz" night dances, and Alsace’s historic Christmas markets ("Christkindelsmärik").',
      },
      {
        title: 'Celtic place names in Brittany',
        detail:
          'Breton prefixes tell you what a town is: "Ker-" means home/village (Quimper, Kerlouan), "Plou-" means parish (Plougastel), and "Mor-" means sea (Morbihan).',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Passe-moi la wassingue, biloute, il faut nettoyer la cuisine.',
        standardFr: 'Passe-moi la serpillière, mon ami, il faut nettoyer la cuisine.',
        en: 'Pass me the mop, mate, we need to clean the kitchen.',
        context: 'Tidying up in Lille',
      },
      {
        regionalFr: 'Un bretzel et un kouign-amann pour la route—kenavo !',
        standardFr: 'Un pain salé et un gâteau au beurre pour la route—au revoir !',
        en: 'A pretzel and a kouign-amann for the road—goodbye!',
        context: 'Playful bakery stop across regional France',
      },
    ],
    related: ['belgium', 'southern-france', 'switzerland'],
  },
];
