import { line as l, right as r, type Prompt } from './types';

/**
 * A2 prompts: everyday questions, the present as the plain answer, and a second
 * time frame in the passé composé or the futur proche. Hand-written.
 * See `types.ts` for the writing conventions `bank.test.ts` enforces.
 */
export const A2_PROMPTS: readonly Prompt[] = [
  {
    id: 'ab-free-1',
    topic: 'free-time',
    level: 'A2',
    fr: 'Qu’est-ce que tu fais pendant ton temps libre ?',
    en: 'What do you do in your free time?',
    seed: l('Pendant mon temps libre, je joue au foot avec mes amis.', 'In my free time I play football with my friends.'),
    opinion: {
      right: r('J’adore ça', 'I love it', 'J’adore'),
      wrong: [l('Parce que ça me détend', 'Because it relaxes me'), l('Nous jouons dans le parc près de chez moi', 'We play in the park near my home')],
    },
    reason: {
      right: r('parce que c’est amusant et que ça me détend', 'because it is fun and it relaxes me', 'parce que'),
      wrong: [l('et c’est vraiment super', 'and it is really great'), l('parce que j’ai un chien à la maison', 'because I have a dog at home')],
    },
    example: {
      right: r('Par exemple, après un match, je dors beaucoup mieux.', 'For example, after a match I sleep much better.', 'Par exemple'),
      wrong: [l('C’est vraiment amusant, comme je l’ai déjà dit.', 'It is really fun, as I already said.'), l('Par exemple, ma mère travaille dans une banque.', 'For example, my mother works in a bank.')],
    },
    past: {
      relation: 'addition',
      right: r('Le week-end dernier, nous avons gagné un match important.', 'Last weekend we won an important match.', 'nous avons gagné'),
      mismatch: l('Le week-end dernier, nous gagnons un match important.', 'Last weekend we win an important match.'),
    },
    future: {
      relation: 'consequence',
      right: r('Le week-end prochain, je vais m’inscrire dans un club de foot pour progresser.', 'Next weekend I am going to join a football club to improve.', 'je vais m’inscrire'),
      mismatch: l('Le week-end prochain, je me suis inscrit dans un club de foot pour progresser.', 'Next weekend I joined a football club to improve.'),
    },
  },
  {
    id: 'ab-free-2',
    topic: 'free-time',
    level: 'A2',
    fr: 'Tu aimes regarder des films ?',
    en: 'Do you like watching films?',
    seed: l('Oui, je regarde souvent des films le vendredi soir.', 'Yes, I often watch films on Friday evenings.'),
    opinion: {
      right: r('Je trouve ça génial', 'I find it great', 'Je trouve'),
      wrong: [l('Parce qu’on voit des histoires différentes', 'Because you see different stories'), l('Il y a un grand cinéma dans mon quartier', 'There is a big cinema in my area')],
    },
    reason: {
      right: r('parce qu’on peut oublier ses problèmes et rire en famille', 'because you can forget your problems and laugh as a family', 'parce qu’'),
      wrong: [l('et c’est un très bon passe-temps', 'and it is a very good pastime'), l('parce que mon frère a un nouveau vélo', 'because my brother has a new bike')],
    },
    example: {
      right: r('Par exemple, ma comédie préférée me fait toujours rire.', 'For example, my favourite comedy always makes me laugh.', 'Par exemple'),
      wrong: [l('C’est génial, comme je viens de le dire.', 'It is great, as I have just said.'), l('Par exemple, je prends le bus pour aller au collège.', 'For example, I take the bus to school.')],
    },
    past: {
      relation: 'contrast',
      right: r('Le week-end dernier, nous avons vu un film très ennuyeux.', 'Last weekend we saw a very boring film.', 'nous avons vu'),
      mismatch: l('Le week-end dernier, nous voyons un film très ennuyeux.', 'Last weekend we see a very boring film.'),
    },
    future: {
      relation: 'addition',
      right: r('Samedi prochain, je vais voir le nouveau film de super-héros.', 'Next Saturday I am going to see the new superhero film.', 'je vais voir'),
      mismatch: l('Samedi prochain, j’ai vu le nouveau film de super-héros.', 'Next Saturday I saw the new superhero film.'),
    },
  },
  {
    id: 'ab-family-1',
    topic: 'family',
    level: 'A2',
    fr: 'Décris ta famille.',
    en: 'Describe your family.',
    seed: l('Dans ma famille, nous sommes quatre : mes parents, ma sœur et moi.', 'There are four of us in my family: my parents, my sister and me.'),
    opinion: {
      right: r('Je trouve ma famille formidable', 'I think my family is wonderful', 'Je trouve'),
      wrong: [l('Parce qu’on rit beaucoup ensemble', 'Because we laugh a lot together'), l('Mon père travaille dans un hôpital', 'My father works in a hospital')],
    },
    reason: {
      right: r('parce que nous sommes toujours là les uns pour les autres', 'because we are always there for each other', 'parce que'),
      wrong: [l('et c’est vraiment une famille super', 'and it is really a great family'), l('parce que j’habite près de la mer', 'because I live near the sea')],
    },
    example: {
      right: r('Par exemple, ma sœur m’aide toujours avec mes devoirs.', 'For example, my sister always helps me with my homework.', 'Par exemple'),
      wrong: [l('Ma famille est formidable, je le répète.', 'My family is wonderful, I repeat.'), l('Par exemple, mon prof de maths est très strict.', 'For example, my maths teacher is very strict.')],
    },
    past: {
      relation: 'addition',
      right: r('Le week-end dernier, nous avons fêté l’anniversaire de ma mère.', 'Last weekend we celebrated my mother’s birthday.', 'nous avons fêté'),
      mismatch: l('Le week-end dernier, nous fêtons l’anniversaire de ma mère.', 'Last weekend we celebrate my mother’s birthday.'),
    },
    future: {
      relation: 'consequence',
      right: r('Le week-end prochain, je vais préparer un gâteau pour remercier mes parents.', 'Next weekend I am going to make a cake to thank my parents.', 'je vais préparer'),
      mismatch: l('Le week-end prochain, j’ai préparé un gâteau pour remercier mes parents.', 'Next weekend I made a cake to thank my parents.'),
    },
  },
  {
    id: 'ab-family-2',
    topic: 'family',
    level: 'A2',
    fr: 'Tu t’entends bien avec tes amis ?',
    en: 'Do you get on well with your friends?',
    seed: l('Oui, j’ai trois bons amis au collège.', 'Yes, I have three good friends at school.'),
    opinion: {
      right: r('Pour moi, l’amitié est très importante', 'For me, friendship is very important', 'Pour moi'),
      wrong: [l('Parce qu’on peut tout se dire', 'Because you can tell each other everything'), l('Nous nous voyons tous les jours au collège', 'We see each other every day at school')],
    },
    reason: {
      right: r('parce qu’un bon ami est toujours là quand on a un problème', 'because a good friend is always there when you have a problem', 'parce qu’'),
      wrong: [l('et c’est une valeur essentielle', 'and it is an essential value'), l('parce que le professeur donne beaucoup de devoirs', 'because the teacher gives a lot of homework')],
    },
    example: {
      right: r('Par exemple, quand je suis triste, Léa m’écoute et me fait rire.', 'For example, when I am sad, Léa listens to me and makes me laugh.', 'Par exemple'),
      wrong: [l('L’amitié est très importante, je le répète.', 'Friendship is very important, I repeat.'), l('Par exemple, ma voisine a un chat noir.', 'For example, my neighbour has a black cat.')],
    },
    past: {
      relation: 'contrast',
      right: r('Le mois dernier, nous nous sommes disputés à cause d’un malentendu.', 'Last month we argued because of a misunderstanding.', 'nous nous sommes disputés'),
      mismatch: l('Le mois dernier, nous nous disputons à cause d’un malentendu.', 'Last month we argue because of a misunderstanding.'),
    },
    future: {
      relation: 'addition',
      right: r('Le week-end prochain, nous allons organiser une fête chez moi.', 'Next weekend we are going to organise a party at my place.', 'nous allons organiser'),
      mismatch: l('Le week-end prochain, nous avons organisé une fête chez moi.', 'Next weekend we organised a party at my place.'),
    },
  },
  {
    id: 'ab-school-1',
    topic: 'school',
    level: 'A2',
    fr: 'Parle-moi de ton école.',
    en: 'Tell me about your school.',
    seed: l('Mon école est grande et moderne, et j’y vais en bus.', 'My school is big and modern, and I go there by bus.'),
    opinion: {
      right: r('Je l’aime beaucoup', 'I like it a lot', 'Je l’aime'),
      wrong: [l('Parce que le collège a un très bon gymnase', 'Because the school has a very good gym'), l('Il y a environ mille élèves dans l’école', 'There are about a thousand pupils at the school')],
    },
    reason: {
      right: r('parce que les profs sont sympas et que les cours sont intéressants', 'because the teachers are nice and the lessons are interesting', 'parce que'),
      wrong: [l('et je m’y sens très bien', 'and I feel very good there'), l('parce que mon cousin habite à Londres', 'because my cousin lives in London')],
    },
    example: {
      right: r('Par exemple, en sciences, nous faisons souvent des expériences amusantes.', 'For example, in science we often do fun experiments.', 'Par exemple'),
      wrong: [l('Les cours sont intéressants, comme je l’ai dit.', 'The lessons are interesting, as I said.'), l('Par exemple, mon père prend le train pour aller au travail.', 'For example, my father takes the train to work.')],
    },
    past: {
      relation: 'addition',
      right: r('Le mois dernier, nous avons visité un musée avec la classe.', 'Last month we visited a museum with the class.', 'nous avons visité'),
      mismatch: l('Le mois dernier, nous visitons un musée avec la classe.', 'Last month we visit a museum with the class.'),
    },
    future: {
      relation: 'consequence',
      right: r('L’année prochaine, je vais m’inscrire au club de théâtre pour rencontrer d’autres élèves.', 'Next year I am going to join the drama club to meet other pupils.', 'je vais m’inscrire'),
      mismatch: l('L’année prochaine, je me suis inscrit au club de théâtre pour rencontrer d’autres élèves.', 'Next year I joined the drama club to meet other pupils.'),
    },
  },
  {
    id: 'ab-school-2',
    topic: 'school',
    level: 'A2',
    fr: 'Quelles sont tes matières préférées et pourquoi ?',
    en: 'What are your favourite subjects and why?',
    seed: l('Ma matière préférée, c’est l’histoire.', 'My favourite subject is history.'),
    opinion: {
      right: r('Je trouve que c’est passionnant', 'I find it fascinating', 'Je trouve que'),
      wrong: [l('Parce qu’on apprend beaucoup sur le passé', 'Because you learn a lot about the past'), l('Nous avons ce cours le mardi et le jeudi', 'We have this lesson on Tuesdays and Thursdays')],
    },
    reason: {
      right: r('parce qu’on apprend comment les gens vivaient autrefois', 'because you learn how people used to live', 'parce qu’'),
      wrong: [l('et c’est ma matière favorite', 'and it is my favourite subject'), l('parce que la cantine ouvre à midi', 'because the canteen opens at noon')],
    },
    example: {
      right: r('Par exemple, nous étudions la vie des rois et des reines de France.', 'For example, we study the lives of the kings and queens of France.', 'Par exemple'),
      wrong: [l('C’est passionnant, je le répète.', 'It is fascinating, I repeat.'), l('Par exemple, mon chien aime courir dans le jardin.', 'For example, my dog likes running in the garden.')],
    },
    past: {
      relation: 'contrast',
      right: r('Le trimestre dernier, j’ai eu un examen très difficile.', 'Last term I had a very difficult exam.', 'j’ai eu'),
      mismatch: l('Le trimestre dernier, j’ai un examen très difficile.', 'Last term I have a very difficult exam.'),
    },
    future: {
      relation: 'addition',
      right: r('L’année prochaine, nous allons visiter un château avec la classe.', 'Next year we are going to visit a castle with the class.', 'nous allons visiter'),
      mismatch: l('L’année prochaine, nous avons visité un château avec la classe.', 'Next year we visited a castle with the class.'),
    },
  },
  {
    id: 'ab-holidays-1',
    topic: 'holidays',
    level: 'A2',
    fr: 'Tu aimes voyager ?',
    en: 'Do you like travelling?',
    seed: l('Oui, je voyage avec ma famille deux fois par an.', 'Yes, I travel with my family twice a year.'),
    opinion: {
      right: r('Pour moi, voyager est un grand plaisir', 'For me, travelling is a great pleasure', 'Pour moi'),
      wrong: [l('Parce que j’adore la plage et le soleil', 'Because I love the beach and the sun'), l('Nous allons souvent en Espagne en voiture', 'We often go to Spain by car')],
    },
    reason: {
      right: r('parce qu’on découvre de nouvelles cultures et qu’on goûte de nouveaux plats', 'because you discover new cultures and taste new dishes', 'parce qu’'),
      wrong: [l('et c’est vraiment un grand plaisir', 'and it really is a great pleasure'), l('parce que mon téléphone est tout neuf', 'because my phone is brand new')],
    },
    example: {
      right: r('Par exemple, en Espagne, on mange très tard et on se couche après minuit.', 'For example, in Spain people eat very late and go to bed after midnight.', 'Par exemple'),
      wrong: [l('C’est un grand plaisir, comme je l’ai déjà précisé.', 'It is a great pleasure, as I have already said.'), l('Par exemple, mon cahier de maths est dans mon sac.', 'For example, my maths notebook is in my bag.')],
    },
    past: {
      relation: 'addition',
      right: r('L’été dernier, nous avons passé deux semaines au bord de la mer.', 'Last summer we spent two weeks at the seaside.', 'nous avons passé'),
      mismatch: l('L’été dernier, nous passons deux semaines au bord de la mer.', 'Last summer we spend two weeks at the seaside.'),
    },
    future: {
      relation: 'contrast',
      right: r('L’été prochain, nous allons rester à la maison pour économiser de l’argent.', 'Next summer we are going to stay at home to save money.', 'nous allons rester'),
      mismatch: l('L’été prochain, nous sommes restés à la maison pour économiser de l’argent.', 'Next summer we stayed at home to save money.'),
    },
  },
  {
    id: 'ab-holidays-2',
    topic: 'holidays',
    level: 'A2',
    fr: 'Tu préfères les vacances à la mer ou à la montagne ?',
    en: 'Do you prefer holidays by the sea or in the mountains?',
    seed: l('En général, je passe mes vacances à la montagne.', 'Usually I spend my holidays in the mountains.'),
    opinion: {
      right: r('Je préfère la montagne', 'I prefer the mountains', 'Je préfère'),
      wrong: [l('Parce que l’air y est très pur', 'Because the air there is very clean'), l('Notre chalet est près d’un petit village', 'Our chalet is near a small village')],
    },
    reason: {
      right: r('parce que j’aime faire des randonnées et respirer l’air frais', 'because I like hiking and breathing fresh air', 'parce que'),
      wrong: [l('et je m’y sens vraiment bien', 'and I feel really good there'), l('parce que mon oncle est dentiste', 'because my uncle is a dentist')],
    },
    example: {
      right: r('Par exemple, chaque matin, nous marchons jusqu’à un lac magnifique.', 'For example, every morning we walk to a beautiful lake.', 'Par exemple'),
      wrong: [l('J’aime la montagne, comme je l’ai dit.', 'I like the mountains, as I said.'), l('Par exemple, ma tante habite à côté d’une boulangerie.', 'For example, my aunt lives next to a bakery.')],
    },
    past: {
      relation: 'contrast',
      right: r('L’hiver dernier, j’ai passé une semaine à la mer et c’était très agréable.', 'Last winter I spent a week at the seaside and it was very pleasant.', 'j’ai passé'),
      mismatch: l('L’hiver dernier, je passe une semaine à la mer et c’est très agréable.', 'Last winter I spend a week at the seaside and it is very pleasant.'),
    },
    future: {
      relation: 'addition',
      right: r('L’été prochain, nous allons faire du camping dans les Alpes.', 'Next summer we are going to go camping in the Alps.', 'nous allons faire'),
      mismatch: l('L’été prochain, nous avons fait du camping dans les Alpes.', 'Next summer we went camping in the Alps.'),
    },
  },
  {
    id: 'ab-food-1',
    topic: 'food-health',
    level: 'A2',
    fr: 'Tu manges sainement ?',
    en: 'Do you eat healthily?',
    seed: l('Je mange des fruits et des légumes tous les jours.', 'I eat fruit and vegetables every day.'),
    opinion: {
      right: r('Je pense que c’est très important', 'I think it is very important', 'Je pense que'),
      wrong: [l('Parce que je veux rester en forme', 'Because I want to stay fit'), l('Ma mère achète les légumes au marché', 'My mother buys the vegetables at the market')],
    },
    reason: {
      right: r('parce que cela me donne de l’énergie pour faire du sport', 'because it gives me energy to do sport', 'parce que'),
      wrong: [l('et c’est vraiment bon pour le corps', 'and it is really good for the body'), l('parce que mon voisin a un très grand jardin', 'because my neighbour has a very big garden')],
    },
    example: {
      right: r('Par exemple, avant un match, je mange toujours une banane et des pâtes.', 'For example, before a match I always eat a banana and some pasta.', 'Par exemple'),
      wrong: [l('C’est très important, comme je l’ai dit.', 'It is very important, as I said.'), l('Par exemple, l’autobus passe toutes les dix minutes.', 'For example, the bus comes every ten minutes.')],
    },
    past: {
      relation: 'contrast',
      right: r('Le week-end dernier, j’ai mangé trop de gâteaux à une fête.', 'Last weekend I ate too much cake at a party.', 'j’ai mangé'),
      mismatch: l('Le week-end dernier, je mange trop de gâteaux à une fête.', 'Last weekend I eat too much cake at a party.'),
    },
    future: {
      relation: 'consequence',
      right: r('Demain, je vais préparer une grande salade pour manger encore plus sainement.', 'Tomorrow I am going to make a big salad to eat even more healthily.', 'je vais préparer'),
      mismatch: l('Demain, j’ai préparé une grande salade pour manger encore plus sainement.', 'Tomorrow I made a big salad to eat even more healthily.'),
    },
  },
  {
    id: 'ab-food-2',
    topic: 'food-health',
    level: 'A2',
    fr: 'Quel est ton plat préféré ?',
    en: 'What is your favourite dish?',
    seed: l('Mon plat préféré, c’est la pizza.', 'My favourite dish is pizza.'),
    opinion: {
      right: r('Je l’adore', 'I love it', 'Je l’adore'),
      wrong: [l('Parce que c’est rapide à préparer', 'Because it is quick to make'), l('On en vend dans toutes les rues de ma ville', 'They sell it in every street of my town')],
    },
    reason: {
      right: r('parce qu’elle est délicieuse et qu’on peut la partager avec ses amis', 'because it is delicious and you can share it with your friends', 'parce qu’'),
      wrong: [l('et elle est toujours très bonne', 'and it is always very good'), l('parce que mon école est loin du centre', 'because my school is far from the centre')],
    },
    example: {
      right: r('Par exemple, le samedi soir, nous en commandons une grande pour toute la famille.', 'For example, on Saturday evenings we order a big one for the whole family.', 'Par exemple'),
      wrong: [l('Elle est délicieuse, comme je viens de le dire.', 'It is delicious, as I have just said.'), l('Par exemple, mon cousin joue de la guitare.', 'For example, my cousin plays the guitar.')],
    },
    past: {
      relation: 'addition',
      right: r('Le week-end dernier, j’ai mangé une pizza géante avec mes amis.', 'Last weekend I ate a giant pizza with my friends.', 'j’ai mangé'),
      mismatch: l('Le week-end dernier, je mange une pizza géante avec mes amis.', 'Last weekend I eat a giant pizza with my friends.'),
    },
    future: {
      relation: 'contrast',
      right: r('Le mois prochain, je vais arrêter les plats gras pour être en forme.', 'Next month I am going to stop eating fatty food to get fit.', 'je vais arrêter'),
      mismatch: l('Le mois prochain, j’ai arrêté les plats gras pour être en forme.', 'Next month I stopped eating fatty food to get fit.'),
    },
  },
  {
    id: 'ab-town-1',
    topic: 'town',
    level: 'A2',
    fr: 'Décris ta ville.',
    en: 'Describe your town.',
    seed: l('J’habite dans une petite ville près de la mer.', 'I live in a small town near the sea.'),
    opinion: {
      right: r('J’aime beaucoup ma ville', 'I like my town a lot', 'J’aime'),
      wrong: [l('Parce qu’il y a un grand parc au centre', 'Because there is a big park in the centre'), l('Il y a environ vingt mille habitants', 'There are about twenty thousand inhabitants')],
    },
    reason: {
      right: r('parce qu’elle est calme et qu’on peut aller partout à pied', 'because it is quiet and you can walk everywhere', 'parce qu’'),
      wrong: [l('et c’est ma ville préférée', 'and it is my favourite town'), l('parce que mon oncle a une moto rouge', 'because my uncle has a red motorbike')],
    },
    example: {
      right: r('Par exemple, je vais au collège à pied en dix minutes.', 'For example, I walk to school in ten minutes.', 'Par exemple'),
      wrong: [l('Elle est très calme, comme je l’ai dit.', 'It is very quiet, as I said.'), l('Par exemple, mon cousin joue au tennis.', 'For example, my cousin plays tennis.')],
    },
    past: {
      relation: 'addition',
      right: r('L’année dernière, la mairie a construit un nouveau skatepark.', 'Last year the town hall built a new skatepark.', 'a construit'),
      mismatch: l('L’année dernière, la mairie construit un nouveau skatepark.', 'Last year the town hall builds a new skatepark.'),
    },
    future: {
      relation: 'contrast',
      right: r('L’année prochaine, ils vont fermer le cinéma du centre-ville.', 'Next year they are going to close the cinema in the town centre.', 'ils vont fermer'),
      mismatch: l('L’année prochaine, ils ont fermé le cinéma du centre-ville.', 'Next year they closed the cinema in the town centre.'),
    },
  },
  {
    id: 'ab-town-3',
    topic: 'town',
    level: 'A2',
    fr: 'Qu’est-ce qu’il y a à faire dans ta ville pour les jeunes ?',
    en: 'What is there for young people to do in your town?',
    seed: l('Dans ma ville, il y a un cinéma, une piscine et un centre sportif.', 'In my town there is a cinema, a swimming pool and a sports centre.'),
    opinion: {
      right: r('Je trouve que c’est suffisant', 'I think it is enough', 'Je trouve que'),
      wrong: [l('Parce qu’on peut sortir avec ses amis', 'Because you can go out with your friends'), l('Le centre sportif est près de la gare', 'The sports centre is near the station')],
    },
    reason: {
      right: r('parce que nous avons beaucoup d’activités différentes', 'because we have a lot of different activities', 'parce que'),
      wrong: [l('et ce n’est jamais ennuyeux', 'and it is never boring'), l('parce que ma tante a un bureau en ville', 'because my aunt has an office in town')],
    },
    example: {
      right: r('Par exemple, à la piscine, on peut nager ou jouer au water-polo.', 'For example, at the pool you can swim or play water polo.', 'Par exemple'),
      wrong: [l('C’est suffisant, je le répète.', 'It is enough, I repeat.'), l('Par exemple, il fait chaud en été.', 'For example, it is hot in summer.')],
    },
    past: {
      relation: 'addition',
      right: r('Le week-end dernier, nous avons nagé à la piscine jusqu’au soir.', 'Last weekend we swam at the pool until the evening.', 'nous avons nagé'),
      mismatch: l('Le week-end dernier, nous nageons à la piscine jusqu’au soir.', 'Last weekend we swim at the pool until the evening.'),
    },
    future: {
      relation: 'addition',
      right: r('L’été prochain, la ville va ouvrir une nouvelle patinoire.', 'Next summer the town is going to open a new ice rink.', 'la ville va ouvrir'),
      mismatch: l('L’été prochain, la ville a ouvert une nouvelle patinoire.', 'Next summer the town opened a new ice rink.'),
    },
  },
  {
    id: 'ab-work-1',
    topic: 'work',
    level: 'A2',
    fr: 'Qu’est-ce que tu veux faire plus tard ?',
    en: 'What do you want to do later in life?',
    seed: l('Plus tard, je voudrais travailler à l’hôpital.', 'Later I would like to work in a hospital.'),
    opinion: {
      right: r('Je pense que c’est un métier magnifique', 'I think it is a wonderful job', 'Je pense que'),
      wrong: [l('Parce qu’on aide les autres tous les jours', 'Because you help other people every day'), l('L’hôpital se trouve à vingt minutes de chez moi', 'The hospital is twenty minutes from my home')],
    },
    reason: {
      right: r('parce qu’on peut sauver des vies et aider les malades', 'because you can save lives and help sick people', 'parce qu’'),
      wrong: [l('et c’est un métier très respecté', 'and it is a very respected job'), l('parce que mon vélo est cassé', 'because my bike is broken')],
    },
    example: {
      right: r('Par exemple, ma tante est infirmière et elle adore son travail.', 'For example, my aunt is a nurse and she loves her work.', 'Par exemple'),
      wrong: [l('C’est un métier magnifique, comme je l’ai dit.', 'It is a wonderful job, as I said.'), l('Par exemple, le facteur passe à dix heures.', 'For example, the postman comes at ten o’clock.')],
    },
    past: {
      relation: 'addition',
      right: r('L’été dernier, j’ai fait un stage dans une clinique vétérinaire.', 'Last summer I did work experience at a vet’s clinic.', 'j’ai fait'),
      mismatch: l('L’été dernier, je fais un stage dans une clinique vétérinaire.', 'Last summer I do work experience at a vet’s clinic.'),
    },
    future: {
      relation: 'consequence',
      right: r('L’année prochaine, je vais choisir des cours de biologie pour me préparer à ce métier.', 'Next year I am going to choose biology classes to prepare for this job.', 'je vais choisir'),
      mismatch: l('L’année prochaine, j’ai choisi des cours de biologie pour me préparer à ce métier.', 'Next year I chose biology classes to prepare for this job.'),
    },
  },
  {
    id: 'ab-tech-1',
    topic: 'technology',
    level: 'A2',
    fr: 'Tu utilises ton téléphone souvent ?',
    en: 'Do you use your phone often?',
    seed: l('Oui, j’utilise mon téléphone tous les jours.', 'Yes, I use my phone every day.'),
    opinion: {
      right: r('Je trouve ça très pratique', 'I find it very practical', 'Je trouve'),
      wrong: [l('Parce qu’on peut parler avec ses amis à tout moment', 'Because you can talk to your friends at any time'), l('Mon téléphone est noir et il a un grand écran', 'My phone is black and has a big screen')],
    },
    reason: {
      right: r('parce que je peux écouter de la musique et envoyer des messages', 'because I can listen to music and send messages', 'parce que'),
      wrong: [l('et c’est vraiment utile', 'and it is really useful'), l('parce que ma grand-mère fait du jardinage', 'because my grandmother does gardening')],
    },
    example: {
      right: r('Par exemple, dans le bus, j’écoute ma playlist préférée.', 'For example, on the bus I listen to my favourite playlist.', 'Par exemple'),
      wrong: [l('C’est très pratique, comme je l’ai dit.', 'It is very practical, as I said.'), l('Par exemple, mon frère mange des pommes.', 'For example, my brother is eating apples.')],
    },
    past: {
      relation: 'contrast',
      right: r('Le mois dernier, j’ai cassé l’écran de mon téléphone.', 'Last month I broke my phone screen.', 'j’ai cassé'),
      mismatch: l('Le mois dernier, je casse l’écran de mon téléphone.', 'Last month I break my phone screen.'),
    },
    future: {
      relation: 'consequence',
      right: r('Le mois prochain, je vais acheter une coque solide pour protéger mon téléphone.', 'Next month I am going to buy a strong case to protect my phone.', 'je vais acheter'),
      mismatch: l('Le mois prochain, j’ai acheté une coque solide pour protéger mon téléphone.', 'Next month I bought a strong case to protect my phone.'),
    },
  },
];
