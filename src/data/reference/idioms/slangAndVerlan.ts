import type { IdiomEntry } from './types';

export const SLANG_AND_VERLAN: readonly IdiomEntry[] = [
  // ── Everyday Slang (7) ───────────────────────────────────────────────────────
  {
    slug: 'kiffer',
    expression: 'Kiffer',
    register: 'slang',
    literal: 'To enjoy / be crazy about (informal verb)',
    meaning: 'To really love, dig, or enjoy something or someone',
    usageNote:
      'Conjugated like a regular -er verb (« je kiffe », « j’ai trop kiffé »). Used enthusiastically with friends, music, food, and films—avoid in formal essays or official interviews.',
    origin:
      'Borrowed into French urban slang from Maghrebi Arabic « kif » (pleasure, delight, calm enjoyment), which entered French via North African communities in the late 20th century. Today « kiffer » is universal across young Francophone speakers, along with the noun « un kiff » (a treat/pleasure).',
    dialogue: [
      {
        speaker: 'Mina',
        fr: 'Alors, ce festival de musique à Paris, c’était comment ?',
        en: 'So, how was that music festival in Paris?',
        pitch: 1.08,
      },
      {
        speaker: 'Bilal',
        fr: 'Franchement, j’ai trop kiffé ! L’ambiance était incroyable du début à la fin.',
        en: 'Honestly, I loved it so much! The atmosphere was incredible from start to finish.',
        pitch: 0.94,
      },
      {
        speaker: 'Mina',
        fr: 'La chance ! L’année prochaine, je viens avec toi.',
        en: 'Lucky you! Next year I’m coming with you.',
        pitch: 1.08,
      },
    ],
    related: ['trop-style', 'teuf', 'avoir-un-coup-de-foudre'],
    tags: ['slang', 'enthusiasm', 'music'],
  },
  {
    slug: 'galerer',
    expression: 'Galérer',
    register: 'slang',
    literal: 'To row in a galley ship',
    meaning: 'To struggle, have a hard time, or battle through something',
    usageNote:
      'Extremely common in everyday spoken French: « Je galère en maths » (I’m struggling in maths) or « On a galéré pour trouver le chemin » (We had a nightmare finding the way). Also used as a noun: « Quelle galère ! ».',
    origin:
      'Derived from « les galères »—the gruelling oared prison ships of the 16th–18th centuries where convicts rowed under harsh conditions. By the late 20th century, young French speakers turned the noun into the verb « galérer » to describe any frustrating everyday struggle.',
    dialogue: [
      {
        speaker: 'Élodie',
        fr: 'Tu as fini ton devoir de physique ?',
        en: 'Did you finish your physics homework?',
        pitch: 1.08,
      },
      {
        speaker: 'Karim',
        fr: 'Pas encore… je galère sur le dernier exercice depuis une heure !',
        en: 'Not yet… I’ve been struggling with the last exercise for an hour!',
        pitch: 0.94,
      },
      {
        speaker: 'Élodie',
        fr: 'Montre-moi ça, on va regarder ensemble.',
        en: 'Show me, we’ll look at it together.',
        pitch: 1.08,
      },
    ],
    related: ['bosser', 'avoir-du-pain-sur-la-planche', 'relou'],
    tags: ['slang', 'school', 'struggle'],
  },
  {
    slug: 'avoir-la-flemme',
    expression: 'Avoir la flemme',
    register: 'slang',
    literal: 'To have the phlegm',
    meaning: 'To feel lazy, unmotivated, or simply can’t be bothered',
    usageNote:
      'Followed by « de » + infinitive: « J’ai la flemme de cuisiner ce soir » (I can’t be bothered to cook tonight). Widely used and polite enough among peers and family, though informal.',
    origin:
      'Comes from the ancient medical theory of the four humours: too much « flegme » (phlegm) was thought to make a person slow, sluggish, and indifferent. Italian and French slang turned it into « la flemme »—that heavy Sunday-afternoon feeling of zero motivation.',
    dialogue: [
      {
        speaker: 'Samira',
        fr: 'Tu viens au supermarché avec moi ? Il nous faut du lait.',
        en: 'Are you coming to the supermarket with me? We need milk.',
        pitch: 1.08,
      },
      {
        speaker: 'Léo',
        fr: 'Ouh là, j’ai trop la flemme de sortir sous la pluie…',
        en: 'Ooh, I really can’t be bothered to go out in the rain…',
        pitch: 0.94,
      },
      {
        speaker: 'Samira',
        fr: 'Allez, lève-toi ! Je t’offre un croissant en passant devant la boulangerie.',
        en: 'Come on, get up! I’ll buy you a croissant on the way past the bakery.',
        pitch: 1.08,
      },
    ],
    related: ['faire-la-grasse-matinee', 'avoir-le-cafard', 'bosser'],
    tags: ['slang', 'daily-life', 'mood'],
  },
  {
    slug: 'bosser',
    expression: 'Bosser',
    register: 'slang',
    literal: 'To work hard (colloquial verb)',
    meaning: 'To work or study hard (colloquial equivalent of « travailler »)',
    usageNote:
      'Regular -er verb: « Je bosse tout le week-end » (I’m working/studying all weekend). Used casually by students and office workers alike; the noun « le boulot » often pairs with it.',
    origin:
      'In the 19th century, « travailler dur » made workers hunch their backs—creating « une bosse » (a hump), or « rouler sa bosse » across trade workshops. Printers and factory workers coined « bosser » for grinding away at a task.',
    dialogue: [
      {
        speaker: 'Arthur',
        fr: 'Tu veux qu’on aille au cinéma ce soir ?',
        en: 'Do you want to go to the cinema tonight?',
        pitch: 0.94,
      },
      {
        speaker: 'Jade',
        fr: 'Impossible, je dois bosser mon exposé d’histoire pour demain matin.',
        en: 'Impossible, I have to work on my history presentation for tomorrow morning.',
        pitch: 1.08,
      },
      {
        speaker: 'Arthur',
        fr: 'Bon courage ! On se rattrape samedi alors.',
        en: 'Good luck! We’ll catch up on Saturday then.',
        pitch: 0.94,
      },
    ],
    related: ['avoir-du-pain-sur-la-planche', 'galerer', 'avoir-la-flemme'],
    tags: ['slang', 'work', 'school'],
  },
  {
    slug: 'bouffer',
    expression: 'Bouffer',
    register: 'slang',
    literal: 'To puff out one’s cheeks while chewing',
    meaning: 'To eat / grub / chow down (informal for « manger »)',
    usageNote:
      'Very common among friends (« On va bouffer un truc ? ») and paired with the noun « la bouffe » (food/grub, e.g. « la malbouffe » for junk food). Never use it in formal restaurants or speaking exams unless quoting casual speech.',
    origin:
      'Originally an onomatopoeic verb « bouffer » meant to puff or swell up (like puff pastry—« pâte feuilletée »—or cheeks stuffed full of food). By the 19th century, stuffing your cheeks shifted naturally into everyday slang for eating heartily.',
    dialogue: [
      {
        speaker: 'Hugo',
        fr: 'J’ai une faim de loup ! On va bouffer quoi après les cours ?',
        en: 'I’m starving! What are we going to grab to eat after class?',
        pitch: 0.94,
      },
      {
        speaker: 'Maëlle',
        fr: 'Il y a une nouvelle crêperie juste au coin de la rue, on teste ?',
        en: 'There’s a new crêperie right on the corner—shall we try it?',
        pitch: 1.08,
      },
      {
        speaker: 'Hugo',
        fr: 'Carrément, j’arrive tout de suite !',
        en: 'Totally, I’m coming right now!',
        pitch: 0.94,
      },
    ],
    related: ['kiffer', 'raconter-des-salades', 'teuf'],
    tags: ['slang', 'food', 'friends'],
  },
  {
    slug: 'se-prendre-la-tete',
    expression: 'Se prendre la tête',
    register: 'slang',
    literal: 'To grab one’s own head',
    meaning: 'To stress out, overthink, or argue with someone',
    usageNote:
      'Reflexive verb! Can mean stressing alone (« Arrête de te prendre la tête pour cet examen ») or bickering with someone (« Ils se sont pris la tête hier »). Also gives the adjective « prise de tête » (a headache/hassle).',
    origin:
      'Derived from the physical gesture of clutching your temples in frustration or deep worry. Late 20th-century colloquial French turned that image into an all-purpose phrase for overcomplicating things or clashing over details.',
    dialogue: [
      {
        speaker: 'Noé',
        fr: 'Je n’arrive pas à choisir ma tenue pour la soirée, j’hésite depuis trente minutes.',
        en: 'I can’t pick my outfit for the party, I’ve been hesitating for thirty minutes.',
        pitch: 0.94,
      },
      {
        speaker: 'Romane',
        fr: 'Franchement, ne te prends pas la tête ! Mets ta veste bleue, elle te va super bien.',
        en: 'Honestly, don’t stress over it! Wear your blue jacket, it looks great on you.',
        pitch: 1.08,
      },
      {
        speaker: 'Noé',
        fr: 'Tu as raison, merci. On y va !',
        en: 'You’re right, thanks. Let’s go!',
        pitch: 0.94,
      },
    ],
    related: ['relou', 'venere', 'couper-la-poire-en-deux'],
    tags: ['slang', 'emotions', 'conflict'],
  },
  {
    slug: 'trop-style',
    expression: 'Trop stylé',
    register: 'slang',
    literal: 'Too styled',
    meaning: 'Super cool, awesome, or stylish',
    usageNote:
      'Agrees in gender and number when used as an adjective (« Cette veste est trop stylée », « Tes baskets sont trop stylées »). Expresses admiration for clothes, gadgets, ideas, or places.',
    origin:
      'In modern French youth slang, « stylé » expanded beyond fashion (“having style”) to become a general stamp of approval meaning “cool” or “impressive.” Adding « trop »—which literally means “too much”—serves as an intensifier meaning “really / super,” much like English “so.”',
    dialogue: [
      {
        speaker: 'Lou',
        fr: 'Regarde les photos de mon voyage au Québec !',
        en: 'Look at the photos from my trip to Québec!',
        pitch: 1.08,
      },
      {
        speaker: 'Evan',
        fr: 'Waouh, le château Frontenac sous la neige, c’est trop stylé !',
        en: 'Whoa, the Château Frontenac in the snow—that’s so cool!',
        pitch: 0.94,
      },
      {
        speaker: 'Lou',
        fr: 'C’était magique, j’ai adoré la ville de Québec.',
        en: 'It was magical, I loved Québec City.',
        pitch: 1.08,
      },
    ],
    related: ['kiffer', 'ouf', 'avoir-la-peche'],
    tags: ['slang', 'compliments', 'youth'],
  },

  // ── Verlan (7) ───────────────────────────────────────────────────────────────
  {
    slug: 'ouf',
    expression: 'Ouf',
    register: 'verlan',
    verlanSource: 'fou',
    literal: 'Syllable-flipped « fou » (crazy)',
    meaning: 'Crazy, wild, incredible, or unbelievable (« un truc de ouf »)',
    usageNote:
      'One of the oldest and most mainstream verlan words in French. Often heard in the set phrase « c’est un truc de ouf ! » (that’s insane!) or « un monde de ouf » (a crazy crowd). Note there is no liaison in « de ouf ».',
    origin:
      'Verlan itself comes from inverting « l’envers » (backwards → ver-l’en). « Fou » (one syllable) was flipped phonetically from /fu/ to /uf/, spelled « ouf ». It became so widespread from the 1980s onward that it now appears in major French dictionaries.',
    dialogue: [
      {
        speaker: 'Tarek',
        fr: 'Tu as vu le dernier but à la quatre-vingt-dixième minute ?',
        en: 'Did you see that last goal in the ninetieth minute?',
        pitch: 0.94,
      },
      {
        speaker: 'Sofia',
        fr: 'Oui, c’était un truc de ouf ! Tout le stade a sauté de joie.',
        en: 'Yes, it was unbelievable! The whole stadium jumped for joy.',
        pitch: 1.08,
      },
      {
        speaker: 'Tarek',
        fr: 'Clairement le meilleur match de l’année !',
        en: 'Easily the best match of the year!',
        pitch: 0.94,
      },
    ],
    related: ['teuf', 'chelou', 'trop-style'],
    tags: ['verlan', 'reactions', 'everyday'],
  },
  {
    slug: 'relou',
    expression: 'Relou',
    register: 'verlan',
    verlanSource: 'lourd',
    literal: 'Syllable-flipped « lourd » (heavy)',
    meaning: 'Annoying, tedious, awkward, or a total drag',
    usageNote:
      'Invariable in everyday speech (« une situation relou », « des gens relous »). Can describe anything from a slow bus (« c’est relou d’attendre ») to someone being pushy or irritating.',
    origin:
      'In colloquial French, « lourd » (heavy) means tedious, clumsy, or annoying. Verlan adds a neutral vowel to single-syllable words (« lourd » → « lou-reu ») and flips the syllables to produce « relou ». It has been standard Parisian and youth slang since the 1990s.',
    dialogue: [
      {
        speaker: 'Gabriel',
        fr: 'Le métro est encore bloqué à cause d’un incident technique.',
        en: 'The metro is stuck again because of a technical issue.',
        pitch: 0.94,
      },
      {
        speaker: 'Anaïs',
        fr: 'Oh non, c’est vraiment relou ! On va arriver en retard au cinéma.',
        en: 'Oh no, that’s really annoying! We’re going to get to the cinema late.',
        pitch: 1.08,
      },
      {
        speaker: 'Gabriel',
        fr: 'Viens, on prend les vélos en libre-service, ce sera plus rapide.',
        en: 'Come on, let’s grab the bike-share bikes, it’ll be faster.',
        pitch: 0.94,
      },
    ],
    related: ['chelou', 'venere', 'poser-un-lapin'],
    tags: ['verlan', 'annoyance', 'everyday'],
  },
  {
    slug: 'chelou',
    expression: 'Chelou',
    register: 'verlan',
    verlanSource: 'louche',
    literal: 'Syllable-flipped « louche » (shady / suspicious)',
    meaning: 'Weird, sketchy, fishy, or suspicious',
    usageNote:
      'Usually invariable or takes -e/-s informally (« une histoire chelou »). Useful for reacting to strange noises, odd behaviour, or a suspicious email.',
    origin:
      'From « louche » (dodgy, shady—originally meaning cross-eyed in Old French). Expanding the single syllable to « lou-cheu » and flipping it gave « chelou » in the 1990s suburbs of Paris before spreading across the entire French-speaking world.',
    dialogue: [
      {
        speaker: 'Océane',
        fr: 'J’ai reçu un SMS qui me dit que j’ai gagné un téléphone gratuit.',
        en: 'I got a text telling me I won a free phone.',
        pitch: 1.08,
      },
      {
        speaker: 'Mathis',
        fr: 'Ne clique surtout pas sur le lien, c’est super chelou ! C’est sûrement une arnaque.',
        en: 'Whatever you do, don’t click the link—it’s super sketchy! It’s definitely a scam.',
        pitch: 0.94,
      },
      {
        speaker: 'Océane',
        fr: 'Tu as raison, je supprime le message tout de suite.',
        en: 'You’re right, I’m deleting the message right away.',
        pitch: 1.08,
      },
    ],
    related: ['relou', 'ouf', 'mettre-les-pieds-dans-le-plat'],
    tags: ['verlan', 'description', 'everyday'],
  },
  {
    slug: 'meuf',
    expression: 'Meuf',
    register: 'verlan',
    verlanSource: 'femme',
    literal: 'Syllable-flipped « femme » (woman)',
    meaning: 'Girl, woman, or girlfriend (casual/slang)',
    usageNote:
      'Extremely frequent in informal spoken French—from « cette meuf est sympa » (that girl is nice) to « ma meuf » (my girlfriend). Keep in mind it is strictly casual; use « une femme » or « une fille » in formal settings.',
    origin:
      'Taking the spoken word « femme » (/fam/), adding a schwa (« fa-meu »), flipping it (« meu-fa »), and dropping the final vowel produced « meuf » in the late 1970s. Interestingly, « meuf » was even re-verlanised by some speakers as « feumeu »—known as double verlan!',
    dialogue: [
      {
        speaker: 'Kenza',
        fr: 'Tu connais la nouvelle élève dans notre classe d’espagnol ?',
        en: 'Do you know the new student in our Spanish class?',
        pitch: 1.08,
      },
      {
        speaker: 'Bastien',
        fr: 'Oui, c’est une meuf super sympa qui vient de Toulouse !',
        en: 'Yes, she’s a super nice girl who comes from Toulouse!',
        pitch: 0.94,
      },
      {
        speaker: 'Kenza',
        fr: 'Génial, je vais lui proposer de déjeuner avec nous à la cantine.',
        en: 'Awesome, I’ll invite her to have lunch with us in the canteen.',
        pitch: 1.08,
      },
    ],
    related: ['teuf', 'ouf', 'kiffer'],
    tags: ['verlan', 'people', 'slang'],
  },
  {
    slug: 'teuf',
    expression: 'Teuf',
    register: 'verlan',
    verlanSource: 'fête',
    literal: 'Syllable-flipped « fête » (party)',
    meaning: 'Party or big night out (« faire la teuf »)',
    usageNote:
      'Typically used in « faire la teuf » (to party) or « une grosse teuf » (a big party). Even spawned the word « teufeur / teufeuse » for a frequent partygoer.',
    origin:
      'From « fête » (/fɛt/), expanded to « fê-teu » and reversed into « teu-feu », then clipped to « teuf ». Entered mainstream French youth vocabulary in the 1990s alongside the electronic music and rave scene.',
    dialogue: [
      {
        speaker: 'Chloé',
        fr: 'Tu fais quoi samedi soir pour ton anniversaire ?',
        en: 'What are you doing Saturday night for your birthday?',
        pitch: 1.08,
      },
      {
        speaker: 'Jules',
        fr: 'On organise une petite teuf chez moi avec de la musique et des pizzas !',
        en: 'We’re throwing a little party at my place with music and pizzas!',
        pitch: 0.94,
      },
      {
        speaker: 'Chloé',
        fr: 'Trop bien, j’apporte le gâteau !',
        en: 'Awesome, I’ll bring the cake!',
        pitch: 1.08,
      },
    ],
    related: ['ouf', 'kiffer', 'faire-la-grasse-matinee'],
    tags: ['verlan', 'social', 'party'],
  },
  {
    slug: 'venere',
    expression: 'Vénère',
    register: 'verlan',
    verlanSource: 'énervé',
    literal: 'Syllable-flipped « énervé » (annoyed / angry)',
    meaning: 'Furious, ticked off, or really mad',
    usageNote:
      'Invariable adjective: « Il était super vénère » or « Je suis vénère contre lui ». Strong colloquial emotion—more intense than « agacé », roughly like “pissed off” or “fuming” without being vulgar.',
    origin:
      'Derived from the three-syllable adjective « é-ner-vé ». Reversing the chunks (« vé-ner-é ») and clipping the trailing vowel produced « vénère ». Notice how its spelling borrows the grave accent pattern of words like « sévère ».',
    dialogue: [
      {
        speaker: 'Dylan',
        fr: 'Pourquoi Raphaël a claqué la porte en sortant ?',
        en: 'Why did Raphaël slam the door on his way out?',
        pitch: 0.94,
      },
      {
        speaker: 'Nora',
        fr: 'Il est super vénère parce que son ordinateur a planté avant qu’il sauvegarde son travail.',
        en: 'He’s super mad because his computer crashed before he saved his work.',
        pitch: 1.08,
      },
      {
        speaker: 'Dylan',
        fr: 'Aïe, je comprends… j’espère qu’il a une sauvegarde automatique.',
        en: 'Ouch, I get it… I hope he has an autosave.',
        pitch: 0.94,
      },
    ],
    related: ['relou', 'se-prendre-la-tete', 'avoir-le-cafard'],
    tags: ['verlan', 'emotions', 'anger'],
  },
  {
    slug: 'stromae',
    expression: 'Stromae',
    register: 'verlan',
    verlanSource: 'maestro',
    literal: 'Syllable-flipped « maestro » (master musician)',
    meaning: 'Famous Francophone verlan stage name meaning “maestro” (plus how multi-syllable verlan works)',
    usageNote:
      'Pronounced /stʁɔmaj/ (strow-my). Beyond naming the Belgian-Rwandan artist behind « Alors on danse » and « Papaoutai », it is the best-known real-world example of two-syllable verlan inversion alongside « zarbi » (bizarre) and « chanmé » (méchant = awesome).',
    origin:
      'Belgian musician Paul Van Haver chose « Stromae » by flipping the two syllables of the Italian musical title « maes-tro » into « stro-mae ». It shows that verlan isn’t limited to Paris suburbs—it shapes pop culture across Belgium, France, and the wider Francophone world.',
    dialogue: [
      {
        speaker: 'Yasmine',
        fr: 'Tu savais que le nom de scène « Stromae » vient du verlan ?',
        en: 'Did you know the stage name “Stromae” comes from verlan?',
        pitch: 1.08,
      },
      {
        speaker: 'Victor',
        fr: 'Ah bon ? De quel mot ?',
        en: 'Really? From which word?',
        pitch: 0.94,
      },
      {
        speaker: 'Yasmine',
        fr: 'De « maestro » ! On inverse les syllabes « maes-tro » et ça donne « stro-mae » — génial, non ?',
        en: 'From “maestro”! You flip the syllables “maes-tro” and it becomes “stro-mae”—clever, right?',
        pitch: 1.08,
      },
    ],
    related: ['ouf', 'teuf', 'kiffer'],
    tags: ['verlan', 'music', 'culture'],
  },
];
