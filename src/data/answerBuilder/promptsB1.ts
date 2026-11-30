import { line as l, right as r, type Prompt } from './types';

/**
 * B1 prompts: opinion questions, richer opinion and reason phrases (À mon avis,
 * Ce qui me plaît, puisque, car), and a second time frame that may use the
 * imparfait inside a passé composé sentence or the futur simple. Hand-written.
 * See `types.ts` for the writing conventions `bank.test.ts` enforces.
 */
export const B1_PROMPTS: readonly Prompt[] = [
  {
    id: 'ab-free-3',
    topic: 'free-time',
    level: 'B1',
    fr: 'Parle-moi d’un loisir que tu pratiques régulièrement.',
    en: 'Tell me about a hobby you do regularly.',
    seed: l('Je fais de la photographie depuis deux ans.', 'I have been doing photography for two years.'),
    opinion: {
      right: r('À mon avis, c’est le meilleur moyen de découvrir sa ville', 'In my opinion it is the best way to discover your town', 'À mon avis'),
      wrong: [l('Parce que je regarde les choses autrement', 'Because I look at things differently'), l('J’ai un appareil photo que mon oncle m’a offert', 'I have a camera that my uncle gave me')],
    },
    reason: {
      right: r('puisque cela m’oblige à observer les détails autour de moi', 'since it makes me notice the details around me', 'puisque'),
      wrong: [l('et c’est vraiment une activité formidable', 'and it is truly a wonderful activity'), l('puisque mes voisins viennent d’acheter une voiture', 'since my neighbours have just bought a car')],
    },
    example: {
      right: r('Par exemple, en me promenant, je remarque des détails sur les vieux bâtiments.', 'For example, when I walk around, I notice details on old buildings.', 'Par exemple'),
      wrong: [l('Je pense vraiment que c’est un loisir intéressant, comme je l’ai dit.', 'I really think it is an interesting hobby, as I said.'), l('Par exemple, mon frère adore les jeux vidéo.', 'For example, my brother loves video games.')],
    },
    past: {
      relation: 'addition',
      right: r('Le mois dernier, j’ai participé à un concours et c’était une expérience inoubliable.', 'Last month I took part in a competition and it was an unforgettable experience.', 'j’ai participé'),
      mismatch: l('Le mois dernier, je participe à un concours et c’est une expérience inoubliable.', 'Last month I take part in a competition and it is an unforgettable experience.'),
    },
    future: {
      relation: 'addition',
      right: r('L’année prochaine, j’irai à un festival de photographie en Belgique.', 'Next year I will go to a photography festival in Belgium.', 'j’irai'),
      mismatch: l('L’année prochaine, je suis allé à un festival de photographie en Belgique.', 'Next year I went to a photography festival in Belgium.'),
    },
  },
  {
    id: 'ab-family-3',
    topic: 'family',
    level: 'B1',
    fr: 'Comment est ta relation avec tes parents ?',
    en: 'What is your relationship with your parents like?',
    seed: l('J’habite avec mes parents et nous parlons tous les soirs.', 'I live with my parents and we talk every evening.'),
    opinion: {
      right: r('Ce qui me plaît, c’est qu’ils respectent mes choix', 'What I like is that they respect my choices', 'Ce qui me plaît'),
      wrong: [l('Parce que nous avons les mêmes centres d’intérêt', 'Because we have the same interests'), l('Ma mère est infirmière et mon père est ingénieur', 'My mother is a nurse and my father is an engineer')],
    },
    reason: {
      right: r('car je me sens libre de leur dire ce que je pense', 'because I feel free to tell them what I think', 'car'),
      wrong: [l('et ça me rend très heureux', 'and it makes me very happy'), l('car la cuisine de ma grand-mère est délicieuse', 'because my grandmother’s cooking is delicious')],
    },
    example: {
      right: r('Par exemple, quand je veux changer d’option au lycée, ils m’écoutent avant de décider.', 'For example, when I want to change subject at school, they listen to me before deciding.', 'Par exemple'),
      wrong: [l('Ils respectent mes choix, c’est vrai, comme je l’ai expliqué.', 'They respect my choices, it is true, as I explained.'), l('Par exemple, le train arrive toujours en retard le matin.', 'For example, the train always arrives late in the morning.')],
    },
    past: {
      relation: 'contrast',
      right: r('L’année dernière, nous avons eu une grosse dispute à cause de mes résultats scolaires.', 'Last year we had a big argument because of my school results.', 'nous avons eu'),
      mismatch: l('L’année dernière, nous avons une grosse dispute à cause de mes résultats scolaires.', 'Last year we have a big argument because of my school results.'),
    },
    future: {
      relation: 'consequence',
      right: r('L’été prochain, je leur proposerai de partir ensemble en voyage pour passer plus de temps en famille.', 'Next summer I will suggest that we go on a trip together to spend more time as a family.', 'je leur proposerai'),
      mismatch: l('L’été prochain, je leur ai proposé de partir ensemble en voyage pour passer plus de temps en famille.', 'Next summer I suggested that we go on a trip together to spend more time as a family.'),
    },
  },
  {
    id: 'ab-school-3',
    topic: 'school',
    level: 'B1',
    fr: 'Que penses-tu de l’uniforme scolaire ?',
    en: 'What do you think of school uniform?',
    seed: l('Dans mon école, tous les élèves portent un uniforme.', 'In my school all the pupils wear a uniform.'),
    opinion: {
      right: r('À mon avis, c’est plutôt une bonne idée', 'In my opinion it is rather a good idea', 'À mon avis'),
      wrong: [l('Parce qu’on n’a pas à choisir ses vêtements chaque matin', 'Because you do not have to choose your clothes every morning'), l('L’uniforme de mon école est bleu et gris', 'My school uniform is blue and grey')],
    },
    reason: {
      right: r('car cela évite les différences entre les élèves riches et les élèves pauvres', 'because it avoids differences between rich and poor pupils', 'car'),
      wrong: [l('et je le trouve vraiment pratique', 'and I find it really practical'), l('car le professeur de sport est très gentil', 'because the sports teacher is very kind')],
    },
    example: {
      right: r('Par exemple, personne ne se moque de moi à cause de mes vêtements.', 'For example, nobody makes fun of me because of my clothes.', 'Par exemple'),
      wrong: [l('C’est une bonne idée, comme je viens de l’expliquer.', 'It is a good idea, as I have just explained.'), l('Par exemple, il pleut souvent en automne.', 'For example, it often rains in autumn.')],
    },
    past: {
      relation: 'contrast',
      right: r('L’année dernière, certains élèves ont refusé de porter l’uniforme.', 'Last year some pupils refused to wear the uniform.', 'ont refusé'),
      mismatch: l('L’année dernière, certains élèves refusent de porter l’uniforme.', 'Last year some pupils refuse to wear the uniform.'),
    },
    future: {
      relation: 'addition',
      right: r('L’année prochaine, nous porterons un nouveau pull avec le logo de l’école.', 'Next year we will wear a new jumper with the school logo.', 'nous porterons'),
      mismatch: l('L’année prochaine, nous avons porté un nouveau pull avec le logo de l’école.', 'Next year we wore a new jumper with the school logo.'),
    },
  },
  {
    id: 'ab-holidays-3',
    topic: 'holidays',
    level: 'B1',
    fr: 'Parle-moi de tes vacances idéales.',
    en: 'Tell me about your ideal holiday.',
    seed: l('Mes vacances idéales se passent dans un pays chaud, près de la mer.', 'My ideal holiday is in a hot country, near the sea.'),
    opinion: {
      right: r('Ce qui me plaît, c’est de pouvoir me détendre complètement', 'What I like is being able to relax completely', 'Ce qui me plaît'),
      wrong: [l('Parce que le stress de l’année disparaît tout de suite', 'Because the stress of the year disappears straight away'), l('Mes parents réservent toujours un hôtel avec piscine', 'My parents always book a hotel with a swimming pool')],
    },
    reason: {
      right: r('puisque je travaille beaucoup pendant l’année scolaire', 'since I work a lot during the school year', 'puisque'),
      wrong: [l('et c’est vraiment mon rêve', 'and it really is my dream'), l('puisque le directeur de mon école est malade', 'since my head teacher is ill')],
    },
    example: {
      right: r('Par exemple, je peux lire pendant des heures sur la plage sans penser aux devoirs.', 'For example, I can read for hours on the beach without thinking about homework.', 'Par exemple'),
      wrong: [l('J’ai besoin de me détendre, comme je l’ai déjà expliqué.', 'I need to relax, as I have already explained.'), l('Par exemple, le bus numéro douze passe devant la bibliothèque.', 'For example, bus number twelve goes past the library.')],
    },
    past: {
      relation: 'addition',
      right: r('L’été dernier, nous sommes allés en Grèce et j’ai adoré les petites îles.', 'Last summer we went to Greece and I loved the little islands.', 'nous sommes allés'),
      mismatch: l('L’été dernier, nous allons en Grèce et j’adore les petites îles.', 'Last summer we go to Greece and I love the little islands.'),
    },
    future: {
      relation: 'consequence',
      right: r('L’été prochain, je travaillerai en juillet pour payer un voyage en Italie.', 'Next summer I will work in July to pay for a trip to Italy.', 'je travaillerai'),
      mismatch: l('L’été prochain, j’ai travaillé en juillet pour payer un voyage en Italie.', 'Next summer I worked in July to pay for a trip to Italy.'),
    },
  },
  {
    id: 'ab-food-3',
    topic: 'food-health',
    level: 'B1',
    fr: 'Est-ce que les jeunes mangent trop de fast-food ?',
    en: 'Do young people eat too much fast food?',
    seed: l('Beaucoup de jeunes mangent du fast-food plusieurs fois par semaine.', 'Many young people eat fast food several times a week.'),
    opinion: {
      right: r('À mon avis, c’est un vrai problème pour la santé', 'In my opinion it is a real health problem', 'À mon avis'),
      wrong: [l('Parce que la publicité est partout et que les jeunes l’écoutent', 'Because advertising is everywhere and young people listen to it'), l('Il y a trois restaurants de burgers près de mon collège', 'There are three burger restaurants near my school')],
    },
    reason: {
      right: r('car ces repas sont souvent trop gras et trop salés', 'because these meals are often too fatty and too salty', 'car'),
      wrong: [l('et il faut vraiment faire attention', 'and you really have to be careful'), l('car la bibliothèque ferme à six heures', 'because the library closes at six')],
    },
    example: {
      right: r('Par exemple, mes amis boivent du soda à chaque repas et ils sont souvent fatigués.', 'For example, my friends drink fizzy drinks at every meal and they are often tired.', 'Par exemple'),
      wrong: [l('C’est un vrai problème, comme je l’ai dit plus tôt.', 'It is a real problem, as I said earlier.'), l('Par exemple, mon frère collectionne les timbres.', 'For example, my brother collects stamps.')],
    },
    past: {
      relation: 'contrast',
      right: r('Il y a un an, j’ai moi-même mangé du fast-food presque tous les jours sans penser aux risques.', 'A year ago I myself ate fast food almost every day without thinking about the risks.', 'j’ai moi-même mangé'),
      mismatch: l('Il y a un an, je mange moi-même du fast-food presque tous les jours sans penser aux risques.', 'A year ago I myself eat fast food almost every day without thinking about the risks.'),
    },
    future: {
      relation: 'addition',
      right: r('Le mois prochain, notre collège proposera un menu végétarien chaque jeudi.', 'Next month our school will offer a vegetarian menu every Thursday.', 'notre collège proposera'),
      mismatch: l('Le mois prochain, notre collège a proposé un menu végétarien chaque jeudi.', 'Next month our school offered a vegetarian menu every Thursday.'),
    },
  },
  {
    id: 'ab-town-2',
    topic: 'town',
    level: 'B1',
    fr: 'Est-ce que ta ville est bonne pour l’environnement ?',
    en: 'Is your town good for the environment?',
    seed: l('Dans ma ville, il y a des pistes cyclables et un système de recyclage.', 'In my town there are cycle lanes and a recycling system.'),
    opinion: {
      right: r('Je crois que c’est un bon début', 'I believe it is a good start', 'Je crois que'),
      wrong: [l('Parce que de plus en plus de gens utilisent leur vélo', 'Because more and more people use their bikes'), l('La mairie se trouve dans la rue principale', 'The town hall is on the main street')],
    },
    reason: {
      right: r('car les habitants commencent à changer leurs habitudes', 'because the inhabitants are starting to change their habits', 'car'),
      wrong: [l('et c’est déjà beaucoup', 'and that is already a lot'), l('car le marché a lieu le samedi matin', 'because the market takes place on Saturday morning')],
    },
    example: {
      right: r('Par exemple, beaucoup de personnes laissent leur voiture à la maison pour aller au travail.', 'For example, many people leave their car at home to go to work.', 'Par exemple'),
      wrong: [l('C’est un bon début, comme je le disais.', 'It is a good start, as I was saying.'), l('Par exemple, le glacier ouvre en juin.', 'For example, the ice-cream shop opens in June.')],
    },
    past: {
      relation: 'contrast',
      right: r('L’hiver dernier, la rivière a été très polluée à cause d’une usine.', 'Last winter the river was very polluted because of a factory.', 'a été très polluée'),
      mismatch: l('L’hiver dernier, la rivière est très polluée à cause d’une usine.', 'Last winter the river is very polluted because of a factory.'),
    },
    future: {
      relation: 'consequence',
      right: r('Le mois prochain, je participerai à une journée de nettoyage du parc pour aider ma ville.', 'Next month I will take part in a park clean-up day to help my town.', 'je participerai'),
      mismatch: l('Le mois prochain, j’ai participé à une journée de nettoyage du parc pour aider ma ville.', 'Next month I took part in a park clean-up day to help my town.'),
    },
  },
  {
    id: 'ab-work-2',
    topic: 'work',
    level: 'B1',
    fr: 'Est-ce que tu aimerais travailler à l’étranger ?',
    en: 'Would you like to work abroad?',
    seed: l('Je voudrais travailler dans un pays francophone un jour.', 'I would like to work in a French-speaking country one day.'),
    opinion: {
      right: r('À mon avis, ce serait une expérience très enrichissante', 'In my opinion it would be a very enriching experience', 'À mon avis'),
      wrong: [l('Parce qu’on rencontre des gens du monde entier', 'Because you meet people from all over the world'), l('Mon cousin habite à Montréal depuis trois ans', 'My cousin has lived in Montreal for three years')],
    },
    reason: {
      right: r('car on apprend à être plus indépendant et à mieux parler la langue', 'because you learn to be more independent and to speak the language better', 'car'),
      wrong: [l('et ce serait vraiment formidable', 'and it would be really wonderful'), l('car les billets de train augmentent chaque année', 'because train tickets go up every year')],
    },
    example: {
      right: r('Par exemple, après un an au Canada, on parle français avec beaucoup plus de confiance.', 'For example, after a year in Canada you speak French with much more confidence.', 'Par exemple'),
      wrong: [l('Ce serait enrichissant, comme je l’ai expliqué.', 'It would be enriching, as I explained.'), l('Par exemple, mon professeur de musique joue du piano.', 'For example, my music teacher plays the piano.')],
    },
    past: {
      relation: 'contrast',
      right: r('L’année dernière, j’ai passé une semaine à Paris et j’ai trouvé la vie très stressante.', 'Last year I spent a week in Paris and I found life very stressful.', 'j’ai passé'),
      mismatch: l('L’année dernière, je passe une semaine à Paris et je trouve la vie très stressante.', 'Last year I spend a week in Paris and I find life very stressful.'),
    },
    future: {
      relation: 'consequence',
      right: r('Après le lycée, je partirai en échange au Québec pour améliorer mon français.', 'After school I will go on an exchange to Quebec to improve my French.', 'je partirai'),
      mismatch: l('Après le lycée, je suis parti en échange au Québec pour améliorer mon français.', 'After school I went on an exchange to Quebec to improve my French.'),
    },
  },
  {
    id: 'ab-work-3',
    topic: 'work',
    level: 'B1',
    fr: 'Quel est le métier idéal pour toi ?',
    en: 'What is the ideal job for you?',
    seed: l('Je voudrais devenir ingénieur en environnement.', 'I would like to become an environmental engineer.'),
    opinion: {
      right: r('Ce qui me plaît, c’est de pouvoir protéger la planète', 'What I like is being able to protect the planet', 'Ce qui me plaît'),
      wrong: [l('Parce que le changement climatique est un problème sérieux', 'Because climate change is a serious problem'), l('Mon oncle travaille dans une usine de recyclage', 'My uncle works in a recycling plant')],
    },
    reason: {
      right: r('puisque les jeunes d’aujourd’hui seront les adultes de demain', 'since the young people of today will be the adults of tomorrow', 'puisque'),
      wrong: [l('et cela donne un vrai sens à ma vie', 'and it gives my life real meaning'), l('puisque mon bureau préféré est près de la fenêtre', 'since my favourite desk is near the window')],
    },
    example: {
      right: r('Par exemple, un ingénieur peut créer des systèmes pour réduire les déchets dans une ville.', 'For example, an engineer can create systems to reduce waste in a city.', 'Par exemple'),
      wrong: [l('Protéger la planète me plaît, comme je viens de le dire.', 'Protecting the planet appeals to me, as I have just said.'), l('Par exemple, mon frère prépare un gâteau au chocolat.', 'For example, my brother is making a chocolate cake.')],
    },
    past: {
      relation: 'addition',
      right: r('L’année dernière, j’ai visité une usine de recyclage avec mon collège.', 'Last year I visited a recycling plant with my school.', 'j’ai visité'),
      mismatch: l('L’année dernière, je visite une usine de recyclage avec mon collège.', 'Last year I visit a recycling plant with my school.'),
    },
    future: {
      relation: 'contrast',
      right: r('L’année prochaine, je devrai d’abord réussir mes examens.', 'Next year I will first have to pass my exams.', 'je devrai'),
      mismatch: l('L’année prochaine, j’ai dû d’abord réussir mes examens.', 'Next year I first had to pass my exams.'),
    },
  },
  {
    id: 'ab-tech-2',
    topic: 'technology',
    level: 'B1',
    fr: 'Que penses-tu des réseaux sociaux ?',
    en: 'What do you think of social media?',
    seed: l('J’utilise les réseaux sociaux pour rester en contact avec mes amis.', 'I use social media to stay in touch with my friends.'),
    opinion: {
      right: r('À mon avis, ils ont des avantages et des dangers', 'In my opinion they have advantages and dangers', 'À mon avis'),
      wrong: [l('Parce qu’on peut partager des photos avec tout le monde', 'Because you can share photos with everyone'), l('Mon profil a environ deux cents abonnés', 'My profile has about two hundred followers')],
    },
    reason: {
      right: r('puisqu’on peut y rencontrer des gens, mais aussi y perdre beaucoup de temps', 'since you can meet people there, but also lose a lot of time', 'puisqu’'),
      wrong: [l('et il faut vraiment faire attention', 'and you really have to be careful'), l('puisque le lundi, il y a un cours d’informatique', 'since on Mondays there is a computing lesson')],
    },
    example: {
      right: r('Par exemple, je parle chaque semaine avec mon cousin qui habite au Canada.', 'For example, every week I talk to my cousin who lives in Canada.', 'Par exemple'),
      wrong: [l('Ils ont des avantages, comme je l’ai déjà dit.', 'They have advantages, as I have already said.'), l('Par exemple, ma cuisine est jaune et blanche.', 'For example, my kitchen is yellow and white.')],
    },
    past: {
      relation: 'contrast',
      right: r('Le mois dernier, j’ai supprimé mon compte pendant une semaine pour mieux dormir.', 'Last month I deleted my account for a week to sleep better.', 'j’ai supprimé'),
      mismatch: l('Le mois dernier, je supprime mon compte pendant une semaine pour mieux dormir.', 'Last month I delete my account for a week to sleep better.'),
    },
    future: {
      relation: 'consequence',
      right: r('À partir de lundi, je limiterai mon temps d’écran à une heure par jour pour moins me fatiguer.', 'From Monday I will limit my screen time to one hour a day to get less tired.', 'je limiterai'),
      mismatch: l('À partir de lundi, j’ai limité mon temps d’écran à une heure par jour pour moins me fatiguer.', 'From Monday I limited my screen time to one hour a day to get less tired.'),
    },
  },
  {
    id: 'ab-tech-3',
    topic: 'technology',
    level: 'B1',
    fr: 'Est-ce que la technologie aide les élèves à mieux apprendre ?',
    en: 'Does technology help pupils to learn better?',
    seed: l('Dans ma classe, nous utilisons des tablettes pour certains cours.', 'In my class we use tablets for some lessons.'),
    opinion: {
      right: r('Je pense que c’est très utile', 'I think it is very useful', 'Je pense que'),
      wrong: [l('Parce que les élèves cherchent plus vite des informations', 'Because pupils find information faster'), l('Chaque élève a une tablette avec un chargeur', 'Every pupil has a tablet with a charger')],
    },
    reason: {
      right: r('car on peut trouver des informations et faire des exercices interactifs rapidement', 'because you can find information and do interactive exercises quickly', 'car'),
      wrong: [l('et les élèves aiment beaucoup ça', 'and the pupils like it a lot'), l('car la cantine propose des frites le jeudi', 'because the canteen serves chips on Thursdays')],
    },
    example: {
      right: r('Par exemple, en géographie, nous regardons des cartes en direct pour comprendre un pays.', 'For example, in geography we look at live maps to understand a country.', 'Par exemple'),
      wrong: [l('C’est très utile, je le répète encore.', 'It is very useful, I repeat again.'), l('Par exemple, ma grand-mère a un jardin avec des roses.', 'For example, my grandmother has a garden with roses.')],
    },
    past: {
      relation: 'addition',
      right: r('La semaine dernière, nous avons créé une présentation en groupe sur une tablette.', 'Last week we made a group presentation on a tablet.', 'nous avons créé'),
      mismatch: l('La semaine dernière, nous créons une présentation en groupe sur une tablette.', 'Last week we make a group presentation on a tablet.'),
    },
    future: {
      relation: 'contrast',
      right: r('Dans deux ans, il y aura peut-être trop d’écrans dans les écoles.', 'In two years there may be too many screens in schools.', 'il y aura'),
      mismatch: l('Dans deux ans, il y avait trop d’écrans dans les écoles.', 'In two years there were too many screens in schools.'),
    },
  },
];
