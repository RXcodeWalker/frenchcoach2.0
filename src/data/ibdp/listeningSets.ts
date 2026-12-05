/**
 * IB DP French B — Paper 2 listening practice: the app's original listening sets, four per level.
 * Spec `ibdp §6`, `ibdp §10` row 6, `ibdp §11`. Shapes: `listeningTypes.ts`.
 *
 * ORIGINAL APP CONTENT. No script, question, option or answer is copied, translated or adapted from
 * an IB paper, specimen, markscheme or teacher-support material (their licence names app developers —
 * `ibdp §9` rule 0), and none claims to be from, or like, a real paper. Only the format facts are
 * used: three audio texts per set, 25 marks, the item formats of `LISTENING_ITEM_FORMATS` and the
 * marking rules of `LISTENING_MARKING_RULES`. Themes are prescribed; the situations touch recommended
 * topics only as examples, never as required content.
 *
 * Conventions (pinned by `__tests__/listeningSets.test.ts`):
 * - Each set: three texts from three different themes, exactly 25 marks, one choose-5-of-10 item
 *   (5 marks), plus short-answer, who-says-what (two-speaker texts only) and multiple-choice items;
 *   HL sets also use gap-fill (at most three words, heard in the audio, fitting the gap). Across a
 *   level's four sets every theme appears at least twice.
 * - Oral and broadcast forms only (interview, podcast, conversation, announcement, phone message,
 *   report, debate, chronicle). SL ≈ 250–330 words per text, everyday and social language; HL ≈
 *   330–420 words, argument, opinion and nuance. One to three speakers; lines ≤ 400 characters.
 * - Every set uses at least two francophone accents from outside metropolitan France (Québec,
 *   Belgique, Suisse romande); names and settings fit the region where natural, with no stereotypes.
 * - Items follow the audio's order; each answer is heard in one place and needs no outside knowledge.
 *   Each item's first argument is its `appLines` (where the answer is heard).
 *   Answer keys use the notation of `listeningTypes.ts`; `reject` lists the distractors the audio
 *   invites (wrong numbers, the other person, the other day…). Short answers are 1–6 words.
 * - Typography: normal space before `?`, `:`, `;` and `!`; typographic apostrophe `’`; « guillemets »
 *   with spaces.
 */

import type { Level, ThemeId } from '../../domain/ibdp';
import type {
  ChooseTrueItem,
  GapFillItem,
  ListeningItem,
  ListeningLine,
  ListeningSet,
  ListeningSpeaker,
  ListeningText,
  MultipleChoiceItem,
  ShortAnswerItem,
  WhoSaysWhatItem,
} from './listeningTypes';

/** The recorded voices these sets use (keys of `RECORDED_VOICES`), with the accent each one carries. */
export const LISTENING_VOICE_ACCENTS = {
  henri: 'France',
  brigitte: 'France',
  sylvie: 'Québec',
  jean: 'Québec',
  antoine: 'Québec',
  charline: 'Belgique',
  gerard: 'Belgique',
  ariane: 'Suisse romande',
  fabrice: 'Suisse romande',
} as const;

export type ListeningSetVoice = keyof typeof LISTENING_VOICE_ACCENTS;

export const LISTENING_VOICE_IDS = Object.keys(LISTENING_VOICE_ACCENTS) as readonly ListeningSetVoice[];

export const LISTENING_CONTENT_NOTE =
  'These listening texts and questions are original app content written for practice; no topic in them is required by the course.';

// ── Builders ──────────────────────────────────────────────────────────────────────────────────

type Draft =
  | Omit<ShortAnswerItem, 'id'>
  | Omit<WhoSaysWhatItem, 'id'>
  | Omit<MultipleChoiceItem, 'id'>
  | Omit<ChooseTrueItem, 'id'>
  | Omit<GapFillItem, 'id'>;

function sp(id: string, label: string, voice: ListeningSetVoice): ListeningSpeaker {
  return { id, label, voice, appAccent: LISTENING_VOICE_ACCENTS[voice] };
}

function sa(appLines: readonly number[], prompt: string, accept: readonly string[], appModel: string, reject?: readonly string[]): Draft {
  return { kind: 'short-answer', marks: 1, appLines, prompt, accept, appModel, ...(reject ? { reject } : {}) };
}

function who(appLines: readonly number[], statement: string, answer: 's1' | 's2' | 'both'): Draft {
  return { kind: 'who-says-what', marks: 1, appLines, statement, answer };
}

function mc(appLines: readonly number[], stem: string, options: readonly [string, string, string], answer: 0 | 1 | 2): Draft {
  return { kind: 'multiple-choice-abc', marks: 1, appLines, stem, options, answer };
}

function five(appLines: readonly number[], statements: readonly string[], answer: readonly number[]): Draft {
  return { kind: 'choose-n-true', marks: 5, appLines, statements, answer };
}

function gap(appLines: readonly number[], sentence: string, accept: readonly string[], appModel: string, reject?: readonly string[]): Draft {
  return { kind: 'gap-fill', marks: 1, appLines, sentence, accept, appModel, ...(reject ? { reject } : {}) };
}

interface TextDraft {
  id: string;
  themeId: ThemeId;
  intro: string;
  appForm: string;
  appEn: string;
  speakers: readonly ListeningSpeaker[];
  lines: readonly (readonly [string, string])[];
  items: readonly Draft[];
}

function text(d: TextDraft): ListeningText {
  const lines: ListeningLine[] = d.lines.map(([speaker, t]) => ({ speaker, text: t }));
  const items = d.items.map(
    (item, i) => ({ ...item, id: `${d.id}-q${String(i + 1).padStart(2, '0')}` }) as ListeningItem,
  );
  return {
    id: d.id,
    themeId: d.themeId,
    intro: d.intro,
    appForm: d.appForm,
    speakers: d.speakers,
    lines,
    items,
    appEn: d.appEn,
  };
}

// ── NM (SL) ───────────────────────────────────────────────────────────────────────────────────

const SL_1: ListeningSet = {
  id: 'l2-sl-1',
  level: 'SL',
  texts: [
    text({
      id: 'l2-sl-1-a',
      themeId: 'experiences',
      intro: 'Vous allez entendre une interview à la radio avec Laurence, qui vient de faire un long voyage à vélo.',
      appForm: 'radio interview',
      appEn: 'A young woman tells a radio host about a 23-day bike trip with her cousin.',
      speakers: [sp('s1', 'L’animateur', 'jean'), sp('s2', 'Laurence', 'sylvie')],
      lines: [
        ['s1', 'Bonjour et bienvenue dans « Carnets de route ». Aujourd’hui, je reçois Laurence, dix-neuf ans, qui vient de rentrer d’un voyage un peu spécial. Bonjour Laurence !'],
        ['s2', 'Bonjour ! Merci de m’inviter.'],
        ['s1', 'Alors, raconte-nous. Tu as traversé la province à vélo, c’est bien ça ?'],
        ['s2', 'Oui, avec ma cousine Annie. On est parties de Montréal le premier juillet et on a pédalé pendant vingt-trois jours, jusqu’à Gaspé. Au départ, on voulait faire le trajet en deux semaines, mais on a vite compris que c’était trop ambitieux.'],
        ['s1', 'Pourquoi le vélo ? Vous auriez pu prendre l’autobus !'],
        ['s2', 'Bon, c’est surtout une question d’argent : on n’avait pas les moyens de payer l’hôtel et le transport. Avec le vélo et une tente, notre seule vraie dépense, c’était la nourriture. Et puis, on voulait prendre notre temps, voir les villages de près.'],
        ['s1', 'Et où est-ce que vous dormiez ?'],
        ['s2', 'Le plus souvent dans des terrains de camping. Mais une nuit sur trois, à peu près, des gens nous invitaient chez eux. Une fois, un couple d’agriculteurs nous a même prêté leur chalet au bord du lac pour deux nuits !'],
        ['s1', 'Il y a eu des moments difficiles ?'],
        ['s2', 'Oh oui. Le pire, c’est le quatrième jour : il a plu sans arrêt et Annie s’est fait mal au genou. On a dû s’arrêter trois jours dans un petit village. Franchement, moi, j’avais envie d’abandonner. C’est Annie, avec son genou blessé, qui m’a convaincue de continuer !'],
        ['s1', 'Et qu’est-ce que ce voyage t’a appris ?'],
        ['s2', 'Que je pouvais vivre avec très peu de choses : tout tenait dans deux sacoches ! Et aussi que les gens sont généreux. Maintenant, j’essaie d’aider à mon tour : l’été prochain, je vais accueillir des cyclistes chez mes parents.'],
        ['s1', 'Un dernier conseil pour nos auditeurs qui voudraient partir ?'],
        ['s2', 'Partez léger, et ne prévoyez pas tout ! Les meilleurs souvenirs, ce sont ceux qu’on n’avait pas planifiés.'],
      ],
      items: [
        sa([3], 'Combien de jours a duré le voyage ?', ['23 (jours)', 'vingt-trois (jours)'], '23 jours', ['deux semaines', '14', 'quatorze']),
        mc([5], 'Laurence et Annie ont choisi le vélo surtout parce que…', ['l’autobus était complet.', 'c’était moins cher.', 'elles faisaient beaucoup de sport.'], 1),
        sa([5], 'Quelle était leur seule vraie dépense ?', ['(la) nourriture', '(les) repas', 'manger'], 'la nourriture', ['hôtel', 'transport']),
        sa([7], 'Qu’est-ce que le couple d’agriculteurs leur a prêté ?', ['(leur) chalet', '(un) chalet', '(une) maison (au bord du lac)'], 'leur chalet', ['tente']),
        sa([9], 'Quel problème Annie a-t-elle eu le quatrième jour ?', ['(elle s’est fait) mal au genou', '(elle s’est) blessée au genou', '(elle est) blessée au genou', 'blessé au genou', '(une) blessure au genou', '(un) genou blessé'], 'elle s’est fait mal au genou'),
        mc([9], 'Pendant l’arrêt au village, Laurence…', ['voulait arrêter le voyage.', 'a convaincu Annie de continuer.', 'est allée voir un médecin.'], 0),
        sa([11], 'Que va faire Laurence l’été prochain ?', ['accueillir des cyclistes (chez ses parents)', 'recevoir des cyclistes', 'héberger des cyclistes', 'loger des cyclistes'], 'accueillir des cyclistes chez ses parents'),
        mc([13], 'Selon Laurence, les meilleurs souvenirs sont ceux…', ['qu’on partage en famille.', 'qu’on prend en photo.', 'qu’on n’a pas prévus.'], 2),
      ],
    }),
    text({
      id: 'l2-sl-1-b',
      themeId: 'social-organization',
      intro: 'Vous allez entendre une conversation entre deux amis, Thomas et Manon, au sujet d’un café réparation.',
      appForm: 'conversation between two friends',
      appEn: 'Manon persuades Thomas to try volunteering at her neighbourhood repair café.',
      speakers: [sp('s1', 'Thomas', 'gerard'), sp('s2', 'Manon', 'charline')],
      lines: [
        ['s1', 'Salut Manon ! Tu viens au match samedi après-midi ? On joue contre l’équipe du quartier voisin.'],
        ['s2', 'Ah non, désolée, le samedi, je suis au café réparation, rue des Tilleuls. J’y vais toutes les semaines depuis septembre.'],
        ['s1', 'Un café réparation ? C’est quoi, ça ?'],
        ['s2', 'C’est un endroit où les gens apportent des objets cassés : un grille-pain, une lampe, un vélo… Des bénévoles les aident à les réparer gratuitement. Moi, je m’occupe surtout des vêtements : je recouds des boutons, je refais des ourlets. C’est ma grand-mère qui m’a appris à coudre.'],
        ['s1', 'Franchement, je ne me vois pas faire ça. Je suis nul en bricolage. Quand quelque chose est cassé, j’en achète un neuf, c’est plus simple.'],
        ['s2', 'Plus simple, peut-être, mais pas moins cher ! Et tous ces objets finissent à la poubelle. La semaine passée, on a réparé quarante-deux objets en une après-midi. Ça fait quarante-deux objets de moins dans les déchets.'],
        ['s1', 'D’accord, ça, c’est bien pour la planète, je le reconnais. Mais toi, qu’est-ce que tu y gagnes ?'],
        ['s2', 'Plein de choses ! Je rencontre des gens que je n’aurais jamais connus : des pensionnés, des étudiants, des familles. Il y a un monsieur de quatre-vingts ans qui vient chaque samedi juste pour bavarder. Et puis, on boit un café, on rigole… L’ambiance est vraiment chouette.'],
        ['s1', 'Bon, ça a l’air sympa. Mais concrètement, je ferais quoi, moi ?'],
        ['s2', 'On cherche quelqu’un pour accueillir les gens à l’entrée et noter les objets dans un cahier. Toi qui es si bavard, ce serait parfait !'],
        ['s1', 'Bavard, moi ? Bon, d’accord. Le match est à quatorze heures, je peux passer avant, vers dix heures. Mais juste pour essayer une fois, hein !'],
      ],
      items: [
        sa([3], 'De quoi Manon s’occupe-t-elle surtout au café réparation ?', ['(des) vêtements', '(des) habits', 'coudre', '(la) couture', '(elle) recoud des boutons', 'recoudre des boutons'], 'des vêtements', ['vélo', 'lampe', 'grille-pain']),
        sa([3], 'Qui a appris à coudre à Manon ?', ['(sa) grand-mère', '(sa) mamie', '(sa) grand-maman'], 'sa grand-mère', ['sa mère']),
        who([4], 'Quand un objet est cassé, c’est plus facile d’en acheter un nouveau.', 's1'),
        sa([5], 'Combien d’objets ont été réparés la semaine passée ?', ['42 (objets)', 'quarante-deux (objets)'], '42 objets', ['24', 'vingt-quatre']),
        who([5, 6], 'Réparer les objets, c’est bon pour la planète.', 'both'),
        who([7], 'Au café réparation, on rencontre des personnes de tous les âges.', 's2'),
        mc([9], 'Manon propose à Thomas de…', ['réparer des vélos.', 'apporter un objet cassé.', 'accueillir les visiteurs.'], 2),
        sa([10], 'À quelle heure Thomas va-t-il passer au café réparation ?', ['(vers) 10 heures', '(vers) dix heures', '(vers) 10 h'], 'vers dix heures', ['14', 'quatorze']),
        who([10], 'Je veux d’abord essayer une seule fois.', 's1'),
      ],
    }),
    text({
      id: 'l2-sl-1-c',
      themeId: 'sharing-the-planet',
      intro: 'Vous allez entendre une annonce à la radio locale au sujet d’une semaine consacrée aux déplacements sans voiture.',
      appForm: 'announcement',
      appEn: 'A town announces its first sustainable-transport week: free bus line, bike workshop, walk, car-free Sunday.',
      speakers: [sp('s1', 'Ariane Favre', 'ariane')],
      lines: [
        ['s1', 'Bonjour à toutes et à tous. Ici Ariane Favre, de la commune de Belmont. Du lundi 14 au dimanche 20 septembre, notre commune organise sa première Semaine de la mobilité douce. Le but est simple : montrer qu’on peut se déplacer autrement qu’en voiture, même pour les trajets de tous les jours.'],
        ['s1', 'Pendant toute la semaine, les bus de la ligne 3 seront gratuits. Attention : seulement la ligne 3, qui relie la gare à l’hôpital. Les autres lignes restent payantes.'],
        ['s1', 'Sur la place du Marché, un atelier vélo sera ouvert tous les jours, de 16 heures à 19 heures. Vous pourrez y faire contrôler vos freins et vos pneus, et des mécaniciens bénévoles vous apprendront à réparer une crevaison.'],
        ['s1', 'Pour les familles, nous proposons le mercredi après-midi une balade à pied le long de la rivière, avec un guide qui présentera les oiseaux et les plantes du bord de l’eau. La balade dure environ deux heures ; prévoyez de bonnes chaussures.'],
        ['s1', 'Les écoles participent aussi : le jeudi, les élèves sont invités à venir en classe à pied, à vélo ou en trottinette. La classe qui comptera le plus d’élèves venus sans voiture gagnera une sortie au zoo.'],
        ['s1', 'Le grand moment, ce sera le dimanche : la rue principale sera fermée aux voitures de 10 heures à 17 heures. Il y aura de la musique, des jeux pour les enfants et un pique-nique géant. Chacun apporte quelque chose à partager.'],
        ['s1', 'Enfin, nous cherchons encore des bénévoles pour le dimanche, surtout pour installer les tables le matin. Si vous avez un peu de temps, inscrivez-vous au guichet de l’administration communale avant le vendredi 11 septembre. Merci, et à bientôt sur nos routes… sans moteur !'],
      ],
      items: [
        mc([0], 'Le but de cette semaine est de montrer qu’on peut…', ['se déplacer sans voiture au quotidien.', 'acheter un vélo moins cher.', 'prendre le train plus souvent.'], 0),
        five([1, 2, 3, 4, 5], 
          [
            'Une seule ligne de bus sera gratuite pendant la semaine.',
            'Les bus seront gratuits uniquement le dimanche.',
            'L’atelier vélo est ouvert seulement le week-end.',
            'À l’atelier, on peut apprendre à réparer une crevaison.',
            'La balade du mercredi se fait au bord de la rivière.',
            'Le jeudi, les élèves doivent venir à l’école en bus.',
            'La classe gagnante recevra une sortie au zoo.',
            'La rue principale sera fermée aux voitures jour et nuit.',
            'Le dimanche, chacun est invité à apporter quelque chose à partager.',
            'Il n’y aura pas d’activités pour les enfants le dimanche.',
          ],
          [0, 3, 4, 6, 8],
        ),
        sa([6], 'Pour quelle tâche cherche-t-on surtout des bénévoles ?', ['installer les tables', 'mettre (en place) les tables', 'monter les tables', '(l’) installation des tables'], 'installer les tables'),
        sa([6], 'Avant quelle date faut-il s’inscrire ?', ['(avant le) (vendredi) 11 septembre', '(avant le) (vendredi) onze septembre'], 'avant le vendredi 11 septembre', ['14 septembre', 'quatorze septembre', '20 septembre', 'vingt septembre']),
      ],
    }),
  ],
};

const SL_2: ListeningSet = {
  id: 'l2-sl-2',
  level: 'SL',
  texts: [
    text({
      id: 'l2-sl-2-a',
      themeId: 'identities',
      intro: 'Vous allez entendre un extrait de « Entre deux langues », un podcast d’élèves. Noah et Léa parlent de leur vie avec deux langues.',
      appForm: 'podcast extract',
      appEn: 'Two students who grew up with two languages compare their experiences on a school podcast.',
      speakers: [sp('s1', 'Noah', 'fabrice'), sp('s2', 'Léa', 'ariane')],
      lines: [
        ['s1', 'Salut à tous et bienvenue dans « Entre deux langues », le podcast des élèves du collège de la Tour. Aujourd’hui, Léa et moi, on vous parle de notre vie avec deux langues. Léa, tu commences ?'],
        ['s2', 'Volontiers. Alors, mes parents sont arrivés du Portugal avant ma naissance. À la maison, on parle portugais, mais avec mon frère, on parle presque toujours français. Ça énerve un peu ma mère, d’ailleurs !'],
        ['s1', 'Chez moi, c’est un peu différent. Mon père parle italien et ma mère français. Quand j’étais petit, je mélangeais les deux dans la même phrase. Mes copains d’école se moquaient de moi, et pendant un moment, j’ai refusé de parler italien.'],
        ['s2', 'Ah oui ? Et qu’est-ce qui t’a fait changer d’avis ?'],
        ['s1', 'Un été chez mes grands-parents, en Italie. Ils ne parlent pas un mot de français. Au bout de trois jours, j’ai compris que si je voulais discuter avec eux, je n’avais pas le choix. Aujourd’hui, je les appelle chaque dimanche, et c’est moi qui corrige mon père !'],
        ['s2', 'Moi, ce que j’adore, c’est que certaines choses sont plus faciles à dire dans une langue que dans l’autre. Quand je suis triste, par exemple, je pense en portugais. Mais pour les maths, c’est toujours en français !'],
        ['s1', 'C’est pareil pour moi : je compte toujours en français, même quand je parle italien. Bon, et toi, tu te sens plutôt portugaise ou plutôt suisse ?'],
        ['s2', 'Les deux ! Au Portugal, on me dit que j’ai un accent ; ici, on me demande d’où je viens. Pendant longtemps, ça me dérangeait. Maintenant, je me dis que j’ai deux maisons au lieu d’une.'],
        ['s1', 'Joli. Pour finir, un conseil aux familles qui hésitent à transmettre leur langue ?'],
        ['s2', 'Parlez-la à vos enfants, même s’ils vous répondent en français. Ça reste dans la tête, croyez-moi.'],
        ['s1', 'Et moi, j’ajoute : ne vous moquez jamais de quelqu’un qui mélange ses langues. C’est normal ! À la semaine prochaine !'],
      ],
      items: [
        sa([1], 'Quelle langue Léa parle-t-elle avec son frère ?', ['(le) français', '(en) français'], 'le français', ['portugais']),
        mc([2], 'Quand Noah était petit, ses camarades d’école…', ['l’aidaient en italien.', 'se moquaient de lui.', 'voulaient apprendre l’italien.'], 1),
        sa([4], 'Quand Noah appelle-t-il ses grands-parents ?', ['(le) dimanche', 'chaque dimanche', 'tous les dimanches'], 'chaque dimanche'),
        who([5], 'Je choisis ma langue selon ce que je ressens.', 's2'),
        who([5, 6], 'Pour les chiffres, j’utilise le français.', 'both'),
        sa([7], 'Que dit-on à Léa quand elle est au Portugal ?', ['(qu’elle a) un accent', 'elle a un accent'], 'qu’elle a un accent'),
        mc([7], 'Aujourd’hui, Léa voit sa double identité comme…', ['une source de conflits.', 'quelque chose qu’elle cache.', 'un avantage.'], 2),
        who([9], 'Les parents devraient parler leur langue à leurs enfants.', 's2'),
        who([10], 'Il ne faut pas se moquer des personnes qui mélangent les langues.', 's1'),
      ],
    }),
    text({
      id: 'l2-sl-2-b',
      themeId: 'human-ingenuity',
      intro: 'Vous allez entendre un message téléphonique laissé par Antoine, responsable d’un atelier de robotique, à Maxime, un jeune membre de l’atelier.',
      appForm: 'phone message',
      appEn: 'A robotics club leader leaves a voicemail with the practical details of Saturday’s competition.',
      speakers: [sp('s1', 'Antoine', 'antoine')],
      lines: [
        ['s1', 'Bonjour Maxime, c’est Antoine, de l’atelier de robotique de la bibliothèque. Je t’appelle au sujet de la compétition régionale de samedi prochain. J’ai plusieurs informations importantes, alors prends un crayon !'],
        ['s1', 'D’abord, bonne nouvelle : notre robot est enfin réparé. Le capteur qui ne marchait plus a été remplacé jeudi, et on l’a testé hier soir : il a fait le parcours complet en moins de deux minutes.'],
        ['s1', 'Pour le transport, on ne prend pas l’autobus scolaire comme prévu : il est en réparation, lui aussi, imagine-toi donc. Ce sont des parents qui vont nous conduire en auto. Le rendez-vous est à sept heures et quart devant la bibliothèque, pas devant l’école.'],
        ['s1', 'La compétition commence à neuf heures. Chaque équipe doit présenter son robot aux juges pendant cinq minutes avant les épreuves. J’aimerais que ce soit toi qui fasses la présentation, parce que tu as écrit la plus grande partie du programme. Si ça te stresse, appelle-moi : on peut pratiquer ensemble mercredi.'],
        ['s1', 'N’oublie pas d’apporter ton lunch : il n’y a pas de cafétéria sur place. Par contre, l’organisation offre les boissons. Et prends aussi ton chandail de l’équipe, le bleu, pour la photo de groupe.'],
        ['s1', 'Autre chose : la compétition finit vers seize heures, mais la remise des prix est à dix-sept heures. On reste jusqu’à la fin, même si on ne gagne rien : c’est important d’applaudir les autres équipes.'],
        ['s1', 'Voilà, c’est tout. Rappelle-moi avant vendredi pour me confirmer que tu viens, et dis-moi aussi si tes parents peuvent nous aider à transporter le robot. Mon numéro, c’est toujours le même. Bonne soirée, et bravo encore pour ton travail !'],
      ],
      items: [
        mc([0], 'Antoine appelle Maxime au sujet…', ['d’un livre à rendre à la bibliothèque.', 'd’une compétition de robotique.', 'd’un examen de sciences.'], 1),
        five([1, 2, 3, 4], 
          [
            'Le robot a été testé hier soir.',
            'Le robot a mis plus de deux minutes à faire le parcours.',
            'Les élèves iront à la compétition en autobus scolaire.',
            'Des parents vont conduire l’équipe.',
            'Chaque équipe doit présenter son robot aux juges.',
            'La présentation aux juges dure dix minutes.',
            'Antoine propose à Maxime de s’entraîner avec lui mercredi.',
            'Il y a une cafétéria sur place.',
            'Les boissons sont offertes par l’organisation.',
            'Maxime doit porter le chandail rouge de l’équipe.',
          ],
          [0, 3, 4, 6, 8],
        ),
        sa([5], 'À quelle heure a lieu la remise des prix ?', ['(à) 17 heures', '(à) dix-sept heures', '(à) 17 h', '(à) 5 heures (de l’après-midi)', '(à) cinq heures (de l’après-midi)'], 'à 17 heures', ['16', 'seize', '4 heures', 'quatre heures']),
        sa([6], 'Avant quel jour Maxime doit-il rappeler Antoine ?', ['(avant) vendredi', '(avant le) vendredi'], 'avant vendredi', ['mercredi', 'samedi', 'jeudi']),
      ],
    }),
    text({
      id: 'l2-sl-2-c',
      themeId: 'experiences',
      intro: 'Vous allez entendre une interview à la radio avec Sophie, qui parle d’une tradition de sa famille.',
      appForm: 'radio interview',
      appEn: 'Sophie describes her family’s tradition: at 18, each grandchild plans a week’s trip with their grandfather.',
      speakers: [sp('s1', 'L’animateur', 'henri'), sp('s2', 'Sophie', 'charline')],
      lines: [
        ['s1', 'Dans notre série sur les traditions de famille, nous recevons aujourd’hui Sophie, qui habite près de Liège. Sophie, dans votre famille, on fête les dix-huit ans d’une façon un peu particulière…'],
        ['s2', 'Oui ! C’est mon grand-père qui a lancé cette tradition, il y a une trentaine d’années. Pour ses dix-huit ans, chaque petit-enfant choisit une destination, et il part une semaine en voyage avec lui. Rien que les deux.'],
        ['s1', 'Et c’est lui qui paie tout ?'],
        ['s2', 'Le voyage, oui. Mais il y a une condition : c’est le petit-enfant qui organise tout. Les trains, l’hébergement, le programme… Mon grand-père dit que c’est sa façon de nous apprendre à devenir adultes.'],
        ['s1', 'Vous, vous avez eu dix-huit ans l’année passée. Où êtes-vous allés ?'],
        ['s2', 'En Écosse. Je rêvais de voir des phares et des îles. J’avais tout prévu au quart d’heure près… et bien sûr, rien ne s’est passé comme prévu ! Le deuxième jour, la tempête a annulé notre bateau pour une île.'],
        ['s1', 'Ça a dû vous décevoir.'],
        ['s2', 'Sur le moment, j’étais furieuse. Mais mon grand-père a juste dit : « Alors, on improvise ! » On a loué des vélos et on a fait le tour de la ville. Le soir, on a mangé dans un petit restaurant où un groupe jouait de la musique, et il a dansé ! Je ne l’avais jamais vu danser. C’est mon plus beau souvenir.'],
        ['s1', 'Et qu’est-ce que vous avez appris ?'],
        ['s2', 'À rester calme quand rien ne marche ! Et j’ai découvert mon grand-père autrement. À la maison, il parle peu. Là-bas, il m’a raconté sa jeunesse pendant des heures.'],
        ['s1', 'Et la tradition va continuer ?'],
        ['s2', 'Il a quatre-vingt-deux ans, et il reste encore deux petits-enfants. Ma cousine part en juin… en Islande. Il dit qu’il s’entraîne déjà à marcher !'],
      ],
      items: [
        sa([1], 'Combien de temps dure le voyage avec le grand-père ?', ['(une) semaine', '1 semaine', '7 jours', 'sept jours'], 'une semaine', ['deux semaines', 'trente']),
        sa([3], 'Quelle est la condition posée par le grand-père ?', ['le petit-enfant organise tout', '(il faut) tout organiser', 'organiser le voyage'], 'le petit-enfant organise tout'),
        mc([3], 'Pour le grand-père, ce voyage sert à…', ['apprendre à devenir adulte.', 'visiter de nouveaux pays.', 'passer du temps en famille.'], 0),
        sa([5], 'Qu’est-ce qui a annulé leur bateau ?', ['(la) tempête', '(le) mauvais temps'], 'la tempête'),
        mc([7], 'Après l’annulation, Sophie et son grand-père ont…', ['pris un autre bateau.', 'dormi toute la journée.', 'loué des vélos.'], 2),
        sa([7], 'Quel est le plus beau souvenir de Sophie ?', ['(voir) son grand-père danser', 'son grand-père a dansé', '(quand) il a dansé'], 'voir son grand-père danser'),
        mc([9], 'Pendant le voyage, le grand-père…', ['a peu parlé.', 'a raconté sa jeunesse.', 'a appelé sa famille.'], 1),
        sa([11], 'Où la cousine de Sophie va-t-elle partir ?', ['(en) Islande'], 'en Islande', ['Écosse', 'Irlande']),
      ],
    }),
  ],
};

const SL_3: ListeningSet = {
  id: 'l2-sl-3',
  level: 'SL',
  texts: [
    text({
      id: 'l2-sl-3-a',
      themeId: 'social-organization',
      intro: 'Vous allez entendre une conversation entre deux élèves, Émilie et Félix, au sujet des petits boulots.',
      appForm: 'conversation between two friends',
      appEn: 'Félix talks about his part-time job at a grocery store; Émilie is looking for a summer job.',
      speakers: [sp('s1', 'Émilie', 'sylvie'), sp('s2', 'Félix', 'jean')],
      lines: [
        ['s1', 'Félix ! T’as l’air fatigué. Tu t’es couché tard ?'],
        ['s2', 'Pas vraiment, mais j’ai travaillé hier soir à l’épicerie jusqu’à vingt-deux heures. Et ce matin, j’avais mon examen de chimie à huit heures.'],
        ['s1', 'Ouf. Tu travailles combien d’heures par semaine ?'],
        ['s2', 'Quinze, en général. Le jeudi et le vendredi soir, plus le samedi toute la journée. Au début, c’était vingt heures, mais mes notes ont baissé, alors j’ai demandé à mon patron de réduire.'],
        ['s1', 'Moi, je cherche quelque chose pour l’été. Ma mère préférerait que je ne travaille pas pendant l’année scolaire.'],
        ['s2', 'Elle a un peu raison, tu sais. Moi, je regrette parfois. Le samedi, mes amis vont au cinéma ou font du sport, et moi, je place des boîtes de conserve sur les tablettes.'],
        ['s1', 'Mais pourquoi tu continues, alors ?'],
        ['s2', 'Pour l’argent, évidemment : je mets de côté pour m’acheter une auto l’an prochain.'],
        ['s1', 'Moi aussi, il me faut de l’argent, pour le voyage de fin d’année avec ma classe. Mais tu ne fais pas ça juste pour l’argent, non ?'],
        ['s2', 'Non. J’ai appris plein de choses : parler aux clients, être à l’heure, régler un problème tout seul. Et mon patron m’a dit qu’il m’écrirait une lettre de recommandation.'],
        ['s1', 'C’est vrai que ça fait bien sur un CV. Moi, j’aimerais travailler avec des enfants, dans un camp de jour, par exemple.'],
        ['s2', 'Bonne idée ! Ma sœur a fait ça l’été passé. Elle a adoré, même si c’était épuisant.'],
        ['s1', 'Épuisant ? Ça ne me fait pas peur, j’ai de l’énergie à revendre ! Le problème, c’est que les inscriptions ferment vendredi et que je n’ai pas encore fini mon CV.'],
        ['s2', 'Envoie-moi ton CV ce soir, je le relirai. Et je vais te montrer comment j’ai présenté mon expérience de bénévole.'],
      ],
      items: [
        sa([1], 'Jusqu’à quelle heure Félix a-t-il travaillé hier soir ?', ['(jusqu’à) 22 heures', '(jusqu’à) vingt-deux heures', '(jusqu’à) 22 h', '(jusqu’à) dix heures (du soir)'], 'jusqu’à 22 heures', ['8 heures', 'huit heures']),
        sa([3], 'Combien d’heures par semaine Félix travaille-t-il maintenant ?', ['15 (heures)', 'quinze (heures)'], '15 heures', ['20', 'vingt']),
        who([5], 'À cause de mon travail, je manque des sorties avec mes amis.', 's2'),
        sa([7], 'Pourquoi Félix met-il de l’argent de côté ?', ['(pour) acheter une auto', '(pour) acheter une voiture', '(pour) une auto', '(pour) une voiture'], 'pour acheter une auto'),
        who([7, 8], 'J’ai besoin d’argent pour un projet.', 'both'),
        mc([9], 'Le patron de Félix va lui…', ['donner une augmentation.', 'écrire une lettre de recommandation.', 'proposer plus d’heures.'], 1),
        who([12], 'Un travail fatigant ne me fait pas peur.', 's1'),
        sa([12], 'Quand les inscriptions pour le camp de jour ferment-elles ?', ['(le) vendredi', 'vendredi'], 'vendredi', ['samedi', 'jeudi']),
        who([13], 'Je peux t’aider à préparer ton CV.', 's2'),
      ],
    }),
    text({
      id: 'l2-sl-3-b',
      themeId: 'sharing-the-planet',
      intro: 'Vous allez entendre un extrait de « Moins mais mieux », le podcast de Julien, qui raconte un défi relevé avec sa famille.',
      appForm: 'podcast extract',
      appEn: 'Julien reports on his family’s month without plastic packaging.',
      speakers: [sp('s1', 'Julien', 'gerard')],
      lines: [
        ['s1', 'Salut, c’est Julien, et bienvenue dans le cinquième épisode de « Moins mais mieux ». Aujourd’hui, je vous raconte notre défi de février : un mois entier sans acheter d’emballages en plastique, avec mes parents et ma petite sœur.'],
        ['s1', 'Au début, ma sœur trouvait l’idée complètement stupide. Elle a douze ans et elle adore les biscuits emballés un par un. Mais quand elle a vu le sac de déchets de la semaine précédente, elle a changé d’avis.'],
        ['s1', 'La première semaine a été la plus difficile. Au supermarché, presque tout est emballé : le fromage, la viande, même les concombres ! On a donc fait nos courses au marché du dimanche, avec nos propres sacs en tissu et des boîtes.'],
        ['s1', 'Les marchands ont été très sympas. Le boucher remplissait directement nos boîtes, et la fromagère nous a même offert un morceau de fromage pour nous encourager.'],
        ['s1', 'Pour les produits d’entretien, mon père a trouvé une recette de lessive avec du savon et de l’eau. Bon, je vous avoue que les premiers essais n’étaient pas terribles : mes t-shirts sentaient bizarre.'],
        ['s1', 'Le plus compliqué, finalement, ce n’était pas la nourriture : c’étaient les médicaments et les fournitures pour l’école. Les stylos, les cahiers… tout est dans du plastique.'],
        ['s1', 'Résultat : à la fin du mois, notre poubelle de plastique était presque vide. On a sorti un seul petit sac, contre cinq le mois d’avant. Et on a dépensé un peu moins d’argent, parce qu’on achetait seulement ce dont on avait besoin.'],
        ['s1', 'Est-ce qu’on continue ? Pas à cent pour cent. Mais on garde le marché du dimanche et les sacs en tissu. Et ma sœur… a arrêté les biscuits emballés. Dans le prochain épisode, je reçois une maraîchère de la région. À bientôt !'],
      ],
      items: [
        mc([0], 'Le défi de la famille a duré…', ['une semaine.', 'un mois.', 'un an.'], 1),
        sa([1], 'Qu’est-ce qui a fait changer d’avis la sœur de Julien ?', ['le sac de déchets', '(voir) les déchets', '(voir) la poubelle'], 'le sac de déchets'),
        five([2, 3, 4, 5], 
          [
            'Au supermarché, beaucoup de produits sont emballés.',
            'La famille a fait ses courses au marché du samedi.',
            'La famille apportait ses propres sacs et boîtes.',
            'Le boucher a refusé de remplir leurs boîtes.',
            'La fromagère leur a donné du fromage.',
            'Le père a fabriqué sa propre lessive.',
            'Avec cette lessive, les vêtements sentaient très bon dès le début.',
            'Les fournitures scolaires ont été faciles à trouver sans plastique.',
            'Les médicaments ont posé problème.',
            'La nourriture a été la partie la plus compliquée du défi.',
          ],
          [0, 2, 4, 5, 8],
        ),
        sa([6], 'Combien de sacs de plastique la famille sortait-elle par mois avant le défi ?', ['5 (sacs)', 'cinq (sacs)'], 'cinq sacs', ['un seul', '1 sac', 'un sac']),
        mc([7], 'Après le défi, la famille…', ['garde certaines habitudes.', 'continue le défi à cent pour cent.', 'abandonne toutes ses nouvelles habitudes.'], 0),
      ],
    }),
    text({
      id: 'l2-sl-3-c',
      themeId: 'identities',
      intro: 'Vous allez entendre une interview à la radio avec Chloé, qui a créé un groupe de course à pied.',
      appForm: 'radio interview',
      appEn: 'A 17-year-old explains the running group she started for people who think they hate running.',
      speakers: [sp('s1', 'L’animateur', 'fabrice'), sp('s2', 'Chloé', 'ariane')],
      lines: [
        ['s1', 'Bonsoir et bienvenue dans « Jeunes d’ici ». Mon invitée s’appelle Chloé, elle a dix-sept ans, et elle a créé à Fribourg un groupe de course à pied un peu particulier. Chloé, pourquoi « particulier » ?'],
        ['s2', 'Parce que c’est un groupe pour les gens qui détestent courir ! Enfin, qui pensent qu’ils détestent. Moi-même, jusqu’à quinze ans, j’étais toujours dernière au cours de sport, et j’avais honte.'],
        ['s1', 'Qu’est-ce qui a changé ?'],
        ['s2', 'C’est mon médecin. J’avais souvent mal au dos et je dormais mal. Il m’a conseillé de bouger trente minutes par jour, n’importe comment. J’ai commencé par marcher, puis j’ai couru une minute, puis deux…'],
        ['s1', 'Et le groupe, comment est-ce qu’il fonctionne ?'],
        ['s2', 'On se retrouve le mardi soir et le samedi matin, au bord du lac. La règle d’or : personne n’est laissé derrière. Le plus rapide attend toujours le plus lent. Et on n’a pas le droit de parler de chrono !'],
        ['s1', 'Vous êtes combien ?'],
        ['s2', 'Au début, on était trois : ma meilleure amie, mon voisin et moi. Aujourd’hui, on est presque quarante ! Il y a des élèves, mais aussi des parents, et même une grand-maman de soixante-dix ans qui vient avec ses bâtons de marche.'],
        ['s1', 'Qu’est-ce que la course vous a apporté, à vous ?'],
        ['s2', 'Je dors beaucoup mieux, et je n’ai plus mal au dos. Mais surtout, j’ai confiance en moi. Avant, je n’osais pas prendre la parole en classe. Maintenant, je parle à la radio !'],
        ['s1', 'Et si un auditeur veut vous rejoindre ?'],
        ['s2', 'Il suffit de venir, avec de bonnes baskets et de l’eau. C’est gratuit, et il n’y a pas besoin de s’inscrire.'],
      ],
      items: [
        mc([1], 'Le groupe de Chloé est destiné aux personnes qui…', ['courent déjà très vite.', 'préparent une compétition.', 'pensent ne pas aimer courir.'], 2),
        sa([3], 'Qui a conseillé à Chloé de bouger ?', ['(son) médecin', '(son) docteur'], 'son médecin'),
        sa([3], 'Combien de temps par jour Chloé devait-elle bouger ?', ['30 minutes', 'trente minutes', '(une) demi-heure'], 'trente minutes', ['une minute', 'deux minutes']),
        sa([5], 'Quelle est la règle d’or du groupe ?', ['personne n’est laissé derrière', 'on ne laisse personne derrière', '(on) attend (toujours) le plus lent', '(on) attend les plus lents'], 'personne n’est laissé derrière'),
        sa([7], 'Combien de personnes font partie du groupe aujourd’hui ?', ['(presque) 40', '(presque) quarante', 'environ 40', 'environ quarante'], 'presque quarante', ['trois', '70', 'soixante-dix']),
        mc([9], 'Le changement le plus important pour Chloé, c’est…', ['son meilleur sommeil.', 'sa confiance en elle.', 'son dos guéri.'], 1),
        mc([11], 'Pour rejoindre le groupe, il faut…', ['simplement venir.', 's’inscrire à l’avance.', 'payer une petite somme.'], 0),
      ],
    }),
  ],
};

const SL_4: ListeningSet = {
  id: 'l2-sl-4',
  level: 'SL',
  texts: [
    text({
      id: 'l2-sl-4-a',
      themeId: 'human-ingenuity',
      intro: 'Vous allez entendre une interview à la radio avec Yannick, qui vient de publier son premier jeu de société.',
      appForm: 'radio interview',
      appEn: 'A young designer explains how his cooperative weather board game came about and was funded.',
      speakers: [sp('s1', 'L’animatrice', 'brigitte'), sp('s2', 'Yannick', 'fabrice')],
      lines: [
        ['s1', 'Bonjour à tous. Aujourd’hui, dans « Esprits créatifs », je reçois Yannick, vingt-quatre ans, qui vient de publier son premier jeu de société. Bonjour Yannick.'],
        ['s2', 'Bonjour, et merci pour l’invitation.'],
        ['s1', 'Alors, ce jeu, de quoi s’agit-il ?'],
        ['s2', 'Il s’appelle « La Course aux nuages ». Les joueurs sont des météorologues qui doivent prévoir le temps dans plusieurs villages. C’est un jeu de coopération : on ne joue pas les uns contre les autres, on gagne ou on perd tous ensemble.'],
        ['s1', 'D’où vous est venue l’idée ?'],
        ['s2', 'De mon petit frère, en fait. Il avait peur des orages. Pour le rassurer, je lui expliquais comment se forment les nuages, avec des cartes que je dessinais moi-même. Il a adoré, et c’est devenu un jeu.'],
        ['s1', 'Et entre ces dessins et le jeu en magasin, il s’est passé combien de temps ?'],
        ['s2', 'Presque quatre ans ! J’ai fait plus de cinquante versions. Chaque samedi, j’organisais des parties tests avec des amis, des familles, des classes. Les enfants sont les testeurs les plus sévères : quand ils s’ennuient, ils le disent tout de suite.'],
        ['s1', 'Comment avez-vous financé le projet ?'],
        ['s2', 'Grâce à un financement participatif. J’ai présenté le jeu sur internet, et plus de huit cents personnes l’ont commandé à l’avance. Sans elles, aucun éditeur n’aurait pris le risque.'],
        ['s1', 'Aujourd’hui, vous en vivez ?'],
        ['s2', 'Pas encore ! Je travaille toujours à mi-temps dans une librairie. Mais j’ai déjà une idée pour un deuxième jeu, sur les abeilles.'],
        ['s1', 'Un conseil pour les jeunes qui ont une idée de jeu ?'],
        ['s2', 'Testez, testez, testez ! Et n’ayez pas peur des critiques : ce sont elles qui rendent un jeu meilleur.'],
      ],
      items: [
        mc([3], 'Dans ce jeu, les joueurs…', ['jouent chacun pour son village.', 'gagnent ou perdent ensemble.', 'jouent les uns contre les autres.'], 1),
        sa([5], 'Pourquoi Yannick expliquait-il les nuages à son frère ?', ['(pour) le rassurer', '(il avait) peur des orages', 'parce qu’il avait peur (des orages)'], 'pour le rassurer'),
        sa([7], 'Combien de temps a-t-il fallu pour créer le jeu ?', ['(presque) 4 ans', '(presque) quatre ans', 'environ quatre ans'], 'presque quatre ans', ['cinquante', '50']),
        sa([7], 'Que font les enfants quand ils s’ennuient pendant les parties tests ?', ['ils le disent (tout de suite)', '(ils) disent qu’ils s’ennuient'], 'ils le disent tout de suite'),
        mc([9], 'Le jeu a pu être fabriqué grâce…', ['à l’argent de ses parents.', 'à un éditeur très connu.', 'à des personnes qui l’ont commandé à l’avance.'], 2),
        sa([11], 'Où Yannick travaille-t-il ?', ['(dans une) librairie'], 'dans une librairie'),
        sa([11], 'Quel sera le sujet du deuxième jeu ?', ['(les) abeilles'], 'les abeilles', ['nuages']),
        mc([13], 'Selon Yannick, les critiques…', ['aident à améliorer un jeu.', 'découragent les créateurs.', 'sont rarement utiles.'], 0),
      ],
    }),
    text({
      id: 'l2-sl-4-b',
      themeId: 'experiences',
      intro: 'Vous allez entendre une conversation entre deux amis, Inès et Hugo, qui préparent un week-end de randonnée.',
      appForm: 'conversation between two friends',
      appEn: 'Two friends rethink a rainy camping weekend and agree on a youth hostel and a Sunday hike.',
      speakers: [sp('s1', 'Inès', 'charline'), sp('s2', 'Hugo', 'gerard')],
      lines: [
        ['s1', 'Hugo, tu as regardé la météo pour le week-end ?'],
        ['s2', 'Oui, et ce n’est pas génial : samedi, il va pleuvoir toute la journée. Dimanche, par contre, il fera beau.'],
        ['s1', 'Zut. Alors on part quand même samedi matin, ou on attend dimanche ?'],
        ['s2', 'Moi, je propose de partir samedi après-midi en train, de dormir à l’auberge de jeunesse plutôt que sous la tente, et de faire la grande randonnée dimanche.'],
        ['s1', 'L’auberge ? Mais on avait dit qu’on voulait camper ! Dormir sous la tente sous la pluie, c’est ça, l’aventure.'],
        ['s2', 'L’aventure, d’accord, mais avec des sacs de couchage mouillés, on va tous être de mauvaise humeur. Et puis Lucas a été malade la semaine passée : je n’ai pas envie qu’il rechute.'],
        ['s1', 'Bon, tu as raison. Mais l’auberge, c’est combien ?'],
        ['s2', 'Vingt-deux euros par personne, petit-déjeuner compris. Avec le train, ça fait environ trente-cinq euros chacun.'],
        ['s1', 'Ça va, c’est raisonnable. Mon père peut aussi nous prêter son réchaud, si on veut faire du thé pendant la randonnée. Et pour manger samedi soir ?'],
        ['s2', 'Il y a une cuisine commune à l’auberge. On pourrait cuisiner des pâtes tous ensemble : ça coûte bien moins cher qu’un restaurant.'],
        ['s1', 'D’accord, et j’apporte le dessert : je ferai la tarte au sucre de ma grand-mère. Par contre, dimanche, je veux absolument monter jusqu’au point de vue. Il faudra partir tôt : la montée dure au moins trois heures.'],
        ['s2', 'Moi aussi, j’y tiens ! Il paraît qu’on voit toute la vallée. Bon, je réserve l’auberge ce soir. Et toi, tu préviens les autres ?'],
        ['s1', 'Pas de souci, j’envoie un message au groupe tout de suite.'],
      ],
      items: [
        sa([1], 'Quel temps fera-t-il samedi ?', ['(il va) pleuvoir', '(de la) pluie', 'il pleut', 'il pleuvra'], 'il va pleuvoir'),
        mc([3], 'Hugo propose de partir…', ['samedi matin en bus.', 'samedi après-midi en train.', 'dimanche matin en voiture.'], 1),
        who([4], 'Je préfère dormir sous la tente, même s’il pleut.', 's1'),
        sa([5], 'Qui a été malade la semaine passée ?', ['Lucas'], 'Lucas', ['Hugo', 'Inès']),
        who([5], 'Je pense à la santé d’un ami.', 's2'),
        sa([7], 'Combien coûte l’auberge par personne ?', ['22 (euros)', 'vingt-deux (euros)'], '22 euros', ['35', 'trente-cinq']),
        who([9], 'Il vaut mieux cuisiner que d’aller au restaurant.', 's2'),
        who([10, 11], 'Je tiens à aller jusqu’au point de vue.', 'both'),
        mc([11, 12], 'À la fin, Inès va…', ['réserver l’auberge.', 'acheter les billets de train.', 'prévenir les autres.'], 2),
      ],
    }),
    text({
      id: 'l2-sl-4-c',
      themeId: 'sharing-the-planet',
      intro: 'Vous allez entendre un reportage à la radio sur un potager installé sur le toit d’une école.',
      appForm: 'radio report',
      appEn: 'A reporter visits a rooftop vegetable garden and beehives run by secondary-school students.',
      speakers: [sp('s1', 'Marie-Ève Gagnon', 'sylvie')],
      lines: [
        ['s1', 'Ici Marie-Ève Gagnon, pour la chronique Environnement. Ce matin, je suis montée sur le toit de l’école secondaire des Érables, où une vingtaine d’élèves cultivent un potager… à quinze mètres du sol ! Il fait beau, il y a un peu de vent, et la vue sur la ville est magnifique.'],
        ['s1', 'Le projet a commencé il y a trois ans, à l’initiative d’une enseignante de sciences, madame Ouellet. Au départ, il n’y avait que quelques bacs de tomates. Aujourd’hui, on y trouve des laitues, des fraises, des fines herbes et même trois ruches.'],
        ['s1', 'Les élèves s’occupent de tout : semer, arroser, récolter. Pendant l’été, quand l’école est fermée, des familles du quartier prennent la relève, chacune pour une semaine.'],
        ['s1', 'Ce qui est récolté ne se perd pas. Une partie est utilisée à la cafétéria de l’école, et le reste est donné à une banque alimentaire du quartier. L’an dernier, le potager a fourni près de quatre cents kilos de légumes.'],
        ['s1', 'Le miel, lui, est vendu à la fin de l’année. Avec l’argent, les élèves achètent de nouvelles graines et des outils.'],
        ['s1', 'J’ai demandé à Kevin, en quatrième secondaire, ce qu’il aimait le plus. Il m’a répondu que c’était de voir pousser ce qu’il avait planté, et de manger des légumes qui n’ont pas voyagé en camion. Avant, il ne mangeait jamais de salade. Maintenant, il en redemande !'],
        ['s1', 'Prochaine étape : l’école aimerait installer un récupérateur d’eau de pluie, pour arroser le jardin sans utiliser l’eau du robinet. Le projet coûte environ deux mille dollars, et les élèves organisent une vente de semis le 15 mai pour réunir la somme.'],
      ],
      items: [
        sa([0], 'Combien d’élèves cultivent le potager ?', ['(une) vingtaine (d’élèves)', '(environ) 20 (élèves)', '(environ) vingt (élèves)'], 'une vingtaine', ['quinze', '15']),
        five([1, 2, 3], 
          [
            'C’est une enseignante qui a eu l’idée du projet.',
            'Le potager existe depuis dix ans.',
            'Au début, il y avait seulement des tomates.',
            'Il y a des ruches sur le toit.',
            'Pendant l’été, personne ne s’occupe du potager.',
            'Des familles du quartier s’occupent du potager pendant l’été.',
            'Tous les légumes sont mangés à la cafétéria.',
            'Une partie de la récolte est donnée à une banque alimentaire.',
            'Le miel est offert aux familles du quartier.',
            'Le potager a produit quatre mille kilos de légumes l’an dernier.',
          ],
          [0, 2, 3, 5, 7],
        ),
        sa([5], 'Qu’est-ce que Kevin ne mangeait jamais avant ?', ['(de la) salade', '(de la) laitue'], 'de la salade'),
        mc([6], 'Les élèves organisent une vente de semis pour…', ['acheter de nouvelles ruches.', 'payer un récupérateur d’eau de pluie.', 'agrandir le potager.'], 1),
      ],
    }),
  ],
};

// ── NS (HL) ───────────────────────────────────────────────────────────────────────────────────

const HL_1: ListeningSet = {
  id: 'l2-hl-1',
  level: 'HL',
  texts: [
    text({
      id: 'l2-hl-1-a',
      themeId: 'identities',
      intro: 'Vous allez entendre deux étudiants, Maude et Simon, débattre à la radio universitaire de l’influence de l’anglais sur leur façon de parler.',
      appForm: 'radio debate',
      appEn: 'Two students debate whether English loanwords enrich or threaten their French.',
      speakers: [sp('s1', 'Maude', 'sylvie'), sp('s2', 'Simon', 'antoine')],
      lines: [
        ['s1', 'Simon, tu dis souvent que les anglicismes ne te dérangent pas. Moi, j’avoue que ça m’agace quand j’entends mes amis dire qu’ils vont « checker » leurs courriels ou que leur fin de semaine était « nice ». Il me semble qu’on perd quelque chose.'],
        ['s2', 'Perdre quoi, exactement ? Une langue qui ne bouge pas, c’est une langue morte. Le français a emprunté des milliers de mots à d’autres langues au fil des siècles, et personne ne s’en plaint aujourd’hui. Pour moi, emprunter, c’est la preuve qu’une langue est vivante.'],
        ['s1', 'Je ne dis pas le contraire. Ce qui m’inquiète, ce n’est pas l’emprunt en soi, c’est le déséquilibre. Ici, on est entourés d’anglais : les séries, la musique, les jeux vidéo. Quand un mot anglais remplace un mot français qu’on connaissait très bien, ce n’est plus un enrichissement, c’est un remplacement.'],
        ['s2', 'D’accord, mais regarde comment on parle vraiment. Quand j’écris à mes amis, je mélange, oui. Mais quand je fais un exposé ou que je rédige un travail, je choisis mes mots avec soin. On change de registre selon la situation, comme tout le monde l’a toujours fait.'],
        ['s1', 'Toi, peut-être. Mais mon petit cousin de douze ans ne sait plus dire « courriel ». Il ne choisit pas : il ne connaît que le mot anglais. C’est ça qui me fait peur, pour la génération suivante.'],
        ['s2', 'Là, je te rejoins. Si on ne connaît qu’une seule façon de dire les choses, on est pauvre, peu importe la langue. Le problème, ce n’est pas l’anglais, c’est le vocabulaire qu’on n’apprend plus.'],
        ['s1', 'Alors, qu’est-ce qu’on fait ? On interdit les mots anglais à l’école ?'],
        ['s2', 'Surtout pas ! Interdire, ça donne envie de désobéir. Je préfère qu’on montre aux jeunes que le français peut être drôle et créatif. Regarde le rap d’ici : il invente des mots tous les jours, et beaucoup de gens les reprennent.'],
        ['s1', 'C’est vrai que certains artistes font plus pour la langue que tous les dictionnaires. Mais il faudrait aussi que les entreprises fassent un effort : quand toutes les applications s’affichent d’abord en anglais, le message est clair.'],
        ['s2', 'Bon, sur ce point, je ne suis pas sûr. Mais on est au moins d’accord sur une chose : notre langue mérite qu’on en prenne soin… sans en faire un musée.'],
      ],
      items: [
        who([1], 'Une langue qui emprunte des mots montre qu’elle est vivante.', 's2'),
        gap([2], 'Pour Maude, le problème n’est pas l’emprunt mais le ___ entre les deux langues.', ['déséquilibre'], 'déséquilibre', ['enrichissement', 'remplacement']),
        who([3], 'J’adapte ma façon de parler au contexte.', 's2'),
        sa([4], 'Quel mot le cousin de Maude ne sait-il plus dire ?', ['(le mot) courriel', '« courriel »'], 'courriel'),
        who([4, 5], 'Ne connaître qu’un seul mot pour dire une chose est un appauvrissement.', 'both'),
        gap([5], 'Selon Simon, le vrai problème est le ___ qu’on n’apprend plus.', ['vocabulaire'], 'vocabulaire', ['anglais']),
        mc([7], 'Pour Simon, interdire les mots anglais à l’école…', ['protégerait la langue.', 'pousserait les jeunes à désobéir.', 'serait inutile mais sans danger.'], 1),
        who([8], 'Les entreprises ont aussi une responsabilité envers la langue.', 's1'),
        gap([9], 'Simon ne veut pas que l’on fasse de la langue un ___.', ['musée'], 'musée'),
      ],
    }),
    text({
      id: 'l2-hl-1-b',
      themeId: 'human-ingenuity',
      intro: 'Vous allez entendre une chronique à la radio sur les chansons créées par l’intelligence artificielle.',
      appForm: 'radio chronicle',
      appEn: 'A music columnist weighs AI-generated songs: imitation, tool or rival, and who gets paid.',
      speakers: [sp('s1', 'Le chroniqueur', 'fabrice')],
      lines: [
        ['s1', 'Bonjour à tous. Il y a deux semaines, une chanson entièrement composée par une intelligence artificielle est entrée dans le classement des titres les plus écoutés de notre radio. Paroles, mélodie, voix : aucun humain n’y a touché, à part la personne qui a tapé la demande. Et je dois vous avouer une chose : la première fois que je l’ai entendue, je l’ai trouvée plutôt réussie.'],
        ['s1', 'Depuis, je reçois des messages de musiciens inquiets. Une chanteuse lausannoise m’écrit qu’elle a mis trois ans à écrire son premier album, et qu’une machine produit désormais une chanson en trente secondes. Comment rivaliser ?'],
        ['s1', 'Je comprends cette peur. Mais je crois qu’elle repose sur un malentendu. Ce que la machine fait très bien, c’est imiter. Elle a été entraînée sur des millions de chansons humaines, et elle en produit une sorte de moyenne. C’est pour ça que sa chanson plaît : elle ressemble à tout ce qu’on aime déjà.'],
        ['s1', 'Or, ce qui nous bouleverse dans une œuvre, c’est rarement la moyenne. C’est la voix qui se casse, l’accord inattendu, l’histoire de quelqu’un qui a vraiment vécu ce qu’il chante. Quand j’écoute une chanson, j’écoute aussi une personne.'],
        ['s1', 'Cela dit, je ne veux pas jouer les nostalgiques. Les musiciens ont toujours utilisé les machines de leur époque : le piano était une machine, la guitare électrique aussi, et on les a critiqués à leur arrivée. Beaucoup de jeunes compositeurs se servent déjà de l’intelligence artificielle pour trouver une idée de départ ou tester un arrangement. Pour eux, c’est un outil, pas un concurrent.'],
        ['s1', 'Le vrai problème, à mon avis, est ailleurs : il est économique. Ces programmes ont appris à partir du travail d’artistes qui n’ont jamais donné leur accord, et qui ne touchent rien. Si l’on veut que la création humaine survive, il faudra que ces artistes soient payés.'],
        ['s1', 'Alors, faut-il interdire les chansons artificielles à la radio ? Je ne le crois pas. Mais je propose une règle simple : les indiquer clairement, comme on indique la composition d’un aliment. Ensuite, chacun choisira ce qu’il veut écouter.'],
      ],
      items: [
        mc([0], 'La première fois qu’il a entendu la chanson, le chroniqueur l’a trouvée…', ['plutôt réussie.', 'inquiétante.', 'ennuyeuse.'], 0),
        sa([1], 'Combien de temps la chanteuse a-t-elle mis pour écrire son premier album ?', ['3 ans', 'trois ans'], 'trois ans', ['trente secondes', '30 secondes']),
        five([2, 3, 4, 5], 
          [
            'Selon le chroniqueur, la machine est surtout douée pour imiter.',
            'La chanson artificielle plaît parce qu’elle est très originale.',
            'La machine a été entraînée sur quelques chansons choisies par des musiciens.',
            'Pour lui, écouter une chanson, c’est aussi écouter une personne.',
            'Le chroniqueur se présente comme un nostalgique du passé.',
            'Le piano et la guitare électrique ont été critiqués à leur arrivée.',
            'Certains jeunes compositeurs utilisent l’intelligence artificielle comme un outil.',
            'Le chroniqueur pense que le principal problème est technique.',
            'Les artistes dont les œuvres ont servi à entraîner les programmes n’ont pas été payés.',
            'Ces artistes ont accepté que leur travail soit utilisé.',
          ],
          [0, 3, 5, 6, 8],
        ),
        gap([6], 'Sa proposition : ___ clairement les chansons artificielles, comme la composition d’un aliment.', ['indiquer'], 'indiquer', ['interdire']),
      ],
    }),
    text({
      id: 'l2-hl-1-c',
      themeId: 'sharing-the-planet',
      intro: 'Vous allez entendre une interview à la radio avec Nadia Peeters, urbaniste, au sujet d’arbres plantés à la place de places de stationnement.',
      appForm: 'radio interview',
      appEn: 'An urban planner defends replacing 300 parking spaces with trees, answering shopkeepers’ objections.',
      speakers: [sp('s1', 'Le journaliste', 'gerard'), sp('s2', 'Nadia Peeters', 'charline')],
      lines: [
        ['s1', 'Notre ville va supprimer cette année trois cents places de stationnement dans le centre pour planter des arbres. Une décision qui fait débat. Nadia Peeters, vous êtes urbaniste et vous avez participé au projet. Pourquoi des arbres plutôt que des voitures ?'],
        ['s2', 'Parce que nos étés changent. Lors de la dernière canicule, on a mesuré jusqu’à huit degrés de différence entre une rue sans arbres et une rue ombragée, à quelques centaines de mètres de distance. Pour les personnes âgées, pour les enfants, ces huit degrés, ce n’est pas un détail : c’est une question de santé.'],
        ['s1', 'Les commerçants, eux, sont furieux. Ils disent que leurs clients ne pourront plus se garer et iront faire leurs courses en périphérie.'],
        ['s2', 'Je comprends leur inquiétude, et il ne faut surtout pas la balayer d’un revers de la main. Mais les études menées dans d’autres villes montrent souvent le contraire : les commerçants surestiment la part de leurs clients qui viennent en voiture. Les piétons et les cyclistes passent plus souvent, restent plus longtemps et, au bout du compte, dépensent autant.'],
        ['s1', 'Mais un arbre met des années à pousser. En attendant, on a perdu les places et on n’a pas encore l’ombre.'],
        ['s2', 'C’est vrai, et c’est la critique la plus juste. C’est pourquoi nous plantons des arbres déjà assez grands, de huit à dix ans. Ils coûtent plus cher, mais ils donnent de l’ombre dès le deuxième été.'],
        ['s1', 'Et les habitants qui ont besoin de leur voiture ? Les personnes handicapées, par exemple ?'],
        ['s2', 'Toutes les places réservées aux personnes à mobilité réduite sont conservées, et on en ajoute même une dizaine. Les zones de livraison restent aussi. Ce qu’on supprime, ce sont surtout des places où des voitures restent garées toute la journée sans bouger.'],
        ['s1', 'Dernière question : est-ce que les habitants ont été consultés ?'],
        ['s2', 'Oui, et ce sont même eux qui ont choisi les rues. Plus de deux mille personnes ont répondu à notre questionnaire. Certains ont même proposé d’arroser les jeunes arbres pendant l’été. Ça, aucun urbaniste ne l’avait prévu !'],
      ],
      items: [
        sa([0], 'Combien de places de stationnement vont être supprimées ?', ['300 (places)', 'trois cents (places)'], 'trois cents places', ['deux mille', '2000']),
        gap([1], 'Pour les plus fragiles, la chaleur en ville est une question de ___.', ['santé'], 'santé'),
        mc([3], 'Selon Nadia Peeters, les commerçants…', ['ont raison de craindre une baisse de leurs ventes.', 'croient que plus de clients viennent en voiture que ce n’est le cas.', 'devraient s’installer en périphérie.'], 1),
        gap([5], 'Les arbres plantés donnent de l’ombre dès le ___ été.', ['deuxième', '2e'], 'deuxième', ['premier']),
        mc([7], 'Les places réservées aux personnes à mobilité réduite…', ['sont supprimées.', 'sont déplacées en périphérie.', 'sont conservées, et il y en aura davantage.'], 2),
        sa([9], 'Qu’est-ce que les habitants ont choisi ?', ['les rues', 'les rues où planter (les arbres)'], 'les rues'),
        sa([9], 'Combien de personnes ont répondu au questionnaire ?', ['(plus de) 2000 (personnes)', '(plus de) 2 000 (personnes)', '(plus de) deux mille (personnes)'], 'plus de deux mille personnes', ['300', 'trois cents']),
        gap([9], 'Certains habitants se sont proposés pour ___ les jeunes arbres.', ['arroser'], 'arroser'),
      ],
    }),
  ],
};

const HL_2: ListeningSet = {
  id: 'l2-hl-2',
  level: 'HL',
  texts: [
    text({
      id: 'l2-hl-2-a',
      themeId: 'social-organization',
      intro: 'Vous allez entendre une discussion à la radio entre Pierre, qui dirige une petite imprimerie, et Valérie, responsable du personnel dans un hôpital, sur la semaine de quatre jours.',
      appForm: 'radio discussion',
      appEn: 'A print-shop owner and a hospital HR manager compare views on the four-day week.',
      speakers: [sp('s1', 'Pierre', 'henri'), sp('s2', 'Valérie', 'ariane')],
      lines: [
        ['s1', 'Chez nous, on a fait l’essai il y a dix-huit mois. Mêmes salaires, trente-deux heures au lieu de trente-neuf, et tout le monde est en congé le vendredi. Honnêtement, au départ, j’avais très peur pour la production.'],
        ['s2', 'Et alors ?'],
        ['s1', 'Alors, on produit autant qu’avant. Les réunions inutiles ont disparu, les gens s’organisent mieux et, surtout, les arrêts maladie ont baissé de moitié. Je n’aurais jamais cru dire ça, mais je ne reviendrais en arrière pour rien au monde.'],
        ['s2', 'Je suis contente pour vous, sincèrement. Mais une imprimerie peut fermer le vendredi. Un hôpital, non : les malades ne s’arrêtent pas en fin de semaine. Si l’on réduit le temps de travail de chaque infirmière, il faut embaucher, et aujourd’hui, on ne trouve déjà pas assez de personnel.'],
        ['s1', 'Je ne dis pas que c’est possible partout de la même manière. Mais quatre jours, ça ne veut pas dire que tout le monde s’arrête le même jour. On peut organiser des équipes qui tournent.'],
        ['s2', 'Des équipes qui tournent, on en a déjà ! Et c’est justement ce qui épuise les gens : des horaires qui changent sans arrêt. Ce que mes infirmières demandent, ce n’est pas forcément un jour de plus à la maison. C’est de la prévisibilité : connaître leur planning un mois à l’avance.'],
        ['s1', 'C’est intéressant, parce que chez nous aussi, au fond, ce que les gens apprécient le plus, ce n’est pas le vendredi libre en soi. C’est d’avoir repris le contrôle de leur temps.'],
        ['s2', 'Voilà. Et là-dessus, on est d’accord. Peut-être que la vraie question, ce n’est pas le nombre de jours, mais qui décide de l’organisation du temps de travail.'],
        ['s1', 'Chez nous, la réponse a été simple : on a laissé les équipes décider elles-mêmes de leur organisation. La direction a seulement fixé un objectif de production. Et je dois dire qu’elles s’en sont mieux sorties que si j’avais tout planifié depuis mon bureau.'],
        ['s2', 'À l’hôpital, ce serait plus compliqué, mais l’idée me plaît. Je vais en parler à mes collègues cadres dès la semaine prochaine.'],
      ],
      items: [
        sa([0], 'Combien d’heures par semaine les employés de Pierre travaillent-ils maintenant ?', ['32 (heures)', 'trente-deux (heures)'], '32 heures', ['39', 'trente-neuf']),
        who([0, 2], 'Avant l’essai, j’avais des doutes.', 's1'),
        gap([2], 'Depuis l’essai, les arrêts maladie ont baissé de ___.', ['moitié'], 'moitié'),
        who([3], 'Certains métiers ne peuvent pas s’arrêter un jour par semaine.', 's2'),
        mc([3], 'Pour Valérie, le principal obstacle à l’hôpital est…', ['le coût des salaires.', 'le refus des infirmières.', 'le manque de personnel.'], 2),
        who([5], 'Les horaires qui changent sans cesse fatiguent le personnel.', 's2'),
        gap([5], 'Ce que les infirmières veulent surtout, c’est de la ___.', ['prévisibilité'], 'prévisibilité'),
        who([6, 7], 'Les salariés veulent surtout maîtriser leur temps.', 'both'),
        sa([8], 'Chez Pierre, qui a décidé de l’organisation du travail ?', ['les équipes', '(les) employés', '(les) salariés'], 'les équipes', ['la direction', 'Pierre']),
      ],
    }),
    text({
      id: 'l2-hl-2-b',
      themeId: 'experiences',
      intro: 'Vous allez entendre une interview à la radio avec Hélène, une Française installée au Québec depuis douze ans.',
      appForm: 'radio interview',
      appEn: 'A Frenchwoman describes the unexpected culture shock of moving to Québec and finding her place.',
      speakers: [sp('s1', 'L’animateur', 'jean'), sp('s2', 'Hélène', 'brigitte')],
      lines: [
        ['s1', 'Hélène, vous êtes arrivée de Lyon il y a douze ans. On imagine souvent que, pour une Française, s’installer ici, c’est facile : même langue, pas de choc culturel. C’est vrai ?'],
        ['s2', 'C’est exactement ce que je croyais ! Et c’est sans doute pour ça que le choc a été si fort. Quand on part à l’autre bout du monde, on s’attend à être perdu. Ici, je pensais tout comprendre… et je me suis rendu compte que je comprenais les mots, mais pas toujours ce qu’ils voulaient dire.'],
        ['s1', 'Vous avez un exemple ?'],
        ['s2', 'Au travail, la première semaine. En réunion, j’ai contredit mon directeur assez vivement, comme on le fait souvent chez moi pour montrer qu’on s’intéresse au sujet. Il y a eu un silence glacial, et personne ne m’a répondu. Plus tard, une collègue m’a expliqué gentiment qu’ici, on cherche d’abord le consensus, et qu’on exprime son désaccord avec plus de détours.'],
        ['s1', 'Ça a dû être difficile à vivre.'],
        ['s2', 'Sur le moment, j’étais vexée. Je me suis sentie jugée. Mais avec le recul, cette collègue m’a rendu un grand service. Elle est d’ailleurs devenue ma meilleure amie. Ce qui m’a le plus aidée, ce ne sont pas les guides pratiques : ce sont les gens qui ont pris le temps de m’expliquer les codes sans se moquer.'],
        ['s1', 'Et aujourd’hui, après douze ans, vous vous sentez québécoise ?'],
        ['s2', 'C’est la question piège ! Quand je retourne en France, ma famille dit que j’ai pris l’accent, que je parle de « magasiner » et que je « déjeune » le matin. Ici, dès que j’ouvre la bouche, on me demande de quelle région de France je viens. Pendant des années, je me suis sentie assise entre deux chaises.'],
        ['s1', 'Et maintenant, comment vivez-vous cette double appartenance ?'],
        ['s2', 'Maintenant, j’ai arrêté de choisir. J’ai deux façons de voir le monde, et je passe de l’une à l’autre selon la situation. Ma fille, elle, est née ici. Elle se moque gentiment de mon accent hybride. Pour elle, la question ne se pose même pas : elle est d’ici. Et finalement, c’est peut-être elle qui m’a appris à me sentir chez moi.'],
      ],
      items: [
        mc([1], 'Le choc culturel a été fort pour Hélène parce qu’…', ['elle ne parlait pas la langue.', 'elle ne s’attendait pas à en vivre un.', 'elle avait déjà vécu à l’autre bout du monde.'], 1),
        sa([3], 'Qu’a fait Hélène pendant la réunion ?', ['(elle a) contredit son directeur', '(elle a) contredit le directeur', '(elle a) critiqué son directeur', 'pas d’accord avec son directeur'], 'elle a contredit son directeur', ['silence']),
        gap([3], 'Selon sa collègue, au Québec, on cherche d’abord le ___.', ['consensus'], 'consensus', ['désaccord']),
        sa([5], 'Qu’est devenue cette collègue ?', ['sa meilleure amie', '(une) amie', '(une) amie proche'], 'sa meilleure amie'),
        mc([5], 'Ce qui a le plus aidé Hélène, ce sont…', ['les guides pratiques.', 'des cours sur la culture locale.', 'des personnes qui lui ont expliqué les codes.'], 2),
        gap([7], 'Pendant des années, Hélène s’est sentie assise entre ___.', ['deux chaises'], 'deux chaises'),
        mc([9], 'Aujourd’hui, Hélène…', ['ne veut plus choisir entre ses deux façons de voir le monde.', 'se sent uniquement québécoise.', 'veut rentrer en France.'], 0),
        sa([9], 'Qui se moque gentiment de l’accent d’Hélène ?', ['(sa) fille', 'la fille (d’Hélène)'], 'sa fille', ['sa famille', 'sa collègue']),
      ],
    }),
    text({
      id: 'l2-hl-2-c',
      themeId: 'human-ingenuity',
      intro: 'Vous allez entendre une chronique à la radio sur les fausses vidéos et l’éducation aux médias.',
      appForm: 'radio chronicle',
      appEn: 'A columnist uses a fake video of a head teacher to argue for media education and slowness online.',
      speakers: [sp('s1', 'Le chroniqueur', 'gerard')],
      lines: [
        ['s1', 'Bonjour à toutes et à tous. La semaine passée, une vidéo a circulé sur les réseaux : on y voyait le directeur d’une école secondaire de la région annoncer, l’air grave, que les examens de juin étaient annulés. En quelques heures, elle a été partagée plus de quinze mille fois. Évidemment, elle était fausse. Le directeur n’avait jamais prononcé ces mots.'],
        ['s1', 'Le soir même, l’école a publié un démenti. Mais beaucoup d’élèves ne l’ont jamais vu : un démenti circule toujours moins vite qu’une rumeur.'],
        ['s1', 'Ce qui m’a frappé, ce n’est pas que la vidéo existe. Fabriquer ce genre de trucage est devenu d’une simplicité déconcertante : quelques minutes d’enregistrement de la voix de quelqu’un suffisent. Non, ce qui m’a frappé, c’est que les élèves eux-mêmes, que l’on dit pourtant si à l’aise avec le numérique, y ont cru.'],
        ['s1', 'On répète souvent que les jeunes sont des « natifs du numérique ». C’est en partie un mythe. Savoir utiliser une application, ce n’est pas savoir d’où vient une information, qui l’a produite, ni dans quel but. Ça, ça s’apprend.'],
        ['s1', 'Alors, que faire ? La première tentation, c’est la technique : des logiciels capables de détecter les fausses vidéos. Ils existent, et ils sont utiles. Mais c’est une course sans fin : chaque fois qu’un détecteur s’améliore, les trucages s’améliorent aussi.'],
        ['s1', 'La deuxième réponse, à mon avis la seule durable, c’est l’éducation. Dans l’école dont je vous parlais, les professeurs ont transformé l’incident en leçon. Les élèves ont dû retrouver la source de la vidéo, repérer les indices — un clignement d’yeux bizarre, un son légèrement décalé — et surtout se poser une question simple avant de partager : à qui profite ce message ?'],
        ['s1', 'Il y a un dernier réflexe que je voudrais défendre, et c’est peut-être le plus difficile aujourd’hui : accepter de ne pas savoir tout de suite. Attendre une heure, vérifier, avant de réagir.'],
        ['s1', 'Je sais, ça paraît presque naïf. Mais si chacun avait attendu une heure, la vidéo du directeur n’aurait sans doute jamais fait le tour de la région. Sur les réseaux, la lenteur est devenue une forme de résistance.'],
      ],
      items: [
        sa([0], 'Combien de fois la vidéo a-t-elle été partagée ?', ['(plus de) 15 000 (fois)', '(plus de) quinze mille (fois)'], 'plus de quinze mille fois', ['quelques minutes', 'une heure']),
        five([2, 3, 4, 5], 
          [
            'Quelques minutes de la voix d’une personne suffisent pour fabriquer un trucage.',
            'Fabriquer une fausse vidéo demande des compétences techniques rares.',
            'Les élèves ont tout de suite compris que la vidéo était fausse.',
            'Pour le chroniqueur, l’idée que les jeunes maîtrisent naturellement le numérique est en partie fausse.',
            'Savoir utiliser une application suffit pour juger une information.',
            'Les logiciels de détection n’ont aucune utilité.',
            'Les trucages progressent en même temps que les détecteurs.',
            'Le chroniqueur pense que l’éducation est la réponse la plus durable.',
            'Les professeurs ont décidé de ne pas parler de l’incident en classe.',
            'Les élèves ont appris à se demander à qui profite un message.',
          ],
          [0, 3, 6, 7, 9],
        ),
        mc([6], 'Le dernier réflexe que défend le chroniqueur consiste à…', ['réagir le plus vite possible.', 'quitter les réseaux sociaux.', 'attendre et vérifier avant de réagir.'], 2),
        gap([7], 'Selon le chroniqueur, sur les réseaux, la lenteur est devenue une forme de ___.', ['résistance'], 'résistance'),
      ],
    }),
  ],
};

const HL_3: ListeningSet = {
  id: 'l2-hl-3',
  level: 'HL',
  texts: [
    text({
      id: 'l2-hl-3-a',
      themeId: 'sharing-the-planet',
      intro: 'Vous allez entendre Léonie et Damien, deux jeunes adultes, discuter dans un podcast de la place de l’avion dans leurs voyages.',
      appForm: 'podcast discussion',
      appEn: 'Two young adults debate giving up flying: personal coherence, family ties, prices and policy.',
      speakers: [sp('s1', 'Léonie', 'charline'), sp('s2', 'Damien', 'fabrice')],
      lines: [
        ['s1', 'Damien, tu as annoncé à tes amis que tu ne prendrais plus l’avion pour tes vacances. Ce n’est pas un peu radical ?'],
        ['s2', 'Radical, peut-être, mais cohérent. Un seul aller-retour en avion vers un autre continent, c’est souvent plus que ce que j’émets en une année entière avec tout le reste : le chauffage, la nourriture, les trajets. Je ne pouvais pas trier mes déchets avec soin et effacer tous ces efforts en un seul voyage.'],
        ['s1', 'Je comprends le calcul. Mais tout le monde n’a pas la même situation. Ma mère est née au Maroc, et toute sa famille y vit encore. Pour moi, prendre l’avion, ce n’est pas faire du tourisme, c’est aller voir ma grand-mère. Tu me demanderais d’y renoncer ?'],
        ['s2', 'Non, et c’est justement là que je trouve le débat mal posé. On met sur le même plan une visite familiale une fois par an et un week-end de shopping à l’autre bout de l’Europe, juste parce que c’est à la mode. Ce n’est pas la même chose.'],
        ['s1', 'Le problème, c’est surtout le prix. Quand un billet d’avion coûte trente euros et le train trois fois plus, les gens choisissent l’avion. On ne peut pas demander aux familles qui ont peu d’argent de payer trois fois plus cher pour être vertueuses.'],
        ['s2', 'Là-dessus, je suis d’accord avec toi. C’est aux gouvernements d’agir, en taxant le kérosène et en investissant dans les trains de nuit. Mais attendre que les lois changent, ce n’est pas une excuse pour ne rien faire soi-même.'],
        ['s1', 'Et toi, concrètement, tu fais comment ?'],
        ['s2', 'Cet été, je suis allé en Écosse en train. Trente heures de trajet, trois changements. Mes amis se moquaient de moi. Mais j’ai lu deux romans, j’ai rencontré un couple de retraités qui m’a hébergé à Édimbourg, et le voyage a commencé dès que j’ai quitté la maison.'],
        ['s1', 'C’est beau, mais tu as le temps. Moi, avec mon travail, je n’ai que deux semaines de congé par an. Trente heures de train à l’aller et autant au retour, ça fait presque trois jours de vacances en moins.'],
        ['s2', 'C’est vrai, j’ai de la chance. Alors peut-être que la bonne question, c’est : qui a vraiment besoin de prendre l’avion, et pour quoi faire ?'],
      ],
      items: [
        who([1], 'Mes choix doivent être cohérents avec mes efforts quotidiens.', 's2'),
        gap([1], 'Pour Damien, un aller-retour vers un autre continent peut dépasser ce qu’il émet en une ___ entière.', ['année'], 'année', ['semaine']),
        sa([2], 'Pourquoi Léonie prend-elle l’avion ?', ['(pour) voir sa grand-mère', '(pour) rendre visite à sa famille', '(pour) voir sa famille'], 'pour voir sa grand-mère', ['tourisme']),
        who([2, 3], 'Tous les voyages en avion n’ont pas la même valeur.', 'both'),
        mc([4], 'Selon Léonie, on ne peut pas demander aux familles modestes…', ['de voyager moins souvent.', 'de payer plus cher pour être vertueuses.', 'de renoncer à leurs vacances.'], 1),
        gap([5], 'Damien propose de taxer le kérosène et d’investir dans les ___.', ['trains de nuit'], 'trains de nuit'),
        sa([7], 'Combien de temps a duré le trajet de Damien en train ?', ['30 heures', 'trente heures'], 'trente heures', ['trois', 'deux']),
        mc([7], 'Pour Damien, le trajet en train…', ['fait partie du voyage.', 'est une perte de temps.', 'coûte moins cher que l’avion.'], 0),
        who([8], 'J’ai peu de jours de congé pour voyager.', 's1'),
      ],
    }),
    text({
      id: 'l2-hl-3-b',
      themeId: 'identities',
      intro: 'Vous allez entendre un extrait de « Tête froide », un balado consacré à la santé mentale. Isabelle, psychologue, y parle du perfectionnisme.',
      appForm: 'podcast extract',
      appEn: 'A psychologist distinguishes healthy ambition from perfectionism and proposes an “imperfect on purpose” exercise.',
      speakers: [sp('s1', 'Isabelle', 'sylvie')],
      lines: [
        ['s1', 'Bonjour, ici Isabelle, et bienvenue dans « Tête froide », le balado qui parle de santé mentale sans tabou. Aujourd’hui, je veux parler d’un mot qu’on entend souvent comme un compliment : le perfectionnisme. Et je commence par une confidence : moi aussi, j’ai longtemps été perfectionniste.'],
        ['s1', 'En entrevue d’embauche, quand on demande aux gens leur pire défaut, beaucoup répondent fièrement : « Je suis perfectionniste. » Comme si c’était une qualité déguisée. Or, dans mon bureau, je rencontre chaque semaine des étudiants pour qui ce prétendu défaut est devenu une prison.'],
        ['s1', 'Il faut distinguer deux choses. Vouloir bien faire, viser l’excellence, c’est sain : ça nous pousse à progresser. Le perfectionnisme, lui, c’est la conviction que tout ce qui n’est pas parfait est un échec. Une note de quatre-vingt-dix pour cent devient une catastrophe, parce qu’il manque dix points.'],
        ['s1', 'Ce qui est piégeant, c’est que le perfectionnisme donne souvent de bons résultats… au début. Puis il coûte de plus en plus cher : on dort moins, on remet ses travaux à plus tard par peur de mal faire, on évite les défis où l’on pourrait échouer. Paradoxalement, beaucoup de perfectionnistes finissent par moins réussir.'],
        ['s1', 'D’où ça vient ? Il n’y a pas une seule cause. Parfois, ce sont des parents très exigeants, même avec les meilleures intentions du monde. Souvent, aujourd’hui, ce sont aussi les réseaux sociaux, où l’on ne voit que les réussites des autres, jamais leurs brouillons.'],
        ['s1', 'Alors, comment s’en sortir ? Je propose souvent à mes clients un exercice qui les fait d’abord rire : faire volontairement quelque chose de façon imparfaite. Envoyer un courriel avec une petite faute. Rendre un travail « assez bon » plutôt que parfait. Et observer ce qui se passe.'],
        ['s1', 'Dans la très grande majorité des cas, il ne se passe… rien. Personne ne remarque la faute. Le travail obtient une bonne note. Et c’est cette expérience, bien plus que mes conseils, qui commence à desserrer l’étau.'],
        ['s1', 'Si vous vous êtes reconnus dans cet épisode, essayez l’exercice cette semaine, et écrivez-moi pour me raconter comment ça s’est passé. La semaine prochaine, on parlera du sommeil. À bientôt !'],
      ],
      items: [
        mc([0], 'Selon Isabelle, le mot « perfectionnisme » est souvent entendu comme…', ['une maladie.', 'un compliment.', 'une excuse.'], 1),
        gap([1], 'Pour certains étudiants, le perfectionnisme est devenu une ___.', ['prison'], 'prison', ['qualité']),
        five([2, 3, 4, 5], 
          [
            'Vouloir progresser et viser l’excellence peut être sain.',
            'Pour un perfectionniste, une note de 90 % peut ressembler à un échec.',
            'Le perfectionnisme donne de mauvais résultats dès le début.',
            'Les perfectionnistes remettent parfois leurs travaux à plus tard.',
            'Les perfectionnistes recherchent les défis où ils pourraient échouer.',
            'Selon Isabelle, le perfectionnisme a une seule cause.',
            'Sur les réseaux sociaux, on voit surtout les réussites des autres.',
            'Les parents exigeants ont toujours de mauvaises intentions.',
            'L’exercice proposé fait d’abord pleurer les clients.',
            'L’exercice consiste à faire exprès quelque chose de façon imparfaite.',
          ],
          [0, 1, 3, 6, 9],
        ),
        sa([6], 'Que se passe-t-il le plus souvent après l’exercice ?', ['rien', 'il ne se passe rien', 'personne ne remarque (la faute)'], 'il ne se passe rien'),
      ],
    }),
    text({
      id: 'l2-hl-3-c',
      themeId: 'social-organization',
      intro: 'Vous allez entendre une interview à la radio avec Marc-André Bouchard, médiateur en justice réparatrice.',
      appForm: 'radio interview',
      appEn: 'A restorative-justice mediator explains victim–offender meetings, their limits and their preparation.',
      speakers: [sp('s1', 'La journaliste', 'brigitte'), sp('s2', 'Marc-André Bouchard', 'jean')],
      lines: [
        ['s1', 'Marc-André Bouchard, vous êtes médiateur en justice réparatrice. Concrètement, en quoi consiste votre travail ?'],
        ['s2', 'J’organise des rencontres entre des personnes qui ont commis un délit et des personnes qui en ont été victimes. Pas forcément du même délit, d’ailleurs : parfois, une victime de cambriolage rencontre un autre cambrioleur que le sien. L’idée, c’est de remplacer la question « quelle loi a été violée ? » par une autre : quel tort a été causé, et comment le réparer ?'],
        ['s1', 'Beaucoup de gens pensent que c’est une façon d’être indulgent avec les délinquants.'],
        ['s2', 'C’est le malentendu le plus fréquent. La rencontre ne remplace pas la peine décidée par le tribunal : elle s’y ajoute. Et je vous assure que, pour bien des jeunes, regarder dans les yeux une dame âgée qui n’ose plus dormir seule chez elle depuis le cambriolage, c’est beaucoup plus difficile que de passer devant un juge.'],
        ['s1', 'Et les victimes, qu’est-ce qu’elles y gagnent ?'],
        ['s2', 'Des réponses, d’abord. Une victime se pose souvent des questions qui l’empêchent d’avancer : pourquoi moi ? Est-ce qu’ils vont revenir ? Au tribunal, elle n’a presque jamais l’occasion de les poser. Ensuite, elle reprend un peu de pouvoir sur ce qui lui est arrivé. Elle n’est plus seulement quelqu’un à qui on a fait du mal.'],
        ['s1', 'Est-ce que ça fonctionne vraiment ? Est-ce que les participants récidivent moins ?'],
        ['s2', 'Je me méfie des chiffres miracles. Les études sont encourageantes : en général, les participants récidivent moins que les autres. Mais il faut rester prudent, parce que ceux qui acceptent de participer sont peut-être déjà plus motivés à changer. Ce que je peux dire, c’est ce que j’observe : des gens qui, pour la première fois, mettent un visage sur les conséquences de leurs actes.'],
        ['s1', 'Et une rencontre peut-elle échouer ?'],
        ['s2', 'Bien sûr. C’est pour ça que la préparation est essentielle : je rencontre chaque personne seule au moins trois fois avant. Et chacun peut arrêter à tout moment. Une rencontre forcée ferait plus de mal que de bien.'],
        ['s2', 'Mais quand elle réussit, je vois souvent les deux personnes se serrer la main à la fin. C’est pour ces moments-là que je fais ce métier.'],
      ],
      items: [
        mc([1], 'Lors des rencontres, la victime et l’auteur…', ['sont toujours liés par le même délit.', 'ne sont pas forcément liés par le même délit.', 'ne se parlent jamais directement.'], 1),
        gap([1], 'La justice réparatrice se demande quel ___ a été causé et comment le réparer.', ['tort'], 'tort', ['loi']),
        mc([3], 'La rencontre…', ['s’ajoute à la peine du tribunal.', 'remplace la peine du tribunal.', 'permet d’éviter le tribunal.'], 0),
        sa([3], 'Qu’est-ce que la dame âgée n’ose plus faire ?', ['dormir seule (chez elle)', 'dormir (seule) chez elle'], 'dormir seule chez elle'),
        gap([5], 'Grâce à la rencontre, la victime reprend un peu de ___ sur ce qui lui est arrivé.', ['pouvoir'], 'pouvoir'),
        mc([7], 'Au sujet de la récidive, Marc-André…', ['cite des chiffres spectaculaires.', 'pense que le programme ne marche pas.', 'reste prudent sur les résultats.'], 2),
        gap([7], 'Les participants mettent pour la première fois un ___ sur les conséquences de leurs actes.', ['visage'], 'visage'),
        sa([9], 'Combien de fois, au minimum, le médiateur rencontre-t-il chaque personne avant la rencontre ?', ['(au moins) 3 fois', '(au moins) trois fois'], 'au moins trois fois'),
      ],
    }),
  ],
};

const HL_4: ListeningSet = {
  id: 'l2-hl-4',
  level: 'HL',
  texts: [
    text({
      id: 'l2-hl-4-a',
      themeId: 'experiences',
      intro: 'Vous allez entendre Zoé et Robin, deux amis, parler de l’année de césure que Zoé veut prendre après ses études secondaires.',
      appForm: 'conversation between two friends',
      appEn: 'Zoé explains her planned gap year to a sceptical friend, who ends up offering to help.',
      speakers: [sp('s1', 'Zoé', 'ariane'), sp('s2', 'Robin', 'gerard')],
      lines: [
        ['s1', 'Robin, j’ai pris ma décision : l’année prochaine, je ne commence pas l’université. Je prends une année de césure. Je l’ai annoncé à mes parents hier soir.'],
        ['s2', 'Sérieusement ? Tes parents sont d’accord ?'],
        ['s1', 'Mon père, oui. Ma mère, beaucoup moins. Elle a peur que je perde le rythme et que je ne reprenne jamais les études. Elle connaît quelqu’un à qui c’est arrivé.'],
        ['s2', 'Je la comprends un peu, tu sais. Moi, je n’aurais jamais pu. Si j’avais arrêté un an, je crois que je n’aurais jamais eu le courage de recommencer.'],
        ['s1', 'Toi, peut-être. Mais moi, j’ai besoin de savoir pourquoi j’étudie. Depuis des années, je travaille pour avoir de bonnes notes, sans vraiment me poser de questions. Là, je m’inscrirais en droit parce que tout le monde me dit que c’est sérieux. Je n’ai aucune idée si ça me plaît vraiment.'],
        ['s2', 'D’accord, mais une année, ça ne se remplit pas toute seule. Qu’est-ce que tu vas faire, concrètement ? Parce que si c’est pour dormir jusqu’à midi…'],
        ['s1', 'Merci pour la confiance ! J’ai un plan. De septembre à janvier, je travaille comme aide-soignante dans un home pour personnes âgées, pour économiser. Ensuite, quatre mois de bénévolat dans une ferme biologique en Irlande. Et en été, je fais un stage dans un cabinet d’avocats, justement pour voir si le droit me plaît.'],
        ['s2', 'Une ferme en Irlande ? Toi qui détestes te lever tôt ?'],
        ['s1', 'Justement, ça me fera du bien ! Et j’en profiterai pour améliorer mon anglais.'],
        ['s2', 'Bon… là, je suis impressionné. C’est plus organisé que ma première année d’université ! Mais tu ne crains pas d’être en décalage, quand tu reviendras ? Tous tes amis seront déjà en deuxième année.'],
        ['s1', 'Un an de décalage sur toute une vie, ce n’est rien. Ce qui me fait bien plus peur, c’est de passer cinq ans à étudier quelque chose qui ne me ressemble pas.'],
        ['s2', 'Vu comme ça… Tu sais quoi ? Envoie-moi des photos d’Irlande. Et si tu as besoin de quelqu’un pour convaincre ta mère, je viendrai lui parler. Elle m’aime bien, ta mère.'],
        ['s1', 'Merci, Robin. Je crois que ça va vraiment m’aider. Et je t’enverrai les photos, promis.'],
      ],
      items: [
        sa([2], 'De quoi la mère de Zoé a-t-elle peur ?', ['qu’elle ne reprenne jamais les études', 'qu’elle ne reprenne jamais ses études', 'qu’elle ne reprenne pas ses études', 'qu’elle ne reprenne pas les études', 'qu’elle perde le rythme', 'qu’elle arrête les études'], 'qu’elle ne reprenne jamais les études'),
        who([3], 'Je ne serais pas capable de faire une pause dans mes études.', 's2'),
        gap([4], 'Zoé s’inscrirait en droit parce que tout le monde lui dit que c’est ___.', ['sérieux'], 'sérieux'),
        who([4], 'Je ne sais pas si la filière qu’on me conseille me plaît.', 's1'),
        sa([6], 'Pourquoi Zoé va-t-elle travailler de septembre à janvier ?', ['(pour) économiser', '(pour) gagner de l’argent', '(pour) mettre de l’argent de côté'], 'pour économiser', ['bénévolat']),
        mc([6], 'Zoé va faire un stage dans un cabinet d’avocats pour…', ['gagner de l’argent.', 'vérifier si le droit lui plaît.', 'faire plaisir à sa mère.'], 1),
        who([9], 'Une année de césure risque de créer un décalage avec ses amis.', 's2'),
        gap([10], 'Zoé a peur de passer cinq ans à étudier quelque chose qui ne lui ___ pas.', ['ressemble'], 'ressemble', ['plaît']),
        who([11], 'Je suis prêt à aider à convaincre quelqu’un.', 's2'),
      ],
    }),
    text({
      id: 'l2-hl-4-b',
      themeId: 'human-ingenuity',
      intro: 'Vous allez entendre un reportage à la radio sur la télémédecine dans un village éloigné.',
      appForm: 'radio report',
      appEn: 'A reporter visits a remote village whose patients now see a doctor 600 km away by video link.',
      speakers: [sp('s1', 'Le journaliste', 'antoine')],
      lines: [
        ['s1', 'Dans le village de Saint-Clément, à plus de trois heures de route du premier hôpital, il n’y a plus de médecin depuis deux ans. Le dernier a pris sa retraite, et personne ne l’a remplacé. Pourtant, chaque mardi, une cinquantaine de patients sont examinés au centre communautaire. Leur médecin, lui, se trouve à six cents kilomètres, dans un grand hôpital de la ville.'],
        ['s1', 'Le principe est simple, en apparence. Une infirmière accueille le patient dans une petite salle équipée d’une caméra, d’un écran et de plusieurs appareils connectés : un stéthoscope numérique, un otoscope pour regarder dans les oreilles, un appareil qui mesure la tension. Le médecin, à distance, voit et entend tout en temps réel.'],
        ['s1', 'Pour les habitants, le changement est énorme. Avant, une simple consultation pouvait coûter une journée de travail et des heures de route en hiver. Une patiente m’a raconté qu’elle avait longtemps repoussé ses rendez-vous pour ne pas demander à son fils de la conduire. Aujourd’hui, elle vient à pied, en dix minutes.'],
        ['s1', 'Mais la télémédecine a ses limites, et les soignants sont les premiers à le reconnaître. Elle ne permet pas de palper un ventre, ni de sentir qu’un patient cache quelque chose de grave derrière un sourire. « La caméra ne remplace pas une main », m’a dit l’infirmière, Josée.'],
        ['s1', 'Il y a aussi la question du réseau. Au printemps dernier, une tempête a coupé internet pendant quatre jours. Les consultations ont dû être annulées, et deux patients ont été transportés en urgence à l’hôpital.'],
        ['s1', 'Et puis, certains aînés se méfient de l’écran. Ils ont l’impression de parler à une télévision. Une dame m’a confié qu’au début, elle ne savait pas où regarder : l’écran ou la caméra. Pour eux, la présence de l’infirmière est essentielle : c’est elle qui rassure, qui explique, qui fait le lien.'],
        ['s1', 'Le ministère présente ce modèle comme une solution d’avenir, moins coûteuse que d’envoyer des médecins dans chaque village. Les habitants, eux, sont plus nuancés : ils voient la télémédecine comme un pont utile… mais pas comme une raison de renoncer à avoir un jour, de nouveau, un médecin au village.'],
      ],
      items: [
        sa([0], 'Depuis combien de temps n’y a-t-il plus de médecin au village ?', ['(depuis) 2 ans', '(depuis) deux ans'], 'depuis deux ans', ['trois heures', 'six cents']),
        five([1, 2, 3, 4], 
          [
            'L’infirmière utilise des appareils connectés pendant la consultation.',
            'Le médecin regarde les examens enregistrés le lendemain.',
            'Avant, une consultation pouvait faire perdre une journée de travail.',
            'Une patiente reportait ses rendez-vous pour ne pas déranger son fils.',
            'Les soignants pensent que la télémédecine n’a pas de limites.',
            'Selon l’infirmière, la caméra ne remplace pas le toucher.',
            'La tempête a coupé internet pendant une semaine.',
            'Deux patients ont dû être emmenés d’urgence à l’hôpital.',
            'Tous les aînés préfèrent l’écran à la présence de l’infirmière.',
            'L’infirmière laisse les patients seuls face à l’écran.',
          ],
          [0, 2, 3, 5, 7],
        ),
        gap([6], 'Pour les habitants, la télémédecine est un ___ utile.', ['pont'], 'pont', ['solution']),
        mc([6], 'Les habitants voient la télémédecine comme…', ['la solution définitive au manque de médecins.', 'une aide utile, mais qui ne remplace pas un médecin au village.', 'une perte de temps.'], 1),
      ],
    }),
    text({
      id: 'l2-hl-4-c',
      themeId: 'identities',
      intro: 'Vous allez entendre une interview à la radio avec Elsa Dumont, sociologue, au sujet des adolescents qui arrêtent de manger de la viande.',
      appForm: 'radio interview',
      appEn: 'A sociologist explains why a teenager going vegetarian can turn the family table into a battlefield, and how families cope.',
      speakers: [sp('s1', 'Le journaliste', 'henri'), sp('s2', 'Elsa Dumont', 'charline')],
      lines: [
        ['s1', 'Elsa Dumont, vous avez interrogé une soixantaine de familles où un adolescent a décidé, du jour au lendemain, d’arrêter de manger de la viande. Qu’est-ce qui vous a le plus surprise ?'],
        ['s2', 'La violence des réactions, parfois : des portes qui claquent, des repas en silence. Pour beaucoup de parents, ce n’est pas une simple question de menu. Le repas, c’est ce qu’on transmet : les recettes de la grand-mère, le plat du dimanche. Quand l’enfant refuse ce plat, certains parents l’entendent comme un rejet de la famille elle-même.'],
        ['s1', 'Et du côté des adolescents ?'],
        ['s2', 'Eux, le plus souvent, ne visent pas du tout leurs parents. Leurs raisons sont d’abord éthiques ou écologiques : le bien-être animal, le climat. Mais ils découvrent vite que manger, c’est aussi une manière de dire qui on est. Dans le groupe d’amis, être végétarien devient une part de leur identité.'],
        ['s1', 'Comment les familles s’en sortent-elles ?'],
        ['s2', 'Celles qui s’en sortent le mieux sont celles qui négocient. J’ai rencontré une mère qui a d’abord refusé de cuisiner deux repas différents. Finalement, elle a proposé un marché à son fils : il prépare lui-même un plat végétarien pour toute la famille le mercredi. Aujourd’hui, ce plat est devenu le préféré de son petit frère !'],
        ['s1', 'Donc, tout le monde y gagne ?'],
        ['s2', 'Pas tout à fait, mais chacun fait un pas vers l’autre. Le fils apprend à cuisiner, et la mère découvre de nouvelles recettes sans avoir l’impression de céder.'],
        ['s1', 'Et les familles où ça se passe mal ?'],
        ['s2', 'Le conflit s’envenime quand chacun fait de l’assiette un champ de bataille. Le parent qui glisse du bouillon de viande dans la soupe « pour voir s’il remarque », l’adolescent qui commente chaque bouchée des autres… Dans ces cas-là, ce n’est plus de nourriture qu’on parle, c’est de pouvoir.'],
        ['s1', 'Quel conseil donneriez-vous aux familles, alors ?'],
        ['s2', 'Séparer les deux questions. On peut respecter le choix de son enfant sans tout bouleverser à la maison, et l’adolescent peut défendre ses convictions sans faire la morale à chaque repas. Au fond, les uns et les autres veulent la même chose : continuer à manger ensemble, autour de la même table.'],
      ],
      items: [
        sa([0], 'Combien de familles Elsa Dumont a-t-elle interrogées ?', ['(une) soixantaine', 'environ 60', 'environ soixante'], 'une soixantaine'),
        gap([1], 'Pour beaucoup de parents, le repas représente ce qu’on ___.', ['transmet'], 'transmet'),
        mc([1], 'Pour certains parents, le refus de la viande est perçu comme…', ['une crise passagère.', 'une simple mode.', 'un rejet de la famille.'], 2),
        sa([3], 'Quelles sont d’abord les raisons des adolescents ? (une raison)', ['(des raisons) éthiques', '(des raisons) écologiques', '(le) bien-être animal', '(le) climat'], 'des raisons éthiques'),
        gap([3], 'Dans le groupe d’amis, être végétarien devient une part de leur ___.', ['identité'], 'identité'),
        sa([5], 'Quel jour le fils prépare-t-il un plat végétarien pour la famille ?', ['(le) mercredi'], 'le mercredi', ['dimanche']),
        gap([9], 'Dans les familles en conflit, on ne parle plus de nourriture mais de ___.', ['pouvoir'], 'pouvoir'),
        mc([11], 'Selon Elsa Dumont, parents et adolescents veulent tous…', ['continuer à manger ensemble.', 'changer de régime.', 'éviter d’en parler.'], 0),
      ],
    }),
  ],
};

export const LISTENING_SETS: readonly ListeningSet[] = [SL_1, SL_2, SL_3, SL_4, HL_1, HL_2, HL_3, HL_4];

export function listeningSetsFor(level: Level): readonly ListeningSet[] {
  return LISTENING_SETS.filter((s) => s.level === level);
}

export function listeningSetById(id: string): ListeningSet | undefined {
  return LISTENING_SETS.find((s) => s.id === id);
}
