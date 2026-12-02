import type { EtiquetteSituation } from './types';

export const ETIQUETTE_SITUATIONS_PART_2: readonly EtiquetteSituation[] = [
  {
    slug: 'metro-bus-public-spaces',
    category: 'public-social',
    title: 'Metro, Bus & Public-Space Etiquette',
    frTitle: 'Dans le métro, le bus et les lieux publics',
    summary:
      'Keep your voice low on public transport, validate your ticket, offer priority seats, and know when to hold doors or step aside on escalators.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'The quiet rule on French trains and metros',
        paragraphs: [
          'French public transport can be crowded, yet carriages are noticeably quieter than in many English-speaking cities. Speaking loudly on the phone or playing audio without headphones draws frowns immediately.',
          'On escalators, stand on the right and leave the left lane clear for people walking up. On buses, board through the front door, greet the driver with « Bonjour ! », and validate your ticket (« composter / valider son ticket »).',
        ],
        highlightFr: 'Excusez-moi, vous descendez au prochain arrêt ?',
        highlightEn: 'Excuse me, are you getting off at the next stop?',
      },
      {
        heading: 'Priority seats & backpacks',
        paragraphs: [
          'Take off a large backpack on a busy metro so you don’t bump fellow passengers. Priority seats (« places réservées ») are marked for elderly passengers, pregnant women, and people with disabilities—offer yours promptly with « Voulez-vous vous asseoir ? ».',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Greet the bus driver and validate your ticket',
        detail: 'Always tap or punch your ticket on buses, trams, and TER trains before sitting down.',
        exampleFr: 'Bonjour ! Je peux valider ici ?',
        exampleEn: 'Hello! Can I validate my ticket here?',
      },
      {
        type: 'do',
        title: 'Let passengers exit before boarding',
        detail: 'Stand to the sides of metro doors and say « Pardon » if you need to squeeze past.',
      },
      {
        type: 'dont',
        title: 'Don’t take loud phone calls or watch videos without earphones',
        detail: 'Keep conversations low and use headphones on buses, metros, and TGV trains.',
      },
      {
        type: 'dont',
        title: 'Don’t put bags or feet on empty seats',
        detail: 'Keep seats free for other passengers, especially at rush hour.',
      },
    ],
    phrases: [
      {
        fr: 'Pardon, excusez-moi.',
        en: 'Pardon me, excuse me.',
        register: 'Moving through a crowd',
      },
      {
        fr: 'Vous descendez au prochain arrêt ?',
        en: 'Are you getting off at the next stop?',
        register: 'Before doors open',
      },
      {
        fr: 'Voulez-vous ma place ?',
        en: 'Would you like my seat?',
        register: 'Offering a seat',
      },
      {
        fr: 'Merci, c’est très gentil.',
        en: 'Thank you, that’s very kind.',
        register: 'Accepting a seat',
      },
      {
        fr: 'Attention aux pickpockets.',
        en: 'Watch out for pickpockets.',
        register: 'Common station warning',
      },
    ],
    dialogue: {
      context: 'Navigating a crowded Paris metro carriage before your stop.',
      lines: [
        {
          speaker: 'Passager',
          fr: 'Excusez-moi, vous descendez à Châtelet ?',
          en: 'Excuse me, are you getting off at Châtelet?',
        },
        {
          speaker: 'Voyageuse',
          fr: 'Non, je reste encore deux stations, je vous laisse passer.',
          en: 'No, I’m staying two more stops, I’ll let you through.',
        },
        {
          speaker: 'Passager',
          fr: 'Merci beaucoup ! Pardon…',
          en: 'Thank you very much! Pardon me…',
        },
        {
          speaker: 'Voyageuse',
          fr: 'Je vous en prie, bonne journée !',
          en: 'You’re welcome, have a good day!',
        },
      ],
    },
    quiz: [
      {
        question: 'You board a city bus in France. What should you do first?',
        options: [
          {
            label: 'Walk straight to the back seat silently',
            correct: false,
            explanation: 'In France, boarding at the front without greeting the driver or validating your ticket is frowned upon.',
          },
          {
            label: 'Say “Bonjour” to the driver and validate your ticket or pass',
            correct: true,
            explanation: 'A quick « Bonjour ! » and validating your ticket is the standard habit.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Comment demandez-vous à quelqu’un s’il descend au prochain arrêt ou s’il veut votre place ?',
        en: 'How do you ask someone if they are getting off at the next stop or if they want your seat?',
        hint: 'Use « Excusez-moi, vous descendez… ? » and « Voulez-vous ma place ? ».',
      },
    ],
    related: ['bonjour-bonsoir-greetings', 'shops-and-apologies', 'polite-softeners'],
  },
  {
    slug: 'la-bise-and-handshakes',
    category: 'public-social',
    title: 'La Bise, Handshakes & Personal Space',
    frTitle: 'Faire la bise ou serrer la main',
    summary:
      'Know when to give cheek kisses (la bise) versus a firm handshake, how many kisses vary by region, and how to handle arrivals at parties.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Handshake vs. la bise',
        paragraphs: [
          'In professional meetings, first introductions with strangers, and formal settings, a brief, firm handshake (« serrer la main ») with eye contact is standard. Among friends, family, and warm social introductions, people often greet with « la bise »—light cheek-to-cheek touches accompanied by a soft kiss sound in the air.',
          'How many? Usually two in Paris and much of France, though parts of the south or west do three or four. The easiest strategy: follow the other person’s lead and don’t pull away too fast.',
        ],
        highlightFr: 'On se fait la bise ? — Oui, bien sûr !',
        highlightEn: 'Shall we do cheek kisses? — Yes, of course!',
      },
      {
        heading: 'Greeting everyone at a gathering',
        paragraphs: [
          'When you join a small group of friends at a café or house party, it is polite to greet each person individually—either with la bise, a handshake, or a friendly « Salut tout le monde ! » if the table is very large.',
          'Since 2020, a wave or « un check » (fist bump) is also completely normal if someone prefers not to do la bise.',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Let the local person set the pace for la bise',
        detail: 'Lean in gently cheek-to-cheek without rushing, and follow whether they go for two or three.',
        exampleFr: 'Enchanté(e) !',
        exampleEn: 'Nice to meet you!',
      },
      {
        type: 'do',
        title: 'Use a firm, brief handshake in formal settings',
        detail: 'Pair it with « Bonjour Monsieur / Madame, enchanté(e) ».',
      },
      {
        type: 'dont',
        title: 'Don’t hug casually at a first meeting',
        detail: 'Big bear hugs are reserved for very close friends or emotional reunions, not everyday greetings.',
      },
      {
        type: 'dont',
        title: 'Don’t forget to say goodbye around the table when leaving',
        detail: 'Say « Au revoir tout le monde ! » or greet close friends individually before heading out.',
      },
    ],
    phrases: [
      {
        fr: 'Enchanté / Enchantée !',
        en: 'Pleased to meet you!',
        register: 'First meeting',
      },
      {
        fr: 'On se fait la bise ?',
        en: 'Shall we do cheek kisses?',
        register: 'Friendly check',
      },
      {
        fr: 'Ça fait plaisir de te voir !',
        en: 'It’s great to see you!',
        register: 'Reunion with a friend',
      },
      {
        fr: 'Salut tout le monde !',
        en: 'Hi everyone!',
        register: 'Arriving at a large table',
      },
      {
        fr: 'À bientôt !',
        en: 'See you soon!',
        register: 'Warm goodbye',
      },
    ],
    dialogue: {
      context: 'Meeting a friend’s cousin for the first time at a café terrace.',
      lines: [
        {
          speaker: 'Camille',
          fr: 'Salut ! Voici mon cousin Julien. Julien, je te présente Sam.',
          en: 'Hi! Here’s my cousin Julien. Julien, meet Sam.',
        },
        {
          speaker: 'Julien',
          fr: 'Salut Sam, enchanté ! On se fait la bise ?',
          en: 'Hi Sam, nice to meet you! Shall we do cheek kisses?',
        },
        {
          speaker: 'Sam',
          fr: 'Enchanté Julien ! Oui, avec plaisir. On en fait deux ici ?',
          en: 'Nice to meet you Julien! Yes, gladly. Do you do two here?',
        },
        {
          speaker: 'Julien',
          fr: 'Oui, deux à Paris ! Installe-toi.',
          en: 'Yes, two in Paris! Have a seat.',
        },
      ],
    },
    quiz: [
      {
        question: 'You are meeting a new client in a French office for the first time. What greeting fits best?',
        options: [
          {
            label: 'A warm hug',
            correct: false,
            explanation: 'Hugging is too intimate for a first professional meeting in France.',
          },
          {
            label: 'A brief handshake with “Bonjour, enchanté(e)”',
            correct: true,
            explanation: 'A firm handshake with eye contact and « Enchanté(e) » is the professional standard.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Comment vous présentez-vous à quelqu’un que vous rencontrez pour la première fois ?',
        en: 'How do you introduce yourself to someone you are meeting for the first time?',
        hint: 'Practise both « Bonjour, je m’appelle…, enchanté(e) » (formal) and « Salut, moi c’est… » (casual).',
      },
    ],
    related: ['dinner-invitations-and-hosts', 'tu-vs-vous', 'workplace-school-and-emails'],
  },
  {
    slug: 'shops-and-apologies',
    category: 'public-social',
    title: 'Boutiques, Pharmacies & Queueing',
    frTitle: 'Dans les magasins et les files d’attente',
    summary:
      'Browse French boutiques without feeling awkward, ask a pharmacist for advice, and know the difference between pardon, excusez-moi, and je suis désolé(e).',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Just looking in a boutique',
        paragraphs: [
          'In small French boutiques, staff greet you at the door and quickly ask « Je peux vous aider ? » or « Vous cherchez quelque chose en particulier ? ». Answering politely with « Merci, je regarde seulement » (Thank you, I’m just looking) lets you browse comfortably.',
          'At a French « pharmacie » (marked by a glowing green cross), pharmacists give direct medical advice for minor ailments—just describe your symptoms clearly after saying « Bonjour ».',
        ],
        highlightFr: 'Merci, je regarde juste pour le moment.',
        highlightEn: 'Thank you, I’m just looking for now.',
      },
      {
        heading: 'Pardon vs. Excusez-moi vs. Désolé(e)',
        paragraphs: [
          'Use « Pardon » when you accidentally bump someone or need to squeeze past. Use « Excusez-moi » to get someone’s attention politely or apologise for a small inconvenience. Save « Je suis désolé(e) » for genuine regret—like arriving late or making a mistake.',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Acknowledge the shopkeeper when entering and leaving',
        detail: 'Even if you don’t buy anything, say « Merci, au revoir ! » on your way out.',
        exampleFr: 'Merci beaucoup, bonne journée !',
        exampleEn: 'Thank you very much, have a good day!',
      },
      {
        type: 'do',
        title: 'Use “Pardon” in tight aisles and queues',
        detail: 'A light « Pardon » keeps crowded spaces friendly.',
      },
      {
        type: 'dont',
        title: 'Don’t ignore the clerk’s “Bonjour, je peux vous aider ?”',
        detail: 'A smile and « Merci, je regarde » is all it takes.',
      },
      {
        type: 'dont',
        title: 'Don’t cut into a queue without checking who is last',
        detail: 'Ask « Excusez-moi, vous faites la queue ? » when a line looks unclear.',
      },
    ],
    phrases: [
      {
        fr: 'Merci, je regarde seulement.',
        en: 'Thank you, I’m just looking.',
        register: 'Browsing in a shop',
      },
      {
        fr: 'Vous faites la queue ?',
        en: 'Are you in the queue?',
        register: 'Checking the line',
      },
      {
        fr: 'Pardon !',
        en: 'Sorry! / Excuse me!',
        register: 'Light bump / passing by',
      },
      {
        fr: 'Je peux l’essayer ?',
        en: 'May I try it on?',
        register: 'Clothing shop',
      },
      {
        fr: 'Vous auriez quelque chose contre le mal de gorge ?',
        en: 'Would you have something for a sore throat?',
        register: 'At the pharmacy',
      },
    ],
    dialogue: {
      context: 'Browsing a clothing boutique in Bordeaux.',
      lines: [
        {
          speaker: 'Vendeuse',
          fr: 'Bonjour ! Je peux vous renseigner ?',
          en: 'Hello! Can I help you with anything?',
        },
        {
          speaker: 'Client',
          fr: 'Bonjour ! Merci, je regarde juste pour le moment.',
          en: 'Hello! Thank you, I’m just looking for now.',
        },
        {
          speaker: 'Vendeuse',
          fr: 'Très bien, n’hésitez pas si vous avez besoin d’une taille.',
          en: 'Very well, don’t hesitate if you need a size.',
        },
        {
          speaker: 'Client',
          fr: 'Merci, c’est gentil !',
          en: 'Thank you, that’s kind!',
        },
      ],
    },
    quiz: [
      {
        question: 'A boutique assistant asks « Je peux vous aider ? » while you want to browse alone. What do you say?',
        options: [
          {
            label: 'Non.',
            correct: false,
            explanation: 'A bare « Non » sounds brusque; add « Merci » and explain you are just looking.',
          },
          {
            label: 'Merci, je regarde seulement.',
            correct: true,
            explanation: 'Polite, natural, and lets you browse at your own pace.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Expliquez poliment à un vendeur que vous regardez seulement, puis demandez votre taille.',
        en: 'Politely tell a shop assistant you are just looking, then ask for your size.',
        hint: 'Use « Merci, je regarde seulement » and « Vous auriez ça en taille M, s’il vous plaît ? ».',
      },
    ],
    related: ['bonjour-bonsoir-greetings', 'boulangerie-and-markets', 'metro-bus-public-spaces'],
  },
  {
    slug: 'apologising-and-declining',
    category: 'public-social',
    title: 'Saying No Politely & Apologising',
    frTitle: 'Refuser poliment et s’excuser',
    summary:
      'Decline invitations, extra food, or offers gracefully without sounding blunt, and apologise smoothly when you are running late.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'How to say no without sounding harsh',
        paragraphs: [
          'In French, a flat « Non » can feel abrupt unless cushioned with « merci », « malheureusement » (unfortunately), or « désolé(e) ». When declining a second helping at dinner, « Non merci, c’était délicieux mais je n’ai plus faim » reassures the host you loved the meal.',
          'When turning down an invitation, pair regret with appreciation: « C’est vraiment gentil, mais malheureusement je ne suis pas disponible ce soir. Une prochaine fois avec plaisir ! ».',
        ],
        highlightFr: 'C’est très gentil, mais malheureusement je ne pourrai pas venir ce soir.',
        highlightEn: 'That’s very kind, but unfortunately I won’t be able to come tonight.',
      },
      {
        heading: 'Apologising & reassuring others',
        paragraphs: [
          'If you are a few minutes late, text ahead with « Je suis vraiment désolé(e), j’aurai 10 minutes de retard ». When someone apologises to you for a small slip, reassure them warmly with « Ce n’est rien », « Pas de souci », or « Ne vous inquiétez pas ».',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Cushion every refusal with appreciation',
        detail: 'Start with « Merci » or « C’est gentil » before giving your reason.',
        exampleFr: 'Non merci, ça va aller !',
        exampleEn: 'No thank you, I’m all good!',
      },
      {
        type: 'do',
        title: 'Text ahead if you are more than 5 minutes late',
        detail: 'A quick message shows respect for the other person’s time.',
      },
      {
        type: 'dont',
        title: 'Don’t reply with a bare “Non” to a host or colleague',
        detail: 'Always add « merci » or « désolé(e) ».',
      },
      {
        type: 'dont',
        title: 'Don’t leave an apology hanging',
        detail: 'Reply with « Pas de problème » or « Ce n’est pas grave » so the other person feels at ease.',
      },
    ],
    phrases: [
      {
        fr: 'Non merci, ça va aller.',
        en: 'No thank you, I’m fine / I’ll manage.',
        register: 'Declining an offer',
      },
      {
        fr: 'Je suis désolé(e), j’ai un peu de retard.',
        en: 'I’m sorry, I’m running a little late.',
        register: 'Arriving late',
      },
      {
        fr: 'Malheureusement, je ne suis pas disponible.',
        en: 'Unfortunately, I’m not available.',
        register: 'Declining an invite',
      },
      {
        fr: 'Ce n’est rien / Pas de souci.',
        en: 'It’s nothing / No worries.',
        register: 'Accepting an apology',
      },
      {
        fr: 'Une prochaine fois avec plaisir !',
        en: 'Next time with pleasure!',
        register: 'Keeping the door open',
      },
    ],
    dialogue: {
      context: 'Declining a friend’s last-minute cinema invitation.',
      lines: [
        {
          speaker: 'Théo',
          fr: 'On va au cinéma ce soir à 20 h, tu veux venir avec nous ?',
          en: 'We’re going to the cinema tonight at 8 p.m., do you want to come with us?',
        },
        {
          speaker: 'Inès',
          fr: 'Oh, c’est super gentil de proposer ! Malheureusement, j’ai déjà un dîner ce soir.',
          en: 'Oh, that’s super kind to ask! Unfortunately, I already have a dinner tonight.',
        },
        {
          speaker: 'Théo',
          fr: 'Pas de souci, une prochaine fois alors !',
          en: 'No worries, next time then!',
        },
        {
          speaker: 'Inès',
          fr: 'Oui, avec grand plaisir ! Bonne séance !',
          en: 'Yes, with great pleasure! Enjoy the film!',
        },
      ],
    },
    quiz: [
      {
        question: 'Your host offers you a third slice of tart, and you are completely full. What is the best reply?',
        options: [
          {
            label: 'Non, j’ai trop mangé.',
            correct: false,
            explanation: 'This can sound slightly blunt; thank the host and compliment the tart first.',
          },
          {
            label: 'Non merci, elle est délicieuse, mais je n’ai vraiment plus faim !',
            correct: true,
            explanation: 'Warm, appreciative, and clearly polite.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Refusez poliment une invitation pour samedi soir et proposez une autre fois.',
        en: 'Politely decline an invitation for Saturday evening and suggest another time.',
        hint: 'Include « C’est gentil », « malheureusement », and « une prochaine fois avec plaisir ».',
      },
    ],
    related: ['polite-softeners', 'dinner-invitations-and-hosts', 'workplace-school-and-emails'],
  },
  {
    slug: 'phone-and-service-calls',
    category: 'public-social',
    title: 'Phone Calls, Bookings & Customer Service',
    frTitle: 'Au téléphone et pour prendre rendez-vous',
    summary:
      'Open a French phone call naturally with Allô or Bonjour, book a restaurant or doctor’s appointment, and ask someone to speak more slowly.',
    readingTime: '4 min read',
    sections: [
      {
        heading: 'Answering & starting a phone call',
        paragraphs: [
          'When answering a personal call, French speakers say « Allô ? » (never use « Allô » in person—only on the phone!). When calling a business, restaurant, or clinic, start directly with « Bonjour Monsieur / Madame » and state who you are or why you are calling.',
          'If the line is fast or unclear, never hesitate to ask « Pourriez-vous parler un peu plus lentement, s’il vous plaît ? »—most callers gladly slow down when asked politely.',
        ],
        highlightFr: 'Bonjour Madame, je vous appelle pour réserver une table pour ce soir.',
        highlightEn: 'Hello Madam, I’m calling to book a table for tonight.',
      },
      {
        heading: 'Ending a call politely',
        paragraphs: [
          'Wrap up service calls with « Je vous remercie, bonne journée, au revoir ! » rather than hanging up abruptly after « OK, merci ».',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'State your purpose clearly right after “Bonjour”',
        detail: 'Use « Je vous appelle pour… » (I’m calling to…) so the listener can direct you fast.',
        exampleFr: 'Bonjour, je vous appelle pour prendre rendez-vous.',
        exampleEn: 'Hello, I’m calling to make an appointment.',
      },
      {
        type: 'do',
        title: 'Ask politely if you need someone to slow down',
        detail: '« Excusez-moi, je suis en train d’apprendre le français, pourriez-vous répéter plus lentement ? » works wonders.',
      },
      {
        type: 'dont',
        title: 'Don’t say “Allô” when walking into a shop',
        detail: '« Allô » is strictly for telephone calls.',
      },
      {
        type: 'dont',
        title: 'Don’t hang up before exchanging “Au revoir”',
        detail: 'End with « Merci, bonne journée, au revoir ! ».',
      },
    ],
    phrases: [
      {
        fr: 'Allô, bonjour !',
        en: 'Hello? (answering the phone)',
        register: 'Telephone only',
      },
      {
        fr: 'Je vous appelle pour réserver…',
        en: 'I’m calling to book…',
        register: 'Bookings',
      },
      {
        fr: 'C’est à quel nom ?',
        en: 'What name is it under?',
        register: 'Receptionist question',
      },
      {
        fr: 'Pourriez-vous parler un peu plus lentement, s’il vous plaît ?',
        en: 'Could you speak a little more slowly, please?',
        register: 'Clarification',
      },
      {
        fr: 'Je vous remercie, au revoir !',
        en: 'Thank you, goodbye!',
        register: 'Closing the call',
      },
    ],
    dialogue: {
      context: 'Calling a bistro to book a table for four.',
      lines: [
        {
          speaker: 'Serveur',
          fr: 'Bistrot du Marché, bonjour !',
          en: 'Bistrot du Marché, hello!',
        },
        {
          speaker: 'Client',
          fr: 'Bonjour Monsieur, je vous appelle pour réserver une table pour quatre personnes demain soir à 20 h.',
          en: 'Hello Sir, I’m calling to book a table for four people tomorrow evening at 8 p.m.',
        },
        {
          speaker: 'Serveur',
          fr: 'Très bien, c’est à quel nom, s’il vous plaît ?',
          en: 'Very well, what name is it under, please?',
        },
        {
          speaker: 'Client',
          fr: 'Au nom de Martin. Merci beaucoup, bonne journée !',
          en: 'Under the name Martin. Thank you very much, have a good day!',
        },
      ],
    },
    quiz: [
      {
        question: 'You are calling a restaurant to book a table. How should you open once they answer?',
        options: [
          {
            label: 'Allô, table pour deux ce soir.',
            correct: false,
            explanation: 'Skip « Allô » when calling a business and include « Bonjour » and « s’il vous plaît ».',
          },
          {
            label: 'Bonjour, je vous appelle pour réserver une table pour deux ce soir, s’il vous plaît.',
            correct: true,
            explanation: 'Clear, polite, and natural.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Appelez un restaurant pour réserver une table pour trois personnes samedi à 19 h 30.',
        en: 'Call a restaurant to book a table for three people on Saturday at 7:30 p.m.',
        hint: 'Open with « Bonjour, je vous appelle pour réserver… » and close with « Merci, au revoir ».',
      },
    ],
    related: ['polite-softeners', 'cafe-restaurant-tipping', 'workplace-school-and-emails'],
  },
  {
    slug: 'workplace-school-and-emails',
    category: 'work-study',
    title: 'Workplace, School & Formal Correspondence',
    frTitle: 'Travail, études et courriels formels',
    summary:
      'Address teachers and managers properly, write clean French emails with Bonjour Madame/Monsieur, and choose between Cordialement and Veuillez agréer…',
    readingTime: '5 min read',
    sections: [
      {
        heading: 'In classrooms & French workplaces',
        paragraphs: [
          'In French schools and universities, students address teachers with « vous » and « Monsieur » or « Madame »—never by first name unless explicitly invited in a small seminar. In workplaces, morning greetings matter: walking past colleagues without saying « Bonjour » or « Salut, ça va ? » is noticed.',
          'When knocking on an office door, say « Bonjour, je vous dérange ? » before stepping in.',
        ],
        highlightFr: 'Madame, pourriez-vous m’expliquer ce point encore une fois ?',
        highlightEn: 'Madam, could you explain this point to me one more time?',
      },
      {
        heading: 'Opening & closing formal French emails',
        paragraphs: [
          'French email etiquette is more structured than English. Open with « Bonjour Madame, » or « Madame, Monsieur, » (when you don’t know the recipient’s name). Avoid « Cher / Chère » in business emails unless you actually know the person well.',
          'For everyday professional emails, « Cordialement, » or « Bien cordialement, » is crisp and polite. For official letters, university applications, or formal complaints, use a classic closing formula: « Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées. »',
        ],
      },
    ],
    dosAndDonts: [
      {
        type: 'do',
        title: 'Use “Cordialement” for standard work emails',
        detail: 'Pair it with a clear subject line and « Bonjour [Prénom / Madame / Monsieur], » at the top.',
        exampleFr: 'Bien cordialement, Camille Laurent',
        exampleEn: 'Kind regards, Camille Laurent',
      },
      {
        type: 'do',
        title: 'Reserve “Veuillez agréer…” for formal letters & applications',
        detail: 'Use it in cover letters, administrative requests, and formal correspondence.',
      },
      {
        type: 'dont',
        title: 'Don’t open a formal email with “Cher Monsieur” unless you know them',
        detail: 'In French, « Cher » feels personal; « Monsieur, » or « Bonjour Monsieur, » is standard.',
      },
      {
        type: 'dont',
        title: 'Don’t use “tu” with a professor or new client',
        detail: 'Keep vous in academic and external professional settings unless invited otherwise.',
      },
    ],
    phrases: [
      {
        fr: 'Madame, Monsieur,',
        en: 'Dear Sir or Madam,',
        register: 'Formal letter opening',
      },
      {
        fr: 'Je me permets de vous contacter au sujet de…',
        en: 'I am writing to contact you regarding…',
        register: 'Polite email opener',
      },
      {
        fr: 'Vous trouverez ci-joint…',
        en: 'Please find attached…',
        register: 'Sending attachments',
      },
      {
        fr: 'Bien cordialement,',
        en: 'Kind regards,',
        register: 'Standard professional sign-off',
      },
      {
        fr: 'Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.',
        en: 'Yours faithfully / Please accept my distinguished regards.',
        register: 'Very formal correspondence',
      },
    ],
    dialogue: {
      context: 'A university student speaks to a professor after a lecture.',
      lines: [
        {
          speaker: 'Étudiant',
          fr: 'Bonjour Madame, excusez-moi de vous déranger. Auriez-vous un moment ?',
          en: 'Hello Madam, excuse me for bothering you. Would you have a moment?',
        },
        {
          speaker: 'Professeure',
          fr: 'Bonjour ! Oui, bien sûr, je vous écoute.',
          en: 'Hello! Yes, of course, I’m listening.',
        },
        {
          speaker: 'Étudiant',
          fr: 'Je voulais vérifier la date limite pour le dossier. Est-ce bien vendredi ?',
          en: 'I wanted to check the deadline for the assignment. Is it indeed Friday?',
        },
        {
          speaker: 'Professeure',
          fr: 'Oui, vendredi avant 18 h par courriel. Bon courage !',
          en: 'Yes, Friday before 6 p.m. by email. Good luck!',
        },
      ],
    },
    quiz: [
      {
        question: 'Which closing fits an everyday email to a French colleague or teacher you already correspond with?',
        options: [
          {
            label: 'Bisous !',
            correct: false,
            explanation: '« Bisous » (kisses) is only for close friends and family.',
          },
          {
            label: 'Bien cordialement,',
            correct: true,
            explanation: '« Cordialement » / « Bien cordialement » is the standard polite email closing.',
          },
        ],
      },
    ],
    speakingPrompts: [
      {
        fr: 'Dictez un court courriel formel pour demander un renseignement sur un cours ou un stage.',
        en: 'Dictate a short formal email asking for information about a course or internship.',
        hint: 'Include « Madame, Monsieur, », « Je me permets de vous contacter… », and « Bien cordialement ».',
      },
    ],
    related: ['tu-vs-vous', 'polite-softeners', 'la-bise-and-handshakes'],
  },
];
