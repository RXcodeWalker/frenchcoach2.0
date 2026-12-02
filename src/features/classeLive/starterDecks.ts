import { BOSS_BANK } from '../bossBattle/bank';
import { BOSSES } from '../bossBattle/bosses';
import type { LiveQuestion } from './types';

/**
 * Ready-made decks, so a teacher can start a game in under a minute. Two kinds:
 *  - topic decks, hand-written here, one per IGCSE 0520 topic area — tap questions both ways
 *    plus a few "say it" ones. Choices are plausible neighbours from the same topic.
 *  - grammar decks, the Boss Battle bank's English → French sentences as "say it" questions
 *    (its first answer is the model; the rule becomes the note shown after the reveal).
 * Deck ids are permanent (a host's "last deck" refers to them). `starterDecks.test.ts` checks
 * every question against the server's limits.
 */
export interface StarterDeck {
  id: string;
  title: string;
  /** One line for the deck card. */
  blurb: string;
  group: 'topics' | 'grammar';
  questions: LiveQuestion[];
}

const c = (prompt: string, choices: string[], answer: number, note?: string): LiveQuestion => ({
  kind: 'choice', prompt, choices, answer, ...(note ? { note } : {}),
});
const s = (prompt: string, accept: string[], note?: string): LiveQuestion => ({
  kind: 'say', prompt, accept, ...(note ? { note } : {}),
});

const TOPIC_DECKS: StarterDeck[] = [
  {
    id: 'famille',
    title: 'Ma famille et moi',
    blurb: 'Family members, describing people and personality.',
    group: 'topics',
    questions: [
      c('la belle-mère', ['the grandmother', 'the stepmother', 'the aunt', 'the cousin'], 1, 'Belle-mère is a stepmother (or a mother-in-law).'),
      c('the uncle', ['le neveu', 'le cousin', 'l’oncle', 'le parrain'], 2),
      c('Il est bavard.', ['He is lazy.', 'He is chatty.', 'He is shy.', 'He is funny.'], 1),
      c('timide', ['shy', 'tired', 'kind', 'tidy'], 0),
      c('the eldest', ['le cadet', 'l’aîné', 'le jumeau', 'le benjamin'], 1, 'L’aîné(e) is the eldest; le cadet is the younger one.'),
      c('Elle a les yeux marron.', ['She has brown hair.', 'She has brown eyes.', 'She wears brown glasses.', 'She has a brown coat.'], 1, 'Marron never changes: les yeux marron.'),
      c('to get on well with', ['s’entendre bien avec', 'se disputer avec', 's’occuper de', 'se moquer de'], 0),
      c('gentille', ['mean', 'clever', 'kind', 'strict'], 2),
      s('I have two brothers.', ['J’ai deux frères.', 'J’ai 2 frères.']),
      s('My sister is funny.', ['Ma sœur est drôle.', 'Ma sœur est marrante.', 'Ma sœur est amusante.']),
      s('I am an only child.', ['Je suis fils unique.', 'Je suis fille unique.', 'Je suis enfant unique.']),
      s('He has short hair.', ['Il a les cheveux courts.']),
    ],
  },
  {
    id: 'college',
    title: 'Au collège',
    blurb: 'Subjects, opinions on school, rules and the school day.',
    group: 'topics',
    questions: [
      c('la récré', ['the canteen', 'break time', 'the lesson', 'homework'], 1),
      c('the timetable', ['l’emploi du temps', 'le bulletin', 'le cahier', 'la rentrée'], 0),
      c('les devoirs', ['the duties', 'the exams', 'homework', 'the rules'], 2),
      c('Je suis fort en maths.', ['I am bad at maths.', 'I am good at maths.', 'I hate maths.', 'I study maths.'], 1),
      c('the head teacher', ['le professeur', 'le directeur', 'le surveillant', 'l’élève'], 1),
      c('la rentrée', ['the return to school', 'the entrance', 'the school trip', 'the end of term'], 0),
      c('It is forbidden to…', ['Il faut…', 'Il est interdit de…', 'On peut…', 'Il est permis de…'], 1),
      c('l’uniforme scolaire', ['the school report', 'the school uniform', 'the school bag', 'the school bus'], 1),
      s('My favourite subject is history.', ['Ma matière préférée est l’histoire.', 'Ma matière préférée c’est l’histoire.']),
      s('I find science interesting.', ['Je trouve les sciences intéressantes.', 'Je trouve la science intéressante.']),
      s('We have six lessons a day.', ['Nous avons six cours par jour.', 'On a six cours par jour.', 'Nous avons 6 cours par jour.', 'On a 6 cours par jour.']),
      s('I do not like maths.', ['Je n’aime pas les maths.']),
    ],
  },
  {
    id: 'nourriture',
    title: 'La nourriture et les repas',
    blurb: 'Food, drink, meals and ordering in a café.',
    group: 'topics',
    questions: [
      c('les petits pois', ['the peas', 'the plums', 'the beans', 'the peppers'], 0),
      c('the strawberry', ['la framboise', 'la fraise', 'la cerise', 'la pêche'], 1),
      c('le goûter', ['the taste', 'the afternoon snack', 'the dessert', 'the starter'], 1),
      c('a slice of ham', ['une tranche de jambon', 'un morceau de fromage', 'une boîte de thon', 'un paquet de chips'], 0),
      c('Je suis végétarien.', ['I am vegan.', 'I am hungry.', 'I am vegetarian.', 'I am on a diet.'], 2),
      c('the bill, please', ['la carte, s’il vous plaît', 'l’addition, s’il vous plaît', 'le plat, s’il vous plaît', 'la monnaie, s’il vous plaît'], 1),
      c('épicé', ['sweet', 'salty', 'spicy', 'bitter'], 2),
      c('le plat principal', ['the main course', 'the side dish', 'the daily special', 'the starter'], 0),
      s('I would like a hot chocolate.', ['Je voudrais un chocolat chaud.']),
      s('I eat a lot of vegetables.', ['Je mange beaucoup de légumes.']),
      s('For breakfast I eat bread.', ['Au petit-déjeuner je mange du pain.', 'Pour le petit-déjeuner je mange du pain.']),
      s('I am thirsty.', ['J’ai soif.']),
    ],
  },
  {
    id: 'loisirs',
    title: 'Mon temps libre',
    blurb: 'Hobbies, sport, music, films and going out.',
    group: 'topics',
    questions: [
      c('la natation', ['sailing', 'swimming', 'nature', 'skating'], 1),
      c('to go for a walk', ['faire une promenade', 'faire du vélo', 'faire les magasins', 'faire la cuisine'], 0),
      c('un dessin animé', ['a drawing', 'a cartoon', 'a comic', 'a painting'], 1),
      c('I play the piano.', ['Je joue au piano.', 'Je joue du piano.', 'Je fais le piano.', 'Je joue le piano.'], 1, 'Instruments take jouer de; sports take jouer à.'),
      c('une séance', ['a session / screening', 'a seat', 'a season', 'a scene'], 0),
      c('the weekend', ['la semaine', 'le week-end', 'la soirée', 'le jour férié'], 1),
      c('Ça me détend.', ['It annoys me.', 'It relaxes me.', 'It tires me.', 'It scares me.'], 1),
      c('I go fishing.', ['Je vais à la pêche.', 'Je vais à la plage.', 'Je vais au poisson.', 'Je fais la pêche.'], 0),
      s('I play football with my friends.', ['Je joue au foot avec mes amis.', 'Je joue au football avec mes amis.', 'Je joue au foot avec mes copains.']),
      s('I like going to the cinema.', ['J’aime aller au cinéma.', 'J’aime bien aller au cinéma.']),
      s('Last weekend I went swimming.', ['Le week-end dernier je suis allé à la piscine.', 'Le week-end dernier je suis allée à la piscine.', 'Le week-end dernier j’ai nagé.', 'Le week-end dernier j’ai fait de la natation.']),
      s('I listen to music.', ['J’écoute de la musique.']),
    ],
  },
  {
    id: 'ville',
    title: 'En ville',
    blurb: 'Places in town, directions and shopping.',
    group: 'topics',
    questions: [
      c('la mairie', ['the town hall', 'the sea front', 'the market', 'the post office'], 0),
      c('the library', ['la librairie', 'la bibliothèque', 'la papeterie', 'la boulangerie'], 1, 'Une librairie is a bookshop — a classic false friend.'),
      c('Tournez à gauche.', ['Turn right.', 'Go straight on.', 'Turn left.', 'Go back.'], 2),
      c('opposite', ['à côté de', 'en face de', 'derrière', 'au coin de'], 1),
      c('la zone piétonne', ['the pedestrian area', 'the car park', 'the industrial estate', 'the playground'], 0),
      c('the butcher’s', ['la boucherie', 'la charcuterie', 'la pâtisserie', 'la poissonnerie'], 0),
      c('C’est loin d’ici ?', ['Is it near here?', 'Is it far from here?', 'Is it open today?', 'Is it this way?'], 1),
      c('les embouteillages', ['the traffic jams', 'the bottles', 'the roadworks', 'the traffic lights'], 0),
      s('Where is the station?', ['Où est la gare ?']),
      s('Go straight on.', ['Allez tout droit.', 'Va tout droit.', 'Continuez tout droit.']),
      s('There is a swimming pool in my town.', ['Il y a une piscine dans ma ville.']),
      s('How much does it cost?', ['Ça coûte combien ?', 'Combien ça coûte ?', 'C’est combien ?']),
    ],
  },
  {
    id: 'vacances',
    title: 'Les vacances et les voyages',
    blurb: 'Holidays, transport, hotels and the weather.',
    group: 'topics',
    questions: [
      c('un aller-retour', ['a single ticket', 'a return ticket', 'a round trip by car', 'a connection'], 1),
      c('the campsite', ['le camping', 'la colonie', 'la caravane', 'la campagne'], 0),
      c('Il fait beau.', ['It is raining.', 'It is cold.', 'The weather is nice.', 'It is windy.'], 2),
      c('I went by plane.', ['Je suis allé en avion.', 'Je suis allé à avion.', 'J’ai allé en avion.', 'Je vais en avion.'], 0, 'Aller takes être in the passé composé.'),
      c('la côte', ['the coast', 'the hill', 'the rib', 'the countryside'], 0),
      c('a double room', ['une chambre simple', 'une chambre double', 'une salle double', 'un lit double'], 1, 'Un lit double is a double bed.'),
      c('Il y avait du monde.', ['It was worldwide.', 'It was crowded.', 'There was nobody.', 'The world was there.'], 1),
      c('the suitcase', ['le sac', 'la valise', 'le billet', 'la clé'], 1),
      s('I went to the beach.', ['Je suis allé à la plage.', 'Je suis allée à la plage.']),
      s('Next year I am going to visit Spain.', ['L’année prochaine je vais visiter l’Espagne.']),
      s('It was hot.', ['Il faisait chaud.', 'Il a fait chaud.']),
      s('I stayed in a hotel.', ['Je suis resté dans un hôtel.', 'Je suis restée dans un hôtel.', 'J’ai logé dans un hôtel.']),
    ],
  },
  {
    id: 'sante',
    title: 'La santé et le corps',
    blurb: 'The body, illness, healthy living.',
    group: 'topics',
    questions: [
      c('J’ai mal à la tête.', ['I have a headache.', 'I have a sore throat.', 'I hurt my head.', 'I am dizzy.'], 0),
      c('the knee', ['le coude', 'le genou', 'la cheville', 'l’épaule'], 1),
      c('Je me sens fatigué.', ['I feel tired.', 'I feel sick.', 'I feel better.', 'I feel hungry.'], 0),
      c('to keep fit', ['se mettre en forme / garder la forme', 'se reposer', 'se soigner', 'se blesser'], 0),
      c('la grippe', ['the cold', 'the flu', 'the cough', 'the allergy'], 1),
      c('You should sleep more.', ['Tu dois manger plus.', 'Tu devrais dormir plus.', 'Tu dors trop.', 'Tu pourrais boire plus.'], 1),
      c('malsain', ['unhealthy', 'unhappy', 'ill', 'unsafe'], 0),
      c('the chemist’s', ['la chimie', 'la pharmacie', 'le médecin', 'l’hôpital'], 1),
      s('I have a sore throat.', ['J’ai mal à la gorge.']),
      s('I drink a lot of water.', ['Je bois beaucoup d’eau.']),
      s('Smoking is bad for your health.', ['Fumer est mauvais pour la santé.', 'Fumer, c’est mauvais pour la santé.']),
      s('I go to bed early.', ['Je me couche tôt.']),
    ],
  },
  {
    id: 'environnement',
    title: 'L’environnement',
    blurb: 'Pollution, recycling and protecting the planet.',
    group: 'topics',
    questions: [
      c('le réchauffement climatique', ['global warming', 'climate change', 'the heatwave', 'renewable energy'], 0),
      c('to recycle', ['réutiliser', 'recycler', 'réduire', 'jeter'], 1),
      c('les déchets', ['the deserts', 'the waste / rubbish', 'the damage', 'the drains'], 1),
      c('Il faut économiser l’eau.', ['We must save water.', 'Water is cheap.', 'We must drink water.', 'Water is expensive.'], 0),
      c('public transport', ['les transports routiers', 'les voitures de location', 'les transports en commun', 'les trajets à pied'], 2),
      c('une espèce menacée', ['an endangered species', 'a threatening space', 'a dangerous animal', 'a protected area'], 0),
      c('to turn off the light', ['allumer la lumière', 'éteindre la lumière', 'baisser la lumière', 'changer l’ampoule'], 1),
      c('la sécheresse', ['the drought', 'the flood', 'the storm', 'the dryer'], 0),
      s('I recycle paper.', ['Je recycle le papier.', 'Je recycle du papier.']),
      s('We must protect the planet.', ['Il faut protéger la planète.', 'Nous devons protéger la planète.', 'On doit protéger la planète.']),
      s('I go to school by bike.', ['Je vais au collège à vélo.', 'Je vais à l’école à vélo.', 'Je vais au collège en vélo.', 'Je vais à l’école en vélo.']),
      s('Pollution is a big problem.', ['La pollution est un grand problème.', 'La pollution, c’est un grand problème.', 'La pollution est un gros problème.']),
    ],
  },
  {
    id: 'travail',
    title: 'Le monde du travail',
    blurb: 'Jobs, work experience and future plans.',
    group: 'topics',
    questions: [
      c('un stage', ['a stage', 'work experience / internship', 'a staircase', 'a stadium'], 1),
      c('the nurse', ['l’infirmier / l’infirmière', 'l’ingénieur', 'le vendeur', 'le pompier'], 0),
      c('un métier', ['a job / trade', 'a metre', 'a meeting', 'a business'], 0),
      c('to earn money', ['dépenser de l’argent', 'gagner de l’argent', 'économiser de l’argent', 'prêter de l’argent'], 1),
      c('Je voudrais devenir avocat.', ['I would like to become a lawyer.', 'I would like to eat an avocado.', 'I want to be a doctor.', 'I would like to become a vet.'], 0),
      c('a part-time job', ['un petit boulot', 'un emploi à temps plein', 'un patron', 'un salaire'], 0),
      c('le chômage', ['unemployment', 'the job centre', 'the salary', 'the boss'], 0),
      c('the firefighter', ['le policier', 'le pompier', 'le facteur', 'le plombier'], 1),
      s('I would like to be a doctor.', ['Je voudrais être médecin.', 'J’aimerais être médecin.', 'Je voudrais devenir médecin.']),
      s('I work in a shop on Saturdays.', ['Je travaille dans un magasin le samedi.']),
      s('My father is a teacher.', ['Mon père est professeur.', 'Mon père est prof.', 'Mon père est enseignant.']),
      s('I want to go to university.', ['Je veux aller à l’université.', 'Je veux aller à la fac.']),
    ],
  },
  {
    id: 'nombres',
    title: 'Nombres, heure et dates',
    blurb: 'Numbers, telling the time, days and dates.',
    group: 'topics',
    questions: [
      c('soixante-dix', ['60', '70', '80', '17'], 1),
      c('quatre-vingt-dix', ['80', '90', '94', '19'], 1),
      c('Il est six heures et quart.', ['It is 6:15.', 'It is 6:45.', 'It is 5:45.', 'It is 6:30.'], 0),
      c('It is half past two.', ['Il est deux heures et demie.', 'Il est deux heures moins le quart.', 'Il est demi-deux.', 'Il est deux heures et quart.'], 0),
      c('le 1er mai', ['the 1st of March', 'the 1st of May', 'the 1st of June', 'the first Monday'], 1),
      c('Wednesday', ['mardi', 'mercredi', 'jeudi', 'vendredi'], 1),
      c('Il est midi moins dix.', ['It is 12:10.', 'It is 11:50.', 'It is 10:50.', 'It is 12:50.'], 1),
      c('quinze', ['5', '15', '50', '14'], 1),
      s('I am fifteen years old.', ['J’ai quinze ans.', 'J’ai 15 ans.']),
      s('My birthday is on the 3rd of June.', ['Mon anniversaire est le trois juin.', 'Mon anniversaire est le 3 juin.', 'Mon anniversaire, c’est le trois juin.', 'Mon anniversaire, c’est le 3 juin.']),
      s('It is eight o’clock.', ['Il est huit heures.', 'Il est 8 heures.', 'Il est 8h.']),
      s('Monday', ['lundi']),
    ],
  },
];

/** The Boss Battle sentences as "say it" decks — the speaking half of the game. */
const GRAMMAR_DECKS: StarterDeck[] = BOSSES.map((boss) => ({
  id: `grammar-${boss.id}`,
  title: boss.title.replace(/^The /, ''),
  blurb: `Say it in French: ${BOSS_BANK[boss.id].length} sentences, ${boss.name}.`,
  group: 'grammar' as const,
  questions: BOSS_BANK[boss.id].map((q): LiveQuestion => ({
    kind: 'say',
    prompt: q.english,
    accept: [...q.french].slice(0, 8),
    note: q.tip,
  })),
}));

export const STARTER_DECKS: readonly StarterDeck[] = [...TOPIC_DECKS, ...GRAMMAR_DECKS];

export function getStarterDeck(id: string): StarterDeck | undefined {
  return STARTER_DECKS.find((d) => d.id === id);
}
