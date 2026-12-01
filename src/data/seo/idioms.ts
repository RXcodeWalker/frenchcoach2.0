import type { IdiomPage } from './idiomCultureTypes';

export const IDIOM_PAGES: readonly IdiomPage[] = [
  {
    slug: 'avoir-le-cafard',
    title: 'Avoir le cafard',
    phraseFr: 'avoir le cafard',
    phraseEn: 'to feel down / blue',
    literalEn: 'to have the cockroach',
    meaningEn:
      'To feel low, fed up or a bit depressed — not clinical depression, but that heavy “meh” mood after a bad day or a long grey week.',
    register: 'standard',
    illustration: '🪳',
    origin:
      'Charles Baudelaire used le cafard for a crushing fit of melancholy in Les Fleurs du mal (1857). The image stuck: a cockroach skittering in the mind, small but impossible to ignore. Today it is everyday French from Paris to Dakar.',
    inContext: {
      fr: 'Après l’examen, j’avais le cafard, alors je suis allé(e) marcher au parc.',
      en: 'After the exam I felt really down, so I went for a walk in the park.',
    },
    related: ['casser-les-pieds', 'tomber-dans-les-pommes'],
  },
  {
    slug: 'poser-un-lapin',
    title: 'Poser un lapin',
    phraseFr: 'poser un lapin à quelqu’un',
    phraseEn: 'to stand someone up',
    literalEn: 'to put down a rabbit for someone',
    meaningEn: 'To agree to meet someone and simply not show up — no call, no message, just silence.',
    register: 'standard',
    illustration: '🐇',
    origin:
      'Student slang around 1900: poser meant to leave someone waiting; lapin was theatre jargon for cancelling a performance. The two fused into poser un lapin — leaving your date staring at an empty chair.',
    inContext: {
      fr: 'Il m’a posé un lapin au cinéma — j’ai attendu vingt minutes !',
      en: 'He stood me up at the cinema — I waited twenty minutes!',
    },
    related: ['avoir-le-cafard', 'ne-pas-etre-dans-son-assiette'],
  },
  {
    slug: 'casser-les-pieds',
    title: 'Casser les pieds',
    phraseFr: 'casser les pieds à quelqu’un',
    phraseEn: 'to get on someone’s nerves',
    literalEn: 'to break someone’s feet',
    meaningEn: 'To annoy or bore someone so much that they are losing patience — the French cousin of “doing my head in”.',
    register: 'standard',
    illustration: '🦶',
    origin:
      '19th-century argot likened relentless nagging to a physical attack on the legs. Casser spread to casser les oreilles (hurt the ears) and casser les pieds — same violence, different body part.',
    inContext: {
      fr: 'Mon petit frère me casse les pieds quand il répète la même blague.',
      en: 'My little brother gets on my nerves when he tells the same joke again and again.',
    },
    related: ['avoir-le-cafard', 'avoir-la-tete-pres-du-bonnet'],
  },
  {
    slug: 'tomber-dans-les-pommes',
    title: 'Tomber dans les pommes',
    phraseFr: 'tomber dans les pommes',
    phraseEn: 'to faint',
    literalEn: 'to fall into the apples',
    meaningEn: 'To pass out briefly — heat, shock, hunger or seeing blood.',
    register: 'standard',
    illustration: '🍎',
    origin:
      'Possibly from se mettre dans les pommes (“to peel / prep fruit”) as a metaphor for collapsing into work — or from une pomme d’Adam (Adam’s apple) when someone slumps forward. Either way, it is gently comic, not medical.',
    inContext: {
      fr: 'Il faisait tellement chaud que ma copine est tombée dans les pommes.',
      en: 'It was so hot that my friend fainted.',
    },
    related: ['avoir-le-cafard', 'ne-pas-etre-dans-son-assiette'],
  },
  {
    slug: 'ne-pas-etre-dans-son-assiette',
    title: 'Ne pas être dans son assiette',
    phraseFr: 'ne pas être dans son assiette',
    phraseEn: 'not to feel oneself / to be off colour',
    literalEn: 'not to be on one’s plate',
    meaningEn: 'To feel slightly unwell, odd or not quite right — physically or emotionally — without being able to name it.',
    register: 'standard',
    illustration: '🍽️',
    origin:
      'Assiette here is the social “place” you occupy (like a seat at table), not crockery. If you are not dans ton assiette, you are out of your usual groove — a polite way to say something is wrong.',
    inContext: {
      fr: 'Je ne suis pas dans mon assiette aujourd’hui ; je vais me coucher tôt.',
      en: 'I don’t feel right today; I’m going to bed early.',
    },
    related: ['avoir-le-cafard', 'tomber-dans-les-pommes'],
  },
  {
    slug: 'avoir-la-tete-pres-du-bonnet',
    title: 'Avoir la tête près du bonnet',
    phraseFr: 'avoir la tête près du bonnet',
    phraseEn: 'to have a short temper',
    literalEn: 'to have one’s head close to the (wool) cap',
    meaningEn: 'To get angry quickly — someone who explodes over small things because their “head is hot”.',
    register: 'standard',
    illustration: '🧢',
    origin:
      'The bonnet was a soft cap worn by workers and children; la tête près du bonnet evokes heat and pressure building under cloth until it bursts. Still used when you warn “attention, il a la tête près du bonnet”.',
    inContext: {
      fr: 'Ne parle pas de foot ce soir — papa a la tête près du bonnet.',
      en: 'Don’t bring up football tonight — Dad’s on a short fuse.',
    },
    related: ['casser-les-pieds', 'en-avoir-maru-de'],
  },
  {
    slug: 'mettre-les-pieds-dans-le-plat',
    title: 'Mettre les pieds dans le plat',
    phraseFr: 'mettre les pieds dans le plat',
    phraseEn: 'to put one’s foot in it',
    literalEn: 'to put one’s feet in the dish',
    meaningEn: 'To blurt out something awkward — the wrong question at the wrong moment.',
    register: 'standard',
    illustration: '🥘',
    origin:
      'Imagine someone stepping into the communal serving dish at dinner. The image is centuries old across Europe; French keeps the plat (the shared course) to shame the clumsy speaker.',
    inContext: {
      fr: 'J’ai mis les pieds dans le plat en demandant s’ils allaient se marier.',
      en: 'I put my foot in it by asking if they were getting married.',
    },
    related: ['casser-les-pieds', 'poser-un-lapin'],
  },
  {
    slug: 'donner-sa-langue-au-chat',
    title: 'Donner sa langue au chat',
    phraseFr: 'donner sa langue au chat',
    phraseEn: 'to give up guessing',
    literalEn: 'to give one’s tongue to the cat',
    meaningEn: 'What French people say when they surrender on a riddle: “OK, tell me — I give up.”',
    register: 'standard',
    illustration: '🐈',
    origin:
      'Folklore said a tongue fed to a cat was payment for revealing a secret. In puzzles the cat becomes the mollifying listener — you stop trying and let the answer out.',
    inContext: {
      fr: '— Qui a inventé le cinéma en France ? — Je donne ma langue au chat !',
      en: '“Who invented cinema in France?” “I give up — tell me!”',
    },
    related: ['avoir-d-autres-chats-a-fouetter', 'c-est-la-goutte-d-eau'],
  },
  {
    slug: 'avoir-d-autres-chats-a-fouetter',
    title: 'Avoir d’autres chats à fouetter',
    phraseFr: 'avoir d’autres chats à fouetter',
    phraseEn: 'to have bigger fish to fry',
    literalEn: 'to have other cats to whip',
    meaningEn: 'To have more important things to deal with — politely brushing off gossip or petty drama.',
    register: 'standard',
    illustration: '🐱',
    origin:
      'A dark rural image (whipping cats as a chore) turned comic in town speech. Today it only means priorities elsewhere — no one pictures actual cats.',
    inContext: {
      fr: 'Il s’inquiète pour la soirée, mais moi j’ai d’autres chats à fouetter : mon oral.',
      en: 'He’s worried about the party, but I have bigger fish to fry: my speaking exam.',
    },
    related: ['donner-sa-langue-au-chat', 'en-avoir-maru-de'],
  },
  {
    slug: 'c-est-la-goutte-d-eau',
    title: 'C’est la goutte d’eau qui fait déborder le vase',
    phraseFr: 'c’est la goutte d’eau qui fait déborder le vase',
    phraseEn: 'it’s the last straw',
    literalEn: 'it’s the drop of water that makes the vase overflow',
    meaningEn: 'The tiny final thing that tips someone from annoyed to furious after a long build-up.',
    register: 'standard',
    illustration: '💧',
    origin:
      'The full proverb is taught to French children; in speech the short c’est la goutte d’eau is enough. Same physics as English “straw that broke the camel’s back”, with a vase instead.',
    inContext: {
      fr: 'Quand il a oublié mes clés, c’était la goutte d’eau — j’ai piqué une colère.',
      en: 'When he forgot my keys, it was the last straw — I lost my temper.',
    },
    related: ['avoir-la-tete-pres-du-bonnet', 'casser-les-pieds'],
  },
  {
    slug: 'il-pleut-des-cordes',
    title: 'Il pleut des cordes',
    phraseFr: 'il pleut des cordes',
    phraseEn: 'it’s bucketing down',
    literalEn: 'it’s raining ropes',
    meaningEn: 'Rain so heavy the drops look like thick cords — stay inside, take an umbrella.',
    register: 'standard',
    illustration: '🌧️',
    origin:
      '19th-century Parisians compared vertical rain streaks to rope fibres. Regional variants exist (il pleut comme vache qui pisse — cruder), but des cordes is classroom-safe and heard on every weather forecast joke.',
    inContext: {
      fr: 'On ne sort pas : il pleut des cordes et je n’ai pas de veste.',
      en: 'We’re not going out — it’s pouring and I don’t have a coat.',
    },
    related: ['avoir-le-cafard', 'ne-pas-etre-dans-son-assiette'],
  },
  {
    slug: 'en-avoir-maru-de',
    title: 'En avoir marre (de)',
    phraseFr: 'en avoir marre de',
    phraseEn: 'to be fed up with',
    literalEn: 'to have enough “marre” (surplus)',
    meaningEn: 'Colloquial but widespread: you have reached your limit and want something to stop.',
    register: 'slang',
    illustration: '😤',
    origin:
      'Marre may come from Latin mare (sea): avoir son compte de mer meant to have one’s fill of sailing. By the 20th century marre was pure frustration — fine with friends, too blunt for a formal examiner.',
    inContext: {
      fr: 'J’en ai marre des devoirs de maths ce week-end !',
      en: 'I’m fed up with maths homework this weekend!',
    },
    related: ['casser-les-pieds', 'avoir-d-autres-chats-a-fouetter'],
  },
  {
    slug: 'avoir-la-frite',
    title: 'Avoir la frite',
    phraseFr: 'avoir la frite',
    phraseEn: 'to be full of energy',
    literalEn: 'to have the chip / fry',
    meaningEn: 'Slang for feeling lively, upbeat, on form — the opposite of avoir le cafard.',
    register: 'slang',
    illustration: '🍟',
    origin:
      '1960s youth slang flipped la frite (a chip) into vitality — maybe because hot fries crackle with energy. Heard in sport changing rooms and group chats; keep it for informal speaking, not a mock oral with a stranger.',
    inContext: {
      fr: 'Après le café, j’ai la frite pour réviser !',
      en: 'After the coffee I’m buzzing and ready to revise!',
    },
    related: ['ouf', 'chelou', 'en-avoir-maru-de'],
  },
  {
    slug: 'ouf',
    title: 'Ouf',
    phraseFr: 'ouf',
    phraseEn: 'crazy / intense (amazing or awful)',
    literalEn: 'fou (“mad”) backwards — verlan',
    meaningEn:
      'Verlan of fou: something wild, impressive or over the top. Context fixes whether it is “that concert was insane (in a good way)” or “that schedule is insane (stressful)”.',
    register: 'verlan',
    illustration: '🔄',
    origin:
      'Verlan inverts syllables (fou → ouf) from Paris banlieue youth culture in the 1980s–90s. It spread through music and social media. Examiners expect polite register — know ouf to understand films and friends, not to open your oral.',
    inContext: {
      fr: 'Le film était ouf — trois heures, zéro ennui.',
      en: 'The film was wild — three hours, not boring at all.',
    },
    related: ['chelou', 'avoir-la-frite'],
  },
  {
    slug: 'chelou',
    title: 'Chelou',
    phraseFr: 'chelou',
    phraseEn: 'weird / sketchy',
    literalEn: 'louche (“shady”) backwards — verlan',
    meaningEn: 'Someone or something suspicious, odd, not quite right. Softer than dangereux but stronger than bizarre.',
    register: 'verlan',
    illustration: '😬',
    origin:
      'Another verlan staple (louche → chelou). Teenagers use it for a creepy house, an off vibe, a strange message. Understanding chelou helps with series and TikTok; using it in an IGCSE role-play with a hotel clerk would sound out of place.',
    inContext: {
      fr: 'Ce message anonyme est chelou — je ne réponds pas.',
      en: 'That anonymous message is sketchy — I’m not replying.',
    },
    related: ['ouf', 'avoir-la-frite'],
  },
];

export function getIdiomPage(slug: string): IdiomPage | undefined {
  return IDIOM_PAGES.find((p) => p.slug === slug);
}