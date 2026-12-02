import type { FrancophoneRegion } from './types';

export const FRANCOPHONE_REGIONS_PART_1: readonly FrancophoneRegion[] = [
  {
    slug: 'quebec-canada',
    name: 'Québec & Canadian French',
    frName: 'Le français québécois et canadien',
    macroArea: 'americas',
    countries: ['Canada (Québec, Ontario, New Brunswick)'],
    speakerEstimate: '~9 million speakers',
    tagline: 'Conservative 17th-century roots, vibrant Anglicism-resistant coinage, and distinctive vowel colour',
    summary:
      'Explore Québec and Canadian French: everyday words like char, dépanneur, and magasiner, the -tu question particle, affrication, and poutine culture.',
    overview: [
      'Québec French descends from the 17th- and 18th-century dialects of western and northern France, giving it phonological and lexical treasures—such as older verb forms and maritime vocabulary—that vanished from Paris after the French Revolution.',
      'Surrounded by English-speaking North America, Québec actively protects and modernises French through the Office québécois de la langue française (OQLF), producing widely adopted French coinages like courriel (email), magasiner (to shop), and fin de semaine (weekend).',
    ],
    linguisticProfile: {
      contactLanguages: ['English', 'Algonquian & Iroquoian languages', '17th-century Oïl dialects'],
      keyTraits: [
        'Affrication of /t/ and /d/ before /i/ and /y/ (petit sounds like "petsi")',
        'Yes/no question particle -tu attached to conjugated verbs (Ça va-tu ?)',
        'Diphthongization of long vowels in stressed closed syllables',
        'Preservation of the nasal vowel contrast between un /œ̃/ and in /ɛ̃/',
      ],
      mutualIntelligibility:
        'Fully mutually intelligible with Metropolitan French in formal and media registers; rapid informal joual or rural speech can surprise European listeners at first.',
    },
    comparisons: [
      {
        regional: 'un char',
        standard: 'une voiture',
        english: 'a car',
        register: 'colloquial',
        note: 'From Old French "chariot/char"; standard "auto" and "voiture" are also understood.',
      },
      {
        regional: 'ma blonde / mon chum',
        standard: 'ma copine / mon copain',
        english: 'my girlfriend / my boyfriend',
        register: 'everyday',
        note: 'Used regardless of hair colour; "chum" also means a close friend.',
      },
      {
        regional: 'un dépanneur',
        standard: 'une épicerie de quartier',
        english: 'a corner convenience store',
        register: 'everyday',
        note: 'Literally a "helper-out"; often shortened to "un dép".',
      },
      {
        regional: 'magasiner',
        standard: 'faire les magasins / du shopping',
        english: 'to go shopping',
        register: 'everyday',
        note: 'Coined directly from "magasin" rather than borrowing English "shopping".',
      },
      {
        regional: 'la fin de semaine',
        standard: 'le week-end',
        english: 'the weekend',
        register: 'everyday',
        note: 'Standard across Canadian French in both casual and official contexts.',
      },
      {
        regional: 'une poutine',
        standard: 'une poutine (plat québécois)',
        english: 'fries topped with cheese curds and gravy',
        register: 'everyday',
        note: 'Iconic Québec comfort food invented in rural Centre-du-Québec in the 1950s.',
      },
      {
        regional: 'pantoute',
        standard: 'pas du tout',
        english: 'not at all',
        register: 'colloquial',
        note: 'Contraction of "pas en tout", very common in spoken Québec French.',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'The -tu yes/no question particle',
        category: 'grammar',
        detail:
          'In spoken Québec French, "-tu" (historically from inverted "-t-il") turns any statement into a yes/no question—even with "tu", "vous", or "ça". It has nothing to do with the pronoun "tu".',
        exampleFr: 'Ça va-tu bien aujourd’hui ?',
        exampleEn: 'Is everything going well today?',
      },
      {
        title: 'Affrication of t and d before i and u',
        category: 'pronunciation',
        detail:
          'Before high front vowels /i/ and /y/, /t/ softens into [ts] and /d/ into [dz]. Thus "tu" sounds like "tsu", "petit" like "petsi", and "lundi" like "lundzi".',
        exampleFr: 'Tu dis que c’est un petit mardi.',
        exampleEn: 'You say it is a quiet Tuesday.',
      },
      {
        title: 'Moé / toé and vowel diphthongization',
        category: 'pronunciation',
        detail:
          'In informal speech, stressed long vowels often glide into diphthongs (e.g., "fête" sounds closer to "faïte"), and older pronunciations of "moi/toi" as "moé/toé" persist in colloquial register.',
        exampleFr: 'Moé, j’arrive à la fête.',
        exampleEn: 'Me, I’m arriving at the party.',
      },
    ],
    culturalNotes: [
      {
        title: 'Tu vs. vous in Québec',
        detail:
          'Québécois speakers move to "tu" much faster than Parisians in shops, cafés, and workplaces. Using "tu" signals warmth and egalitarian friendliness rather than disrespect.',
      },
      {
        title: 'Sacres (church-derived exclamations)',
        detail:
          'Traditional Québec exclamations like "tabarnak", "câlisse", and "osti" come from Catholic liturgical objects. They carry strong emotional weight in casual speech and are softened in polite company ("tabarouette").',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'On prend-tu mon char pour aller au dépanneur ?',
        standardFr: 'On prend ma voiture pour aller à l’épicerie ?',
        en: 'Shall we take my car to go to the corner store?',
        context: 'Everyday conversation between friends',
      },
      {
        regionalFr: 'J’ai hâte à la fin de semaine pour magasiner avec ma blonde.',
        standardFr: 'J’ai hâte d’être au week-end pour faire les magasins avec ma copine.',
        en: 'I can’t wait for the weekend to go shopping with my girlfriend.',
        context: 'Casual plans on a Friday afternoon',
      },
    ],
    related: ['acadia-louisiana', 'belgium', 'northern-france-alsace-brittany'],
  },
  {
    slug: 'acadia-louisiana',
    name: 'Acadian & Louisiana French',
    frName: 'Le français acadien et louisianais',
    macroArea: 'americas',
    countries: ['Canada (New Brunswick, Nova Scotia, PEI)', 'United States (Louisiana)'],
    speakerEstimate: '~450,000 speakers',
    tagline: 'Maritime French heritage, Chiac code-switching, and Cajun Bayou expressions',
    summary:
      'Discover Acadian and Louisiana Cajun French: words like asteure, piastre, boucane, and lagniappe, plus historical verb forms and coastal culture.',
    overview: [
      'Acadian French took root in 1604 in Atlantic Canada, mainly from Poitou and Saintonge dialects. After the 1755 Grand Dérangement deportation, many Acadians settled in Louisiana, where their speech blended with colonial French, Spanish, Indigenous, and Afro-Caribbean influences to form Louisiana (Cajun) French.',
      'Today, vibrant communities in New Brunswick (the only officially bilingual Canadian province), Nova Scotia, and Acadiana in southern Louisiana keep these varieties alive through music, festivals, and immersion schools.',
    ],
    linguisticProfile: {
      contactLanguages: ['English', 'Poitevin-Saintongeais', 'Spanish', 'Louisiana Creole'],
      keyTraits: [
        'Traditional 1st-person plural "je + -ons" (j’avons, j’allons) in rural Acadian',
        'Palatalization of /k/ and /ɡ/ before front vowels ("quai" -> "tchai")',
        'Chiac: fluid Acadian French–English hybrid spoken in southeastern New Brunswick',
        'Archival vocabulary preserved from 17th-century western France',
      ],
      mutualIntelligibility:
        'Standard Acadian is readily understood across the Francophone world; heavy Chiac or deep rural Cajun uses distinct idioms and English-influenced syntax.',
    },
    comparisons: [
      {
        regional: 'asteure',
        standard: 'maintenant',
        english: 'now / nowadays',
        register: 'everyday',
        note: 'From "à cette heure"; also heard in Québec.',
      },
      {
        regional: 'une piastre',
        standard: 'un dollar',
        english: 'a dollar',
        register: 'everyday',
        note: 'Pronounced "piasse" in speech, from the historic Spanish dollar.',
      },
      {
        regional: 'la boucane',
        standard: 'la fumée',
        english: 'smoke',
        register: 'everyday',
        note: 'Originally from Indigenous Caribbean/Tupi via 17th-century French.',
      },
      {
        regional: 'un lagniappe (LA)',
        standard: 'un petit extra gratuit',
        english: 'a little something extra',
        register: 'everyday',
        note: 'Via Louisiana Spanish "la ñapa" from Quechua "yapa".',
      },
      {
        regional: 'bailler',
        standard: 'donner',
        english: 'to give',
        register: 'everyday',
        note: 'Classic Old/Middle French verb still alive in Cajun and Acadian.',
      },
      {
        regional: 'cher / chère (LA)',
        standard: 'mon ami / ma chérie',
        english: 'dear / friend (term of endearment)',
        register: 'everyday',
        note: 'Used warmly for anyone, from children to strangers.',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'Historic "je + -ons" plural verb ending',
        category: 'grammar',
        detail:
          'Traditional Acadian preserves the 16th-century rural French pattern where "je" pairs with the "-ons" ending to mean "we", instead of "nous" or "on".',
        exampleFr: 'J’allons voir la mer asteure.',
        exampleEn: 'We’re going to see the sea now.',
      },
      {
        title: 'Palatalized "tchai" and "dj"',
        category: 'pronunciation',
        detail:
          'In parts of Acadie, /k/ and /ɡ/ before front vowels shift forward toward "tch" and "dj", so "quel" sounds like "tchel" and "guerre" like "djerre".',
        exampleFr: 'Quel beau temps sur le quai !',
        exampleEn: 'What lovely weather on the wharf!',
      },
    ],
    culturalNotes: [
      {
        title: 'Chiac and bilingual identity',
        detail:
          'Around Moncton, New Brunswick, Chiac weaves English verbs and discourse markers into Acadian French grammar ("J’ai drivé mon char"). Far from being "broken", it is a proud marker of Acadian youth identity.',
      },
      {
        title: 'Laissez les bons temps rouler',
        detail:
          'In Louisiana, French phrases anchor zydeco and Cajun music, Mardi Gras traditions, and culinary pride around gumbo, jambalaya, and crawfish boils.',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Asteure, on s’en va au bayou avec les amis, cher.',
        standardFr: 'Maintenant, on part au marécage avec les amis, mon cher.',
        en: 'Now we’re heading out to the bayou with friends, my dear.',
        context: 'Weekend gathering in southern Louisiana',
      },
      {
        regionalFr: 'Ça coûte juste cinq piastres, avec un petit lagniappe.',
        standardFr: 'Ça coûte seulement cinq dollars, avec un petit supplément offert.',
        en: 'It only costs five dollars, with a little something extra.',
        context: 'At a local market stall',
      },
    ],
    related: ['quebec-canada', 'caribbean-dom-tom', 'southern-france'],
  },
  {
    slug: 'belgium',
    name: 'Belgian French',
    frName: 'Le français de Belgique',
    macroArea: 'europe',
    countries: ['Belgium (Wallonia & Brussels)'],
    speakerEstimate: '~4.8 million speakers',
    tagline: 'Logical numbers (septante, nonante), Dutch/Walloon flavours, and "savoir" for "pouvoir"',
    summary:
      'Learn Belgian French: septante and nonante, everyday Belgicisms like GSM, drache, aubette, and tantôt, plus the famous savoir/pouvoir distinction.',
    overview: [
      'Spoken across Wallonia and Brussels, Belgian French is close to Metropolitan French in standard writing, yet rich in distinctive everyday words ("belgicismes") shaped by Walloon, Picard, and Flemish/Dutch.',
      'For learners, Belgium is famous for simplifying French numbers—replacing soixante-dix and quatre-vingt-dix with septante and nonante—and for warm, understated humour.',
    ],
    linguisticProfile: {
      contactLanguages: ['Dutch / Flemish', 'Walloon', 'Picard'],
      keyTraits: [
        'Decimal numbers septante (70) and nonante (90), though 80 remains quatre-vingts',
        '"Savoir" used for physical or circumstantial ability ("pouvoir" in France)',
        'Preservation of the /ɛ̃/ vs /œ̃/ and /a/ vs /ɑ/ vowel distinctions',
        '"Qu’est-ce que c’est pour..." calqued from Dutch "wat is dat voor..."',
      ],
      mutualIntelligibility:
        'Near-total mutual intelligibility with France; a handful of everyday words (GSM, aubette, torchon) can momentarily puzzle French visitors.',
    },
    comparisons: [
      {
        regional: 'septante / nonante',
        standard: 'soixante-dix / quatre-vingt-dix',
        english: 'seventy / ninety',
        register: 'everyday',
        note: 'Used universally in Belgium across schools, banks, and news.',
      },
      {
        regional: 'un GSM',
        standard: 'un téléphone portable',
        english: 'a mobile phone',
        register: 'everyday',
        note: 'Pronounced "gé-esse-èm", from the GSM mobile standard.',
      },
      {
        regional: 'une drache',
        standard: 'une grosse averse',
        english: 'a heavy downpour',
        register: 'colloquial',
        note: 'Verb: "dracher" (to pour with rain)—essential in Belgian weather talk.',
      },
      {
        regional: 'une aubette',
        standard: 'un abribus / un kiosque',
        english: 'a bus shelter / newsstand',
        register: 'everyday',
        note: 'From Walloon, standard on municipal signs across Wallonia.',
      },
      {
        regional: 'à tantôt',
        standard: 'à tout à l’heure',
        english: 'see you later (today)',
        register: 'everyday',
        note: 'Used for both earlier today and later today.',
      },
      {
        regional: 'un chicon',
        standard: 'une endive',
        english: 'chicory / endive',
        register: 'everyday',
        note: 'Also used in northern France; famous in "chicons au gratin".',
      },
      {
        regional: 's’il vous plaît (when handing something)',
        standard: 'voilà / tenez',
        english: 'here you go',
        register: 'everyday',
        note: 'Calqued from Dutch "alstublieft", which means both "please" and "here you are".',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: '"Savoir" instead of "pouvoir"',
        category: 'grammar',
        detail:
          'In France, "savoir" means to know how to do something. In Belgium, it also covers whether something is possible right now ("Tu sais me passer le sel ?").',
        exampleFr: 'Tu sais fermer la fenêtre ? Il commence à dracher.',
        exampleEn: 'Can you close the window? It’s starting to pour.',
      },
      {
        title: 'Long vowels and "w" pronunciation',
        category: 'pronunciation',
        detail:
          'Belgian French often distinguishes short and long vowels (e.g. "ami" vs "amie") and pronounces "w" in words like "wagon" as [w] (like English "w") rather than [v].',
        exampleFr: 'Le wagon arrive à septante à l’heure.',
        exampleEn: 'The train carriage arrives at seventy kilometres an hour.',
      },
    ],
    culturalNotes: [
      {
        title: 'Meal names: déjeuner, dîner, souper',
        detail:
          'Like Switzerland and Québec, traditional Belgian French uses "déjeuner" (or "petit-déjeuner") for breakfast, "dîner" for lunch, and "souper" for dinner.',
      },
      {
        title: 'Comic strips (BD) and surrealism',
        detail:
          'Belgium is the capital of Franco-Belgian comics (Tintin, Les Schtroumpfs, Gaston Lagaffe), and "la zwanze" (Brussels self-deprecating humour) is a cherished cultural trait.',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Attends-moi à l’aubette, il drache et j’ai oublié mon GSM.',
        standardFr: 'Attends-moi à l’abribus, il pleut des cordes et j’ai oublié mon portable.',
        en: 'Wait for me at the bus shelter, it’s pouring and I forgot my phone.',
        context: 'Meeting a friend in Brussels on a rainy day',
      },
      {
        regionalFr: 'Ça fait septante euros, s’il vous plaît — et à tantôt !',
        standardFr: 'Ça fait soixante-dix euros, voilà — et à tout à l’heure !',
        en: 'That’s seventy euros, here you go — see you later!',
        context: 'Paying at a neighbourhood shop in Liège',
      },
    ],
    related: ['switzerland', 'northern-france-alsace-brittany', 'quebec-canada'],
  },
  {
    slug: 'switzerland',
    name: 'Swiss Romand French',
    frName: 'Le français de Suisse romande',
    macroArea: 'europe',
    countries: ['Switzerland (Geneva, Vaud, Valais, Neuchâtel, Fribourg, Jura)'],
    speakerEstimate: '~2 million speakers',
    tagline: 'Septante, huitante, nonante, Alpine Franco-Provençal roots, and German-influenced precision',
    summary:
      'Explore Swiss French (Suisse romande): septante, huitante, nonante, natel, panosse, meal-time shifts, and polite Swiss expressions like service.',
    overview: [
      'Spoken in western Switzerland ("Suisse romande"), Swiss French blends standard French with Franco-Provençal (Arpitan) heritage and everyday borrowing from Swiss German.',
      'Beyond its famous 70-80-90 number system, Swiss French has a gentler, slightly slower cadence and a rich set of regional words ("helvétismes") used proudly in newspapers and daily life.',
    ],
    linguisticProfile: {
      contactLanguages: ['Swiss German', 'Franco-Provençal (Arpitan)', 'Italian'],
      keyTraits: [
        'Decimal numbers septante (70), huitante (80 in Vaud/Valais/Fribourg), nonante (90)',
        'Traditional meal names: déjeuner (breakfast), dîner (lunch), souper (dinner)',
        'Germanic loanwords like "poutzer" (to clean) and "witz" (a joke)',
        'Distinctive melodic intonation and maintained vowel length contrasts',
      ],
      mutualIntelligibility:
        'Effortlessly understood across the Francophone world; only local helvétismes (natel, panosse, cornet) require a quick gloss.',
    },
    comparisons: [
      {
        regional: 'septante / huitante / nonante',
        standard: 'soixante-dix / quatre-vingts / quatre-vingt-dix',
        english: 'seventy / eighty / ninety',
        register: 'everyday',
        note: 'Geneva and Jura still use "quatre-vingts", while Vaud, Valais, and Fribourg use "huitante" ("octante" is archaic).',
      },
      {
        regional: 'un natel',
        standard: 'un téléphone portable',
        english: 'a mobile phone',
        register: 'everyday',
        note: 'From the 1970s Swisscom trademark NATEL (Nationales Autotelefon).',
      },
      {
        regional: 'une panosse',
        standard: 'une serpillière',
        english: 'a floor mop / cloth',
        register: 'everyday',
        note: 'Verb: "panosser" (to mop the floor).',
      },
      {
        regional: 'poutzer',
        standard: 'nettoyer',
        english: 'to clean / scrub',
        register: 'colloquial',
        note: 'Borrowed from Swiss German "putzen".',
      },
      {
        regional: 'un cornet',
        standard: 'un sac plastique / en papier',
        english: 'a shopping bag',
        register: 'everyday',
        note: 'Asked at every Swiss supermarket checkout ("Vous voulez un cornet ?").',
      },
      {
        regional: 'service !',
        standard: 'de rien / je vous en prie',
        english: 'you’re welcome',
        register: 'everyday',
        note: 'Short for "à votre service", heard constantly in shops and cafés.',
      },
      {
        regional: 'adieu (to friends)',
        standard: 'salut / bonjour',
        english: 'hi / bye (casual)',
        register: 'colloquial',
        note: 'In Romandy, "adieu" is a warm, casual greeting among friends—not a permanent goodbye!',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'Huitante vs. quatre-vingts',
        category: 'grammar',
        detail:
          'Unlike Belgium (which uses "quatre-vingts"), cantons like Vaud, Valais, and Fribourg use "huitante" for 80, making the entire 70–99 range completely regular.',
        exampleFr: 'Le train part à huitante-cinq minutes après midi.',
        exampleEn: 'The train leaves eighty-five minutes past noon.',
      },
      {
        title: 'Vowel length and final -e',
        category: 'pronunciation',
        detail:
          'Swiss speakers often preserve vowel length contrasts ("maître" vs "mettre") and give a gentle, measured rhythm to phrase-final syllables.',
        exampleFr: 'On se retrouve pour le dîner à midi.',
        exampleEn: 'We’ll meet for lunch at noon.',
      },
    ],
    culturalNotes: [
      {
        title: 'Déjeuner, dîner, souper',
        detail:
          'If a Swiss friend invites you to "dîner", show up at noon—not 8 p.m.! Dinner in the evening is "le souper", and breakfast is "le déjeuner" (or "le petit-déjeuner").',
      },
      {
        title: 'Polite understatement',
        detail:
          'Swiss French favours polite hedging: "santé" for cheers, "service" for you’re welcome, and "tout de bon" (from German "alles Gute") to wish someone all the best.',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Tu peux prendre un cornet et une panosse en rentrant pour le dîner ?',
        standardFr: 'Tu peux prendre un sac et une serpillière en rentrant pour le déjeuner ?',
        en: 'Can you grab a shopping bag and a mop on your way home for lunch?',
        context: 'Quick message to a housemate in Lausanne',
      },
      {
        regionalFr: 'Appelle-moi sur mon natel vers huitante heures—non, vingt heures !',
        standardFr: 'Appelle-moi sur mon portable vers vingt heures !',
        en: 'Call me on my mobile around 8 p.m.!',
        context: 'Arranging an evening call',
      },
    ],
    related: ['belgium', 'southern-france', 'northern-france-alsace-brittany'],
  },
  {
    slug: 'southern-france',
    name: 'Southern France (Occitanie & Provence)',
    frName: 'Le français du Midi (Occitanie et Provence)',
    macroArea: 'europe',
    countries: ['France (Toulouse, Bordeaux, Marseille, Nice, Montpellier)'],
    speakerEstimate: '~15 million speakers',
    tagline: 'Chocolatine vs. pain au chocolat, singing schwas, and warm Occitan-Provençal expressions',
    summary:
      'Explore Southern French (le Midi): chocolatine, poche, gavé, peuchère, pronounced final e-muet, and nasal vowel differences from Toulouse to Marseille.',
    overview: [
      'Across Occitanie, Nouvelle-Aquitaine, and Provence, French sits atop a centuries-old Occitan and Provençal substrate. Even when speaking standard French, southerners carry a famously melodic "accent chantant".',
      'Lexical debates—above all "chocolatine" in the southwest versus "pain au chocolat" in the rest of France—are a beloved part of French regional identity.',
    ],
    linguisticProfile: {
      contactLanguages: ['Occitan (Languedocien, Gascon, Provençal)', 'Catalan', 'Italian (in Nice)'],
      keyTraits: [
        'Pronunciation of the final "e muet" (schwa): "une petite table" has audible endings',
        'Nasal vowels followed by a faint consonantal tail ([ŋ] or [n]): "pain" sounds like "paing"',
        'Unmerged mid vowels following the "loi de position" (open in closed syllables, closed in open syllables)',
        'Expressive interjections ("peuchère", "fada", "té")',
      ],
      mutualIntelligibility:
        '100% mutually intelligible with Parisian French; the accent and regional words are iconic across French cinema and comedy.',
    },
    comparisons: [
      {
        regional: 'une chocolatine (Southwest)',
        standard: 'un pain au chocolat',
        english: 'a chocolate-filled croissant pastry',
        register: 'everyday',
        note: 'A fierce regional identity marker from Bordeaux to Toulouse.',
      },
      {
        regional: 'une poche',
        standard: 'un sac plastique / en papier',
        english: 'a shopping bag',
        register: 'everyday',
        note: 'Common across the southwest ("Vous voulez une poche ?").',
      },
      {
        regional: 'gavé (Bordeaux)',
        standard: 'très / beaucoup / énormément',
        english: 'super / loads / really',
        register: 'colloquial',
        note: 'Youth and everyday intensifier in Bordeaux ("C’est gavé bien !").',
      },
      {
        regional: 'peuchère (Provence)',
        standard: 'le pauvre / la pauvre',
        english: 'poor thing / bless them',
        register: 'colloquial',
        note: 'From Occitan "pecaire", expressing tender sympathy or mild pity.',
      },
      {
        regional: 'un fada (Marseille)',
        standard: 'un fou / un excentrique',
        english: 'a crazy / eccentric person',
        register: 'colloquial',
        note: 'From Provençal "fadat" (touched by fairies); affectionate in Marseille.',
      },
      {
        regional: 'putain / con (as punctuation)',
        standard: 'oh là là / dis donc',
        english: 'wow / gosh / man (mild emphatic filler)',
        register: 'slang',
        note: 'In the Midi, "con" and "putain" often function like harmless commas or exclamation marks, though still informal.',
      },
    ],
    pronunciationAndGrammar: [
      {
        title: 'The audible final schwa (e caduc)',
        category: 'pronunciation',
        detail:
          'Where Parisian French drops final silent "-e" ("une petit’ tabl’"), southern speakers lightly pronounce it ("u-neu pe-ti-teu ta-bleu"), giving the accent its musical rhythm.',
        exampleFr: 'Une petite table à l’ombre.',
        exampleEn: 'A small table in the shade.',
      },
      {
        title: 'Nasal vowels with a consonantal resonance',
        category: 'pronunciation',
        detail:
          'In Marseille and Toulouse, nasal vowels like "an", "in", and "on" are less deeply nasalized and end with a light [ŋ] or [n] sound ("demain" -> "demaing").',
        exampleFr: 'Demain matin, on prend le train.',
        exampleEn: 'Tomorrow morning, we’re taking the train.',
      },
    ],
    culturalNotes: [
      {
        title: 'Pétanque, apéro, and "le quart d’heure toulousain"',
        detail:
          'Southern French social life revolves around outdoor plazas, pétanque, and long evening apéritifs. Arriving 15 minutes late ("le quart d’heure toulousain") is often expected.',
      },
      {
        title: 'Bilingual street signs',
        detail:
          'In Toulouse, Montpellier, and Nice, metro announcements and street plaques appear in both French and Occitan/Niçard (e.g., "Plaça del Capitòli").',
      },
    ],
    sampleSentences: [
      {
        regionalFr: 'Bonjour, je voudrais deux chocolatines dans une poche, s’il vous plaît.',
        standardFr: 'Bonjour, je voudrais deux pains au chocolat dans un sac, s’il vous plaît.',
        en: 'Hello, I’d like two chocolate pastries in a bag, please.',
        context: 'Morning bakery order in Toulouse',
      },
      {
        regionalFr: 'Peuchère, il fait gavé chaud aujourd’hui à Marseille !',
        standardFr: 'Oh là là, il fait vraiment très chaud aujourd’hui à Marseille !',
        en: 'Goodness, it’s super hot today in Marseille!',
        context: 'Chatting in the afternoon sun',
      },
    ],
    related: ['northern-france-alsace-brittany', 'switzerland', 'maghreb'],
  },
];
