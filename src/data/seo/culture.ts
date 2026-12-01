import type { CulturePage } from './idiomCultureTypes';

export const CULTURE_PAGES: readonly CulturePage[] = [
  {
    slug: 'french-food',
    title: 'French food culture',
    frTitle: 'La gastronomie',
    intro:
      'Meals structure the French day — petit-déjeuner, déjeuner, goûter for children, dîner — and food is how families and regions show identity. For learners, talking about what you eat is an easy way to sound natural in conversation.',
    illustration: '🥐',
    sections: [
      {
        heading: 'Meal rhythm',
        body:
          'Lunch remains the main hot meal for many schoolchildren and workers, even when it is only 45 minutes in the cantine. Dinner is lighter but social. That rhythm explains why “on déjeune à midi” sounds normal while English might say “we have lunch”.',
        examples: [
          { fr: 'Je déjeune à la cantine le lundi.', en: 'I have lunch in the canteen on Mondays.' },
          { fr: 'On prend le goûter à seize heures.', en: 'We have afternoon snack at four o’clock.' },
        ],
      },
      {
        heading: 'Bread and the boulangerie',
        body:
          'The boulangerie is a daily stop in many towns: baguette tradition, croissants le dimanche, gâteaux for birthdays. Running out of bread is a small domestic crisis — dashing out for une baguette is a cultural reflex, not just hunger.',
      },
      {
        heading: 'Regional pride',
        body:
          'Every area has a signature: choucroute in Alsace, bouillabaisse in Marseille, galettes in Brittany. Mentioning a local dish in speaking shows cultural awareness without needing Michelin-level vocabulary.',
      },
    ],
    related: ['french-festivals', 'french-regions', 'school-life-in-france'],
  },
  {
    slug: 'french-festivals',
    title: 'Festivals in France',
    frTitle: 'Les fêtes',
    intro:
      'National holidays mix republican history with local traditions. Learners often meet them in reading and listening — knowing what is celebrated helps you follow small talk and news clips.',
    illustration: '🎆',
    sections: [
      {
        heading: '14 July — la fête nationale',
        body:
          'Bastille Day marks the 1789 storming of the Bastille and the modern French Republic. Towns hold défilés (parades), bals populaires (street dances) and feux d’artifice (fireworks). “Bon 14 Juillet” is the greeting, not “happy Bastille Day” in English style.',
      },
      {
        heading: 'Carnival and local fêtes',
        body:
          'Nice, Dunkirk and Guadeloupe run famous carnivals with floats and costumes before Lent. Villages hold fêtes votives or fêtes patronales in summer — church fairs, roast chicken, pétanque tournaments. These are useful past-tense stories: “L’été dernier, j’ai vu le défilé…”',
      },
      {
        heading: 'Christmas and la galette',
        body:
          'Christmas markets spread across eastern France from late November. On 6 January, Epiphany, families share la galette des rois — puff pastry with frangipane and a hidden fève (charm). Whoever finds the fève wears the paper crown.',
      },
    ],
    related: ['french-food', 'french-music', 'francophone-world'],
  },
  {
    slug: 'french-music',
    title: 'French music and what learners hear',
    frTitle: 'La musique',
    intro:
      'From chanson to rap, French radio mixes English and French hits. Students use music for accent and slang exposure — with the caveat that lyrics are not always exam-safe register.',
    illustration: '🎵',
    sections: [
      {
        heading: 'Chanson and pop',
        body:
          'Edith Piaf and Jacques Brel are classics teachers still cite. Modern charts feature Stromae, Angèle, Aya Nakamura — global sounds with French lyrics. Listening helps fixed expressions stick because choruses repeat.',
      },
      {
        heading: 'Rap and banlieue voices',
        body:
          'French rap grew from Marseille and the Paris banlieues in the 1990s. Artists like MC Solaar, Orelsan and Ninho bring verlan and street vocabulary. Great for comprehension; choose carefully if you are mining phrases for school speaking.',
      },
      {
        heading: 'Festivals and concerts',
        body:
          'Les Francofolies, Rock en Seine and Eurockéennes draw huge crowds each summer. Local salles des fêtes host smaller gigs — another easy speaking topic: who you went with, whether it was cher, if the acoustique was good.',
      },
    ],
    related: ['french-festivals', 'francophone-world', 'french-regions'],
  },
  {
    slug: 'french-regions',
    title: 'Regions of France',
    frTitle: 'Les régions',
    intro:
      'France is divided into régions (13 mainland plus overseas). Each has a préfecture, accents, dishes and sometimes its own language (breton, occitan, alsacien). Geography questions are common in IGCSE-style conversation.',
    illustration: '🗺️',
    sections: [
      {
        heading: 'North to south',
        body:
          'Hauts-de-France and Normandy face the Channel; Île-de-France holds Paris; Provence-Alpes-Côte d’Azur is Mediterranean sun. Contrasts in weather and industry give you compare-and-contrast sentences examiners like.',
      },
      {
        heading: 'Overseas regions',
        body:
          'Guadeloupe, Martinique, Guyane, La Réunion and Mayotte are fully part of France — deputies in the National Assembly, euros in the till, but tropical climate and Creole influence. Mentioning them shows you know France is more than Paris.',
      },
      {
        heading: 'Why regions matter in speech',
        body:
          'Saying you prefer la montagne en Savoie or la plage en Bretagne adds detail. Link transport (TGV, ferry) and food (cheese, seafood) and you have a developed answer without inventing marks.',
      },
    ],
    related: ['french-food', 'school-life-in-france', 'francophone-world'],
  },
  {
    slug: 'francophone-world',
    title: 'The francophone world',
    frTitle: 'La francophonie',
    intro:
      'French is an official language in dozens of countries across Africa, the Caribbean, the Pacific and Europe. The Organisation internationale de la Francophonie promotes cooperation — and gives learners rich topics beyond métropole stereotypes.',
    illustration: '🌍',
    sections: [
      {
        heading: 'Africa',
        body:
          'Senegal, Ivory Coast, Democratic Republic of Congo and Morocco (among others) use French in education, media and business alongside local languages. Dakar’s film festival and Abidjan’s fashion week show creative francophone hubs outside Europe.',
      },
      {
        heading: 'Canada and the Caribbean',
        body:
          'Québec’s French has distinct accent and vocabulary; Haitian Creole borrows heavily from French roots. Guadeloupe and Martinique switch between French and Creole daily. Comparing “French in Paris” with “French in Montréal” is a strong speaking angle.',
      },
      {
        heading: 'Why it matters for learners',
        body:
          'Examiners reward international awareness. Referencing a francophone artist, athlete or holiday destination proves French is a living world language — not only a school subject tied to one country.',
      },
    ],
    related: ['french-music', 'french-regions', 'french-festivals'],
  },
  {
    slug: 'school-life-in-france',
    title: 'School life in France',
    frTitle: 'La vie scolaire',
    intro:
      'Collège (11–15) and lycée (15–18) shape teenage routines: long days, Wednesday afternoons sometimes free, the Brevet then the Baccalauréat. Comparing with your own school is a familiar exam prompt.',
    illustration: '🎒',
    sections: [
      {
        heading: 'The school day',
        body:
          'Many schools start around 8:00 and finish 16:00 or later, with a lunch break that may go home. Wednesday used to be a half-day nationwide; reforms now vary by academy. Uniform is rare in state schools — liberté vestimentaire is normal.',
        examples: [
          { fr: 'Les cours commencent à huit heures.', en: 'Lessons start at eight o’clock.' },
          { fr: 'On a deux heures de cours le mercredi après-midi.', en: 'We have two hours of lessons on Wednesday afternoon.' },
        ],
      },
      {
        heading: 'Grades and stress',
        body:
          'Continuous assessment mixes with exams: the Brevet ends collège, the Bac ends lycée with specialties (spécialités) chosen in première. French teenagers speak openly about le stress du Bac — parallel to your own exam pressure narratives.',
      },
      {
        heading: 'Sport and associations',
        body:
          'Sport can be at school or in a club outside (often Wednesday or Saturday). Associations and conseil des délégués (student council) build teamwork vocabulary — useful when you describe hobbies and responsibilities in speaking.',
      },
    ],
    related: ['french-regions', 'french-food', 'francophone-world'],
  },
];

export function getCulturePage(slug: string): CulturePage | undefined {
  return CULTURE_PAGES.find((p) => p.slug === slug);
}