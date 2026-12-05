/**
 * IB DP French B — Paper 1 writing studio: the app's practice task bank, per theme and level.
 * Spec `ibdp §5`, `ibdp §10` row 4, `ibdp §11`.
 *
 * ORIGINAL APP CONTENT. No task is copied, translated or adapted from an IB paper, specimen,
 * markscheme or teacher-support material (their licence names app developers — `ibdp §9` rule 0),
 * and none claims to be from, or like, a real paper. Themes are prescribed; the situations here touch
 * recommended topics only as examples, never as required content (`ibdp §3.2`). The three text types
 * per task are the app's choice from its own conventions bank (`textTypeConventions.ts`), not "the
 * Paper 1 list" (`ibdp §3.4`).
 *
 * Conventions (pinned by `__tests__/paper1Tasks.test.ts`):
 * - Each `fr` states the context, the audience (which cues the register: tu or vous in the text is
 *   the learner's choice from the stated relationship) and the purpose; 40–90 words; no ideas or
 *   arguments to copy; no factual knowledge needed (`EXAM_RULES.paper1NoFactualKnowledge`).
 * - The prompt speaks to the learner as *tu* and never agrees a participle or adjective with them.
 * - SL: everyday and social situations. HL: the task itself asks for analysis, evaluation,
 *   synthesis or interpretation (`EXAM_RULES.paper1HlDemand`).
 * - Three distinct text types that genuinely fit, from at least two categories where natural.
 * - Typography: normal space before `?`, `:`, `;` and `!`; typographic apostrophe `’`.
 */

import type { Level, ThemeId } from '../../domain/ibdp';
import type { TextTypeId } from './textTypeConventions';

export interface Paper1Task {
  /** Stable: `p1-<themeId>-<sl|hl>-NN`. */
  id: string;
  level: Level;
  themeId: ThemeId;
  /** The task in French: context, audience and purpose. */
  fr: string;
  /** The three text types the learner chooses from. */
  textTypes: readonly [TextTypeId, TextTypeId, TextTypeId];
  /** One-line English gloss for review and the help panel (app-authored). */
  appEn: string;
}

export const PAPER1_CONTENT_NOTE =
  'These writing tasks are original app content written for practice; no topic in them is required by the course.';

export const PAPER1_TASKS: readonly Paper1Task[] = [
  // ── Identités — NM ──────────────────────────────────────────────────────────────────────────
  {
    id: 'p1-identities-sl-01',
    level: 'SL',
    themeId: 'identities',
    fr: 'Le club santé de ton établissement lance une campagne sur le sommeil, car beaucoup d’élèves se couchent très tard à cause des écrans. On te demande d’écrire un texte destiné aux élèves de ton âge pour leur expliquer pourquoi bien dormir compte et leur donner des conseils réalistes pour changer leurs habitudes pendant la semaine.',
    textTypes: ['brochure', 'article', 'blog'],
    appEn: 'For the school health club’s sleep campaign, explain to fellow students why sleep matters and give realistic tips.',
  },
  {
    id: 'p1-identities-sl-02',
    level: 'SL',
    themeId: 'identities',
    fr: 'Il y a un mois, tu as décidé de changer une de tes habitudes quotidiennes. Tu veux partager cette expérience avec d’autres jeunes : raconte pourquoi tu as pris cette décision, comment se passent les premières semaines, ce qui est difficile et ce que tu as découvert sur toi. Ton texte doit encourager les lecteurs à tenter, eux aussi, un changement.',
    textTypes: ['blog', 'publication-reseaux', 'article'],
    appEn: 'Share with other young people how changing a daily habit is going, and encourage them to try.',
  },
  {
    id: 'p1-identities-sl-03',
    level: 'SL',
    themeId: 'identities',
    fr: 'Ton lycée organise une semaine des langues. Le journal de l’établissement invite les élèves qui parlent ou apprennent plusieurs langues à témoigner. Raconte dans quelles situations tu utilises chacune de tes langues, ce que le français t’apporte au quotidien, et donne envie aux autres élèves de se lancer dans l’apprentissage d’une nouvelle langue.',
    textTypes: ['article', 'discours', 'blog'],
    appEn: 'For a school languages week, describe how you use your languages and encourage others to learn one.',
  },
  {
    id: 'p1-identities-sl-04',
    level: 'SL',
    themeId: 'identities',
    fr: 'Un magazine en ligne pour adolescents prépare un dossier sur la façon dont les jeunes expriment leur personnalité par leur style. Il invite ses lecteurs à envoyer un témoignage. Décris ton style, explique ce qu’il dit de toi et raconte une situation où ton apparence a provoqué une réaction inattendue chez les autres.',
    textTypes: ['article', 'blog', 'courriel'],
    appEn: 'Send a teen magazine a testimony about your personal style, what it says about you, and a reaction it caused.',
  },
  // ── Identités — NS ──────────────────────────────────────────────────────────────────────────
  {
    id: 'p1-identities-hl-01',
    level: 'HL',
    themeId: 'identities',
    fr: 'Un magazine destiné aux jeunes adultes ouvre un débat : les réseaux sociaux aident-ils les jeunes à affirmer leur identité ou les poussent-ils à se conformer à une image idéale ? La rédaction te propose de contribuer au débat. Analyse ces deux points de vue, évalue-les à partir de ce que tu observes autour de toi, et défends auprès des lecteurs une position nuancée.',
    textTypes: ['editorial', 'essai', 'blog'],
    appEn: 'Weigh whether social media help young people build an identity or push them to conform, and take a nuanced stance.',
  },
  {
    id: 'p1-identities-hl-02',
    level: 'HL',
    themeId: 'identities',
    fr: 'Le conseil municipal de ta ville se demande s’il doit financer des cours gratuits dans une langue régionale ou minoritaire que parle encore une partie des habitants. Certains y voient une dépense inutile, d’autres un enjeu d’identité. Les élus te demandent un texte qui examine ce que représente une langue pour une communauté, évalue les arguments des deux camps et formule une recommandation.',
    textTypes: ['rapport', 'proposition', 'discours'],
    appEn: 'For the town council, examine what a minority language means to a community, weigh both sides and recommend.',
  },
  {
    id: 'p1-identities-hl-03',
    level: 'HL',
    themeId: 'identities',
    fr: 'Le conseil d’établissement de ton lycée envisage d’ajouter au programme une heure obligatoire par semaine consacrée au bien-être et à la gestion du stress. Avant de décider, il souhaite connaître le point de vue des élèves. Évalue l’intérêt et les limites de cette mesure, compare-la avec d’autres manières d’aider les élèves sous pression, et justifie ta position auprès des membres du conseil.',
    textTypes: ['rapport', 'discours', 'lettre-formelle'],
    appEn: 'For the school board, evaluate a compulsory weekly well-being lesson against other ways of helping stressed students.',
  },
  {
    id: 'p1-identities-hl-04',
    level: 'HL',
    themeId: 'identities',
    fr: 'Un journal en ligne pour lycéens lance une série intitulée « Ce qui compte vraiment » et demande à des jeunes de réfléchir à leurs valeurs. Pour ses lecteurs, examine comment les valeurs transmises par ta famille ont évolué au contact de tes amis, de l’école et des médias, et interprète ce que ces changements révèlent sur ta génération.',
    textTypes: ['article', 'blog', 'editorial'],
    appEn: 'Reflect on how family values shift through friends, school and media, and interpret what that says about your generation.',
  },
  // ── Expériences — NM ────────────────────────────────────────────────────────────────────────
  {
    id: 'p1-experiences-sl-01',
    level: 'SL',
    themeId: 'experiences',
    fr: 'Tu viens de rentrer d’un séjour linguistique de deux semaines dans une ville francophone, organisé par ton école. Le professeur responsable demande aux participants un texte pour les élèves qui hésitent à partir l’année prochaine. Raconte ton séjour, présente ce qui t’a plu ou t’a semblé étrange, et donne des conseils pratiques pour bien en profiter.',
    textTypes: ['blog', 'article', 'discours'],
    appEn: 'After a school language trip, tell hesitant students about it and give practical advice.',
  },
  {
    id: 'p1-experiences-sl-02',
    level: 'SL',
    themeId: 'experiences',
    fr: 'Aujourd’hui, tu as participé pour la première fois à une activité de loisir que tu n’avais jamais essayée. Ce soir, tu écris pour toi-même ou pour une personne proche : raconte comment s’est passée la journée, ce que tu as ressenti avant, pendant et après, et dis si tu as envie de recommencer.',
    textTypes: ['journal-intime', 'lettre-personnelle', 'courriel'],
    appEn: 'Write for yourself or someone close about trying a new leisure activity for the first time.',
  },
  {
    id: 'p1-experiences-sl-03',
    level: 'SL',
    themeId: 'experiences',
    fr: 'Une famille francophone vient de s’installer dans ton quartier et ne connaît pas encore les fêtes et les traditions locales. Le centre culturel du quartier te demande de l’aider à les découvrir. Présente-lui une fête qui compte pour toi : comment on la prépare, comment elle se déroule et pourquoi la famille aurait intérêt à y participer cette année.',
    textTypes: ['lettre-personnelle', 'courriel', 'brochure'],
    appEn: 'Introduce a newly arrived French-speaking family to a local celebration and invite them to take part.',
  },
  {
    id: 'p1-experiences-sl-04',
    level: 'SL',
    themeId: 'experiences',
    fr: 'Le magazine de ton quartier prépare un numéro sur les habitants qui ont un jour changé de pays. Tu as longuement parlé avec une personne âgée de ton entourage qui a vécu cette expérience. Rédige pour les lecteurs du magazine un texte qui fasse connaître son parcours, les difficultés qu’elle a rencontrées et ce qu’elle a gardé de son pays d’origine.',
    textTypes: ['interview', 'article', 'blog'],
    appEn: 'For a local magazine, present the journey of an older person you know who moved country.',
  },
  // ── Expériences — NS ────────────────────────────────────────────────────────────────────────
  {
    id: 'p1-experiences-hl-01',
    level: 'HL',
    themeId: 'experiences',
    fr: 'Ton lycée envisage d’organiser un voyage de deux semaines pour participer à un projet de construction dans une région lointaine. Certains parents et enseignants doutent de l’utilité réelle de ce type de séjour pour les populations concernées. Le comité qui doit décider te demande ton analyse : évalue ce que ce voyage apporterait aux élèves et à leurs hôtes, ses limites, et dis à quelles conditions il vaudrait la peine.',
    textTypes: ['rapport', 'lettre-formelle', 'discours'],
    appEn: 'For the school committee, evaluate a volunteer-building trip abroad: benefits, limits and conditions.',
  },
  {
    id: 'p1-experiences-hl-02',
    level: 'HL',
    themeId: 'experiences',
    fr: 'Une plateforme en ligne recueille des récits de jeunes qui ont vécu, ou observé de près, un déménagement dans un autre pays ou une autre région. On attend de toi un texte qui ne se contente pas de raconter : analyse comment cette expérience transforme la façon dont on se voit soi-même et dont on regarde les autres, et tire-en une leçon pour les lecteurs.',
    textTypes: ['blog', 'article', 'discours'],
    appEn: 'Beyond telling a story of moving, analyse how it changes how one sees oneself and others.',
  },
  {
    id: 'p1-experiences-hl-03',
    level: 'HL',
    themeId: 'experiences',
    fr: 'Dans ta région, une fête traditionnelle fait débat : certains la jugent dépassée, coûteuse ou contraire aux valeurs actuelles, d’autres y voient un patrimoine à protéger. Le journal local ouvre ses pages aux jeunes. Examine les arguments des deux camps, interprète ce que ce conflit révèle sur la société, et propose aux habitants une manière de faire évoluer la tradition sans la trahir.',
    textTypes: ['editorial', 'article', 'discours'],
    appEn: 'Weigh a contested local tradition, interpret what the dispute reveals, and propose how it could evolve.',
  },
  {
    id: 'p1-experiences-hl-04',
    level: 'HL',
    themeId: 'experiences',
    fr: 'De plus en plus de jeunes prennent une année de césure entre le lycée et les études supérieures. Le service d’orientation de ton lycée prépare une réunion d’information pour les familles et te demande de les aider à se faire une opinion. Présente les arguments, évalue les risques et les bénéfices selon le profil des élèves, et formule une recommandation.',
    textTypes: ['rapport', 'discours', 'brochure'],
    appEn: 'Help families judge a gap year: weigh risks and benefits for different students and recommend.',
  },
  // ── Ingéniosité humaine — NM ────────────────────────────────────────────────────────────────
  {
    id: 'p1-human-ingenuity-sl-01',
    level: 'SL',
    themeId: 'human-ingenuity',
    fr: 'Tes grands-parents aimeraient utiliser une application d’appel vidéo pour parler plus souvent avec la famille qui vit loin, mais ils ne savent pas par où commencer. Ils t’ont demandé de les aider. Écris-leur un texte clair et rassurant qui leur explique, étape par étape, comment installer l’application et passer leur premier appel.',
    textTypes: ['instructions', 'courriel', 'lettre-personnelle'],
    appEn: 'Explain step by step to your grandparents how to install a video-call app and make a first call.',
  },
  {
    id: 'p1-human-ingenuity-sl-02',
    level: 'SL',
    themeId: 'human-ingenuity',
    fr: 'Le site culturel de ton lycée publie chaque mois l’avis des élèves sur des films, des séries ou des spectacles récents. Choisis une œuvre que tu as vue dernièrement et présente-la aux lecteurs du site : donne-leur envie de la découvrir ou mets-les en garde, en justifiant ton opinion par des exemples précis.',
    textTypes: ['critique', 'blog', 'publication-reseaux'],
    appEn: 'For the school culture site, review a recent film, series or show and justify your opinion.',
  },
  {
    id: 'p1-human-ingenuity-sl-03',
    level: 'SL',
    themeId: 'human-ingenuity',
    fr: 'Ton lycée organise une exposition des photos, dessins et créations musicales des élèves, et on te confie sa promotion. Rédige un texte qui invite les familles et les habitants du quartier à venir : présente le thème de l’exposition, les activités prévues et ce que les visiteurs vont découvrir.',
    textTypes: ['brochure', 'article', 'publication-reseaux'],
    appEn: 'Invite families and neighbours to a student art exhibition: theme, activities, what visitors will see.',
  },
  {
    id: 'p1-human-ingenuity-sl-04',
    level: 'SL',
    themeId: 'human-ingenuity',
    fr: 'Le club informatique de ton établissement a créé une application pour aider les élèves à organiser leurs devoirs, et tu l’as testée pendant un mois. Avant de la proposer à tous les élèves, les membres du club veulent savoir ce qui fonctionne et ce qu’il faut améliorer. Fais-leur part de ton expérience et de tes suggestions.',
    textTypes: ['courriel', 'rapport', 'critique'],
    appEn: 'Tell the school coding club what works and what to improve in their homework app after a month of use.',
  },
  // ── Ingéniosité humaine — NS ────────────────────────────────────────────────────────────────
  {
    id: 'p1-human-ingenuity-hl-01',
    level: 'HL',
    themeId: 'human-ingenuity',
    fr: 'Ton établissement se demande s’il faut autoriser les outils d’intelligence artificielle pour les devoirs à la maison. Le conseil pédagogique, qui réunit enseignants, parents et élèves, attend une analyse avant de fixer une règle. Évalue ce que ces outils apportent à l’apprentissage et ce qu’ils menacent, puis propose des conditions d’usage justifiées.',
    textTypes: ['rapport', 'proposition', 'discours'],
    appEn: 'For the school’s teaching council, evaluate AI tools for homework and propose justified rules of use.',
  },
  {
    id: 'p1-human-ingenuity-hl-02',
    level: 'HL',
    themeId: 'human-ingenuity',
    fr: 'La mairie de ta ville hésite : faut-il effacer les graffitis du centre-ville ou confier certains murs à des artistes de rue ? Les habitants sont partagés. Interprète ce que ces œuvres disent de la ville et de celles et ceux qui les créent, évalue les arguments en présence, et défends une solution auprès des habitants ou des élus.',
    textTypes: ['editorial', 'lettre-formelle', 'article'],
    appEn: 'Interpret what street art says about a town, weigh the arguments, and argue for a policy.',
  },
  {
    id: 'p1-human-ingenuity-hl-03',
    level: 'HL',
    themeId: 'human-ingenuity',
    fr: 'Le journal de ton lycée constate que beaucoup d’élèves s’informent presque uniquement grâce à de courtes vidéos. La rédaction te demande un texte de fond pour ses lecteurs : analyse comment ce format influence la manière de comprendre l’actualité, évalue ses atouts et ses dangers, et suggère des habitudes qui permettraient de mieux s’informer.',
    textTypes: ['article', 'essai', 'discours'],
    appEn: 'Analyse how short videos shape young people’s understanding of the news and suggest better habits.',
  },
  {
    id: 'p1-human-ingenuity-hl-04',
    level: 'HL',
    themeId: 'human-ingenuity',
    fr: 'Le magazine scientifique de ton lycée prépare un dossier sur les objets connectés à la maison. Tu dois aider les lecteurs à comprendre les enjeux : compare les bénéfices pour le confort et la sécurité avec les risques pour la vie privée et l’autonomie, puis montre comment un consommateur peut faire un choix réfléchi.',
    textTypes: ['article', 'interview', 'brochure'],
    appEn: 'For a school science magazine, weigh smart-home benefits against privacy risks and guide consumer choice.',
  },
  // ── Organisation sociale — NM ───────────────────────────────────────────────────────────────
  {
    id: 'p1-social-organization-sl-01',
    level: 'SL',
    themeId: 'social-organization',
    fr: 'La direction de ton établissement propose d’allonger la journée de cours d’une heure pour libérer le vendredi après-midi. Elle invite les élèves à donner leur avis avant la réunion du conseil d’établissement, où ta contribution sera lue ou présentée. Exprime ton opinion sur ce projet, explique ses conséquences sur ta vie quotidienne et fais une suggestion.',
    textTypes: ['lettre-formelle', 'courriel', 'discours'],
    appEn: 'Give the school management your view on a longer school day in exchange for a free Friday afternoon.',
  },
  {
    id: 'p1-social-organization-sl-02',
    level: 'SL',
    themeId: 'social-organization',
    fr: 'Tu as fait un stage d’une semaine dans une entreprise ou une association de ta ville. Ton professeur principal demande un texte destiné aux élèves de l’année prochaine, pour qu’ils sachent à quoi s’attendre : décris tes missions et l’ambiance, explique ce que tu as appris, et donne-leur des conseils pour bien choisir leur stage.',
    textTypes: ['rapport', 'blog', 'article'],
    appEn: 'Tell next year’s students about your one-week work placement and advise them on choosing theirs.',
  },
  {
    id: 'p1-social-organization-sl-03',
    level: 'SL',
    themeId: 'social-organization',
    fr: 'Dans ton quartier, il n’y a presque rien à faire pour les jeunes le week-end. Tu veux proposer à la mairie un projet simple et peu coûteux qui permettrait aux adolescents de se retrouver. Présente le projet, explique à qui il profiterait et comment il pourrait fonctionner, et demande le soutien de la mairie.',
    textTypes: ['proposition', 'lettre-formelle', 'courriel'],
    appEn: 'Propose to the town hall a simple, low-cost weekend project for teenagers and ask for support.',
  },
  {
    id: 'p1-social-organization-sl-04',
    level: 'SL',
    themeId: 'social-organization',
    fr: 'Chaque samedi, tu donnes de ton temps dans une association de ton quartier. L’association cherche de nouveaux bénévoles parmi les jeunes et te demande de l’aider. Rédige un texte pour les jeunes de ton âge qui raconte ce que tu fais, ce que cela t’apporte, et qui leur donne envie de s’engager à leur tour.',
    textTypes: ['publication-reseaux', 'discours', 'brochure'],
    appEn: 'Recruit young volunteers for your local association by describing what you do and what it gives you.',
  },
  // ── Organisation sociale — NS ───────────────────────────────────────────────────────────────
  {
    id: 'p1-social-organization-hl-01',
    level: 'HL',
    themeId: 'social-organization',
    fr: 'Pendant ton stage dans une entreprise de ta ville, la direction te demande d’étudier l’idée d’une semaine de travail de quatre jours. Les salariés sont partagés. Analyse les conséquences possibles pour l’équipe, les clients et l’organisation du travail, compare les points de vue recueillis, et présente à la direction une recommandation argumentée.',
    textTypes: ['rapport', 'proposition', 'discours'],
    appEn: 'For a company where you are on placement, analyse a four-day week and recommend to management.',
  },
  {
    id: 'p1-social-organization-hl-02',
    level: 'HL',
    themeId: 'social-organization',
    fr: 'Le conseil d’établissement débat de la suppression des notes chiffrées au profit d’appréciations écrites. Tu représentes les élèves lors de la prochaine séance, devant les parents et les enseignants. Évalue l’effet de chaque système sur la motivation, l’équité et la préparation à l’avenir, puis défends une position en tenant compte des objections possibles.',
    textTypes: ['discours', 'lettre-formelle', 'rapport'],
    appEn: 'Speaking for students, evaluate number grades versus written comments and defend a position.',
  },
  {
    id: 'p1-social-organization-hl-03',
    level: 'HL',
    themeId: 'social-organization',
    fr: 'La municipalité veut installer des caméras de surveillance autour des établissements scolaires de la ville. Une réunion publique est prévue et le journal local publie les avis des habitants. Analyse ce que cette mesure peut apporter et ce qu’elle peut coûter en matière de liberté et de confiance, puis prends position de façon argumentée.',
    textTypes: ['discours', 'editorial', 'lettre-formelle'],
    appEn: 'Weigh security cameras around schools against freedom and trust, and take a reasoned stance.',
  },
  {
    id: 'p1-social-organization-hl-04',
    level: 'HL',
    themeId: 'social-organization',
    fr: 'Dans ta commune, de nombreuses personnes âgées vivent isolées, tandis que les jeunes peinent à trouver un logement abordable. Une association propose que des jeunes logent chez des personnes âgées en échange d’un peu d’aide au quotidien. Le conseil municipal hésite à soutenir le projet. Évalue ses avantages et ses risques pour chacun et convaincs les élus.',
    textTypes: ['proposition', 'rapport', 'article'],
    appEn: 'Evaluate an intergenerational home-sharing scheme and persuade the council to back it.',
  },
  // ── Partage de la planète — NM ──────────────────────────────────────────────────────────────
  {
    id: 'p1-sharing-the-planet-sl-01',
    level: 'SL',
    themeId: 'sharing-the-planet',
    fr: 'À la cantine de ton lycée, une grande quantité de nourriture finit chaque jour à la poubelle. Avec le club environnement, tu veux faire réagir les élèves. Rédige un texte qui leur fasse prendre conscience du problème, qui explique ce que chacun peut faire concrètement et qui les invite à participer à une action du club.',
    textTypes: ['brochure', 'discours', 'publication-reseaux'],
    appEn: 'With the eco club, make students aware of canteen food waste and invite them to act.',
  },
  {
    id: 'p1-sharing-the-planet-sl-02',
    level: 'SL',
    themeId: 'sharing-the-planet',
    fr: 'Sur un forum francophone, une personne de ton âge qui vit à la campagne explique qu’elle hésite à partir étudier dans une grande ville et demande l’avis des autres membres. Réponds-lui en décrivant les avantages et les inconvénients de la vie là où tu habites, et aide-la à prendre sa décision.',
    textTypes: ['publication-reseaux', 'courriel', 'blog'],
    appEn: 'Answer someone on a forum who is unsure about moving from the countryside to a city to study.',
  },
  {
    id: 'p1-sharing-the-planet-sl-03',
    level: 'SL',
    themeId: 'sharing-the-planet',
    fr: 'Dans ton club de sport, les équipes de filles ont moins d’heures d’entraînement et des horaires moins pratiques que celles des garçons. Tu trouves cette situation injuste. Écris à la présidente du club pour décrire le problème, expliquer ses effets sur les joueuses et proposer une organisation plus équitable.',
    textTypes: ['lettre-formelle', 'courriel', 'discours'],
    appEn: 'Write to the sports club president about unequal training slots for girls and propose a fairer plan.',
  },
  {
    id: 'p1-sharing-the-planet-sl-04',
    level: 'SL',
    themeId: 'sharing-the-planet',
    fr: 'Ton lycée organise pour la première fois une journée d’échange de vêtements, où chacun peut apporter des habits qu’il ne porte plus et en prendre d’autres gratuitement. Rédige un texte pour les élèves et leurs familles qui présente l’événement, explique pourquoi il est utile et donne envie d’y participer.',
    textTypes: ['article', 'discours', 'publication-reseaux'],
    appEn: 'Promote a school clothes-swap day to students and families and explain why it matters.',
  },
  // ── Partage de la planète — NS ──────────────────────────────────────────────────────────────
  {
    id: 'p1-sharing-the-planet-hl-01',
    level: 'HL',
    themeId: 'sharing-the-planet',
    fr: 'La mairie de ta ville propose d’interdire les voitures dans le centre-ville d’ici trois ans. Commerçants, familles et jeunes ne voient pas la mesure du même œil. Analyse ses conséquences pour ces différents groupes, évalue si elle est juste pour celles et ceux qui habitent loin du centre, et prends position auprès des habitants ou des élus.',
    textTypes: ['editorial', 'lettre-formelle', 'discours'],
    appEn: 'Analyse a car ban in the town centre for different groups, judge its fairness and take a stance.',
  },
  {
    id: 'p1-sharing-the-planet-hl-02',
    level: 'HL',
    themeId: 'sharing-the-planet',
    fr: 'Une grande enseigne internationale souhaite construire un centre commercial à la place du marché couvert de ta ville. Certains habitants y voient des emplois et des prix plus bas, d’autres la disparition d’un lieu de vie. Examine ce que ce projet révèle des effets de la mondialisation sur la vie locale, pèse les arguments, et aide les habitants à se faire une opinion.',
    textTypes: ['article', 'editorial', 'discours'],
    appEn: 'Examine a global chain replacing a local market as a case of globalization, and help residents decide.',
  },
  {
    id: 'p1-sharing-the-planet-hl-03',
    level: 'HL',
    themeId: 'sharing-the-planet',
    fr: 'Un site d’achat en ligne très apprécié des jeunes est accusé de faire fabriquer ses produits dans des conditions de travail indignes. Faut-il le boycotter ? Une association de consommateurs publie des contributions de jeunes sur cette question. Évalue l’efficacité et les limites d’un boycott, envisage d’autres formes d’action, et défends une position réfléchie.',
    textTypes: ['blog', 'essai', 'editorial'],
    appEn: 'Evaluate boycotting an online shop accused of poor labour conditions, consider alternatives, take a stance.',
  },
  {
    id: 'p1-sharing-the-planet-hl-04',
    level: 'HL',
    themeId: 'sharing-the-planet',
    fr: 'Dans ta région, les jeunes des zones rurales ont moins accès aux activités culturelles, aux transports et aux formations que ceux des villes. Une fondation finance chaque année un projet destiné à réduire ces écarts. Analyse les causes de cette situation, compare deux solutions possibles, et convaincs le jury de la fondation de soutenir celle qui te paraît la plus efficace.',
    textTypes: ['proposition', 'rapport', 'lettre-formelle'],
    appEn: 'Analyse the rural–urban gap for young people, compare two fixes and persuade a foundation to fund one.',
  },
];

export function paper1TasksFor(level: Level, themeId?: ThemeId): readonly Paper1Task[] {
  return PAPER1_TASKS.filter((t) => t.level === level && (themeId === undefined || t.themeId === themeId));
}
