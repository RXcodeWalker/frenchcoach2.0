import type { GlossaryEntry } from './types';

/**
 * Shared mini-dictionary for high-frequency French function words, articles,
 * pronouns, prepositions, conjunctions, and core auxiliary forms so every
 * word in every graded reader supports instant tap-a-word lookup.
 */
export const COMMON_WORDS: Readonly<Record<string, GlossaryEntry>> = {
  // Articles & determiners
  le: { lemma: 'le', pos: 'm. def. article', en: 'the (masculine singular)', exampleFr: 'Le chat dort sur le canapé.', exampleEn: 'The cat is sleeping on the sofa.' },
  la: { lemma: 'la', pos: 'f. def. article', en: 'the (feminine singular)', exampleFr: 'La maison est près du parc.', exampleEn: 'The house is near the park.' },
  les: { lemma: 'les', pos: 'pl. def. article', en: 'the (plural)', exampleFr: 'Les élèves arrivent à huit heures.', exampleEn: 'The students arrive at eight o’clock.' },
  "l'": { lemma: "l'", pos: 'def. article (elided)', en: 'the (le/la before a vowel or mute h)', exampleFr: 'L’école ouvre tôt le matin.', exampleEn: 'The school opens early in the morning.' },
  un: { lemma: 'un', pos: 'm. indef. article', en: 'a / an / one (masculine)', exampleFr: 'J’ai acheté un livre français.', exampleEn: 'I bought a French book.' },
  une: { lemma: 'une', pos: 'f. indef. article', en: 'a / an / one (feminine)', exampleFr: 'Elle habite dans une petite rue.', exampleEn: 'She lives in a small street.' },
  des: { lemma: 'des', pos: 'pl. indef. / partitive article', en: 'some / (plural a)', exampleFr: 'Nous mangeons des fruits frais.', exampleEn: 'We eat fresh fruit.' },
  du: { lemma: 'du', pos: 'contraction (de + le)', en: 'some / of the / from the (masc.)', exampleFr: 'Je bois du thé le matin.', exampleEn: 'I drink tea in the morning.' },
  au: { lemma: 'au', pos: 'contraction (à + le)', en: 'to the / at the / in the (masc.)', exampleFr: 'Il va au cinéma ce soir.', exampleEn: 'He is going to the cinema tonight.' },
  aux: { lemma: 'aux', pos: 'contraction (à + les)', en: 'to the / at the (plural)', exampleFr: 'Elle parle aux visiteurs.', exampleEn: 'She is speaking to the visitors.' },
  ce: { lemma: 'ce', pos: 'dem. adj. / pronoun', en: 'this / that / it', exampleFr: 'Ce quartier est très calme.', exampleEn: 'This neighbourhood is very quiet.' },
  cet: { lemma: 'cet', pos: 'm. dem. adj.', en: 'this / that (before vowel or mute h)', exampleFr: 'Cet endroit est magnifique.', exampleEn: 'This place is magnificent.' },
  cette: { lemma: 'cette', pos: 'f. dem. adj.', en: 'this / that (feminine)', exampleFr: 'J’aime beaucoup cette chanson.', exampleEn: 'I really like this song.' },
  ces: { lemma: 'ces', pos: 'pl. dem. adj.', en: 'these / those', exampleFr: 'Ces photos sont superbes.', exampleEn: 'These photos are superb.' },
  mon: { lemma: 'mon', pos: 'poss. adj.', en: 'my (masc. or before vowel)', exampleFr: 'Mon frère joue au tennis.', exampleEn: 'My brother plays tennis.' },
  ma: { lemma: 'ma', pos: 'f. poss. adj.', en: 'my (feminine)', exampleFr: 'Ma sœur habite à Lyon.', exampleEn: 'My sister lives in Lyon.' },
  mes: { lemma: 'mes', pos: 'pl. poss. adj.', en: 'my (plural)', exampleFr: 'Mes amis arrivent demain.', exampleEn: 'My friends arrive tomorrow.' },
  ton: { lemma: 'ton', pos: 'poss. adj.', en: 'your (singular informal, masc.)', exampleFr: 'Où est ton sac ?', exampleEn: 'Where is your bag?' },
  ta: { lemma: 'ta', pos: 'f. poss. adj.', en: 'your (singular informal, fem.)', exampleFr: 'Ta chambre est très claire.', exampleEn: 'Your room is very bright.' },
  tes: { lemma: 'tes', pos: 'pl. poss. adj.', en: 'your (singular informal, plural)', exampleFr: 'N’oublie pas tes clés.', exampleEn: 'Don’t forget your keys.' },
  son: { lemma: 'son', pos: 'poss. adj.', en: 'his / her / its (masc.)', exampleFr: 'Il prend son vélo.', exampleEn: 'He takes his bike.' },
  sa: { lemma: 'sa', pos: 'f. poss. adj.', en: 'his / her / its (fem.)', exampleFr: 'Elle range sa chambre.', exampleEn: 'She tidies her room.' },
  ses: { lemma: 'ses', pos: 'pl. poss. adj.', en: 'his / her / its (plural)', exampleFr: 'Elle retrouve ses cousins.', exampleEn: 'She meets up with her cousins.' },
  notre: { lemma: 'notre', pos: 'poss. adj.', en: 'our (singular)', exampleFr: 'Notre lycée est près de la gare.', exampleEn: 'Our high school is near the station.' },
  nos: { lemma: 'nos', pos: 'pl. poss. adj.', en: 'our (plural)', exampleFr: 'Nos vacances commencent vendredi.', exampleEn: 'Our holidays start on Friday.' },
  votre: { lemma: 'votre', pos: 'poss. adj.', en: 'your (formal / plural)', exampleFr: 'Voici votre billet.', exampleEn: 'Here is your ticket.' },
  vos: { lemma: 'vos', pos: 'pl. poss. adj.', en: 'your (formal / plural)', exampleFr: 'Préparez vos affaires.', exampleEn: 'Prepare your things.' },
  leur: { lemma: 'leur', pos: 'poss. adj. / pronoun', en: 'their / to them', exampleFr: 'Leur maison a un grand jardin.', exampleEn: 'Their house has a big garden.' },
  leurs: { lemma: 'leurs', pos: 'pl. poss. adj.', en: 'their (plural)', exampleFr: 'Les enfants aiment leurs grands-parents.', exampleEn: 'The children love their grandparents.' },
  chaque: { lemma: 'chaque', pos: 'indef. adj.', en: 'each / every', exampleFr: 'Chaque matin, je prends un café.', exampleEn: 'Every morning, I have a coffee.' },
  tout: { lemma: 'tout', pos: 'adj. / pronoun / adv.', en: 'all / every / everything / quite', exampleFr: 'Tout est prêt pour le départ.', exampleEn: 'Everything is ready for departure.' },
  tous: { lemma: 'tout', pos: 'm. pl. adj. / pron.', en: 'all / everyone', exampleFr: 'Tous les magasins sont ouverts.', exampleEn: 'All the shops are open.' },
  toute: { lemma: 'tout', pos: 'f. sg. adj.', en: 'all / the whole (fem.)', exampleFr: 'Il a plu toute la journée.', exampleEn: 'It rained all day long.' },
  toutes: { lemma: 'tout', pos: 'f. pl. adj.', en: 'all (feminine plural)', exampleFr: 'Toutes les places sont occupées.', exampleEn: 'All the seats are taken.' },
  plusieurs: { lemma: 'plusieurs', pos: 'indef. adj.', en: 'several', exampleFr: 'Nous avons visité plusieurs musées.', exampleEn: 'We visited several museums.' },
  quelques: { lemma: 'quelques', pos: 'indef. adj.', en: 'a few / some', exampleFr: 'J’ai acheté quelques souvenirs.', exampleEn: 'I bought a few souvenirs.' },
  autre: { lemma: 'autre', pos: 'adj. / pronoun', en: 'other / another', exampleFr: 'Essayons une autre route.', exampleEn: 'Let’s try another road.' },
  autres: { lemma: 'autre', pos: 'pl. adj. / pron.', en: 'other / others', exampleFr: 'Les autres élèves arrivent bientôt.', exampleEn: 'The other students are arriving soon.' },
  même: { lemma: 'même', pos: 'adj. / adv.', en: 'same / even', exampleFr: 'Nous avons la même passion.', exampleEn: 'We have the same passion.' },

  // Pronouns & elided pronouns
  je: { lemma: 'je', pos: 'subject pronoun', en: 'I', exampleFr: 'Je parle un peu français.', exampleEn: 'I speak a little French.' },
  "j'": { lemma: "j'", pos: 'subject pronoun (elided)', en: 'I (je before vowel or mute h)', exampleFr: 'J’habite à Toulouse.', exampleEn: 'I live in Toulouse.' },
  tu: { lemma: 'tu', pos: 'subject pronoun', en: 'you (singular informal)', exampleFr: 'Tu viens avec nous ?', exampleEn: 'Are you coming with us?' },
  il: { lemma: 'il', pos: 'subject pronoun', en: 'he / it (masculine)', exampleFr: 'Il fait beau aujourd’hui.', exampleEn: 'The weather is nice today.' },
  elle: { lemma: 'elle', pos: 'subject pronoun', en: 'she / it (feminine)', exampleFr: 'Elle travaille à la bibliothèque.', exampleEn: 'She works at the library.' },
  on: { lemma: 'on', pos: 'subject pronoun', en: 'we / one / people', exampleFr: 'En France, on dîne vers vingt heures.', exampleEn: 'In France, people have dinner around 8 p.m.' },
  nous: { lemma: 'nous', pos: 'pronoun', en: 'we / us', exampleFr: 'Nous aimons voyager en train.', exampleEn: 'We like travelling by train.' },
  vous: { lemma: 'vous', pos: 'pronoun', en: 'you (plural or formal)', exampleFr: 'Vous prenez un dessert ?', exampleEn: 'Are you having a dessert?' },
  ils: { lemma: 'ils', pos: 'subject pronoun', en: 'they (masculine or mixed)', exampleFr: 'Ils jouent au foot au parc.', exampleEn: 'They play football at the park.' },
  elles: { lemma: 'elles', pos: 'subject pronoun', en: 'they (feminine plural)', exampleFr: 'Elles partent en vacances demain.', exampleEn: 'They are leaving on holiday tomorrow.' },
  me: { lemma: 'me', pos: 'object / refl. pronoun', en: 'me / myself', exampleFr: 'Tu me passes le sel ?', exampleEn: 'Can you pass me the salt?' },
  "m'": { lemma: "m'", pos: 'pronoun (elided)', en: 'me / myself (before vowel/h)', exampleFr: 'Je m’appelle Paul.', exampleEn: 'My name is Paul.' },
  te: { lemma: 'te', pos: 'object / refl. pronoun', en: 'you / yourself', exampleFr: 'Je te téléphone ce soir.', exampleEn: 'I’ll call you tonight.' },
  se: { lemma: 'se', pos: 'reflexive pronoun', en: 'himself / herself / oneself / each other', exampleFr: 'Ils se retrouvent après les cours.', exampleEn: 'They meet up after lessons.' },
  "s'": { lemma: "s'", pos: 'reflexive pronoun (elided)', en: 'himself / herself / itself (before vowel/h)', exampleFr: 'Elle s’occupe du jardin.', exampleEn: 'She takes care of the garden.' },
  "c'": { lemma: "c'", pos: 'dem. pronoun (elided)', en: 'it / this (ce before est)', exampleFr: 'C’est une excellente idée.', exampleEn: 'That’s an excellent idea.' },
  ça: { lemma: 'ça', pos: 'dem. pronoun', en: 'that / it', exampleFr: 'Ça coûte combien ?', exampleEn: 'How much does that cost?' },
  qui: { lemma: 'qui', pos: 'relative / interrog. pron.', en: 'who / which / that (subject)', exampleFr: 'C’est un film qui fait rire.', exampleEn: 'It is a film that makes you laugh.' },
  que: { lemma: 'que', pos: 'conj. / rel. pron.', en: 'that / whom / which / than', exampleFr: 'Le livre que je lis est passionnant.', exampleEn: 'The book that I am reading is gripping.' },
  "qu'": { lemma: "qu'", pos: 'conj. / rel. pron. (elided)', en: 'that / what (que before vowel/h)', exampleFr: 'Je pense qu’il va pleuvoir.', exampleEn: 'I think that it is going to rain.' },
  où: { lemma: 'où', pos: 'rel. / interrog. adv.', en: 'where / when', exampleFr: 'La ville où j’habite est ancienne.', exampleEn: 'The town where I live is old.' },
  dont: { lemma: 'dont', pos: 'relative pronoun', en: 'whose / of which / about which', exampleFr: 'Le roman dont je parle est court.', exampleEn: 'The novel I am talking about is short.' },
  y: { lemma: 'y', pos: 'adverbial pronoun', en: 'there / about it', exampleFr: 'Il y a beaucoup de monde.', exampleEn: 'There are a lot of people.' },
  en: { lemma: 'en', pos: 'preposition / pronoun', en: 'in / to / made of / some / of it', exampleFr: 'Nous partons en Bretagne en juillet.', exampleEn: 'We are going to Brittany in July.' },
  lui: { lemma: 'lui', pos: 'pronoun', en: 'him / to him / to her', exampleFr: 'Je lui écris un message.', exampleEn: 'I am writing a message to him/her.' },
  moi: { lemma: 'moi', pos: 'stressed pronoun', en: 'me', exampleFr: 'Viens avec moi !', exampleEn: 'Come with me!' },

  // Prepositions & conjunctions
  à: { lemma: 'à', pos: 'preposition', en: 'to / at / in', exampleFr: 'Je vais à la gare.', exampleEn: 'I am going to the station.' },
  de: { lemma: 'de', pos: 'preposition', en: 'of / from / about', exampleFr: 'Un verre de jus de pomme.', exampleEn: 'A glass of apple juice.' },
  "d'": { lemma: "d'", pos: 'preposition (elided)', en: 'of / from (de before vowel/h)', exampleFr: 'Beaucoup d’élèves prennent le bus.', exampleEn: 'Many students take the bus.' },
  dans: { lemma: 'dans', pos: 'preposition', en: 'in / inside / within', exampleFr: 'Les clés sont dans mon sac.', exampleEn: 'The keys are in my bag.' },
  sur: { lemma: 'sur', pos: 'preposition', en: 'on / onto / about', exampleFr: 'Le cahier est sur la table.', exampleEn: 'The notebook is on the table.' },
  sous: { lemma: 'sous', pos: 'preposition', en: 'under', exampleFr: 'Le chat dort sous la chaise.', exampleEn: 'The cat sleeps under the chair.' },
  avec: { lemma: 'avec', pos: 'preposition', en: 'with', exampleFr: 'Je sors avec mes amis.', exampleEn: 'I am going out with my friends.' },
  sans: { lemma: 'sans', pos: 'preposition', en: 'without', exampleFr: 'Un café sans sucre, s’il vous plaît.', exampleEn: 'A coffee without sugar, please.' },
  pour: { lemma: 'pour', pos: 'preposition', en: 'for / in order to', exampleFr: 'C’est un cadeau pour ma mère.', exampleEn: 'It is a gift for my mother.' },
  par: { lemma: 'par', pos: 'preposition', en: 'by / through / per', exampleFr: 'Nous passons par le parc.', exampleEn: 'We go through the park.' },
  chez: { lemma: 'chez', pos: 'preposition', en: 'at the home/shop of', exampleFr: 'Je vais chez mes grands-parents.', exampleEn: 'I am going to my grandparents’ house.' },
  entre: { lemma: 'entre', pos: 'preposition', en: 'between / among', exampleFr: 'La gare est entre deux places.', exampleEn: 'The station is between two squares.' },
  vers: { lemma: 'vers', pos: 'preposition', en: 'towards / around (time)', exampleFr: 'Nous dînons vers vingt heures.', exampleEn: 'We have dinner around 8 p.m.' },
  avant: { lemma: 'avant', pos: 'preposition / adv.', en: 'before', exampleFr: 'Lave-toi les mains avant le repas.', exampleEn: 'Wash your hands before the meal.' },
  après: { lemma: 'après', pos: 'preposition / adv.', en: 'after', exampleFr: 'Après les cours, je fais du sport.', exampleEn: 'After lessons, I do sport.' },
  pendant: { lemma: 'pendant', pos: 'preposition', en: 'during / for', exampleFr: 'Pendant l’été, il fait chaud.', exampleEn: 'During summer, it is warm.' },
  depuis: { lemma: 'depuis', pos: 'preposition', en: 'since / for (continuing now)', exampleFr: 'J’étudie le français depuis trois ans.', exampleEn: 'I have been studying French for three years.' },
  contre: { lemma: 'contre', pos: 'preposition', en: 'against', exampleFr: 'Le vélo est posé contre le mur.', exampleEn: 'The bike is leaning against the wall.' },
  et: { lemma: 'et', pos: 'conjunction', en: 'and', exampleFr: 'J’aime le pain et le fromage.', exampleEn: 'I like bread and cheese.' },
  ou: { lemma: 'ou', pos: 'conjunction', en: 'or', exampleFr: 'Tu préfères le thé ou le café ?', exampleEn: 'Do you prefer tea or coffee?' },
  mais: { lemma: 'mais', pos: 'conjunction', en: 'but', exampleFr: 'Il fait froid mais il y a du soleil.', exampleEn: 'It is cold, but it is sunny.' },
  donc: { lemma: 'donc', pos: 'conjunction', en: 'so / therefore', exampleFr: 'Il pleut, donc je prends un parapluie.', exampleEn: 'It’s raining, so I’m taking an umbrella.' },
  car: { lemma: 'car', pos: 'conjunction', en: 'because / for', exampleFr: 'Je reste ici car je suis fatigué.', exampleEn: 'I am staying here because I am tired.' },
  parce: { lemma: 'parce que', pos: 'conjunction', en: 'because (used with que)', exampleFr: 'J’adore Paris parce que c’est vivant.', exampleEn: 'I love Paris because it is lively.' },
  comme: { lemma: 'comme', pos: 'conjunction / adv.', en: 'like / as / since', exampleFr: 'Comme il fait beau, nous sortons.', exampleEn: 'Since the weather is nice, we are going out.' },
  si: { lemma: 'si', pos: 'conjunction / adv.', en: 'if / whether / so', exampleFr: 'Si tu veux, on peut y aller.', exampleEn: 'If you want, we can go.' },
  quand: { lemma: 'quand', pos: 'conjunction', en: 'when', exampleFr: 'Quand j’arrive, je te préviens.', exampleEn: 'When I arrive, I’ll let you know.' },
  lorsque: { lemma: 'lorsque', pos: 'conjunction', en: 'when', exampleFr: 'Lorsque le train arrive, on monte.', exampleEn: 'When the train arrives, we get on.' },
  alors: { lemma: 'alors', pos: 'adverb / conj.', en: 'then / so', exampleFr: 'Alors, on commence ?', exampleEn: 'So, shall we begin?' },
  puis: { lemma: 'puis', pos: 'adverb', en: 'then / next', exampleFr: 'Je déjeune, puis je révise.', exampleEn: 'I have lunch, then I revise.' },
  ensuite: { lemma: 'ensuite', pos: 'adverb', en: 'next / afterwards', exampleFr: 'Ensuite, nous visitons le musée.', exampleEn: 'Next, we visit the museum.' },
  enfin: { lemma: 'enfin', pos: 'adverb', en: 'finally / at last', exampleFr: 'Enfin, les vacances arrivent !', exampleEn: 'Finally, the holidays are arriving!' },

  // Negation & high-frequency adverbs
  ne: { lemma: 'ne', pos: 'negation particle', en: 'not (first half of ne…pas)', exampleFr: 'Je ne comprends pas.', exampleEn: 'I do not understand.' },
  "n'": { lemma: "n'", pos: 'negation particle (elided)', en: 'not (ne before vowel/h)', exampleFr: 'Il n’a pas le temps.', exampleEn: 'He does not have time.' },
  pas: { lemma: 'pas', pos: 'negation / noun', en: 'not (with ne) / step', exampleFr: 'Ce n’est pas loin.', exampleEn: 'It is not far.' },
  plus: { lemma: 'plus', pos: 'adverb', en: 'more / no longer (with ne)', exampleFr: 'C’est plus rapide en train.', exampleEn: 'It is faster by train.' },
  jamais: { lemma: 'jamais', pos: 'adverb', en: 'never / ever', exampleFr: 'Je n’oublie jamais mes clés.', exampleEn: 'I never forget my keys.' },
  rien: { lemma: 'rien', pos: 'pronoun', en: 'nothing / anything', exampleFr: 'Il n’y a rien dans le sac.', exampleEn: 'There is nothing in the bag.' },
  très: { lemma: 'très', pos: 'adverb', en: 'very', exampleFr: 'Ce gâteau est très bon.', exampleEn: 'This cake is very good.' },
  bien: { lemma: 'bien', pos: 'adverb', en: 'well / really / good', exampleFr: 'Tout va bien merci.', exampleEn: 'Everything is going well, thank you.' },
  aussi: { lemma: 'aussi', pos: 'adverb', en: 'also / too', exampleFr: 'J’aime aussi la musique.', exampleEn: 'I also like music.' },
  toujours: { lemma: 'toujours', pos: 'adverb', en: 'always / still', exampleFr: 'Elle arrive toujours à l’heure.', exampleEn: 'She always arrives on time.' },
  souvent: { lemma: 'souvent', pos: 'adverb', en: 'often', exampleFr: 'Nous allons souvent au marché.', exampleEn: 'We often go to the market.' },
  parfois: { lemma: 'parfois', pos: 'adverb', en: 'sometimes', exampleFr: 'Parfois, je lis le soir.', exampleEn: 'Sometimes I read in the evening.' },
  beaucoup: { lemma: 'beaucoup', pos: 'adverb', en: 'a lot / very much / many', exampleFr: 'Il y a beaucoup de touristes.', exampleEn: 'There are many tourists.' },
  peu: { lemma: 'peu', pos: 'adverb', en: 'little / few', exampleFr: 'J’ai un peu de temps libre.', exampleEn: 'I have a little free time.' },
  trop: { lemma: 'trop', pos: 'adverb', en: 'too / too much / too many', exampleFr: 'Il fait trop chaud aujourd’hui.', exampleEn: 'It is too hot today.' },
  assez: { lemma: 'assez', pos: 'adverb', en: 'quite / enough', exampleFr: 'Le film est assez court.', exampleEn: 'The film is fairly short.' },
  encore: { lemma: 'encore', pos: 'adverb', en: 'still / again / more', exampleFr: 'Tu veux encore du pain ?', exampleEn: 'Do you want some more bread?' },
  déjà: { lemma: 'déjà', pos: 'adverb', en: 'already', exampleFr: 'Il est déjà huit heures.', exampleEn: 'It is already eight o’clock.' },
  vraiment: { lemma: 'vraiment', pos: 'adverb', en: 'really / truly', exampleFr: 'C’est vraiment délicieux.', exampleEn: 'It is really delicious.' },
  seulement: { lemma: 'seulement', pos: 'adverb', en: 'only', exampleFr: 'Le trajet dure seulement dix minutes.', exampleEn: 'The journey lasts only ten minutes.' },
  ici: { lemma: 'ici', pos: 'adverb', en: 'here', exampleFr: 'J’habite ici depuis deux ans.', exampleEn: 'I have lived here for two years.' },
  là: { lemma: 'là', pos: 'adverb', en: 'there', exampleFr: 'Pose ton sac là.', exampleEn: 'Put your bag there.' },
  "aujourd'hui": { lemma: "aujourd'hui", pos: 'adverb', en: 'today', exampleFr: 'Aujourd’hui, nous visitons le Louvre.', exampleEn: 'Today, we are visiting the Louvre.' },
  demain: { lemma: 'demain', pos: 'adverb', en: 'tomorrow', exampleFr: 'Demain, j’ai cours à neuf heures.', exampleEn: 'Tomorrow, I have class at nine o’clock.' },
  hier: { lemma: 'hier', pos: 'adverb', en: 'yesterday', exampleFr: 'Hier, il a beaucoup neigé.', exampleEn: 'Yesterday, it snowed a lot.' },
  matin: { lemma: 'matin', pos: 'm. noun', en: 'morning', exampleFr: 'Le matin, je prends un thé.', exampleEn: 'In the morning, I have tea.' },
  deux: { lemma: 'deux', pos: 'number', en: 'two', exampleFr: 'Deux billets, s’il vous plaît.', exampleEn: 'Two tickets, please.' },
  oui: { lemma: 'oui', pos: 'adverb', en: 'yes', exampleFr: 'Oui, je suis d’accord.', exampleEn: 'Yes, I agree.' },
  non: { lemma: 'non', pos: 'adverb', en: 'no', exampleFr: 'Non, merci.', exampleEn: 'No, thank you.' },

  // Core conjugated forms of être, avoir, aller, faire
  suis: { lemma: 'être', pos: 'verb (1sg pres.)', en: 'am', exampleFr: 'Je suis content de te voir.', exampleEn: 'I am happy to see you.' },
  es: { lemma: 'être', pos: 'verb (2sg pres.)', en: 'are', exampleFr: 'Tu es prêt ?', exampleEn: 'Are you ready?' },
  est: { lemma: 'être', pos: 'verb (3sg pres.)', en: 'is', exampleFr: 'Paris est une grande ville.', exampleEn: 'Paris is a big city.' },
  sommes: { lemma: 'être', pos: 'verb (1pl pres.)', en: 'are', exampleFr: 'Nous sommes en avance.', exampleEn: 'We are early.' },
  êtes: { lemma: 'être', pos: 'verb (2pl pres.)', en: 'are', exampleFr: 'Vous êtes libre demain ?', exampleEn: 'Are you free tomorrow?' },
  sont: { lemma: 'être', pos: 'verb (3pl pres.)', en: 'are', exampleFr: 'Les croissants sont chauds.', exampleEn: 'The croissants are warm.' },
  étais: { lemma: 'être', pos: 'verb (imparfait)', en: 'was', exampleFr: 'J’étais très surpris.', exampleEn: 'I was very surprised.' },
  était: { lemma: 'être', pos: 'verb (imparfait)', en: 'was', exampleFr: 'Le temps était magnifique.', exampleEn: 'The weather was magnificent.' },
  été: { lemma: 'être / été', pos: 'past part. / m. noun', en: 'been / summer', exampleFr: 'Cet été, il a fait chaud.', exampleEn: 'This summer, it was warm.' },
  ai: { lemma: 'avoir', pos: 'verb (1sg pres.)', en: 'have', exampleFr: 'J’ai deux frères.', exampleEn: 'I have two brothers.' },
  as: { lemma: 'avoir', pos: 'verb (2sg pres.)', en: 'have', exampleFr: 'Tu as un stylo ?', exampleEn: 'Do you have a pen?' },
  a: { lemma: 'avoir', pos: 'verb (3sg pres.)', en: 'has (or forms passé composé)', exampleFr: 'Il a un chat noir.', exampleEn: 'He has a black cat.' },
  avons: { lemma: 'avoir', pos: 'verb (1pl pres.)', en: 'have', exampleFr: 'Nous avons cours de maths.', exampleEn: 'We have maths class.' },
  avez: { lemma: 'avoir', pos: 'verb (2pl pres.)', en: 'have', exampleFr: 'Vous avez l’heure ?', exampleEn: 'Do you have the time?' },
  ont: { lemma: 'avoir', pos: 'verb (3pl pres.)', en: 'have', exampleFr: 'Ils ont beaucoup d’idées.', exampleEn: 'They have lots of ideas.' },
  avait: { lemma: 'avoir', pos: 'verb (imparfait)', en: 'had / there was (il y avait)', exampleFr: 'Il y avait un grand marché.', exampleEn: 'There was a large market.' },
  vais: { lemma: 'aller', pos: 'verb (1sg pres.)', en: 'go / am going', exampleFr: 'Je vais à la boulangerie.', exampleEn: 'I am going to the bakery.' },
  va: { lemma: 'aller', pos: 'verb (3sg pres.)', en: 'goes / is going', exampleFr: 'Le train va partir.', exampleEn: 'The train is going to leave.' },
  allons: { lemma: 'aller', pos: 'verb (1pl pres.)', en: 'go / are going', exampleFr: 'Nous allons au parc.', exampleEn: 'We are going to the park.' },
  vont: { lemma: 'aller', pos: 'verb (3pl pres.)', en: 'go / are going', exampleFr: 'Ils vont en Espagne.', exampleEn: 'They are going to Spain.' },
  fait: { lemma: 'faire', pos: 'verb (3sg / pp)', en: 'does / makes / (weather) is', exampleFr: 'Il fait beau ce matin.', exampleEn: 'The weather is nice this morning.' },
  font: { lemma: 'faire', pos: 'verb (3pl pres.)', en: 'do / make', exampleFr: 'Les élèves font du sport.', exampleEn: 'The students do sport.' },
  peut: { lemma: 'pouvoir', pos: 'verb (3sg pres.)', en: 'can / is able to', exampleFr: 'On peut louer un vélo.', exampleEn: 'You can rent a bike.' },
  peuvent: { lemma: 'pouvoir', pos: 'verb (3pl pres.)', en: 'can / are able to', exampleFr: 'Les jeunes peuvent voter à dix-huit ans.', exampleEn: 'Young people can vote at eighteen.' },
  faut: { lemma: 'falloir', pos: 'impersonal verb', en: 'is necessary (il faut = one must)', exampleFr: 'Il faut arriver tôt.', exampleEn: 'It is necessary to arrive early.' },
};

export interface WordToken {
  kind: 'word' | 'punct';
  text: string;
  lookupKey?: string;
}

const WHOLE_APOSTROPHE_WORDS = new Set([
  "aujourd'hui",
  "quelqu'un",
  "quelqu'une",
  "d'accord",
  "d'abord",
]);

const ELIDED_PREFIXES = new Set([
  "l'",
  "d'",
  "j'",
  "n'",
  "s'",
  "c'",
  "m'",
  "t'",
  "qu'",
]);

/**
 * Splits a French sentence into interactive word tokens and non-word punctuation/spaces.
 * Handles straight and curly apostrophes, elided prefixes (l’, d’, j’, qu’, etc.),
 * and hyphenated compounds.
 */
export function tokenizeFrenchSentence(sentence: string): WordToken[] {
  const parts = sentence.split(/(\s+|[.,!?;:«»"()—–…]+)/);
  const tokens: WordToken[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (/^(\s+|[.,!?;:«»"()—–…]+)$/.test(part)) {
      tokens.push({ kind: 'punct', text: part });
      continue;
    }

    const normalized = part.replace(/’/g, "'");
    const lower = normalized.toLowerCase();

    if (WHOLE_APOSTROPHE_WORDS.has(lower)) {
      tokens.push({ kind: 'word', text: part, lookupKey: lower });
      continue;
    }

    const apoIndex = normalized.indexOf("'");
    if (apoIndex > 0 && apoIndex < part.length - 1) {
      const prefixRaw = part.slice(0, apoIndex + 1);
      const prefixLower = lower.slice(0, apoIndex + 1);
      const restRaw = part.slice(apoIndex + 1);
      const restLower = lower.slice(apoIndex + 1);
      if (ELIDED_PREFIXES.has(prefixLower)) {
        tokens.push({ kind: 'word', text: prefixRaw, lookupKey: prefixLower });
        tokens.push({ kind: 'word', text: restRaw, lookupKey: restLower });
        continue;
      }
    }

    tokens.push({ kind: 'word', text: part, lookupKey: lower });
  }

  return tokens;
}

export function lookupWord(
  lookupKey: string,
  passageGlossary: Readonly<Record<string, GlossaryEntry>>,
): GlossaryEntry | undefined {
  const key = lookupKey.toLowerCase().replace(/’/g, "'");
  return passageGlossary[key] ?? COMMON_WORDS[key];
}
