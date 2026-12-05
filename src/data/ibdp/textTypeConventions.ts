/**
 * IB DP French B — Paper 1 writing studio: one conventions card per text type the app's task bank
 * offers. Spec `ibdp §11` ("Text-type conventions … not in the guide; author them as app content,
 * labelled as such"), `ibdp §5`, `ibdp §10` row 4.
 *
 * ORIGINAL APP CONTENT. The conventions of French text types (layout, openings and closings,
 * register markers) are not in the guide; every point here is the app's own wording, and every card
 * carries `TEXT_TYPE_CARD_LABEL`. `categoryId` places a type in one of the guide's three
 * `TEXT_CATEGORIES` (blog and email sit in more than one there; the card names the category the
 * app's tasks use it in). This list is the app's choice for practice, NOT "the Paper 1 list" — a
 * real paper sets its own text types per task (`ibdp §3.4`).
 *
 * Conventions (pinned by `__tests__/textTypeConventions.test.ts`): 4–6 points per card, each with an
 * English gloss; normal space before `?`, `:`, `;` and `!`; typographic apostrophe `’`; guillemets
 * with a space inside (« … »); wording never assumes the learner's gender.
 */

import type { TextCategoryId } from '../../domain/ibdp';

export type TextTypeId =
  | 'blog'
  | 'journal-intime'
  | 'courriel'
  | 'lettre-personnelle'
  | 'publication-reseaux'
  | 'lettre-formelle'
  | 'proposition'
  | 'rapport'
  | 'essai'
  | 'instructions'
  | 'article'
  | 'editorial'
  | 'discours'
  | 'critique'
  | 'interview'
  | 'brochure';

export const TEXT_TYPE_CARD_LABEL = 'App guidance, not from the IB guide' as const;

export interface TextTypeConventionPoint {
  fr: string;
  en: string;
}

export interface TextTypeCard {
  id: TextTypeId;
  categoryId: TextCategoryId;
  /** French name shown to the learner. */
  fr: string;
  /** English name for the help panel. */
  en: string;
  /** 4–6 short convention points in French, each with an English gloss. */
  points: readonly TextTypeConventionPoint[];
  label: typeof TEXT_TYPE_CARD_LABEL;
}

export const TEXT_TYPE_CARDS: readonly TextTypeCard[] = [
  // ── Textes personnels ───────────────────────────────────────────────────────────────────────
  {
    id: 'blog',
    categoryId: 'personal',
    fr: 'Blog',
    en: 'Blog post',
    points: [
      {
        fr: 'Un titre accrocheur, souvent une question ou un jeu de mots.',
        en: 'A catchy title, often a question or a play on words.',
      },
      {
        fr: 'La date de publication et, si on le souhaite, le pseudonyme de l’auteur.',
        en: 'The date of the post and, if wanted, the author’s screen name.',
      },
      {
        fr: 'Un ton personnel et direct : la première personne, des exemples vécus, des réactions spontanées.',
        en: 'A personal, direct tone: first person, lived examples, spontaneous reactions.',
      },
      {
        fr: 'Des paragraphes courts, parfois séparés par des intertitres.',
        en: 'Short paragraphs, sometimes split by subheadings.',
      },
      {
        fr: 'Des questions posées aux lecteurs, tutoyés ou vouvoyés selon le public visé.',
        en: 'Questions put to readers, addressed as tu or vous depending on the intended audience.',
      },
      {
        fr: 'Une invitation finale à laisser un commentaire ou à partager son expérience.',
        en: 'A closing invitation to leave a comment or share one’s own experience.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'journal-intime',
    categoryId: 'personal',
    fr: 'Journal intime',
    en: 'Diary entry',
    points: [
      {
        fr: 'La date, et parfois le lieu ou l’heure, en tête de chaque entrée.',
        en: 'The date, and sometimes the place or time, at the top of each entry.',
      },
      {
        fr: 'Une formule d’ouverture facultative adressée au journal, comme « Cher journal, ».',
        en: 'An optional opening addressed to the diary, such as “Cher journal,”.',
      },
      {
        fr: 'La première personne et un registre familier : on écrit pour soi.',
        en: 'First person and an informal register: you are writing for yourself.',
      },
      {
        fr: 'Le récit des événements du jour, mêlé aux émotions et aux réflexions.',
        en: 'An account of the day’s events, mixed with feelings and reflections.',
      },
      {
        fr: 'Des questions qu’on se pose à soi-même, des exclamations, des hésitations.',
        en: 'Questions you ask yourself, exclamations, hesitations.',
      },
      {
        fr: 'Une fin simple : une résolution, un espoir pour le lendemain, parfois des initiales.',
        en: 'A simple ending: a resolution, a hope for tomorrow, sometimes initials.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'courriel',
    categoryId: 'personal',
    fr: 'Courriel',
    en: 'Email',
    points: [
      {
        fr: 'Un objet court et précis qui annonce le contenu du message.',
        en: 'A short, precise subject line announcing what the message is about.',
      },
      {
        fr: 'Une formule d’appel adaptée : « Salut Léa, » entre amis, « Bonjour Madame, » ou « Madame, Monsieur, » dans un cadre formel.',
        en: 'A greeting that suits the reader: “Salut Léa,” between friends, “Bonjour Madame,” or “Madame, Monsieur,” in a formal setting.',
      },
      {
        fr: 'Un premier paragraphe qui donne tout de suite la raison du message.',
        en: 'A first paragraph that states the reason for writing straight away.',
      },
      {
        fr: 'Des paragraphes brefs, avec le tutoiement ou le vouvoiement selon la relation.',
        en: 'Short paragraphs, using tu or vous according to the relationship.',
      },
      {
        fr: 'Une formule de clôture adaptée : « À bientôt ! » ou « Bises » entre proches, « Cordialement » en contexte formel.',
        en: 'A matching sign-off: “À bientôt !” or “Bises” between friends, “Cordialement” in a formal context.',
      },
      {
        fr: 'Le prénom en signature, suivi du nom dans un message formel.',
        en: 'First name as the signature, followed by the surname in a formal message.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'lettre-personnelle',
    categoryId: 'personal',
    fr: 'Lettre personnelle',
    en: 'Personal letter',
    points: [
      {
        fr: 'Le lieu et la date en haut à droite, par exemple « Nantes, le 3 mars ».',
        en: 'Place and date at the top right, for example “Nantes, le 3 mars”.',
      },
      {
        fr: 'Une formule d’appel affectueuse : « Chère Inès, », « Cher Papi, ».',
        en: 'An affectionate greeting: “Chère Inès,”, “Cher Papi,”.',
      },
      {
        fr: 'Le tutoiement et un registre courant ou familier, selon la relation.',
        en: 'Tu and an everyday or informal register, depending on the relationship.',
      },
      {
        fr: 'Des souvenirs partagés et des questions sur la vie du destinataire.',
        en: 'Shared memories and questions about the reader’s life.',
      },
      {
        fr: 'Une formule finale chaleureuse : « Je t’embrasse », « Grosses bises », « Amitiés ».',
        en: 'A warm closing line: “Je t’embrasse”, “Grosses bises”, “Amitiés”.',
      },
      {
        fr: 'Un post-scriptum (P.-S.) possible pour ajouter une dernière information.',
        en: 'An optional postscript (P.-S.) to add one last piece of news.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'publication-reseaux',
    categoryId: 'personal',
    fr: 'Publication sur les réseaux sociaux',
    en: 'Social media post',
    points: [
      {
        fr: 'Une première ligne qui capte l’attention avant que le lecteur ne fasse défiler.',
        en: 'A first line that grabs attention before the reader scrolls on.',
      },
      {
        fr: 'Un registre courant ou familier, souvent avec le tutoiement de la communauté.',
        en: 'An everyday or informal register, often addressing the community as tu.',
      },
      {
        fr: 'Des mots-dièse (#) et des mentions (@) qui situent le message.',
        en: 'Hashtags (#) and mentions (@) that place the message.',
      },
      {
        fr: 'Des phrases courtes, des exclamations et quelques émoticônes, sans excès.',
        en: 'Short sentences, exclamations and a few emojis, used sparingly.',
      },
      {
        fr: 'Une question ou un appel final à commenter, à partager ou à participer.',
        en: 'A closing question or call to comment, share or take part.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  // ── Textes professionnels ───────────────────────────────────────────────────────────────────
  {
    id: 'lettre-formelle',
    categoryId: 'professional',
    fr: 'Lettre formelle',
    en: 'Formal letter',
    points: [
      {
        fr: 'Les coordonnées de l’expéditeur en haut à gauche, celles du destinataire plus bas à droite.',
        en: 'Sender’s details at the top left, the recipient’s further down on the right.',
      },
      {
        fr: 'Le lieu et la date, puis une ligne « Objet : » qui résume la démarche.',
        en: 'Place and date, then an “Objet :” line summing up the purpose.',
      },
      {
        fr: 'Une formule d’appel sobre : « Madame, Monsieur, » ou « Madame la Directrice, ».',
        en: 'A plain formal greeting: “Madame, Monsieur,” or “Madame la Directrice,”.',
      },
      {
        fr: 'Le vouvoiement, un registre soutenu et des paragraphes bien distincts : motif, arguments, demande.',
        en: 'Vous, a formal register and clearly separate paragraphs: reason, arguments, request.',
      },
      {
        fr: 'Une formule de politesse complète, par exemple « Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées. »',
        en: 'A full formal closing, for example “Je vous prie d’agréer, Madame, Monsieur, l’expression de mes salutations distinguées.”',
      },
      {
        fr: 'La signature, avec le prénom et le nom.',
        en: 'The signature, with first name and surname.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'proposition',
    categoryId: 'professional',
    fr: 'Proposition',
    en: 'Proposal',
    points: [
      {
        fr: 'Un titre qui nomme clairement le projet proposé.',
        en: 'A title that clearly names the proposed project.',
      },
      {
        fr: 'Le destinataire et l’auteur indiqués en tête, avec la date.',
        en: 'Recipient and author stated at the top, with the date.',
      },
      {
        fr: 'Un constat de départ : le problème ou le besoin auquel le projet répond.',
        en: 'A starting point: the problem or need the project answers.',
      },
      {
        fr: 'Des parties titrées : objectifs, déroulement, moyens nécessaires, calendrier.',
        en: 'Headed sections: aims, how it would work, resources needed, timeline.',
      },
      {
        fr: 'Un registre formel et des tournures mesurées (« nous proposons », « il serait possible de »).',
        en: 'A formal register and measured phrasing (“nous proposons”, “il serait possible de”).',
      },
      {
        fr: 'Une conclusion qui résume les bénéfices attendus et sollicite l’accord du destinataire.',
        en: 'A conclusion summing up the expected benefits and asking for the reader’s approval.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'rapport',
    categoryId: 'professional',
    fr: 'Rapport',
    en: 'Report',
    points: [
      {
        fr: 'Un titre, le destinataire, l’auteur et la date en tête.',
        en: 'A title, the recipient, the author and the date at the top.',
      },
      {
        fr: 'Une introduction qui rappelle la demande et la méthode suivie (observations, entretiens, sondage).',
        en: 'An introduction restating the request and the method used (observations, interviews, survey).',
      },
      {
        fr: 'Des parties titrées ou numérotées qui présentent les constats de façon objective.',
        en: 'Headed or numbered sections presenting the findings objectively.',
      },
      {
        fr: 'Un registre neutre et formel : la troisième personne ou le « nous », peu d’émotion.',
        en: 'A neutral, formal register: third person or “nous”, little emotion.',
      },
      {
        fr: 'Des connecteurs logiques : en premier lieu, par ailleurs, en revanche, par conséquent.',
        en: 'Logical connectives: en premier lieu, par ailleurs, en revanche, par conséquent.',
      },
      {
        fr: 'Une conclusion qui formule des recommandations claires.',
        en: 'A conclusion setting out clear recommendations.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'essai',
    categoryId: 'professional',
    fr: 'Essai argumentatif',
    en: 'Essay',
    points: [
      {
        fr: 'Une introduction qui amène la question, la pose clairement et annonce le plan.',
        en: 'An introduction that leads into the question, states it clearly and outlines the plan.',
      },
      {
        fr: 'Un développement en parties équilibrées : une idée par paragraphe, appuyée par un exemple.',
        en: 'A body in balanced parts: one idea per paragraph, backed by an example.',
      },
      {
        fr: 'La prise en compte des arguments opposés, pour les nuancer ou les réfuter.',
        en: 'Opposing arguments taken into account, to qualify or refute them.',
      },
      {
        fr: 'Un registre soutenu et plutôt impersonnel : « on », « il apparaît que », « force est de constater ».',
        en: 'A formal, rather impersonal register: “on”, “il apparaît que”, “force est de constater”.',
      },
      {
        fr: 'Des connecteurs qui marquent la progression : d’abord, de plus, cependant, ainsi.',
        en: 'Connectives that mark the progression: d’abord, de plus, cependant, ainsi.',
      },
      {
        fr: 'Une conclusion qui répond à la question et ouvre sur une perspective plus large.',
        en: 'A conclusion that answers the question and opens onto a wider perspective.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'instructions',
    categoryId: 'professional',
    fr: 'Mode d’emploi',
    en: 'Set of instructions',
    points: [
      {
        fr: 'Un titre qui annonce le but, par exemple « Comment passer un appel vidéo ».',
        en: 'A title announcing the goal, for example “Comment passer un appel vidéo”.',
      },
      {
        fr: 'Une courte présentation de ce qu’il faut avoir ou savoir avant de commencer.',
        en: 'A short note on what you need to have or know before starting.',
      },
      {
        fr: 'Des étapes numérotées, dans l’ordre où on les réalise.',
        en: 'Numbered steps, in the order they are carried out.',
      },
      {
        fr: 'L’impératif ou l’infinitif, en gardant le même choix du début à la fin.',
        en: 'Imperative or infinitive, keeping the same choice from start to finish.',
      },
      {
        fr: 'Des phrases courtes, un vocabulaire précis et des mises en garde bien visibles (« Attention : … »).',
        en: 'Short sentences, precise vocabulary and clearly visible warnings (“Attention : …”).',
      },
      {
        fr: 'Une rubrique finale pour résoudre les problèmes les plus fréquents.',
        en: 'A final section for solving the most common problems.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  // ── Textes médiatiques ──────────────────────────────────────────────────────────────────────
  {
    id: 'article',
    categoryId: 'mass-media',
    fr: 'Article',
    en: 'Article (newspaper, magazine)',
    points: [
      {
        fr: 'Un titre court et frappant, parfois suivi d’un sous-titre.',
        en: 'A short, striking headline, sometimes followed by a subheading.',
      },
      {
        fr: 'Un chapeau, quelques lignes qui résument l’essentiel et donnent envie de lire la suite.',
        en: 'A standfirst: a few lines summing up the essentials and making readers want to read on.',
      },
      {
        fr: 'Des intertitres qui découpent le texte en parties.',
        en: 'Subheadings that divide the text into sections.',
      },
      {
        fr: 'Des faits, des exemples et des propos de personnes interrogées, cités entre guillemets.',
        en: 'Facts, examples and words from people interviewed, quoted in guillemets.',
      },
      {
        fr: 'Un registre courant ou soutenu selon le journal, le plus souvent à la troisième personne.',
        en: 'An everyday or formal register depending on the publication, usually in the third person.',
      },
      {
        fr: 'La signature de l’auteur, sous le titre ou à la fin.',
        en: 'The writer’s byline, under the headline or at the end.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'editorial',
    categoryId: 'mass-media',
    fr: 'Éditorial ou tribune',
    en: 'Opinion column / editorial',
    points: [
      {
        fr: 'Un titre qui annonce clairement une prise de position.',
        en: 'A headline that clearly signals a stance.',
      },
      {
        fr: 'Une entrée en matière qui part d’une situation concrète ou d’un fait récent.',
        en: 'An opening that starts from a concrete situation or a recent event.',
      },
      {
        fr: 'Une thèse affirmée, défendue par des arguments hiérarchisés et des exemples.',
        en: 'A clearly stated thesis, defended with arguments in order of strength and examples.',
      },
      {
        fr: 'Des procédés de persuasion : questions rhétoriques, oppositions, première personne assumée.',
        en: 'Persuasive devices: rhetorical questions, contrasts, a deliberate first person.',
      },
      {
        fr: 'Une conclusion forte qui invite le lecteur à réfléchir ou à agir.',
        en: 'A strong conclusion that urges the reader to think or act.',
      },
      {
        fr: 'La signature de l’auteur, parfois avec sa fonction.',
        en: 'The writer’s name, sometimes with their role.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'discours',
    categoryId: 'mass-media',
    fr: 'Discours',
    en: 'Speech',
    points: [
      {
        fr: 'Une apostrophe au public dès le début : « Chers camarades, », « Mesdames et Messieurs, ».',
        en: 'An address to the audience from the start: “Chers camarades,”, “Mesdames et Messieurs,”.',
      },
      {
        fr: 'Une présentation de l’orateur et de la raison de sa prise de parole.',
        en: 'An introduction of the speaker and why they are speaking.',
      },
      {
        fr: 'Des marques d’oralité : interpellations directes, questions oratoires, répétitions, énumérations.',
        en: 'Features of speech: addressing listeners directly, rhetorical questions, repetition, lists.',
      },
      {
        fr: 'Un plan facile à suivre, annoncé au début et rappelé par des connecteurs.',
        en: 'A structure that is easy to follow, announced at the start and signposted with connectives.',
      },
      {
        fr: 'Une conclusion mobilisatrice qui appelle le public à agir.',
        en: 'A rousing conclusion that calls the audience to action.',
      },
      {
        fr: 'Des remerciements pour l’écoute à la fin.',
        en: 'Thanks for listening at the end.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'critique',
    categoryId: 'mass-media',
    fr: 'Critique',
    en: 'Review',
    points: [
      {
        fr: 'Un titre qui laisse deviner l’avis de l’auteur.',
        en: 'A title that hints at the writer’s verdict.',
      },
      {
        fr: 'L’identification de l’œuvre ou du produit : titre, créateur, genre.',
        en: 'What is being reviewed: title, creator, genre.',
      },
      {
        fr: 'Une brève présentation du contenu, sans dévoiler la fin.',
        en: 'A short outline of the content, without giving away the ending.',
      },
      {
        fr: 'Une évaluation argumentée des points forts et des points faibles.',
        en: 'A reasoned assessment of strengths and weaknesses.',
      },
      {
        fr: 'Un vocabulaire appréciatif et dépréciatif varié : captivant, réussi, décevant, convenu.',
        en: 'Varied words of praise and criticism: captivant, réussi, décevant, convenu.',
      },
      {
        fr: 'Un verdict final et une recommandation adressée à un public précis.',
        en: 'A final verdict and a recommendation aimed at a particular audience.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'interview',
    categoryId: 'mass-media',
    fr: 'Interview',
    en: 'Interview',
    points: [
      {
        fr: 'Un titre, souvent une phrase marquante de la personne interrogée, entre guillemets.',
        en: 'A headline, often a striking line from the interviewee, in guillemets.',
      },
      {
        fr: 'Un chapeau qui présente la personne et le contexte de l’entretien.',
        en: 'A standfirst introducing the person and the setting of the interview.',
      },
      {
        fr: 'L’alternance des questions et des réponses, avec le nom ou les initiales devant chaque prise de parole.',
        en: 'Alternating questions and answers, with the name or initials before each turn.',
      },
      {
        fr: 'Le vouvoiement, sauf si la relation ou le média justifie le tutoiement.',
        en: 'Vous, unless the relationship or the outlet justifies tu.',
      },
      {
        fr: 'Des réponses qui gardent des traces de l’oral tout en restant faciles à lire.',
        en: 'Answers that keep traces of speech while staying easy to read.',
      },
      {
        fr: 'Une dernière question d’ouverture, puis des remerciements.',
        en: 'A final forward-looking question, then thanks.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
  {
    id: 'brochure',
    categoryId: 'mass-media',
    fr: 'Brochure ou dépliant',
    en: 'Brochure / leaflet',
    points: [
      {
        fr: 'Un titre accrocheur et, souvent, un slogan facile à retenir.',
        en: 'A catchy title and, often, a memorable slogan.',
      },
      {
        fr: 'Des rubriques courtes sous des intertitres (Qui ? Quoi ? Où ? Quand ?).',
        en: 'Short sections under subheadings (Who? What? Where? When?).',
      },
      {
        fr: 'Des listes à puces et des phrases brèves, lisibles d’un coup d’œil.',
        en: 'Bullet points and brief sentences, readable at a glance.',
      },
      {
        fr: 'Une adresse directe au lecteur, à l’impératif, le plus souvent au vouvoiement.',
        en: 'Direct address to the reader in the imperative, usually as vous.',
      },
      {
        fr: 'Des informations pratiques : lieu, horaires, contacts.',
        en: 'Practical details: place, times, contacts.',
      },
      {
        fr: 'Un appel à l’action pour finir, par exemple « Rejoignez-nous ! ».',
        en: 'A call to action to finish, for example “Rejoignez-nous !”.',
      },
    ],
    label: TEXT_TYPE_CARD_LABEL,
  },
];

export function textTypeCardById(id: TextTypeId): TextTypeCard {
  const card = TEXT_TYPE_CARDS.find((entry) => entry.id === id);
  if (!card) throw new Error(`Unknown text type: ${id}`);
  return card;
}
