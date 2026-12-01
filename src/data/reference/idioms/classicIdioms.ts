import type { IdiomEntry } from './types';

export const CLASSIC_IDIOMS: readonly IdiomEntry[] = [
  {
    slug: 'avoir-le-cafard',
    expression: 'Avoir le cafard',
    register: 'idiom',
    literal: 'To have the cockroach',
    meaning: 'To feel down, blue, or melancholic',
    usageNote:
      'Used in informal and neutral conversation when you feel low or homesick without necessarily being clinically depressed. Pairs naturally with reasons introduced by « depuis que » or « quand il pleut ».',
    origin:
      'Charles Baudelaire popularised the word « cafard » to mean dark, creeping thoughts in his 1857 collection Les Fleurs du mal. Just as a cockroach hides in dark corners and is hard to chase away, melancholy lingers in the back of the mind.',
    dialogue: [
      {
        speaker: 'Camille',
        fr: 'Tu n’as pas dit un mot depuis ce matin. Ça ne va pas ?',
        en: 'You haven’t said a word since this morning. Is something wrong?',
        pitch: 1.08,
      },
      {
        speaker: 'Lucas',
        fr: 'Bof, j’ai un peu le cafard aujourd’hui. Il pleut depuis trois jours et mes amis sont tous partis en vacances.',
        en: 'Meh, I’m feeling a bit down today. It’s been raining for three days and all my friends went on holiday.',
        pitch: 0.94,
      },
      {
        speaker: 'Camille',
        fr: 'Allez, viens prendre un chocolat chaud avec moi, ça va te changer les idées !',
        en: 'Come on, come grab a hot chocolate with me, it’ll take your mind off things!',
        pitch: 1.08,
      },
    ],
    related: ['avoir-la-peche', 'etre-dans-la-lune', 'avoir-la-flemme'],
    tags: ['emotions', 'everyday', 'classic'],
  },
  {
    slug: 'couter-les-yeux-de-la-tete',
    expression: 'Coûter les yeux de la tête',
    register: 'idiom',
    literal: 'To cost the eyes from your head',
    meaning: 'To cost an arm and a leg (extremely expensive)',
    usageNote:
      'Very common in everyday French when reacting to high prices for rent, concert tickets, or repairs. Always conjugate « coûter » to match the item: « Ça coûte… » or « Ces billets m’ont coûté les yeux de la tête ».',
    origin:
      'Because eyesight is considered one of the most precious things a person possesses, 19th-century French speakers began comparing steep prices to surrendering their own eyes. A parallel older expression, « coûter la peau des fesses », is much earthier—stick to « les yeux de la tête » in polite company.',
    dialogue: [
      {
        speaker: 'Nadia',
        fr: 'Alors, tu as réservé tes billets de train pour Nice ?',
        en: 'So, did you book your train tickets to Nice?',
        pitch: 1.08,
      },
      {
        speaker: 'Théo',
        fr: 'Oui, mais franchement, ça m’a coûté les yeux de la tête ! Plus de deux cents euros l’aller-retour.',
        en: 'Yes, but honestly, it cost me an arm and a leg! Over two hundred euros round trip.',
        pitch: 0.94,
      },
      {
        speaker: 'Nadia',
        fr: 'Aïe, la prochaine fois il faudra réserver trois mois à l’avance.',
        en: 'Ouch, next time you’ll have to book three months in advance.',
        pitch: 1.08,
      },
    ],
    related: ['couper-la-poire-en-deux', 'galerer', 'ouf'],
    tags: ['money', 'shopping', 'classic'],
  },
  {
    slug: 'poser-un-lapin',
    expression: 'Poser un lapin',
    register: 'idiom',
    literal: 'To put down a rabbit',
    meaning: 'To stand someone up (fail to show up for a planned meeting)',
    usageNote:
      'Requires an indirect object pronoun for the person left waiting: « Il m’a posé un lapin » (He stood me up). Works for both romantic dates and ordinary meetups with friends.',
    origin:
      'In the 19th century, « un lapin » was slang for a customer who slipped away without paying—much like a rabbit darting into a burrow—or a refusal to pay a promised fee. By the 1880s, Parisian students shifted the sense to anyone who failed to appear at an agreed rendezvous, leaving the other person waiting with nothing.',
    dialogue: [
      {
        speaker: 'Léa',
        fr: 'Tu es déjà rentrée ? Je croyais que tu déjeunais avec Hugo à midi.',
        en: 'You’re back already? I thought you were having lunch with Hugo at noon.',
        pitch: 1.08,
      },
      {
        speaker: 'Inès',
        fr: 'Ne m’en parle pas ! J’ai attendu quarante minutes devant le café et il m’a posé un lapin.',
        en: 'Don’t even mention it! I waited forty minutes outside the café and he stood me up.',
        pitch: 1.0,
      },
      {
        speaker: 'Léa',
        fr: 'Sérieux ? Il ne t’a même pas envoyé de message ? C’est vraiment relou.',
        en: 'Seriously? He didn’t even text you? That’s really annoying.',
        pitch: 1.08,
      },
    ],
    related: ['relou', 'se-prendre-la-tete', 'mettre-les-pieds-dans-le-plat'],
    tags: ['social', 'relationships', 'classic'],
  },
  {
    slug: 'tomber-dans-les-pommes',
    expression: 'Tomber dans les pommes',
    register: 'idiom',
    literal: 'To fall into the apples',
    meaning: 'To faint or pass out',
    usageNote:
      'Neutral to informal, used in everyday storytelling whenever someone faints from heat, shock, or exhaustion. You can also say « être dans les pommes » to describe someone who is currently unconscious or groggy.',
    origin:
      'Most linguists trace this phrase to « tomber dans les pâmes »—from the old French verb « pâmer » (to swoon or faint)—which sounded almost identical to « pommes » in everyday speech. Another theory links it to George Sand’s letters using « être dans les pommes cuites » to describe utter exhaustion.',
    dialogue: [
      {
        speaker: 'Marc',
        fr: 'Tu te souviens de la chaleur pendant le concert d’hier soir ?',
        en: 'Do you remember how hot it was during last night’s concert?',
        pitch: 0.94,
      },
      {
        speaker: 'Zoé',
        fr: 'Oui ! Il faisait tellement chaud dans la salle que mon frère a failli tomber dans les pommes.',
        en: 'Yes! It was so hot in the venue that my brother almost fainted.',
        pitch: 1.08,
      },
      {
        speaker: 'Marc',
        fr: 'Heureusement qu’on lui a vite apporté de l’eau fraîche.',
        en: 'Good thing someone quickly brought him cold water.',
        pitch: 0.94,
      },
    ],
    related: ['avoir-la-peche', 'avoir-un-coup-de-foudre', 'faire-la-grasse-matinee'],
    tags: ['health', 'storytelling', 'classic'],
  },
  {
    slug: 'avoir-un-coup-de-foudre',
    expression: 'Avoir un coup de foudre',
    register: 'idiom',
    literal: 'To have a strike of lightning',
    meaning: 'To experience love at first sight (or instant fascination)',
    usageNote:
      'Often followed by « pour quelqu’un » or « pour quelque chose »: you can have a « coup de foudre » for a person, a city, or even a house. Frequently used in the passé composé (« J’ai eu un coup de foudre »).',
    origin:
      'Before its romantic sense took over in the 18th century, « un coup de foudre » literally described an unexpected disaster hitting like a bolt from a clear sky. French writers adapted the metaphor to capture the sudden, electric shock of falling instantly in love.',
    dialogue: [
      {
        speaker: 'Sophie',
        fr: 'Comment s’est passée ta première visite à Lyon ?',
        en: 'How did your first visit to Lyon go?',
        pitch: 1.08,
      },
      {
        speaker: 'Paul',
        fr: 'Incroyable ! Dès que je suis arrivé dans le Vieux-Lyon, j’ai eu un vrai coup de foudre pour la ville.',
        en: 'Incredible! As soon as I arrived in Old Lyon, I fell in love with the city at first sight.',
        pitch: 0.94,
      },
      {
        speaker: 'Sophie',
        fr: 'Je te comprends, ses ruelles et ses petits cafés sont magnifiques.',
        en: 'I get you, its narrow streets and little cafés are gorgeous.',
        pitch: 1.08,
      },
    ],
    related: ['kiffer', 'tomber-dans-les-pommes', 'poser-un-lapin'],
    tags: ['emotions', 'romance', 'classic'],
  },
  {
    slug: 'donner-sa-langue-au-chat',
    expression: 'Donner sa langue au chat',
    register: 'idiom',
    literal: 'To give one’s tongue to the cat',
    meaning: 'To give up guessing (a riddle, quiz question, or mystery)',
    usageNote:
      'Say « Je donne ma langue au chat » when a friend asks you a trivia question or riddle and you want them to reveal the answer. Very natural across all ages and polite registers.',
    origin:
      'In the 19th century, people originally said « jeter sa langue aux chiens » (to throw one’s tongue to the dogs)—meaning to abandon something worthless. Writer George Sand helped popularise the gentler version « au chat », playing on the idea that a silent cat keeps secrets well.',
    dialogue: [
      {
        speaker: 'Antoine',
        fr: 'Devine quel fleuve traverse à la fois la Suisse et la France avant d’arriver à Lyon !',
        en: 'Guess which river flows through both Switzerland and France before reaching Lyon!',
        pitch: 0.94,
      },
      {
        speaker: 'Chloé',
        fr: 'Hmm… la Loire ? Non, attends… je ne sais pas, je donne ma langue au chat !',
        en: 'Hmm… the Loire? No, wait… I don’t know, I give up!',
        pitch: 1.08,
      },
      {
        speaker: 'Antoine',
        fr: 'C’est le Rhône ! Il prend sa source dans les Alpes suisses.',
        en: 'It’s the Rhône! It rises in the Swiss Alps.',
        pitch: 0.94,
      },
    ],
    related: ['appeler-un-chat-un-chat', 'etre-dans-la-lune', 'raconter-des-salades'],
    tags: ['conversation', 'animals', 'classic'],
  },
  {
    slug: 'faire-la-grasse-matinee',
    expression: 'Faire la grasse matinée',
    register: 'idiom',
    literal: 'To do the fat morning',
    meaning: 'To sleep in late on a weekend or holiday',
    usageNote:
      'Standard, everyday French—perfect for IGCSE and DELF speaking exams when talking about weekends! You can shorten it informally to « faire une grasse mat’ » among friends.',
    origin:
      'In 17th-century French, the adjective « gras » could mean rich, abundant, or indulgent—not only greasy. Sleeping long past sunrise felt like treating yourself to a lush, unhurried morning, hence « une grasse matinée ».',
    dialogue: [
      {
        speaker: 'Emma',
        fr: 'Qu’est-ce que tu fais de beau ce dimanche ?',
        en: 'What are you up to this Sunday?',
        pitch: 1.08,
      },
      {
        speaker: 'Nathan',
        fr: 'Rien avant midi ! Après cette semaine d’examens, je compte bien faire la grasse matinée.',
        en: 'Nothing before noon! After this week of exams, I definitely plan to sleep in.',
        pitch: 0.94,
      },
      {
        speaker: 'Emma',
        fr: 'Tu as bien raison, repose-toi bien !',
        en: 'You’re totally right, get some good rest!',
        pitch: 1.08,
      },
    ],
    related: ['avoir-la-flemme', 'avoir-la-peche', 'teuf'],
    tags: ['daily-life', 'weekend', 'classic'],
  },
  {
    slug: 'etre-dans-la-lune',
    expression: 'Être dans la lune',
    register: 'idiom',
    literal: 'To be in the moon',
    meaning: 'To daydream, zone out, or have one’s head in the clouds',
    usageNote:
      'Used affectionately or mildly teasingly when someone isn’t paying attention or forgets what they were doing. Often paired with « Tu es encore dans la lune ! ».',
    origin:
      'Long before astronauts set foot there, European folklore associated the Moon with dreamers, poets, and wandering thoughts (compare the English word « lunatic » from Latin luna). In 17th-century French, « être dans la lune » meant letting your mind drift far away from Earth.',
    dialogue: [
      {
        speaker: 'Professeur',
        fr: 'Julien, tu peux lire le deuxième paragraphe, s’il te plaît ?',
        en: 'Julien, can you read the second paragraph, please?',
        pitch: 0.92,
      },
      {
        speaker: 'Julien',
        fr: 'Euh… pardon Madame, quelle page ? Désolé, j’étais complètement dans la lune.',
        en: 'Uh… sorry Miss, which page? Sorry, my head was totally in the clouds.',
        pitch: 1.02,
      },
      {
        speaker: 'Professeur',
        fr: 'Page quarante-deux, Julien. Reviens sur Terre avec nous !',
        en: 'Page forty-two, Julien. Come back down to Earth with us!',
        pitch: 0.92,
      },
    ],
    related: ['avoir-le-cafard', 'donner-sa-langue-au-chat', 'chelou'],
    tags: ['school', 'personality', 'classic'],
  },
  {
    slug: 'avoir-la-peche',
    expression: 'Avoir la pêche',
    register: 'idiom',
    literal: 'To have the peach',
    meaning: 'To feel full of energy, great, and upbeat',
    usageNote:
      'Positive, friendly, and upbeat—great as an answer to « Ça va ? ». Similar food-themed variants exist in French: « avoir la banane » (to grin/be happy) and « avoir la frite » (to feel energetic).',
    origin:
      'Why a peach? Two stories compete: in 1960s slang, « la pêche » meant a punch or burst of force—so having « la pêche » meant having punchy energy. Others link it to traditional Chinese symbolism adopted in Europe, where the peach represents vitality and longevity.',
    dialogue: [
      {
        speaker: 'Manon',
        fr: 'Salut Sam ! Tu as l’air super réveillé pour un lundi matin !',
        en: 'Hey Sam! You look super awake for a Monday morning!',
        pitch: 1.08,
      },
      {
        speaker: 'Sam',
        fr: 'Ouais, j’ai vraiment la pêche aujourd’hui ! J’ai couru vingt minutes avant de venir en cours.',
        en: 'Yeah, I’m really full of energy today! I went for a twenty-minute run before coming to class.',
        pitch: 0.94,
      },
      {
        speaker: 'Manon',
        fr: 'Tu me donnes du courage, je vais prendre un café et m’y mettre aussi.',
        en: 'You’re inspiring me, I’m going to grab a coffee and get going too.',
        pitch: 1.08,
      },
    ],
    related: ['avoir-le-cafard', 'faire-la-grasse-matinee', 'trop-style'],
    tags: ['emotions', 'food', 'classic'],
  },
  {
    slug: 'couper-la-poire-en-deux',
    expression: 'Couper la poire en deux',
    register: 'idiom',
    literal: 'To cut the pear in two',
    meaning: 'To split the difference or reach a fair compromise',
    usageNote:
      'Used in negotiations over prices, meeting times, or chores when two sides meet halfway: « On coupe la poire en deux : rendez-vous à 19 h 30 ? ».',
    origin:
      'In medieval and Renaissance marketplaces, dividing a ripe fruit cleanly down the middle was the classic gesture of fair sharing between two people. By the 17th century, « couper la poire en deux » had become the standard idiom for settling a disagreement halfway.',
    dialogue: [
      {
        speaker: 'Claire',
        fr: 'Moi, je voudrais partir à huit heures, mais toi tu préfères dix heures.',
        en: 'I’d like to leave at eight, whereas you prefer ten.',
        pitch: 1.08,
      },
      {
        speaker: 'Thomas',
        fr: 'Écoute, on coupe la poire en deux : on part à neuf heures pile.',
        en: 'Look, let’s split the difference: we leave at nine sharp.',
        pitch: 0.94,
      },
      {
        speaker: 'Claire',
        fr: 'Parfait, marché conclu !',
        en: 'Perfect, deal!',
        pitch: 1.08,
      },
    ],
    related: ['couter-les-yeux-de-la-tete', 'appeler-un-chat-un-chat', 'se-prendre-la-tete'],
    tags: ['negotiation', 'food', 'classic'],
  },
  {
    slug: 'appeler-un-chat-un-chat',
    expression: 'Appeler un chat un chat',
    register: 'idiom',
    literal: 'To call a cat a cat',
    meaning: 'To call a spade a spade (speak plainly and bluntly)',
    usageNote:
      'Standard French used when you want to stop sugar-coating a situation: « Il faut appeler un chat un chat : ce projet est mal organisé. ».',
    origin:
      'Classical Greek already had a proverb meaning “to call a fig a fig and a trough a trough.” In 1666, French poet Nicolas Boileau famously wrote in his Satires: « J’appelle un chat un chat, et Rolet un fripon »—cementing the feline version in French forever.',
    dialogue: [
      {
        speaker: 'Olivier',
        fr: 'Tu penses que notre présentation était un peu… originale ?',
        en: 'Do you think our presentation was a bit… original?',
        pitch: 0.94,
      },
      {
        speaker: 'Sarah',
        fr: 'Soyons honnêtes, il faut appeler un chat un chat : on n’était pas assez préparés.',
        en: 'Let’s be honest, let’s call a spade a spade: we weren’t prepared enough.',
        pitch: 1.08,
      },
      {
        speaker: 'Olivier',
        fr: 'Tu as raison. Allez, on répète encore deux fois avant vendredi.',
        en: 'You’re right. Come on, let’s rehearse twice more before Friday.',
        pitch: 0.94,
      },
    ],
    related: ['donner-sa-langue-au-chat', 'mettre-les-pieds-dans-le-plat', 'raconter-des-salades'],
    tags: ['communication', 'animals', 'classic'],
  },
  {
    slug: 'avoir-du-pain-sur-la-planche',
    expression: 'Avoir du pain sur la planche',
    register: 'idiom',
    literal: 'To have bread on the board',
    meaning: 'To have a lot of work cut out for you',
    usageNote:
      'Used when facing a long to-do list, revision schedule, or big project: « On a du pain sur la planche avant les examens ! ». Neutral register—safe in essays and formal talks.',
    origin:
      'Curiously, the meaning flipped over time! Originally, in the 19th century, having bread stacked on the wooden board meant having enough provisions saved up for the future. Later speakers focused on how much effort it takes to eat or finish a huge pile on your plate, turning it into “plenty of work ahead.”',
    dialogue: [
      {
        speaker: 'Amélie',
        fr: 'Tu as vu toute la liste de grammaire à réviser pour le contrôle ?',
        en: 'Did you see the whole grammar list to revise for the test?',
        pitch: 1.08,
      },
      {
        speaker: 'Romain',
        fr: 'Oui, on a vraiment du pain sur la planche cette semaine !',
        en: 'Yes, we really have our work cut out for us this week!',
        pitch: 0.94,
      },
      {
        speaker: 'Amélie',
        fr: 'On commence par les verbes irréguliers ce soir ?',
        en: 'Shall we start with the irregular verbs tonight?',
        pitch: 1.08,
      },
    ],
    related: ['bosser', 'galerer', 'avoir-la-flemme'],
    tags: ['work', 'school', 'classic'],
  },
  {
    slug: 'mettre-les-pieds-dans-le-plat',
    expression: 'Mettre les pieds dans le plat',
    register: 'idiom',
    literal: 'To put one’s feet in the dish',
    meaning: 'To put your foot in it (make an awkward blunder or bring up a taboo topic)',
    usageNote:
      'Describes accidentally saying the wrong thing in front of the wrong person, or bluntly confronting an elephant in the room: « J’ai mis les pieds dans le plat en parlant de la fête surprise. ».',
    origin:
      'Imagine someone marching clumsily across a dinner table straight into the serving platter! Originally used in the 19th century for clumsy social behaviour, it quickly came to describe any tactless remark that splatters a polite conversation.',
    dialogue: [
      {
        speaker: 'Lina',
        fr: 'Tu as demandé à Paul comment allait son ancien travail ?',
        en: 'Did you ask Paul how his old job was going?',
        pitch: 1.08,
      },
      {
        speaker: 'Maxime',
        fr: 'Oui… je ne savais pas qu’il venait d’être licencié. J’ai vraiment mis les pieds dans le plat.',
        en: 'Yes… I didn’t know he’d just been laid off. I really put my foot in it.',
        pitch: 0.94,
      },
      {
        speaker: 'Lina',
        fr: 'Ne t’inquiète pas, tu ne pouvais pas deviner.',
        en: 'Don’t worry, you couldn’t have known.',
        pitch: 1.08,
      },
    ],
    related: ['appeler-un-chat-un-chat', 'poser-un-lapin', 'chelou'],
    tags: ['social', 'communication', 'classic'],
  },
  {
    slug: 'raconter-des-salades',
    expression: 'Raconter des salades',
    register: 'idiom',
    literal: 'To tell salads',
    meaning: 'To tell tall tales, make up excuses, or talk nonsense',
    usageNote:
      'Playful and everyday. Tell a friend « Arrête de raconter des salades ! » when you know they are exaggerating or inventing an excuse.',
    origin:
      'In the late 19th century, « une salade » became slang for a jumbled mixture of truths, half-truths, and inventions—like tossing mismatched ingredients together in a bowl. Just as a salad mixes everything up, someone who « raconte des salades » mixes facts with fiction.',
    dialogue: [
      {
        speaker: 'Yanis',
        fr: 'Je te jure, j’ai croisé un acteur célèbre dans le métro ce matin !',
        en: 'I swear, I bumped into a famous actor on the metro this morning!',
        pitch: 0.94,
      },
      {
        speaker: 'Clara',
        fr: 'Mouais, arrête de raconter des salades ! Tu dis ça chaque semaine.',
        en: 'Yeah right, stop making up stories! You say that every week.',
        pitch: 1.08,
      },
      {
        speaker: 'Yanis',
        fr: 'Cette fois c’est vrai, j’ai même pris une photo !',
        en: 'This time it’s true, I even took a photo!',
        pitch: 0.94,
      },
    ],
    related: ['appeler-un-chat-un-chat', 'ouf', 'bouffer'],
    tags: ['food', 'humour', 'classic'],
  },
];
