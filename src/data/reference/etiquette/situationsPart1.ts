import type { EtiquetteSituation } from './types';

export const ETIQUETTE_SITUATIONS_PART_1: readonly EtiquetteSituation[] = [
  {
    slug: 'tu-vs-vous',
    category: 'greetings-register',
    title: 'Tu vs. Vous: Choosing the Right Register',
    frTitle: 'Tutoiement et vouvoiement',
    summary:
      'Master when to use tu and when to use vous with strangers, colleagues, teachers, host families, and groups—plus how to switch smoothly.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Two forms of “you”, two kinds of respect',
        paragraphs: [
          'In French, choosing between tu and vous is not about being friendly versus unfriendly—it signals social distance, age, and context. Using vous with a baker, bus driver, or neighbour you barely know is warm and polite; jumping straight to tu can feel intrusive.',
          'Remember also that vous has a second job: it is always the plural “you”, even when speaking to two close friends or two children at the same time.',
        ],
        highlightFr: 'On peut se tutoyer, si vous voulez ?',
        highlightEn: 'Could we use “tu” with each other, if you like?',
      },
      {
        heading: 'Who suggests switching to tu?',
        paragraphs: [
          'The unwritten rule is that the older person, the senior colleague, the host, or the teacher proposes the switch—usually with « On se tutoie ? » or « Tu peux me tutoyer ». Once they offer, accept and stick to tu consistently.',
          'If you are unsure, default to vous. Nobody in France is offended by polite vous, whereas uninvited tu can create awkwardness.',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Default to vous with adult strangers',
        detail: 'Use vous in shops, cafés, taxis, offices, and when asking anyone on the street for directions.',
        exampleFr: 'Excusez-moi, vous savez où est la gare ?',
        exampleEn: 'Excuse me, do you know where the station is?',
      },
      {
        type: 'do',
        title: 'Use vous for any group of two or more',
        detail: 'Even if you use tu with each friend individually, address them together with vous.',
        exampleFr: 'Vous prenez quoi à boire, les amis ?',
        exampleEn: 'What are you having to drink, friends?',
      },
      {
        type: 'dont',
        title: 'Don’t switch to tu before an older person offers',
        detail: 'With a host parent, professor, or manager, wait for their invitation before dropping vous.',
      },
      {
        type: 'dont',
        title: 'Don’t mix tu and vous in the same sentence',
        detail: 'Avoid « Bonjour, tu allez bien ? »—keep your verb ending aligned with the pronoun you chose.',
      },
    ],
    phrases: [
      {
        fr: 'On peut se tutoyer ?',
        en: 'Can we use “tu” with each other?',
        register: 'Polite transition',
        note: 'Usually initiated by the older or senior person.',
      },
      {
        fr: 'Je peux vous tutoyer ?',
        en: 'May I use “tu” with you?',
        register: 'Respectful check',
      },
      {
        fr: 'Bien sûr, tutoie-moi !',
        en: 'Of course, use “tu” with me!',
        register: 'Warm response',
      },
      {
        fr: 'Excusez-moi de vous déranger.',
        en: 'Excuse me for bothering you.',
        register: 'Formal / stranger',
      },
      {
        fr: 'Tu viens avec nous ?',
        en: 'Are you coming with us?',
        register: 'Informal singular',
      },
    ],
    dialogue: {
      context: 'A new intern meets a team lead on their first morning in a Lyon office.',
      lines: [
        {
          speaker: 'Claire',
          fr: 'Bonjour ! Bienvenue dans l’équipe. Vous avez fait bon voyage ?',
          en: 'Hello! Welcome to the team. Did you have a good trip?',
        },
        {
          speaker: 'Sam',
          fr: 'Bonjour Madame, oui merci ! Je suis ravi d’être ici.',
          en: 'Hello Madam, yes thank you! I’m delighted to be here.',
        },
        {
          speaker: 'Claire',
          fr: 'Ici, tout le monde se tutoie. Tu peux m’appeler Claire.',
          en: 'Here, everyone uses “tu”. You can call me Claire.',
        },
        {
          speaker: 'Sam',
          fr: 'Merci beaucoup, Claire ! Tu me montres mon bureau ?',
          en: 'Thank you very much, Claire! Will you show me my desk?',
        },
      ],
    },
    quiz: [
      {
        question: 'You are speaking to two close French friends at a café. Which pronoun do you use?',
        options: [
          {
            label: 'Tu, because we are close friends',
            correct: false,
            explanation: 'Tu is strictly singular in French—even with close friends, two people require vous.',
          },
          {
            label: 'Vous, because it is plural',
            correct: true,
            explanation: 'Exact! Vous is always used when addressing two or more people, regardless of closeness.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Dans quelles situations utilisez-vous « vous » plutôt que « tu » ?',
        en: 'In what situations do you use “vous” rather than “tu”?',
        hint: 'Give two examples: « J’utilise vous avec les commerçants et les professeurs, mais j’utilise tu avec mes amis. »',
      },
    ],
    related: ['bonjour-bonsoir-greetings', 'polite-softeners', 'workplace-school-and-emails'],
  },
  {
    slug: 'bonjour-bonsoir-greetings',
    category: 'greetings-register',
    title: 'Bonjour, Bonsoir & Au Revoir Timing',
    frTitle: 'Bonjour, bonsoir et au revoir',
    summary:
      'Know the golden rule of greeting before speaking, when bonjour switches to bonsoir, and how to say goodbye politely when leaving any shop or room.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'The golden rule: Bonjour comes before everything',
        paragraphs: [
          'In French, skipping « Bonjour » before asking a question or placing an order is considered genuinely rude—even if you say « Excusez-moi » or « S’il vous plaît ». Whether you are stepping up to a bakery counter, boarding a bus, or asking for directions, always open with « Bonjour » (and optionally « Monsieur » or « Madame »).',
          'Think of « Bonjour » as the key that unlocks the conversation. Once you say it, people immediately become warmer and more helpful.',
        ],
        highlightFr: 'Bonjour Madame, je voudrais une baguette, s’il vous plaît.',
        highlightEn: 'Hello Madam, I would like a baguette, please.',
      },
      {
        heading: 'When does Bonjour become Bonsoir?',
        paragraphs: [
          'There is no strict minute on the clock, but most French speakers switch from « Bonjour » to « Bonsoir » around 5:30 p.m. or 6:00 p.m.—roughly when the workday winds down or dusk begins (earlier in winter, slightly later in summer).',
          'When leaving, « Au revoir » works at any hour, while « Bonne journée » (have a good day), « Bonne soirée » (have a good evening), and « Bon week-end » add a natural, friendly finish.',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Say Bonjour as soon as you enter a small shop',
        detail: 'Even if the shopkeeper is busy, a clear « Bonjour ! » toward the room acknowledges everyone present.',
        exampleFr: 'Bonjour Messieurs-Dames !',
        exampleEn: 'Hello everyone! (in a small local shop)',
      },
      {
        type: 'do',
        title: 'Match your goodbye to the time of day',
        detail: 'Use « Bonne journée » until late afternoon, then switch to « Bonne soirée » in the evening.',
        exampleFr: 'Merci, au revoir et bonne soirée !',
        exampleEn: 'Thank you, goodbye and have a great evening!',
      },
      {
        type: 'dont',
        title: 'Don’t say “Bonne nuit” to a shopkeeper',
        detail: '« Bonne nuit » means “sleep well” and is reserved for family or people actually going to bed.',
      },
      {
        type: 'dont',
        title: 'Don’t open with “Excusez-moi, où est…” without Bonjour',
        detail: 'Combine them: « Bonjour, excusez-moi, vous savez où est le métro ? »',
      },
    ],
    phrases: [
      {
        fr: 'Bonjour Monsieur / Madame.',
        en: 'Hello Sir / Madam.',
        register: 'Universal daytime greeting',
      },
      {
        fr: 'Bonsoir !',
        en: 'Good evening!',
        register: 'From ~17:30–18:00 onward',
      },
      {
        fr: 'Merci, bonne journée !',
        en: 'Thank you, have a good day!',
        register: 'Daytime parting',
      },
      {
        fr: 'Au revoir, bonne soirée !',
        en: 'Goodbye, have a good evening!',
        register: 'Evening parting',
      },
      {
        fr: 'Bon courage !',
        en: 'Keep going / have a good shift!',
        register: 'Warm encouragement',
        note: 'Great for someone still working when you leave.',
      },
    ],
    dialogue: {
      context: 'Entering a small bookshop at 6:15 p.m. in November.',
      lines: [
        {
          speaker: 'Léa',
          fr: 'Bonsoir !',
          en: 'Good evening!',
        },
        {
          speaker: 'Libraire',
          fr: 'Bonsoir Madame, je peux vous aider ?',
          en: 'Good evening Madam, can I help you?',
        },
        {
          speaker: 'Léa',
          fr: 'Oui, je cherche un roman policier pour offrir.',
          en: 'Yes, I’m looking for a crime novel as a gift.',
        },
        {
          speaker: 'Libraire',
          fr: 'Voici nos coups de cœur. Merci et bonne soirée !',
          en: 'Here are our favourites. Thank you and have a good evening!',
        },
      ],
    },
    quiz: [
      {
        question: 'You leave a café at 7:30 p.m. Which parting phrase is most natural?',
        options: [
          {
            label: 'Bonne nuit !',
            correct: false,
            explanation: '« Bonne nuit » is only for someone going to sleep.',
          },
          {
            label: 'Au revoir, bonne soirée !',
            correct: true,
            explanation: '« Bonne soirée » is the standard polite evening farewell.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Comment saluez-vous un commerçant quand vous entrez et quand vous sortez ?',
        en: 'How do you greet a shopkeeper when you enter and when you leave?',
        hint: 'Practise both daytime and evening pairs: « Bonjour… Bonne journée » and « Bonsoir… Bonne soirée ».',
      },
    ],
    related: ['tu-vs-vous', 'boulangerie-and-markets', 'shops-and-apologies'],
  },
  {
    slug: 'polite-softeners',
    category: 'greetings-register',
    title: 'Polite Softeners & Making Requests',
    frTitle: 'Formules de politesse et atténuation',
    summary:
      'Replace blunt imperatives and “je veux” with natural French softeners like je voudrais, pourriez-vous, and excusez-moi de vous déranger.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Why “je veux” sounds abrupt in French',
        paragraphs: [
          'Saying « Je veux un café » or « Donne-moi l’addition » is grammatically correct, yet in everyday France it sounds demanding. French relies heavily on the conditional mood—especially « je voudrais » (I would like) and « pourriez-vous » (could you)—to soften requests.',
          'Adding « s’il vous plaît » at the end of a request and « merci » right after receiving anything keeps every interaction smooth.',
        ],
        highlightFr: 'Excusez-moi de vous déranger, auriez-vous l’amabilité de me montrer le chemin ?',
        highlightEn: 'Excuse me for bothering you, would you be so kind as to show me the way?',
      },
      {
        heading: 'Everyday softeners from casual to formal',
        paragraphs: [
          'For everyday errands, « Je voudrais… », « Est-ce que je pourrais avoir… ? », and « Vous auriez… ? » are effortless and natural. In formal emails or when asking a big favour, step up to « Auriez-vous l’amabilité de… » or « Je me permets de vous demander… ».',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Use conditional forms for orders and requests',
        detail: 'Prefer « Je voudrais » or « Je vais prendre » over « Je veux » at counters and tables.',
        exampleFr: 'Je vais prendre un thé vert, s’il vous plaît.',
        exampleEn: 'I’ll have a green tea, please.',
      },
      {
        type: 'do',
        title: 'Preface interruptions with a softener',
        detail: 'When someone is busy, open with « Excusez-moi de vous déranger » before asking your question.',
      },
      {
        type: 'dont',
        title: 'Don’t translate “Can I have…” as “Puis-je avoir” in casual cafés',
        detail: '« Puis-je » sounds overly theatrical in a bakery; « Je voudrais » or « Est-ce que je peux avoir » is much more natural.',
      },
      {
        type: 'dont',
        title: 'Don’t forget “s’il vous plaît” (or “s’il te plaît”)',
        detail: 'Even a short request feels incomplete without it.',
      },
    ],
    phrases: [
      {
        fr: 'Je voudrais…, s’il vous plaît.',
        en: 'I would like…, please.',
        register: 'Everyday polite',
      },
      {
        fr: 'Pourriez-vous m’aider un instant ?',
        en: 'Could you help me for a moment?',
        register: 'Polite conditional',
      },
      {
        fr: 'Excusez-moi de vous déranger.',
        en: 'Excuse me for bothering you.',
        register: 'Interruption softener',
      },
      {
        fr: 'Auriez-vous l’amabilité de… ?',
        en: 'Would you be kind enough to…?',
        register: 'Formal / written',
      },
      {
        fr: 'Est-ce que ça vous dérangerait si… ?',
        en: 'Would you mind if…?',
        register: 'Tactful request',
      },
    ],
    dialogue: {
      context: 'Asking a colleague or receptionist to print a document.',
      lines: [
        {
          speaker: 'Nora',
          fr: 'Bonjour ! Excusez-moi de vous déranger, vous auriez deux minutes ?',
          en: 'Hello! Excuse me for bothering you, would you have two minutes?',
        },
        {
          speaker: 'Marc',
          fr: 'Bien sûr, je vous écoute.',
          en: 'Of course, I’m listening.',
        },
        {
          speaker: 'Nora',
          fr: 'Pourriez-vous m’imprimer cette attestation, s’il vous plaît ?',
          en: 'Could you print this certificate for me, please?',
        },
        {
          speaker: 'Marc',
          fr: 'Avec plaisir, je vous fais ça tout de suite.',
          en: 'With pleasure, I’ll do that for you right away.',
        },
      ],
    },
    quiz: [
      {
        question: 'Which phrasing is best when asking a stranger for help with a heavy suitcase?',
        options: [
          {
            label: 'Aidez-moi avec ma valise.',
            correct: false,
            explanation: 'A bare imperative sounds like an order.',
          },
          {
            label: 'Bonjour, excusez-moi, pourriez-vous m’aider avec ma valise, s’il vous plaît ?',
            correct: true,
            explanation: 'Bonjour + excusez-moi + conditional pourriez-vous + s’il vous plaît is textbook French politeness.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Transformez cette phrase trop directe : « Je veux l’addition maintenant. »',
        en: 'Soften this overly direct sentence: “I want the bill now.”',
        hint: 'Try: « Excusez-moi, je voudrais l’addition, s’il vous plaît » or « Pourrions-nous avoir l’addition, s’il vous plaît ? »',
      },
    ],
    related: ['tu-vs-vous', 'cafe-restaurant-tipping', 'workplace-school-and-emails'],
  },
  {
    slug: 'boulangerie-and-markets',
    category: 'food-shops',
    title: 'Bakery & Open-Air Market Etiquette',
    frTitle: 'À la boulangerie et au marché',
    summary:
      'Order bread and pastries like a local, learn why you should never squeeze the fruit at a market stall, and handle small change smoothly.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'At the boulangerie counter',
        paragraphs: [
          'A French boulangerie is a neighbourhood ritual. Greet the baker as soon as you step inside, wait your turn in line, and specify whether you want a classic « baguette » or a « baguette de tradition » (often shorter to ask for as « une tradition »).',
          'If you ask for « une tradition pas trop cuite » (not too well-done) or « bien cuite » (crispy), nobody will blink—French customers state their crust preference every day.',
        ],
        highlightFr: 'Bonjour Madame, je voudrais une tradition pas trop cuite et deux croissants au beurre, s’il vous plaît.',
        highlightEn: 'Hello Madam, I would like a tradition baguette not too dark and two butter croissants, please.',
      },
      {
        heading: 'Unwritten rules at the outdoor market',
        paragraphs: [
          'At traditional open-air markets, vendors usually select the fruit and vegetables for you unless baskets are clearly marked for self-service. Touching or squeezing peaches and tomatoes yourself is frowned upon.',
          'Instead, tell the vendor when you plan to eat them—« C’est pour manger aujourd’hui » or « pour ce week-end »—and they will pick the exact ripeness for you.',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Wait to be served and state when you’ll eat market produce',
        detail: 'Ask for ripe fruit for tonight or firmer fruit for later in the week.',
        exampleFr: 'Je voudrais quatre pêches pour manger ce soir, s’il vous plaît.',
        exampleEn: 'I’d like four peaches to eat tonight, please.',
      },
      {
        type: 'do',
        title: 'Bring small bills, coins, or a reusable tote',
        detail: 'Paying for a €1.30 baguette with a €50 note early in the morning drains the till.',
      },
      {
        type: 'dont',
        title: 'Don’t touch or squeeze produce at a staffed stall',
        detail: 'Wait for the vendor to hand you a bag or fill it for you.',
      },
      {
        type: 'dont',
        title: 'Don’t walk away before saying “Merci, bonne journée !”',
        detail: 'Even a 30-second bakery visit ends with a warm farewell.',
      },
    ],
    phrases: [
      {
        fr: 'Une baguette de tradition, s’il vous plaît.',
        en: 'One tradition baguette, please.',
        register: 'Bakery staple',
      },
      {
        fr: 'Ce sera tout ?',
        en: 'Will that be all?',
        register: 'Vendor question',
      },
      {
        fr: 'Oui, ce sera tout, merci.',
        en: 'Yes, that will be all, thank you.',
        register: 'Standard reply',
      },
      {
        fr: 'C’est pour manger aujourd’hui.',
        en: 'It’s for eating today.',
        register: 'Market tip',
      },
      {
        fr: 'Vous avez la monnaie ?',
        en: 'Do you have smaller change?',
        register: 'At the till',
      },
    ],
    dialogue: {
      context: 'Buying bread and pastries on a Sunday morning.',
      lines: [
        {
          speaker: 'Client',
          fr: 'Bonjour Monsieur ! Je voudrais une tradition et deux pains au chocolat, s’il vous plaît.',
          en: 'Hello Sir! I’d like a tradition baguette and two pains au chocolat, please.',
        },
        {
          speaker: 'Boulanger',
          fr: 'Voilà. Et avec ceci ?',
          en: 'Here you go. Anything else with that?',
        },
        {
          speaker: 'Client',
          fr: 'Ce sera tout, merci. Ça fait combien ?',
          en: 'That’ll be all, thank you. How much is it?',
        },
        {
          speaker: 'Boulanger',
          fr: 'Quatre euros vingt. Merci et bon dimanche !',
          en: 'Four euros twenty. Thank you and have a lovely Sunday!',
        },
      ],
    },
    quiz: [
      {
        question: 'At a French market stall, how should you get ripe tomatoes?',
        options: [
          {
            label: 'Squeeze several tomatoes to find the softest ones',
            correct: false,
            explanation: 'Vendors prefer customers not to handle produce unless baskets are self-service.',
          },
          {
            label: 'Ask the vendor for tomatoes to eat today',
            correct: true,
            explanation: 'Saying « C’est pour manger aujourd’hui » lets the vendor pick the ripest ones.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Commandez votre petit-déjeuner idéal dans une boulangerie française.',
        en: 'Order your ideal breakfast in a French bakery.',
        hint: 'Include « Bonjour », « Je voudrais… », a crust or pastry detail, « s’il vous plaît », and « Ce sera tout, merci ».',
      },
    ],
    related: ['bonjour-bonsoir-greetings', 'cafe-restaurant-tipping', 'shops-and-apologies'],
  },
  {
    slug: 'cafe-restaurant-tipping',
    category: 'food-shops',
    title: 'Cafés, Restaurants & Tipping (Service Compris)',
    frTitle: 'Au café, au restaurant et le pourboire',
    summary:
      'Understand why servers don’t hover, how to ask for the bill politely, what service compris means, and how much to tip in France.',
    readingTime: '5 min read',
    sections: [
      {
        heading: 'Why your server won’t bring the bill unasked',
        paragraphs: [
          'In France, a café table or restaurant seat is yours to enjoy without being rushed. Servers deliberately leave you in peace so you can talk; bringing the bill before you ask would be seen as pushing you out the door.',
          'When you are ready to leave, make eye contact or raise a hand slightly and say « Excusez-moi, l’addition, s’il vous plaît ! » Avoid snapping your fingers or shouting « Garçon ! », which is outdated and rude.',
        ],
        highlightFr: 'Excusez-moi, nous voudrions l’addition, s’il vous plaît.',
        highlightEn: 'Excuse me, we would like the bill, please.',
      },
      {
        heading: 'Service compris & tipping',
        paragraphs: [
          'By French law, menu prices already include taxes and a 15% service charge—often noted at the bottom of the receipt as « service compris ». Staff earn a regular wage rather than relying on tips.',
          'Leaving a tip (« un pourboire ») is therefore optional. For a coffee, rounding up or leaving 20–50 cents is thoughtful; at a sit-down meal with great service, leaving €2–€5 in coins or 5–10% is warmly appreciated.',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Ask for a carafe of tap water if you want free water',
        detail: 'Asking for « une carafe d’eau » gets free tap water; « de l’eau » alone may bring a paid bottle.',
        exampleFr: 'Pourrions-nous avoir une carafe d’eau, s’il vous plaît ?',
        exampleEn: 'Could we have a jug of tap water, please?',
      },
      {
        type: 'do',
        title: 'Wait to be seated if a sign says “Attendez d’être placé”',
        detail: 'In bistros, check at the entrance; on café terraces, you can usually sit at an unset table.',
      },
      {
        type: 'dont',
        title: 'Don’t call a server “Garçon !”',
        detail: 'Always use « Excusez-moi, Monsieur / Madame » instead.',
      },
      {
        type: 'dont',
        title: 'Don’t feel pressured to tip 20%',
        detail: 'Service is already included; round up or leave a few euros when service was attentive.',
      },
    ],
    phrases: [
      {
        fr: 'Une table pour deux, s’il vous plaît.',
        en: 'A table for two, please.',
        register: 'Arriving',
      },
      {
        fr: 'Une carafe d’eau, s’il vous plaît.',
        en: 'A jug of tap water, please.',
        register: 'Free table water',
      },
      {
        fr: 'L’addition, s’il vous plaît.',
        en: 'The bill, please.',
        register: 'Ready to pay',
      },
      {
        fr: 'On peut payer séparément ?',
        en: 'Can we pay separately?',
        register: 'Splitting the bill',
      },
      {
        fr: 'Gardez la monnaie.',
        en: 'Keep the change.',
        register: 'Leaving a small tip',
      },
    ],
    dialogue: {
      context: 'Finishing lunch at a neighbourhood bistro.',
      lines: [
        {
          speaker: 'Client',
          fr: 'Excusez-moi, Madame ! Tout était délicieux. Nous voudrions l’addition, s’il vous plaît.',
          en: 'Excuse me, Madam! Everything was delicious. We’d like the bill, please.',
        },
        {
          speaker: 'Serveuse',
          fr: 'Merci beaucoup ! Vous réglez ensemble ou séparément ?',
          en: 'Thank you very much! Are you paying together or separately?',
        },
        {
          speaker: 'Client',
          fr: 'Ensemble, par carte, s’il vous plaît.',
          en: 'Together, by card, please.',
        },
        {
          speaker: 'Serveuse',
          fr: 'Très bien, je vous apporte le terminal.',
          en: 'Very well, I’ll bring you the card machine.',
        },
      ],
    },
    quiz: [
      {
        question: 'Your French café receipt says “service compris”. What does this mean?',
        options: [
          {
            label: 'A 15% service charge is already included in the price',
            correct: true,
            explanation: 'Correct—service is built into French menu prices, so tipping is a small optional thank-you.',
          },
          {
            label: 'You must add a mandatory 20% tip at the table',
            correct: false,
            explanation: 'Mandatory extra tips are not part of French dining.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Demandez une table pour deux, une carafe d’eau, puis l’addition.',
        en: 'Ask for a table for two, a jug of water, and then the bill.',
        hint: 'Use « Bonjour », « s’il vous plaît », and « Excusez-moi » before each request.',
      },
    ],
    related: ['polite-softeners', 'boulangerie-and-markets', 'dinner-invitations-and-hosts'],
  },
  {
    slug: 'dinner-invitations-and-hosts',
    category: 'food-shops',
    title: 'Host Families & Dinner Invitations',
    frTitle: 'Être invité chez des amis ou en famille',
    summary:
      'What to bring your host, why arriving 10–15 minutes after the hour can be polite, and the table rules around “Bon appétit”, hands, and wine.',
    readingTime: '5 min read',
    sections: [
      {
        heading: 'Arriving & bringing something',
        paragraphs: [
          'Never arrive empty-handed to a French dinner invitation. A bottle of wine, flowers (avoid chrysanthemums, which are associated with cemeteries), or chocolates from a good pâtissier are classic choices. Always ask « Qu’est-ce que je peux apporter ? » beforehand.',
          'For a casual dinner among friends, arriving 10 to 15 minutes after the stated time—the famous « quart d’heure de politesse »—gives the host breathing room. For a host family’s daily dinner, however, be on time.',
        ],
        highlightFr: 'Merci beaucoup pour l’invitation ! J’ai apporté des fleurs pour vous.',
        highlightEn: 'Thank you so much for the invitation! I brought some flowers for you.',
      },
      {
        heading: 'At the table: Bon appétit, hands & waiting',
        paragraphs: [
          'Wait until the host sits down, pours drinks, or says « Bon appétit ! » before starting to eat. Keep both wrists resting lightly on the edge of the table rather than hidden in your lap, and tear bread into bite-sized pieces instead of biting straight into a whole slice.',
          'During an « apéro » (pre-dinner drinks and snacks), wait for a toast—« Santé ! » or « Tchin ! »—and make eye contact when clinking glasses.',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Ask what you can bring and say “Merci pour votre accueil”',
        detail: 'Offer to bring dessert, wine, or flowers, and thank your hosts warmly when leaving.',
        exampleFr: 'Qu’est-ce que je peux apporter pour le dîner ?',
        exampleEn: 'What can I bring for dinner?',
      },
      {
        type: 'do',
        title: 'Wait for “Bon appétit” and “Santé”',
        detail: 'Make eye contact when clinking glasses during the toast.',
      },
      {
        type: 'dont',
        title: 'Don’t bring chrysanthemums as a dinner gift',
        detail: 'They are traditionally reserved for gravesites on All Saints’ Day.',
      },
      {
        type: 'dont',
        title: 'Don’t leave the table without offering to help clear',
        detail: 'A simple « Je peux vous aider à débarrasser ? » is always appreciated, even if the host declines.',
      },
    ],
    phrases: [
      {
        fr: 'Qu’est-ce que je peux apporter ?',
        en: 'What can I bring?',
        register: 'Before arriving',
      },
      {
        fr: 'Bon appétit !',
        en: 'Enjoy your meal!',
        register: 'Before eating',
      },
      {
        fr: 'Santé ! / À la vôtre !',
        en: 'Cheers! / To your health!',
        register: 'Toasting',
      },
      {
        fr: 'C’est vraiment délicieux.',
        en: 'It’s really delicious.',
        register: 'Complimenting the cook',
      },
      {
        fr: 'Je peux vous aider à débarrasser ?',
        en: 'Can I help you clear the table?',
        register: 'After the meal',
      },
    ],
    dialogue: {
      context: 'Arriving at a French host family’s apartment for dinner.',
      lines: [
        {
          speaker: 'Alex',
          fr: 'Bonsoir ! Merci beaucoup de m’accueillir chez vous.',
          en: 'Good evening! Thank you so much for welcoming me into your home.',
        },
        {
          speaker: 'Hélène',
          fr: 'Bonsoir Alex, entrez ! Faites comme chez vous.',
          en: 'Good evening Alex, come in! Make yourself at home.',
        },
        {
          speaker: 'Alex',
          fr: 'J’ai apporté une petite boîte de chocolats pour vous remercier.',
          en: 'I brought a small box of chocolates to thank you.',
        },
        {
          speaker: 'Hélène',
          fr: 'Oh, il ne fallait pas ! Venez prendre l’apéritif au salon.',
          en: 'Oh, you shouldn’t have! Come and have an aperitif in the living room.',
        },
      ],
    },
    quiz: [
      {
        question: 'You are invited to a French friend’s home for dinner at 8:00 p.m. What is polite?',
        options: [
          {
            label: 'Arrive at 7:50 p.m. empty-handed so you don’t bother them',
            correct: false,
            explanation: 'Arriving early can catch the host still cooking, and arriving empty-handed feels abrupt.',
          },
          {
            label: 'Arrive around 8:10 p.m. with flowers, chocolates, or wine',
            correct: true,
            explanation: 'A small gift plus the 10-minute quart d’heure de politesse is classic French dinner etiquette.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Que dites-vous en arrivant chez une famille d’accueil et en offrant un cadeau ?',
        en: 'What do you say when arriving at a host family’s home and offering a gift?',
        hint: 'Combine « Bonsoir », « Merci de m’accueillir », and « J’ai apporté… pour vous remercier ».',
      },
    ],
    related: ['la-bise-and-handshakes', 'cafe-restaurant-tipping', 'apologising-and-declining'],
  },
];
