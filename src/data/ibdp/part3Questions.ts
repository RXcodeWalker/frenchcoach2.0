/**
 * IB DP French B — individual oral, Part 3 (general discussion): the AI examiner's opening
 * questions per theme and level, and the lines it uses to move the talk to another theme.
 * Spec `ibdp §7`, `ibdp §10` row 1.
 *
 * ORIGINAL APP CONTENT. None of it is copied, translated or adapted from IB exam papers,
 * markschemes, specimen or teacher-support material, revision sites, or the guide's own
 * "possible questions" (`THEMES[].possibleQuestions` are indicative, not prescribed — `ibdp §3.2`).
 * Questions may cover the same ground as a theme, never a required topic: `topicId` only says
 * which recommended (optional) topic a question touches.
 *
 * Conventions (pinned by `__tests__/part3Questions.test.ts`):
 * - Register: *tu* throughout — the learner's own teacher conducts the IB oral, and the app's
 *   examiner-conversation register is *tu* (`docs/guides/content-authoring.md` §3). `PART3_REGISTER`.
 * - Typography: a normal space before `?`, `:` and `;`; typographic apostrophe `’`.
 * - Open-ended, never testing factual knowledge (`ibdp §4`): every francophone reference is phrased
 *   so a learner who knows nothing specific about the place can answer from opinion and experience.
 * - SL: B1-comprehensible, concrete first, then opinion. HL: abstract and evaluative, some
 *   knowledge/language questions in the spirit of TOK (`ibdp §3.7`), in the app's own words.
 * - `followUps`: three probes building on the opener (clarify / extend / evaluate or connect —
 *   `DISCUSSION_QUESTION_PURPOSES`).
 */

import type { Level, ThemeId } from '../../domain/ibdp';

export interface Part3Question {
  /** Stable: `p3-<themeId>-<sl|hl>-NN`. */
  id: string;
  themeId: ThemeId;
  level: Level;
  /** A recommended-topic id from `THEMES[].recommendedTopics` for this theme; absent when none fits. */
  topicId?: string;
  /** The examiner's opening question, in French. */
  fr: string;
  /** Three original probes that build on the opener. */
  followUps: readonly string[];
  /** Short English gloss for the learner's help panel (app-authored). */
  appEn: string;
}

export interface ThemeBridge {
  /** Stable: `p3b-<from>-to-<to>` (with a `-hl` suffix for an HL-only extra). */
  id: string;
  from: ThemeId;
  to: ThemeId;
  level: Level | 'both';
  /** An examiner line that moves the discussion from `from` to `to`, ending in a question. */
  fr: string;
  appEn: string;
}

/** The examiner's register for every string in this file. */
export const PART3_REGISTER = 'tu' as const;

export const PART3_CONTENT_NOTE =
  'These questions are original app content written for practice; they are not IB material, and no topic in them is required by the course.';

export const PART3_QUESTIONS: readonly Part3Question[] = [
  // ── Identités ───────────────────────────────────────────────────────────────────────────────
  {
    id: 'p3-identities-sl-01',
    themeId: 'identities',
    level: 'SL',
    topicId: 'lifestyles',
    fr: 'Comment décrirais-tu une journée typique dans ta vie, et qu’est-ce que tu aimerais y changer ?',
    followUps: [
      'Qu’est-ce qui t’empêche de faire ce changement aujourd’hui ?',
      'En quoi ton style de vie ressemble-t-il à celui de tes parents quand ils avaient ton âge ?',
      'À ton avis, en quoi la journée d’un jeune à Montréal ou à Dakar pourrait-elle ressembler à la tienne, ou en être différente ?',
    ],
    appEn: 'Describe a typical day in your life and what you would like to change about it.',
  },
  {
    id: 'p3-identities-sl-02',
    themeId: 'identities',
    level: 'SL',
    topicId: 'health-and-well-being',
    fr: 'Qu’est-ce que tu fais pour te sentir bien, dans ton corps et dans ta tête ?',
    followUps: [
      'Pourquoi est-ce que cette activité t’aide en particulier ?',
      'Selon toi, pourquoi beaucoup de jeunes se sentent-ils stressés aujourd’hui ?',
      'Quels conseils donnerais-tu à un ami qui a du mal à trouver son équilibre ?',
    ],
    appEn: 'What do you do to feel well, physically and mentally?',
  },
  {
    id: 'p3-identities-sl-03',
    themeId: 'identities',
    level: 'SL',
    topicId: 'health-and-well-being',
    fr: 'En quoi les réseaux sociaux influencent-ils ta façon de manger ou de faire du sport ?',
    followUps: [
      'Peux-tu me donner l’exemple d’un message ou d’une vidéo qui a eu une influence sur toi ?',
      'Comment peut-on faire la différence entre un bon conseil et une simple publicité ?',
      'Quelles habitudes de santé de ta famille ou de ta culture trouves-tu précieuses ?',
    ],
    appEn: 'How does social media influence the way you eat or exercise?',
  },
  {
    id: 'p3-identities-sl-04',
    themeId: 'identities',
    level: 'SL',
    topicId: 'beliefs-and-values',
    fr: 'Quelles sont les valeurs les plus importantes dans ta famille ?',
    followUps: [
      'Comment ta famille t’a-t-elle transmis ces valeurs ?',
      'Sur quelle valeur penses-tu un peu différemment de tes parents, et pourquoi ?',
      'À ton avis, quelles valeurs une famille au Sénégal ou en Suisse pourrait-elle partager avec la tienne ?',
    ],
    appEn: 'What are the most important values in your family?',
  },
  {
    id: 'p3-identities-sl-05',
    themeId: 'identities',
    level: 'SL',
    topicId: 'subcultures',
    fr: 'À quel groupe ou à quelle passion t’identifies-tu le plus, par exemple un style de musique, un sport ou un jeu ?',
    followUps: [
      'Comment reconnaît-on quelqu’un qui fait partie de ce groupe ?',
      'Qu’est-ce que ce groupe t’apporte que tu ne trouves pas ailleurs ?',
      'Comment les adultes autour de toi voient-ils ce groupe ?',
    ],
    appEn: 'Which group or passion (music, sport, a game…) do you identify with most?',
  },
  {
    id: 'p3-identities-sl-06',
    themeId: 'identities',
    level: 'SL',
    topicId: 'language-and-identity',
    fr: 'Quelles langues parles-tu, et dans quelles situations utilises-tu chacune d’elles ?',
    followUps: [
      'Qu’est-ce qui change en toi quand tu parles français ?',
      'Quelle langue préfères-tu pour exprimer tes émotions, et pourquoi ?',
      'Que penses-tu des jeunes, au Québec ou au Maroc par exemple, qui mélangent plusieurs langues dans une même phrase ?',
    ],
    appEn: 'Which languages do you speak, and when do you use each one?',
  },
  {
    id: 'p3-identities-sl-07',
    themeId: 'identities',
    level: 'SL',
    topicId: 'language-and-identity',
    fr: 'Pourquoi as-tu choisi d’apprendre le français, et qu’est-ce que cela t’apporte aujourd’hui ?',
    followUps: [
      'Quel moment t’a donné envie de continuer ?',
      'Dans quel pays ou quelle région francophone aimerais-tu utiliser ton français, et pourquoi ?',
      'Qu’est-ce qui est le plus difficile pour toi quand tu apprends une langue ?',
    ],
    appEn: 'Why did you choose to learn French, and what does it give you today?',
  },
  {
    id: 'p3-identities-sl-08',
    themeId: 'identities',
    level: 'SL',
    fr: 'Comment montres-tu qui tu es à travers tes vêtements, ta musique ou ta chambre ?',
    followUps: [
      'Dans quelle mesure l’image que tu donnes correspond-elle à ce que tu es vraiment ?',
      'Pourquoi est-ce important pour beaucoup de jeunes de se distinguer des autres ?',
      'Quelles différences as-tu remarquées, en voyage ou dans des films, dans la façon dont les jeunes francophones se présentent ?',
    ],
    appEn: 'How do you show who you are through your clothes, music or bedroom?',
  },
  {
    id: 'p3-identities-hl-01',
    themeId: 'identities',
    level: 'HL',
    topicId: 'language-and-identity',
    fr: 'Dans quelle mesure la langue que l’on parle détermine-t-elle la personne que l’on devient ?',
    followUps: [
      'Peux-tu illustrer ton point de vue par une expérience personnelle ?',
      'Que perd-on, selon toi, quand une langue régionale ou un créole cesse d’être parlé ?',
      'À ton avis, comment un pays où l’on parle plusieurs langues, comme la Belgique ou la Suisse, peut-il construire une identité commune ?',
    ],
    appEn: 'To what extent does the language we speak shape who we become?',
  },
  {
    id: 'p3-identities-hl-02',
    themeId: 'identities',
    level: 'HL',
    fr: 'Notre identité est-elle quelque chose que nous choisissons, ou quelque chose qui nous est imposé ?',
    followUps: [
      'Quels éléments de ton identité as-tu, selon toi, vraiment choisis ?',
      'Comment imagines-tu l’identité d’une personne qui a grandi entre deux cultures, par exemple entre la France et l’Algérie ?',
      'Peut-on vraiment se connaître soi-même, ou dépendons-nous toujours du regard des autres ?',
    ],
    appEn: 'Is our identity something we choose, or something imposed on us?',
  },
  {
    id: 'p3-identities-hl-03',
    themeId: 'identities',
    level: 'HL',
    topicId: 'health-and-well-being',
    fr: 'Pourquoi parle-t-on aujourd’hui beaucoup plus ouvertement de santé mentale, et cette évolution est-elle entièrement positive ?',
    followUps: [
      'Quels risques vois-tu quand ce sujet devient une tendance sur les réseaux sociaux ?',
      'Qui devrait être responsable du bien-être des jeunes : l’individu, la famille, l’école ou l’État ?',
      'Comment la façon de parler de la souffrance psychologique peut-elle varier d’une culture à l’autre ?',
    ],
    appEn: 'Why is mental health discussed more openly now, and is that wholly positive?',
  },
  {
    id: 'p3-identities-hl-04',
    themeId: 'identities',
    level: 'HL',
    topicId: 'beliefs-and-values',
    fr: 'Les valeurs d’une société sont-elles universelles, ou toujours liées à une culture particulière ?',
    followUps: [
      'Quelle valeur te semble partagée par presque toutes les cultures, et pourquoi ?',
      'Comment réagis-tu quand une valeur d’une autre culture entre en conflit avec les tiennes ?',
      'Comment peut-on savoir si nos convictions sont vraiment les nôtres ou si elles viennent de notre éducation ?',
    ],
    appEn: 'Are a society’s values universal, or always tied to one culture?',
  },
  {
    id: 'p3-identities-hl-05',
    themeId: 'identities',
    level: 'HL',
    topicId: 'subcultures',
    fr: 'Dans quelle mesure les sous-cultures des jeunes sont-elles une forme de résistance, ou simplement un produit de consommation ?',
    followUps: [
      'Quel style ou quel mouvement te semble avoir perdu son sens en devenant à la mode ?',
      'À ton avis, comment un genre musical né dans un quartier, à Abidjan ou en banlieue parisienne par exemple, change-t-il quand il devient mondial ?',
      'Le besoin d’appartenir à un groupe limite-t-il notre liberté individuelle ?',
    ],
    appEn: 'Are youth subcultures a form of resistance, or just a consumer product?',
  },
  {
    id: 'p3-identities-hl-06',
    themeId: 'identities',
    level: 'HL',
    topicId: 'lifestyles',
    fr: 'Le mode de vie idéal que montrent les influenceurs reflète-t-il une réalité, ou une illusion collective ?',
    followUps: [
      'Pourquoi cette image idéale est-elle si séduisante, selon toi ?',
      'Quelles différences vois-tu entre ce modèle et les modes de vie que tu observes dans ta propre communauté ?',
      'Dans quelle mesure les images que nous voyons chaque jour façonnent-elles nos désirs sans que nous en ayons conscience ?',
    ],
    appEn: 'Does the ideal lifestyle shown by influencers reflect reality or a shared illusion?',
  },

  // ── Expériences ─────────────────────────────────────────────────────────────────────────────
  {
    id: 'p3-experiences-sl-01',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'leisure-activities',
    fr: 'Que fais-tu pendant ton temps libre, et pourquoi as-tu choisi ces activités ?',
    followUps: [
      'Comment tes loisirs ont-ils changé depuis ton enfance ?',
      'Préfères-tu les loisirs en solitaire ou en groupe, et pourquoi ?',
      'Quelle activité pratiquée dans un pays francophone aimerais-tu essayer, et pourquoi ?',
    ],
    appEn: 'What do you do in your free time, and why those activities?',
  },
  {
    id: 'p3-experiences-sl-02',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'holidays-and-travel',
    fr: 'De quel voyage ou de quelle sortie gardes-tu le meilleur souvenir, et pourquoi ?',
    followUps: [
      'Qu’est-ce qui était surprenant pour toi pendant ce voyage ?',
      'Qu’as-tu appris sur toi-même à cette occasion ?',
      'Si tu pouvais repartir, que ferais-tu différemment ?',
    ],
    appEn: 'Which trip or outing made the biggest impression on you, and why?',
  },
  {
    id: 'p3-experiences-sl-03',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'holidays-and-travel',
    fr: 'Si tu pouvais passer un mois dans une région francophone, où irais-tu et pourquoi ?',
    followUps: [
      'Qu’est-ce que tu aimerais découvrir là-bas en priorité ?',
      'Quelles difficultés imagines-tu pendant ce séjour ?',
      'Préférerais-tu voyager en touriste ou vivre comme les habitants, et pourquoi ?',
    ],
    appEn: 'If you could spend a month in a French-speaking region, where would you go and why?',
  },
  {
    id: 'p3-experiences-sl-04',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'customs-and-traditions',
    fr: 'Quelle fête ou quelle tradition est la plus importante pour ta famille ?',
    followUps: [
      'Comment se déroule cette fête chez toi ?',
      'Pourquoi penses-tu que cette tradition continue d’exister ?',
      'Comment imagines-tu une fête de famille en Haïti ou à La Réunion, comparée à la tienne ?',
    ],
    appEn: 'Which celebration or tradition matters most to your family?',
  },
  {
    id: 'p3-experiences-sl-05',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'rites-of-passage',
    fr: 'Quel moment de ta vie t’a donné l’impression de devenir plus adulte ?',
    followUps: [
      'Comment ton entourage a-t-il réagi à ce changement ?',
      'À quel âge, selon toi, devient-on vraiment adulte ?',
      'Quelle sorte de fête ou de cérémonie aimerais-tu pour marquer ce passage, et pourquoi ?',
    ],
    appEn: 'Which moment in your life made you feel more grown-up?',
  },
  {
    id: 'p3-experiences-sl-06',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'life-stories',
    fr: 'Quelle personne de ton entourage a eu une grande influence sur ta vie ?',
    followUps: [
      'Peux-tu me raconter un souvenir précis avec cette personne ?',
      'Qu’est-ce que tu as appris de son parcours ?',
      'Quelle histoire de ta famille aimerais-tu transmettre plus tard ?',
    ],
    appEn: 'Which person around you has had a big influence on your life?',
  },
  {
    id: 'p3-experiences-sl-07',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'migration',
    fr: 'Comment as-tu vécu un déménagement, ou comment une personne de ton entourage a-t-elle vécu un changement de pays ?',
    followUps: [
      'Qu’est-ce qui a été le plus difficile au début ?',
      'Qu’est-ce qui aide une personne à se sentir chez elle dans un nouveau pays ?',
      'Selon toi, pourquoi des jeunes du Maghreb ou d’Afrique de l’Ouest choisissent-ils parfois d’étudier au Canada ou en Belgique ?',
    ],
    appEn: 'How did you experience a move, or how did someone you know experience changing country?',
  },
  {
    id: 'p3-experiences-sl-08',
    themeId: 'experiences',
    level: 'SL',
    topicId: 'leisure-activities',
    fr: 'Que penses-tu de la place des écrans dans les loisirs des jeunes ?',
    followUps: [
      'Combien de temps passes-tu sur les écrans le week-end, et est-ce que cela te convient ?',
      'Quelles activités sans écran te font le plus plaisir ?',
      'Comment une famille pourrait-elle mieux équilibrer les écrans et les autres loisirs ?',
    ],
    appEn: 'What do you think of the place of screens in young people’s free time?',
  },
  {
    id: 'p3-experiences-hl-01',
    themeId: 'experiences',
    level: 'HL',
    topicId: 'migration',
    fr: 'Dans quelle mesure l’expérience de la migration transforme-t-elle l’identité d’une personne ?',
    followUps: [
      'Peut-on appartenir pleinement à deux pays à la fois, et à quelles conditions ?',
      'Quel rôle la langue joue-t-elle, selon toi, pour une famille qui s’installe au Québec, par exemple ?',
      'Comment la société d’accueil est-elle elle-même transformée par ceux qui arrivent ?',
    ],
    appEn: 'To what extent does migrating change a person’s identity?',
  },
  {
    id: 'p3-experiences-hl-02',
    themeId: 'experiences',
    level: 'HL',
    topicId: 'holidays-and-travel',
    fr: 'Le tourisme de masse permet-il vraiment de découvrir une autre culture, ou n’en donne-t-il qu’une image superficielle ?',
    followUps: [
      'Quelle différence fais-tu entre un touriste et un voyageur ?',
      'Comment une région très touristique, comme les Antilles ou le sud du Maroc, peut-elle profiter du tourisme sans perdre son authenticité ?',
      'Dans quelle mesure les voyages virtuels pourraient-ils un jour remplacer les vrais ?',
    ],
    appEn: 'Does mass tourism really let us discover another culture, or only a surface image?',
  },
  {
    id: 'p3-experiences-hl-03',
    themeId: 'experiences',
    level: 'HL',
    topicId: 'customs-and-traditions',
    fr: 'Faut-il préserver les traditions à tout prix, ou doivent-elles évoluer avec la société ?',
    followUps: [
      'Quelle tradition de ta culture mériterait, selon toi, d’être modifiée ?',
      'Qui a le droit de décider qu’une tradition doit changer ?',
      'Comment une tradition peut-elle devenir un simple spectacle pour les visiteurs ?',
    ],
    appEn: 'Should traditions be preserved at all costs, or evolve with society?',
  },
  {
    id: 'p3-experiences-hl-04',
    themeId: 'experiences',
    level: 'HL',
    topicId: 'life-stories',
    fr: 'Pourquoi avons-nous besoin de raconter notre vie, que ce soit dans un journal intime, un livre ou sur les réseaux sociaux ?',
    followUps: [
      'Quelle différence fais-tu entre raconter sa vie et la mettre en scène ?',
      'Dans quelle mesure un récit de vie peut-il être sincère tout en étant en partie inventé ?',
      'Que transmet une histoire racontée de vive voix par un ancien, comme dans les traditions orales d’Afrique de l’Ouest, qu’un livre ne transmet pas ?',
    ],
    appEn: 'Why do we need to tell our life story, in a diary, a book or on social media?',
  },
  {
    id: 'p3-experiences-hl-05',
    themeId: 'experiences',
    level: 'HL',
    topicId: 'rites-of-passage',
    fr: 'Dans une société moderne, quel sens les rites de passage gardent-ils encore ?',
    followUps: [
      'Quels rites modernes, comme le permis de conduire ou le premier emploi, te paraissent les plus significatifs ?',
      'Que perd une société quand ses rites collectifs disparaissent ?',
      'Comment la façon de marquer l’entrée dans l’âge adulte diffère-t-elle entre ta culture et une autre que tu connais ?',
    ],
    appEn: 'What meaning do rites of passage still have in a modern society?',
  },
  {
    id: 'p3-experiences-hl-06',
    themeId: 'experiences',
    level: 'HL',
    topicId: 'leisure-activities',
    fr: 'Nos loisirs sont-ils un véritable choix personnel, ou le reflet de notre milieu social ?',
    followUps: [
      'Comment tes propres loisirs ont-ils été influencés par ta famille ou ton entourage ?',
      'Dans quelle mesure l’accès à la culture et au sport devrait-il être gratuit pour les jeunes ?',
      'Comment la notion même de temps libre peut-elle changer d’une culture ou d’un milieu à l’autre ?',
    ],
    appEn: 'Are our leisure activities a real personal choice, or a reflection of our social background?',
  },

  // ── Ingéniosité humaine ─────────────────────────────────────────────────────────────────────
  {
    id: 'p3-human-ingenuity-sl-01',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'technology',
    fr: 'Quelle technologie utilises-tu le plus chaque jour, et pourrais-tu vivre sans elle ?',
    followUps: [
      'Comment ta journée changerait-elle sans cette technologie ?',
      'Quels sont, pour toi, ses avantages et ses inconvénients ?',
      'À ton avis, comment un jeune d’un village en Côte d’Ivoire et un jeune d’une grande ville pourraient-ils utiliser leur téléphone différemment ?',
    ],
    appEn: 'Which technology do you use most each day, and could you live without it?',
  },
  {
    id: 'p3-human-ingenuity-sl-02',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'entertainment',
    fr: 'Quel film, quelle série ou quel jeu vidéo t’a beaucoup plu récemment, et pourquoi ?',
    followUps: [
      'Qu’est-ce qui rend une histoire captivante, selon toi ?',
      'Préfères-tu regarder des films en solo ou avec d’autres, et pourquoi ?',
      'Qu’est-ce qui pourrait te donner envie de regarder un film ou une série en français ?',
    ],
    appEn: 'Which film, series or video game have you enjoyed recently, and why?',
  },
  {
    id: 'p3-human-ingenuity-sl-03',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'artistic-expressions',
    fr: 'Quelle place l’art, la musique ou la danse occupent-ils dans ta vie ?',
    followUps: [
      'Comment te sens-tu quand tu écoutes ou crées quelque chose d’artistique ?',
      'Pourquoi les matières artistiques sont-elles importantes à l’école, selon toi ?',
      'Quelle sorte de musique francophone aimerais-tu découvrir, et pourquoi ?',
    ],
    appEn: 'What place do art, music or dance have in your life?',
  },
  {
    id: 'p3-human-ingenuity-sl-04',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'communication-and-media',
    fr: 'Comment t’informes-tu sur ce qui se passe dans le monde ?',
    followUps: [
      'Comment sais-tu si une information est vraie ou fausse ?',
      'Que penses-tu des informations que l’on reçoit par les réseaux sociaux ?',
      'Pourquoi peut-il être utile de lire ou d’écouter des médias d’autres pays, par exemple francophones ?',
    ],
    appEn: 'How do you find out what is happening in the world?',
  },
  {
    id: 'p3-human-ingenuity-sl-05',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'communication-and-media',
    fr: 'Comment les réseaux sociaux ont-ils changé ta façon de communiquer avec tes amis ?',
    followUps: [
      'Préfères-tu parler en face à face ou par message, et pourquoi ?',
      'Quels problèmes les réseaux sociaux peuvent-ils créer entre amis ?',
      'Quelles règles te sembleraient utiles pour mieux utiliser les réseaux sociaux ?',
    ],
    appEn: 'How has social media changed the way you communicate with friends?',
  },
  {
    id: 'p3-human-ingenuity-sl-06',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'scientific-innovation',
    fr: 'Quelle invention aimerais-tu voir apparaître dans les vingt prochaines années ?',
    followUps: [
      'Comment cette invention changerait-elle la vie quotidienne ?',
      'Qui en profiterait le plus, et qui risquerait d’être oublié ?',
      'Quel problème de ta ville ou de ta région la science pourrait-elle aider à résoudre ?',
    ],
    appEn: 'Which invention would you like to see in the next twenty years?',
  },
  {
    id: 'p3-human-ingenuity-sl-07',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'technology',
    fr: 'Que penses-tu de l’intelligence artificielle à l’école, par exemple pour faire les devoirs ?',
    followUps: [
      'Dans quelles situations l’intelligence artificielle t’aide-t-elle vraiment à apprendre ?',
      'Quelles règles ton école devrait-elle fixer, selon toi ?',
      'Comment le métier de professeur pourrait-il changer à cause de ces outils ?',
    ],
    appEn: 'What do you think of artificial intelligence at school, for example for homework?',
  },
  {
    id: 'p3-human-ingenuity-sl-08',
    themeId: 'human-ingenuity',
    level: 'SL',
    topicId: 'artistic-expressions',
    fr: 'Si tu pouvais créer une œuvre pour représenter ta ville ou ton pays, que ferais-tu ?',
    followUps: [
      'Pourquoi as-tu choisi cette forme d’art ?',
      'Quelles couleurs, quels sons ou quels symboles choisirais-tu, et pourquoi ?',
      'Que pourrait apprendre un visiteur sur ta culture en découvrant cette œuvre ?',
    ],
    appEn: 'If you could create a work of art to represent your town or country, what would you make?',
  },
  {
    id: 'p3-human-ingenuity-hl-01',
    themeId: 'human-ingenuity',
    level: 'HL',
    topicId: 'artistic-expressions',
    fr: 'L’art doit-il avant tout être beau, ou doit-il déranger et faire réfléchir ?',
    followUps: [
      'Quelle œuvre t’a déjà causé un malaise, et qu’en as-tu retenu ?',
      'Qui décide de ce qui est de l’art et de ce qui n’en est pas ?',
      'À ton avis, comment l’art de rue, à Dakar ou à Bruxelles par exemple, change-t-il la manière dont on regarde une ville ?',
    ],
    appEn: 'Should art above all be beautiful, or should it disturb and make us think?',
  },
  {
    id: 'p3-human-ingenuity-hl-02',
    themeId: 'human-ingenuity',
    level: 'HL',
    topicId: 'technology',
    fr: 'Dans quelle mesure la technologie nous rend-elle plus libres, ou au contraire plus dépendants ?',
    followUps: [
      'Peux-tu donner un exemple tiré de ta propre expérience ?',
      'Comment une société peut-elle profiter des innovations sans creuser l’écart entre ceux qui y ont accès et les autres ?',
      'Dans quelle mesure une décision prise par un algorithme peut-elle être neutre ?',
    ],
    appEn: 'To what extent does technology make us freer, or more dependent?',
  },
  {
    id: 'p3-human-ingenuity-hl-03',
    themeId: 'human-ingenuity',
    level: 'HL',
    topicId: 'scientific-innovation',
    fr: 'Faut-il fixer des limites à la recherche scientifique, et si oui, qui devrait les fixer ?',
    followUps: [
      'Quel domaine de recherche te paraît le plus délicat sur le plan éthique ?',
      'Comment concilier le progrès scientifique et le respect des convictions de chacun ?',
      'Dans quelle mesure la science nous dit-elle ce qui est vrai, plutôt que ce qui est probable ?',
    ],
    appEn: 'Should scientific research have limits, and if so, who should set them?',
  },
  {
    id: 'p3-human-ingenuity-hl-04',
    themeId: 'human-ingenuity',
    level: 'HL',
    topicId: 'communication-and-media',
    fr: 'Les médias reflètent-ils la réalité, ou construisent-ils la réalité que nous percevons ?',
    followUps: [
      'Comment le choix d’une photo ou d’un titre peut-il changer notre interprétation d’un événement ?',
      'Comment un même événement pourrait-il être raconté différemment par un média libanais, canadien ou de ton pays ?',
      'Quelle responsabilité le public a-t-il face à la désinformation ?',
    ],
    appEn: 'Do the media reflect reality, or build the reality we perceive?',
  },
  {
    id: 'p3-human-ingenuity-hl-05',
    themeId: 'human-ingenuity',
    level: 'HL',
    topicId: 'entertainment',
    fr: 'Le divertissement sert-il seulement à se détendre, ou peut-il aussi transformer la société ?',
    followUps: [
      'Quel film, quelle chanson ou quel jeu t’a fait changer d’avis sur un sujet ?',
      'Que gagne-t-on à regarder des séries produites ailleurs qu’aux États-Unis, en Belgique ou au Sénégal par exemple ?',
      'Où se situe la frontière entre divertir le public et le manipuler ?',
    ],
    appEn: 'Is entertainment only for relaxing, or can it also change society?',
  },
  {
    id: 'p3-human-ingenuity-hl-06',
    themeId: 'human-ingenuity',
    level: 'HL',
    fr: 'Une traduction peut-elle transmettre tout le sens d’un texte, ou perd-on toujours quelque chose ?',
    followUps: [
      'Quel mot ou quelle expression de ta langue te semble impossible à traduire, et pourquoi ?',
      'Que penses-tu des outils de traduction automatique pour comprendre une autre culture ?',
      'Dans quelle mesure apprendre une langue change-t-il notre façon de penser ?',
    ],
    appEn: 'Can a translation carry the whole meaning of a text, or is something always lost?',
  },

  // ── Organisation sociale ────────────────────────────────────────────────────────────────────
  {
    id: 'p3-social-organization-sl-01',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'social-relationships',
    fr: 'Qu’est-ce qui fait, selon toi, une véritable amitié ?',
    followUps: [
      'Comment as-tu rencontré ton ami ou ton amie le plus proche ?',
      'Comment réagis-tu quand tu n’es pas d’accord avec un ami ?',
      'Selon toi, une amitié en ligne peut-elle être aussi forte qu’une amitié en face à face, et pourquoi ?',
    ],
    appEn: 'What, in your view, makes a true friendship?',
  },
  {
    id: 'p3-social-organization-sl-02',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'education',
    fr: 'Si tu pouvais changer une chose dans ton école, que changerais-tu et pourquoi ?',
    followUps: [
      'Comment les élèves pourraient-ils participer à ce changement ?',
      'Quelle matière aimerais-tu ajouter au programme, et pourquoi ?',
      'Comment imagines-tu la journée d’un élève au Sénégal ou au Québec, comparée à la tienne ?',
    ],
    appEn: 'If you could change one thing at your school, what would it be and why?',
  },
  {
    id: 'p3-social-organization-sl-03',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'the-working-world',
    fr: 'Quel métier aimerais-tu faire plus tard, et qu’est-ce qui t’attire dans ce métier ?',
    followUps: [
      'Quelles qualités faut-il avoir pour réussir dans ce métier ?',
      'Qu’est-ce qui compte le plus pour toi : un bon salaire ou un travail qui a du sens ?',
      'Dans quel pays francophone pourrais-tu imaginer travailler un jour, et pourquoi ?',
    ],
    appEn: 'What job would you like to do later, and what attracts you to it?',
  },
  {
    id: 'p3-social-organization-sl-04',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'community',
    fr: 'Qu’est-ce que tu apprécies dans le quartier ou la ville où tu habites ?',
    followUps: [
      'Qu’est-ce qui manque dans ton quartier pour les jeunes ?',
      'Comment les habitants s’entraident-ils autour de toi ?',
      'Qu’est-ce qui rend une communauté accueillante pour les nouveaux arrivants ?',
    ],
    appEn: 'What do you like about the neighbourhood or town where you live?',
  },
  {
    id: 'p3-social-organization-sl-05',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'social-engagement',
    fr: 'Quelle action bénévole ou quel projet solidaire as-tu fait, ou aimerais-tu faire ?',
    followUps: [
      'Qu’est-ce que cette expérience t’a apporté, ou pourrait t’apporter, personnellement ?',
      'Pourquoi certains jeunes s’engagent-ils et d’autres non, selon toi ?',
      'Quelle cause te tient le plus à cœur, et pourquoi ?',
    ],
    appEn: 'What volunteering or community project have you done, or would you like to do?',
  },
  {
    id: 'p3-social-organization-sl-06',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'law-and-order',
    fr: 'Quelles règles de ton école ou de ta famille te paraissent justes, et lesquelles te paraissent inutiles ?',
    followUps: [
      'Pourquoi cette règle te semble-t-elle inutile ou injuste ?',
      'Quelle règle créerais-tu si tu dirigeais ton école ?',
      'Pourquoi a-t-on besoin de règles dans un groupe, selon toi ?',
    ],
    appEn: 'Which rules at school or at home seem fair to you, and which seem pointless?',
  },
  {
    id: 'p3-social-organization-sl-07',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'social-relationships',
    fr: 'Comment les relations entre parents et adolescents ont-elles changé depuis l’époque de tes grands-parents ?',
    followUps: [
      'Quels sujets sont faciles ou difficiles à aborder avec tes parents ?',
      'Quel rôle les grands-parents jouent-ils dans ta famille ?',
      'Que penses-tu des familles où plusieurs générations vivent sous le même toit ?',
    ],
    appEn: 'How have relationships between parents and teenagers changed since your grandparents’ time?',
  },
  {
    id: 'p3-social-organization-sl-08',
    themeId: 'social-organization',
    level: 'SL',
    topicId: 'the-working-world',
    fr: 'Que penses-tu des petits boulots ou des stages pour les jeunes de ton âge ?',
    followUps: [
      'Quelle expérience de travail as-tu eue, ou aimerais-tu avoir ?',
      'Qu’est-ce qu’un jeune apprend au travail qu’il n’apprend pas à l’école ?',
      'Comment le télétravail pourrait-il changer ta future vie professionnelle ?',
    ],
    appEn: 'What do you think of part-time jobs or work placements for people your age?',
  },
  {
    id: 'p3-social-organization-hl-01',
    themeId: 'social-organization',
    level: 'HL',
    topicId: 'education',
    fr: 'L’école doit-elle d’abord préparer au monde du travail, ou former des citoyens capables de penser par eux-mêmes ?',
    followUps: [
      'Comment ton propre parcours scolaire répond-il à cette question ?',
      'Dans quelle mesure les examens mesurent-ils vraiment ce qu’un élève sait ?',
      'Que pourrait-on apprendre des façons d’enseigner dans d’autres pays, francophones ou non ?',
    ],
    appEn: 'Should school mainly prepare for work, or train citizens who think for themselves?',
  },
  {
    id: 'p3-social-organization-hl-02',
    themeId: 'social-organization',
    level: 'HL',
    topicId: 'law-and-order',
    fr: 'Une loi que l’on juge injuste doit-elle quand même être respectée ?',
    followUps: [
      'Sur quels critères peut-on décider qu’une loi est injuste ?',
      'Dans quels cas la désobéissance civile te paraît-elle légitime ?',
      'Comment une société peut-elle concilier la sécurité de tous et la liberté de chacun ?',
    ],
    appEn: 'Must a law we consider unjust still be obeyed?',
  },
  {
    id: 'p3-social-organization-hl-03',
    themeId: 'social-organization',
    level: 'HL',
    topicId: 'community',
    fr: 'Dans un pays où cohabitent plusieurs langues, faut-il en privilégier une pour bien vivre ensemble ?',
    followUps: [
      'Que se passe-t-il, selon toi, quand une partie de la population ne parle pas la langue de l’administration ?',
      'En quoi le fait de parler plusieurs langues, comme au Cameroun ou au Luxembourg, peut-il être une richesse pour une communauté ?',
      'En quoi une langue peut-elle être à la fois un lien et une frontière entre les gens ?',
    ],
    appEn: 'In a country with several languages, should one be favoured so people live well together?',
  },
  {
    id: 'p3-social-organization-hl-04',
    themeId: 'social-organization',
    level: 'HL',
    topicId: 'the-working-world',
    fr: 'Le travail est-il d’abord un moyen de gagner sa vie, ou une manière de donner un sens à son existence ?',
    followUps: [
      'Comment l’intelligence artificielle risque-t-elle de transformer notre rapport au travail ?',
      'Que penses-tu de l’idée d’une semaine de travail de quatre jours ?',
      'Comment la valeur accordée au travail varie-t-elle selon les cultures ou les générations ?',
    ],
    appEn: 'Is work mainly a way to earn a living, or a way to give life meaning?',
  },
  {
    id: 'p3-social-organization-hl-05',
    themeId: 'social-organization',
    level: 'HL',
    topicId: 'social-engagement',
    fr: 'Aimer ou partager une publication militante, est-ce une forme réelle d’engagement ?',
    followUps: [
      'Quelle différence fais-tu entre s’indigner et agir ?',
      'Comment les jeunes peuvent-ils peser sur les décisions politiques avant même d’avoir le droit de vote ?',
      'Dans quelle mesure l’engagement d’une seule personne peut-il changer une communauté ?',
    ],
    appEn: 'Is liking or sharing an activist post a real form of engagement?',
  },
  {
    id: 'p3-social-organization-hl-06',
    themeId: 'social-organization',
    level: 'HL',
    topicId: 'social-relationships',
    fr: 'Les réseaux sociaux nous rapprochent-ils des autres, ou renforcent-ils l’isolement ?',
    followUps: [
      'Comment expliques-tu qu’on puisse souffrir de solitude tout en étant en ligne en permanence ?',
      'En quoi les codes de la politesse changent-ils entre la vie en ligne et la vie hors ligne ?',
      'Dans quelle mesure l’idée même d’amitié dépend-elle de la culture dans laquelle on grandit ?',
    ],
    appEn: 'Do social networks bring us closer to others, or deepen isolation?',
  },

  // ── Partage de la planète ───────────────────────────────────────────────────────────────────
  {
    id: 'p3-sharing-the-planet-sl-01',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'the-environment',
    fr: 'Que fais-tu au quotidien pour protéger l’environnement ?',
    followUps: [
      'Qu’est-ce qui t’empêche d’en faire plus ?',
      'Qui devrait faire le plus d’efforts : les individus, les entreprises ou les gouvernements ?',
      'Quelle idée écologique venue d’un autre pays aimerais-tu voir dans ta ville ?',
    ],
    appEn: 'What do you do day to day to protect the environment?',
  },
  {
    id: 'p3-sharing-the-planet-sl-02',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'urban-and-rural-environment',
    fr: 'Préfères-tu vivre en ville ou à la campagne, et pourquoi ?',
    followUps: [
      'Comment serait ta vie si tu habitais dans un petit village ?',
      'Quels sont, selon toi, les plus grands problèmes de ta ville aujourd’hui ?',
      'Comment imagines-tu la vie dans une grande ville comme Abidjan ou Montréal, comparée à la vie chez toi ?',
    ],
    appEn: 'Would you rather live in a town or in the countryside, and why?',
  },
  {
    id: 'p3-sharing-the-planet-sl-03',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'equality',
    fr: 'Dans ta vie quotidienne, en quoi les filles et les garçons sont-ils traités de la même façon ou différemment ?',
    followUps: [
      'Peux-tu me donner un exemple concret, à l’école ou dans le sport ?',
      'Qu’est-ce qui pourrait changer pour qu’il y ait plus d’égalité ?',
      'Pourquoi est-il important que tout le monde ait les mêmes chances ?',
    ],
    appEn: 'In your daily life, how are girls and boys treated the same or differently?',
  },
  {
    id: 'p3-sharing-the-planet-sl-04',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'globalization',
    fr: 'Quels produits, quelle musique ou quelle nourriture venus d’autres pays font partie de ta vie ?',
    followUps: [
      'Qu’est-ce que cela t’apporte de découvrir des choses venues d’ailleurs ?',
      'Pourquoi certaines personnes ont-elles peur que les cultures locales disparaissent ?',
      'Quel produit ou quelle spécialité de ta région aimerais-tu faire connaître dans le monde ?',
    ],
    appEn: 'Which products, music or food from other countries are part of your life?',
  },
  {
    id: 'p3-sharing-the-planet-sl-05',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'ethics',
    fr: 'Que penses-tu des vêtements très bon marché vendus par la mode rapide ?',
    followUps: [
      'Comment choisis-tu tes vêtements : selon le prix, la marque ou la façon dont ils sont fabriqués ?',
      'Qui paie vraiment le prix de ces vêtements bon marché, selon toi ?',
      'Comment pourrait-on s’habiller de façon plus responsable ?',
    ],
    appEn: 'What do you think of the very cheap clothes sold by fast fashion?',
  },
  {
    id: 'p3-sharing-the-planet-sl-06',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'human-rights',
    fr: 'Quel droit te paraît le plus important pour les enfants et les jeunes, et pourquoi ?',
    followUps: [
      'Comment ce droit est-il respecté autour de toi ?',
      'Que pourrait faire un jeune comme toi pour défendre ce droit ?',
      'Pourquoi l’accès à l’école est-il si important pour l’avenir d’un pays, selon toi ?',
    ],
    appEn: 'Which right seems most important to you for children and young people, and why?',
  },
  {
    id: 'p3-sharing-the-planet-sl-07',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'the-environment',
    fr: 'Comment le climat ou la nature ont-ils changé dans ta région depuis ton enfance ?',
    followUps: [
      'Comment ces changements touchent-ils la vie des gens autour de toi ?',
      'Que ressens-tu quand tu entends parler du changement climatique ?',
      'Selon toi, pourquoi les habitants d’une île, à La Réunion ou aux Antilles par exemple, peuvent-ils se sentir particulièrement concernés ?',
    ],
    appEn: 'How have the climate or nature changed in your area since you were a child?',
  },
  {
    id: 'p3-sharing-the-planet-sl-08',
    themeId: 'sharing-the-planet',
    level: 'SL',
    topicId: 'peace-and-conflict',
    fr: 'Comment règles-tu un conflit avec un ami ou un membre de ta famille ?',
    followUps: [
      'Qu’est-ce qui rend une dispute difficile à résoudre ?',
      'Pourquoi est-il parfois difficile de demander pardon ?',
      'Selon toi, que peuvent nous apprendre ces petits conflits sur les conflits entre pays ?',
    ],
    appEn: 'How do you settle a conflict with a friend or family member?',
  },
  {
    id: 'p3-sharing-the-planet-hl-01',
    themeId: 'sharing-the-planet',
    level: 'HL',
    topicId: 'globalization',
    fr: 'La mondialisation enrichit-elle les cultures, ou les rend-elle toutes semblables ?',
    followUps: [
      'Quel exemple d’uniformisation as-tu remarqué dans ta propre vie ?',
      'Comment une culture locale, en Martinique ou en Tunisie par exemple, peut-elle s’ouvrir au monde sans se perdre ?',
      'Dans quelle mesure la domination de l’anglais menace-t-elle la diversité des langues, y compris le français ?',
    ],
    appEn: 'Does globalization enrich cultures, or make them all alike?',
  },
  {
    id: 'p3-sharing-the-planet-hl-02',
    themeId: 'sharing-the-planet',
    level: 'HL',
    topicId: 'ethics',
    fr: 'Nos choix de consommation individuels ont-ils vraiment une portée morale ?',
    followUps: [
      'Quel choix quotidien te pose un véritable dilemme ?',
      'Dans quelle mesure est-il juste de faire peser la responsabilité sur les consommateurs plutôt que sur les entreprises ?',
      'Dans quelle mesure nos jugements moraux dépendent-ils de la culture dans laquelle nous avons grandi ?',
    ],
    appEn: 'Do our individual consumer choices really carry moral weight?',
  },
  {
    id: 'p3-sharing-the-planet-hl-03',
    themeId: 'sharing-the-planet',
    level: 'HL',
    topicId: 'the-environment',
    fr: 'Les pays qui ont le plus pollué dans le passé doivent-ils payer davantage pour lutter contre le changement climatique ?',
    followUps: [
      'Comment définirais-tu une répartition juste des efforts ?',
      'Que répondrais-tu à quelqu’un qui pense que les gestes individuels ne servent à rien ?',
      'Comment concilier développement économique et protection de la nature dans un pays qui manque encore d’infrastructures ?',
    ],
    appEn: 'Should the countries that polluted most in the past pay more to fight climate change?',
  },
  {
    id: 'p3-sharing-the-planet-hl-04',
    themeId: 'sharing-the-planet',
    level: 'HL',
    topicId: 'human-rights',
    fr: 'Les droits de l’homme sont-ils vraiment universels, ou reflètent-ils une vision du monde particulière ?',
    followUps: [
      'Quel droit te semble le plus difficile à garantir partout dans le monde ?',
      'Certains préfèrent dire droits humains plutôt que droits de l’homme : en quoi le choix des mots change-t-il notre façon de penser ?',
      'Comment un pays peut-il défendre les droits humains à l’étranger sans être accusé d’imposer ses valeurs ?',
    ],
    appEn: 'Are human rights truly universal, or do they reflect one particular worldview?',
  },
  {
    id: 'p3-sharing-the-planet-hl-05',
    themeId: 'sharing-the-planet',
    level: 'HL',
    topicId: 'peace-and-conflict',
    fr: 'Le pardon est-il nécessaire pour construire la paix après un conflit ?',
    followUps: [
      'Comment peut-on pardonner sans oublier ?',
      'Quel rôle l’art, la musique ou le sport peuvent-ils jouer pour réconcilier des communautés ?',
      'Comment l’histoire d’un conflit devrait-elle être enseignée aux jeunes générations ?',
    ],
    appEn: 'Is forgiveness necessary to build peace after a conflict?',
  },
  {
    id: 'p3-sharing-the-planet-hl-06',
    themeId: 'sharing-the-planet',
    level: 'HL',
    topicId: 'urban-and-rural-environment',
    fr: 'Le départ des jeunes vers les villes est-il une chance ou une menace pour l’avenir d’un pays ?',
    followUps: [
      'Comment rendre la vie à la campagne plus attirante pour les jeunes ?',
      'Quelles inégalités vois-tu entre la ville et la campagne dans ta région ?',
      'Comment une très grande ville, Dakar ou Kinshasa par exemple, peut-elle offrir une bonne qualité de vie à tous ses habitants ?',
    ],
    appEn: 'Is young people moving to cities an opportunity or a threat for a country’s future?',
  },
  {
    id: 'p3-sharing-the-planet-hl-07',
    themeId: 'sharing-the-planet',
    level: 'HL',
    topicId: 'equality',
    fr: 'L’égalité des chances est-elle un objectif réaliste, ou seulement un idéal ?',
    followUps: [
      'Quels obstacles invisibles peuvent freiner un élève pourtant talentueux ?',
      'Dans quelle mesure faut-il donner plus à ceux qui ont moins pour atteindre l’égalité ?',
      'Comment la langue que l’on parle, ou même un accent, peut-elle créer des inégalités ?',
    ],
    appEn: 'Is equal opportunity a realistic goal, or only an ideal?',
  },
];

export const THEME_BRIDGES: readonly ThemeBridge[] = [
  // from Identités
  {
    id: 'p3b-identities-to-experiences',
    from: 'identities',
    to: 'experiences',
    level: 'both',
    fr: 'Puisque tu parles de ce qui te définit, quelle expérience ou quel voyage a le plus contribué à faire de toi la personne que tu es ?',
    appEn: 'Since you mention what defines you: which experience or trip did most to make you who you are?',
  },
  {
    id: 'p3b-identities-to-human-ingenuity',
    from: 'identities',
    to: 'human-ingenuity',
    level: 'both',
    fr: 'Tu as parlé de ton identité : comment la technologie et les réseaux sociaux influencent-ils l’image que tu donnes de toi ?',
    appEn: 'You talked about your identity: how do technology and social media shape the image you give of yourself?',
  },
  {
    id: 'p3b-identities-to-social-organization',
    from: 'identities',
    to: 'social-organization',
    level: 'both',
    fr: 'On a parlé de toi en tant qu’individu ; quel rôle ta famille, tes amis ou ton école jouent-ils dans la personne que tu es aujourd’hui ?',
    appEn: 'We talked about you as an individual; what part do your family, friends or school play in who you have become?',
  },
  {
    id: 'p3b-identities-to-sharing-the-planet',
    from: 'identities',
    to: 'sharing-the-planet',
    level: 'both',
    fr: 'En parlant de valeurs, comment tes convictions influencent-elles ta façon de voir les grands problèmes du monde, comme l’environnement ?',
    appEn: 'Speaking of values: how do your beliefs shape the way you see big world issues such as the environment?',
  },
  // from Expériences
  {
    id: 'p3b-experiences-to-identities',
    from: 'experiences',
    to: 'identities',
    level: 'both',
    fr: 'Ce que tu racontes me fait penser à l’identité : comment ces expériences ont-elles changé ta façon de te voir ?',
    appEn: 'What you describe makes me think of identity: how have these experiences changed the way you see yourself?',
  },
  {
    id: 'p3b-experiences-to-human-ingenuity',
    from: 'experiences',
    to: 'human-ingenuity',
    level: 'both',
    fr: 'Pour changer un peu de sujet, comment la technologie a-t-elle transformé la façon dont on voyage ou dont on passe son temps libre ?',
    appEn: 'To change the subject a little: how has technology changed the way we travel or spend free time?',
  },
  {
    id: 'p3b-experiences-to-social-organization',
    from: 'experiences',
    to: 'social-organization',
    level: 'both',
    fr: 'Ces expériences nous amènent à la vie en société : comment les gens autour de toi se rassemblent-ils pour marquer les moments importants ?',
    appEn: 'These experiences lead us to life in society: how do people around you come together to mark important moments?',
  },
  {
    id: 'p3b-experiences-to-sharing-the-planet',
    from: 'experiences',
    to: 'sharing-the-planet',
    level: 'both',
    fr: 'Parlons des voyages sous un autre angle : comment peut-on concilier l’envie de découvrir le monde et la protection de la planète ?',
    appEn: 'Let’s look at travel from another angle: how can we reconcile wanting to see the world with protecting the planet?',
  },
  // from Ingéniosité humaine
  {
    id: 'p3b-human-ingenuity-to-identities',
    from: 'human-ingenuity',
    to: 'identities',
    level: 'both',
    fr: 'On a parlé d’innovation ; en quoi les outils numériques que tu utilises révèlent-ils qui tu es ?',
    appEn: 'We talked about innovation; how do the digital tools you use reveal who you are?',
  },
  {
    id: 'p3b-human-ingenuity-to-experiences',
    from: 'human-ingenuity',
    to: 'experiences',
    level: 'both',
    fr: 'Restons du côté de la création, mais dans tes loisirs : quelle œuvre, quel film ou quel jeu t’a fait vivre une expérience marquante ?',
    appEn: 'Staying with creativity, but in your free time: which work, film or game gave you a memorable experience?',
  },
  {
    id: 'p3b-human-ingenuity-to-social-organization',
    from: 'human-ingenuity',
    to: 'social-organization',
    level: 'both',
    fr: 'Passons à l’école et au travail : comment les nouvelles technologies changent-elles la façon dont on apprend et dont on travaille ?',
    appEn: 'Let’s move to school and work: how are new technologies changing the way we learn and work?',
  },
  {
    id: 'p3b-human-ingenuity-to-sharing-the-planet',
    from: 'human-ingenuity',
    to: 'sharing-the-planet',
    level: 'both',
    fr: 'Changeons d’angle : comment la science et la technologie pourraient-elles nous aider à protéger la planète ?',
    appEn: 'Let’s change angle: how could science and technology help us protect the planet?',
  },
  // from Organisation sociale
  {
    id: 'p3b-social-organization-to-identities',
    from: 'social-organization',
    to: 'identities',
    level: 'both',
    fr: 'On a beaucoup parlé du groupe ; comment arrives-tu à rester toi-même au sein d’une bande d’amis ou d’une classe ?',
    appEn: 'We have talked a lot about the group; how do you manage to stay yourself within a group of friends or a class?',
  },
  {
    id: 'p3b-social-organization-to-experiences',
    from: 'social-organization',
    to: 'experiences',
    level: 'both',
    fr: 'Parlons maintenant de ce qui rapproche les gens : quelle fête ou quelle tradition réunit les habitants là où tu vis ?',
    appEn: 'Now let’s talk about what brings people together: which celebration or tradition unites people where you live?',
  },
  {
    id: 'p3b-social-organization-to-human-ingenuity',
    from: 'social-organization',
    to: 'human-ingenuity',
    level: 'both',
    fr: 'Puisqu’on parle de société, quel rôle les médias et les réseaux sociaux jouent-ils dans la vie de ta communauté ?',
    appEn: 'Since we are talking about society: what role do the media and social networks play in your community?',
  },
  {
    id: 'p3b-social-organization-to-sharing-the-planet',
    from: 'social-organization',
    to: 'sharing-the-planet',
    level: 'both',
    fr: 'Élargissons la discussion : comment une communauté peut-elle agir ensemble pour l’environnement ou contre les inégalités ?',
    appEn: 'Let’s widen the discussion: how can a community act together for the environment or against inequality?',
  },
  // from Partage de la planète
  {
    id: 'p3b-sharing-the-planet-to-identities',
    from: 'sharing-the-planet',
    to: 'identities',
    level: 'both',
    fr: 'Pour revenir à toi, comment tes valeurs personnelles influencent-elles tes gestes pour la planète ?',
    appEn: 'Coming back to you: how do your personal values influence what you do for the planet?',
  },
  {
    id: 'p3b-sharing-the-planet-to-identities-hl',
    from: 'sharing-the-planet',
    to: 'identities',
    level: 'HL',
    fr: 'Tout cela touche aussi à l’identité : dans quelle mesure peut-on se sentir citoyen du monde avant d’être citoyen de son pays ?',
    appEn: 'All this also concerns identity: to what extent can one feel a citizen of the world before a citizen of one’s country?',
  },
  {
    id: 'p3b-sharing-the-planet-to-experiences',
    from: 'sharing-the-planet',
    to: 'experiences',
    level: 'both',
    fr: 'En parlant du monde qui nous entoure, quel voyage ou quelle rencontre t’a fait prendre conscience d’un problème mondial ?',
    appEn: 'Speaking of the world around us: which trip or encounter made you aware of a global problem?',
  },
  {
    id: 'p3b-sharing-the-planet-to-human-ingenuity',
    from: 'sharing-the-planet',
    to: 'human-ingenuity',
    level: 'both',
    fr: 'Revenons à l’innovation : les nouvelles technologies font-elles partie du problème environnemental, ou de la solution ?',
    appEn: 'Back to innovation: are new technologies part of the environmental problem, or of the solution?',
  },
  {
    id: 'p3b-sharing-the-planet-to-social-organization',
    from: 'sharing-the-planet',
    to: 'social-organization',
    level: 'both',
    fr: 'Ces questions concernent aussi la vie en société : quel rôle l’école devrait-elle jouer pour former des citoyens responsables ?',
    appEn: 'These questions also concern life in society: what role should school play in shaping responsible citizens?',
  },
];
