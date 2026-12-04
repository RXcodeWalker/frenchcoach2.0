/**
 * Public-domain demo extracts for the IB DP French B HL individual-oral simulator (ibdp §7, §11).
 *
 * The simulator's real use is the learner pasting ~300-word extracts from their own two set works; these
 * demos only let someone try it. Rules (enforced by `__tests__/demoExtracts.test.ts`):
 * - works originally written in French whose author died before 1955 AND first published before 1930
 *   (public domain in every jurisdiction);
 * - text copied exactly from the cited fr.wikisource.org page — original spelling and punctuation kept
 *   (Molière's « alloit », « sauroit »); only whitespace normalised (non-breaking spaces → spaces,
 *   paragraphs and speeches separated by a blank line, a play's speaker heading on its own line);
 *   footnote markers and page numbers left out. Never edit a passage from memory: re-copy it.
 * - 250–350 words each, one passage with no internal cut.
 */

export interface DemoWork {
  id: string;
  title: string;
  author: string;
  authorDied: number;
  firstPublished: number;
  form: 'prose' | 'play' | 'poetry';
  /** The Wikisource page of the edition the extracts were copied from. */
  sourceUrl: string;
  /** The edition as Wikisource names it. */
  edition: string;
}

export interface DemoExtract {
  id: string;
  workId: string;
  /** Short French label shown in preparation. */
  label: string;
  text: string;
  /** The Wikisource page the passage was copied from. */
  sourceUrl: string;
}

/** French-aware word count: whitespace-separated tokens that contain at least one letter. */
export function wordCount(text: string): number {
  return text.split(/\s+/u).filter((token) => /\p{L}/u.test(token)).length;
}

export const DEMO_WORKS: readonly DemoWork[] = [
  {
    id: 'maupassant-la-parure',
    title: 'La Parure',
    author: 'Guy de Maupassant',
    authorDied: 1893,
    firstPublished: 1884,
    form: 'prose',
    sourceUrl: 'https://fr.wikisource.org/wiki/Contes_du_jour_et_de_la_nuit_(%C3%A9d._Flammarion,_1885)/La_Parure',
    edition: 'Contes du jour et de la nuit (éd. Flammarion, 1885)',
  },
  {
    id: 'moliere-fourberies-de-scapin',
    title: 'Les Fourberies de Scapin',
    author: 'Molière',
    authorDied: 1673,
    firstPublished: 1671,
    form: 'play',
    sourceUrl: 'https://fr.wikisource.org/wiki/Les_Fourberies_de_Scapin/%C3%89dition_Louandre,_1910',
    edition: 'Édition Louandre, 1910',
  },
];

export const DEMO_EXTRACTS: readonly DemoExtract[] = [
  {
    id: 'parure-le-bal',
    workId: 'maupassant-la-parure',
    label: 'Le bal',
    text:
    'Le jour de la fête arriva. Mme Loisel eut un succès. Elle était plus jolie que toutes, élégante, gracieuse, souriante et folle de joie. Tous les hommes la regardaient, demandaient son nom, cherchaient à être présentés. Tous les attachés du cabinet voulaient valser avec elle. Le ministre la remarqua.\n' +
    '\n' +
    'Elle dansait avec ivresse, avec emportement, grisée par le plaisir, ne pensant plus à rien, dans le triomphe de sa beauté, dans la gloire de son succès, dans une sorte de nuage de bonheur fait de tous ces hommages, de toutes ces admirations, de tous ces désirs éveillés, de cette victoire si complète et si douce au cœur des femmes.\n' +
    '\n' +
    'Elle partit vers quatre heures du matin. Son mari, depuis minuit, dormait dans un petit salon désert avec trois autres messieurs dont les femmes s’amusaient beaucoup.\n' +
    '\n' +
    'Il lui jeta sur les épaules les vêtements qu’il avait apportés pour la sortie, modestes vêtements de la vie ordinaire, dont la pauvreté jurait avec l’élégance de la toilette de bal. Elle le sentit et voulut s’enfuir, pour ne pas être remarquée par les autres femmes qui s’enveloppaient de riches fourrures.\n' +
    '\n' +
    'Loisel la retenait :\n' +
    '\n' +
    '— Attends donc. Tu vas attraper froid dehors. Je vais appeler un fiacre.\n' +
    '\n' +
    'Mais elle ne l’écoutait point et descendait rapidement l’escalier. Lorsqu’ils furent dans la rue, ils ne trouvèrent pas de voiture ; et ils se mirent à chercher, criant après les cochers qu’ils voyaient passer de loin.\n' +
    '\n' +
    'Ils descendaient vers la Seine, désespérés, grelottants. Enfin, ils trouvèrent sur le quai un de ces vieux coupés noctambules qu’on ne voit dans Paris que la nuit venue, comme s’ils eussent été honteux de leur misère pendant le jour.\n' +
    '\n' +
    'Il les ramena jusqu’à leur porte, rue des Martyrs, et ils remontèrent tristement chez eux. C’était fini, pour elle. Et il songeait, lui, qu’il lui faudrait être au Ministère à dix heures.\n' +
    '\n' +
    'Elle ôta les vêtements dont elle s’était enveloppé les épaules, devant la glace, afin de se voir encore une fois dans sa gloire. Mais soudain elle poussa un cri. Elle n’avait plus sa rivière autour du cou !',
    sourceUrl: 'https://fr.wikisource.org/wiki/Contes_du_jour_et_de_la_nuit_(%C3%A9d._Flammarion,_1885)/La_Parure',
  },
  {
    id: 'parure-la-rencontre',
    workId: 'maupassant-la-parure',
    label: 'La rencontre',
    text:
    'Or, un dimanche, comme elle était allée faire un tour aux Champs-Élysées pour se délasser des besognes de la semaine, elle aperçut tout à coup une femme qui promenait un enfant. C’était Mme Forestier, toujours jeune, toujours belle, toujours séduisante.\n' +
    '\n' +
    'Mme Loisel se sentit émue. Allait-elle lui parler ? Oui, certes. Et maintenant qu’elle avait payé, elle lui dirait tout. Pourquoi pas ?\n' +
    '\n' +
    'Elle s’approcha.\n' +
    '\n' +
    '— Bonjour, Jeanne.\n' +
    '\n' +
    'L’autre ne la reconnaissait point, s’étonnant d’être appelée ainsi familièrement par cette bourgeoise.\n' +
    '\n' +
    'Elle balbutia :\n' +
    '\n' +
    '— Mais… madame !… Je ne sais… Vous devez vous tromper.\n' +
    '\n' +
    '— Non. Je suis Mathilde Loisel.\n' +
    '\n' +
    'Son amie poussa un cri.\n' +
    '\n' +
    '— Oh !… ma pauvre Mathilde, comme tu es changée !…\n' +
    '\n' +
    '— Oui, j’ai eu des jours bien durs, depuis que je ne t’ai vue ; et bien des misères… et cela à cause de toi !…\n' +
    '\n' +
    '— De moi… Comment ça ?\n' +
    '\n' +
    '— Tu te rappelles bien cette rivière de diamants que tu m’as prêtée pour aller à la fête du Ministère.\n' +
    '\n' +
    '— Oui. Eh bien ?\n' +
    '\n' +
    '— Eh bien, je l’ai perdue.\n' +
    '\n' +
    '— Comment ! puisque tu me l’as rapportée.\n' +
    '\n' +
    '— Je t’en ai rapporté une autre toute pareille. Et voilà dix ans que nous la payons. Tu comprends que ça n’était pas aisé pour nous, qui n’avions rien… Enfin c’est fini, et je suis rudement contente.\n' +
    '\n' +
    'Mme Forestier s’était arrêtée.\n' +
    '\n' +
    '— Tu dis que tu as acheté une rivière de diamants pour remplacer la mienne ?\n' +
    '\n' +
    '— Oui. Tu ne t’en étais pas aperçue, hein ? Elles étaient bien pareilles.\n' +
    '\n' +
    'Et elle souriait d’une joie orgueilleuse et naïve.\n' +
    '\n' +
    'Mme Forestier, fort émue, lui prit les deux mains.\n' +
    '\n' +
    '— Oh ! ma pauvre Mathilde ! Mais la mienne était fausse. Elle valait au plus cinq cents francs !…',
    sourceUrl: 'https://fr.wikisource.org/wiki/Contes_du_jour_et_de_la_nuit_(%C3%A9d._Flammarion,_1885)/La_Parure',
  },
  {
    id: 'scapin-la-galere',
    workId: 'moliere-fourberies-de-scapin',
    label: 'La galère (acte II, scène XI)',
    text:
    'Scapin.\n' +
    'Je l’ai trouvé tantôt tout triste, de je ne sais quoi que vous lui avez dit, où vous m’avez mêlé assez mal à propos ; et cherchant à divertir cette tristesse, nous nous sommes allés promener sur le port. Là, entre autres plusieurs choses, nous avons arrêté nos yeux sur une galère turque assez bien équipée. Un jeune Turc de bonne mine nous a invités d’y entrer, et nous a présenté la main. Nous y avons passé. Il nous a fait mille civilités, nous a donné la collation, où nous avons mangé des fruits les plus excellents qui se puissent voir, et bu du vin que nous avons trouvé le meilleur du monde.\n' +
    '\n' +
    'Géronte.\n' +
    'Qu’y a-t-il de si affligeant en tout cela ?\n' +
    '\n' +
    'Scapin.\n' +
    'Attendez, monsieur, nous y voici. Pendant que nous mangions, il a fait mettre la galère en mer, et, se voyant éloigné du port, il m’a fait mettre dans un esquif, et m’envoie vous dire que si vous ne lui envoyez par moi, tout à l’heure, cinq cents écus, il va vous emmener votre fils en Alger.\n' +
    '\n' +
    'Géronte.\n' +
    'Comment, diantre ! cinq cents écus !\n' +
    '\n' +
    'Scapin.\n' +
    'Oui, monsieur ; et, de plus, il ne m’a donné pour cela que deux heures.\n' +
    '\n' +
    'Géronte.\n' +
    'Ah ! le pendard de Turc ! m’assassiner de la façon !\n' +
    '\n' +
    'Scapin.\n' +
    'C’est à vous, monsieur, d’aviser promptement aux moyens de sauver des fers un fils que vous aimez avec tant de tendresse.\n' +
    '\n' +
    'Géronte.\n' +
    'Que diable alloit-il faire dans cette galère ?\n' +
    '\n' +
    'Scapin.\n' +
    'Il ne songeoit pas à ce qui est arrivé.\n' +
    '\n' +
    'Géronte.\n' +
    'Va-t’en, Scapin, va-t’en vite dire à ce Turc que je vais envoyer la justice après lui.\n' +
    '\n' +
    'Scapin.\n' +
    'La justice en pleine mer ! Vous moquez-vous des gens ?\n' +
    '\n' +
    'Géronte.\n' +
    'Que diable alloit-il faire dans cette galère ?\n' +
    '\n' +
    'Scapin.\n' +
    'Une méchante destinée conduit quelquefois les personnes.\n' +
    '\n' +
    'Géronte.\n' +
    'Il faut, Scapin, il faut que tu fasses ici l’action d’un serviteur fidèle.\n' +
    '\n' +
    'Scapin.\n' +
    'Quoi, Monsieur ?\n' +
    '\n' +
    'Géronte.\n' +
    'Que tu ailles dire à ce Turc qu’il me renvoie mon fils, et que tu te mettes à sa place jusqu’à ce que j’aie amassé la somme qu’il demande.',
    sourceUrl: 'https://fr.wikisource.org/wiki/Les_Fourberies_de_Scapin/%C3%89dition_Louandre,_1910/Acte_II',
  },
  {
    id: 'scapin-le-sac',
    workId: 'moliere-fourberies-de-scapin',
    label: 'Le sac (acte III, scène II)',
    text:
    'Géronte.\n' +
    'Que ferai-je, mon pauvre Scapin ?\n' +
    '\n' +
    'Scapin.\n' +
    'Je ne sais pas, monsieur ; et voici une étrange affaire. Je tremble pour vous depuis les pieds jusqu’à la tête, et… Attendez.\n' +
    '(Scapin fait semblant d’aller voir au fond du théâtre s’il n’y a personne.)\n' +
    '\n' +
    'Géronte, en tremblant.\n' +
    'Hé ?\n' +
    '\n' +
    'Scapin, revenant.\n' +
    'Non, non, non, ce n’est rien.\n' +
    '\n' +
    'Géronte.\n' +
    'Ne saurois-tu trouver quelque moyen pour me tirer de peine ?\n' +
    '\n' +
    'Scapin.\n' +
    'J’en imagine bien un ; mais je courrois risque moi, de me faire assommer.\n' +
    '\n' +
    'Géronte.\n' +
    'Hé ! Scapin, montre-toi serviteur zélé. Ne m’abandonne pas, je te prie.\n' +
    '\n' +
    'Scapin.\n' +
    'Je le veux bien. J’ai une tendresse pour vous qui ne sauroit souffrir que je vous laisse sans secours.\n' +
    '\n' +
    'Géronte.\n' +
    'Tu en seras récompensé, je t’assure ; et je te promets cet habit-ci quand je l’aurai un peu usé.\n' +
    '\n' +
    'Scapin.\n' +
    'Attendez. Voici une affaire que je me suis trouvée fort à propos pour vous sauver. Il faut que vous vous mettiez dans ce sac et que…\n' +
    '\n' +
    'Géronte\n' +
    'Ah !\n' +
    '\n' +
    'Scapin.\n' +
    'Non, non, non, non, ce n’est personne. Il faut, dis-je, que vous vous mettiez là dedans, et que vous gardiez de remuer en aucune façon. Je vous chargerai sur mon dos, comme un paquet de quelque chose, et je vous porterai ainsi au travers de vos ennemis, jusque dans votre maison, où, quand nous serons une fois, nous pourrons nous barricader, et envoyer quérir main-forte contre la violence.\n' +
    '\n' +
    'Géronte.\n' +
    'L’invention est bonne.\n' +
    '\n' +
    'Scapin.\n' +
    'La meilleure du monde. Vous allez voir. (À part.) Tu me payeras l’imposture.\n' +
    '\n' +
    'Géronte.\n' +
    'Hé ?\n' +
    '\n' +
    'Scapin.\n' +
    'Je dis que vos ennemis seront bien attrapés. Mettez-vous bien jusqu’au fond ; et surtout prenez garde de ne vous point montrer et de ne branler pas, quelque chose qui puisse arriver.',
    sourceUrl: 'https://fr.wikisource.org/wiki/Les_Fourberies_de_Scapin/%C3%89dition_Louandre,_1910/Acte_III',
  },
];
