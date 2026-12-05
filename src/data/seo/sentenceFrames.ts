/**
 * "Communicative Sentence Frames & Opinion Bank" (/igcse-french-speaking/sentence-frames).
 *
 * Hand-written reusable speaking structures for IGCSE French (CEFR A2–B1).
 * Organized into six communicative functions that show up across both topic
 * conversations and the role play.
 *
 * All role-play frames use polite vous register for speaking to staff or
 * unfamiliar interlocutors. Plain English notes state facts about usage and
 * grammar without making exam-outcome promises.
 */

export type SentenceFrameCategoryId =
  | 'opinions'
  | 'justifying'
  | 'past-present'
  | 'future-hypothetical'
  | 'narrating'
  | 'role-play';

export interface SentenceFrame {
  /** Reusable French pattern with slots or ellipses. */
  fr: string;
  /** Natural English meaning of the frame. */
  en: string;
  /** Full spoken-style French example sentence. */
  exampleFr: string;
  /** Natural English translation of the example. */
  exampleEn: string;
  /** Brief usage note or grammar reminder. */
  note: string;
}

export interface SentenceFrameCategory {
  id: SentenceFrameCategoryId;
  title: string;
  /** Two or three sentences on when to use this group of frames. */
  lead: string;
  /** One practical speaking tip for applying these frames naturally. */
  tip: string;
  frames: readonly SentenceFrame[];
}

export const SENTENCE_FRAME_CATEGORIES: readonly SentenceFrameCategory[] = [
  {
    id: 'opinions',
    title: 'Nuanced opinions',
    lead:
      'Moving beyond « c’est bien » or « c’est nul » lets you sound natural and balanced even with everyday vocabulary. Use these openings to weigh two sides, qualify a view, or express a personal preference clearly.',
    tip: 'Pick two or three opinion starters you can say smoothly without pausing, then build the rest of your answer with simple, accurate nouns and verbs.',
    frames: [
      {
        fr: 'À mon avis, … présente à la fois des avantages et des inconvénients.',
        en: 'In my opinion, … has both advantages and disadvantages.',
        exampleFr: 'À mon avis, l’uniforme scolaire présente à la fois des avantages et des inconvénients.',
        exampleEn: 'In my opinion, school uniform has both advantages and disadvantages.',
        note: 'Ideal when a question invites a balanced answer. You can also start with « À mon avis, cela présente… » to refer back to what the examiner just mentioned.',
      },
      {
        fr: 'Je trouve que … vaut vraiment la peine, même si …',
        en: 'I think that … is really worth it, even if …',
        exampleFr: 'Je trouve que faire du bénévolat vaut vraiment la peine, même si cela prend du temps le week-end.',
        exampleEn: 'I think volunteering is really worth it, even if it takes up time at the weekend.',
        note: '« Même si » is followed by the normal indicative tense (present or past), never the subjunctive, making it dependable under pressure.',
      },
      {
        fr: 'D’un côté, … mais d’un autre côté, …',
        en: 'On the one hand, … but on the other hand, …',
        exampleFr:
          'D’un côté, les réseaux sociaux permettent de garder le contact, mais d’un autre côté, on perd facilement du temps.',
        exampleEn:
          'On the one hand, social media lets you stay in touch, but on the other hand, you easily waste time.',
        note: 'Contrasts two perspectives in a single turn, helping you develop an answer instead of stopping after one short sentence.',
      },
      {
        fr: 'Franchement, je ne suis pas convaincu(e) par …',
        en: 'Honestly, I’m not convinced by …',
        exampleFr: 'Franchement, je ne suis pas convaincue par l’idée de travailler uniquement en ligne.',
        exampleEn: 'Honestly, I’m not convinced by the idea of working only online.',
        note: 'A measured, natural step up from « je n’aime pas ». Both « convaincu » and « convaincue » sound identical when spoken.',
      },
      {
        fr: 'Ce qui m’attire le plus dans …, c’est …',
        en: 'What appeals to me most about … is …',
        exampleFr: 'Ce qui m’attire le plus dans ce métier, c’est le contact avec les gens.',
        exampleEn: 'What appeals to me most about this job is working with people.',
        note: 'Follow « c’est » directly with a noun, or add « c’est de + infinitif » when highlighting an activity.',
      },
      {
        fr: 'Tout bien réfléchi, je dirais que …',
        en: 'All things considered, I would say that …',
        exampleFr:
          'Tout bien réfléchi, je dirais que la vie à la campagne est plus calme mais moins pratique pour les jeunes.',
        exampleEn:
          'All things considered, I would say that life in the countryside is calmer but less practical for young people.',
        note: 'Uses the conditional « je dirais » to sound thoughtful rather than blunt. Works well as a closing line after giving two sides.',
      },
    ],
  },
  {
    id: 'justifying',
    title: 'Justifying and explaining',
    lead:
      'An opinion on its own leaves the listener waiting for the reason. Linking words such as « car », « puisque », « grâce à » and « à cause de » turn a basic statement into a developed explanation.',
    tip: 'Make it a habit never to end an opinion on a full stop before adding a reason or a second consequence.',
    frames: [
      {
        fr: '… car …',
        en: '… because / since …',
        exampleFr: 'J’aime beaucoup la biologie, car notre professeur rend chaque cours concret et vivant.',
        exampleEn: 'I really like biology, because our teacher makes every lesson practical and lively.',
        note: '« Car » is a neat alternative when you have already used « parce que » several times in the same conversation.',
      },
      {
        fr: 'Puisque …, …',
        en: 'Since / seeing as …, …',
        exampleFr: 'Puisque j’habite loin du collège, je dois prendre le bus tous les matins à sept heures et demie.',
        exampleEn: 'Since I live far from school, I have to take the bus every morning at seven thirty.',
        note: 'Places the known reason at the start of the sentence so you do not begin every answer with « Je ».',
      },
      {
        fr: 'Grâce à …, …',
        en: 'Thanks to …, …',
        exampleFr: 'Grâce à mon club de natation, je me suis fait de très bons amis en dehors du lycée.',
        exampleEn: 'Thanks to my swimming club, I’ve made very good friends outside school.',
        note: 'Keep « grâce à » for positive results, followed by a noun or pronoun (remember « à + le » becomes « au », and « à + les » becomes « aux »).',
      },
      {
        fr: 'À cause de …, …',
        en: 'Because of …, …',
        exampleFr: 'À cause de la pluie incessante, nous avons dû annuler le pique-nique dans le parc.',
        exampleEn: 'Because of the nonstop rain, we had to cancel the picnic in the park.',
        note: 'Use « à cause de » for obstacles or negative outcomes, followed by a noun (remember « de + le » becomes « du », and « de + les » becomes « des »).',
      },
      {
        fr: 'Ce qui me plaît, c’est que …',
        en: 'What I like is that …',
        exampleFr: 'Ce qui me plaît dans le bénévolat, c’est qu’on se sent vraiment utile dans le quartier.',
        exampleEn: 'What I like about volunteering is that you feel genuinely useful in the neighbourhood.',
        note: '« C’est que » takes a full clause in the indicative. Drop « que » if you follow « c’est » with a noun.',
      },
      {
        fr: 'De plus, cela me permet de + infinitif',
        en: 'Furthermore, it allows me to …',
        exampleFr: 'De plus, cela me permet de pratiquer mon français et de gagner en confiance à l’oral.',
        exampleEn: 'Furthermore, it allows me to practise my French and gain confidence when speaking.',
        note: 'Adds a second justification smoothly. In relaxed conversation, « ça me permet de » is equally natural.',
      },
    ],
  },
  {
    id: 'past-present',
    title: 'Comparing past and present',
    lead:
      'Topic questions often ask how your habits, tastes, or town have changed over time. Pairing the imperfect or perfect tense with a clear present-tense contrast lets you handle two time frames in a single answer.',
    tip: 'Keep the time marker clear at the front of each half—« Avant » or « Autrefois » followed by « mais maintenant » or « aujourd’hui ».',
    frames: [
      {
        fr: 'Avant, je + imparfait, mais maintenant, je + présent',
        en: 'Before / in the past, I used to …, but now I …',
        exampleFr: 'Avant, je détestais lire en français, mais maintenant, je lis un court article chaque semaine.',
        exampleEn: 'Before, I used to hate reading in French, but now I read a short article every week.',
        note: 'Sets the imperfect and the present side by side in one clean contrast.',
      },
      {
        fr: 'Quand j’étais petit(e), j’avais l’habitude de + infinitif',
        en: 'When I was young, I used to …',
        exampleFr: 'Quand j’étais petite, j’avais l’habitude de passer tout le mois d’août chez mes grands-parents.',
        exampleEn: 'When I was young, I used to spend the whole month of August at my grandparents’ house.',
        note: '« J’avais l’habitude de » lets you express “used to” before any infinitive without having to conjugate another imperfect ending.',
      },
      {
        fr: 'Autrefois, … alors qu’aujourd’hui, …',
        en: 'In the past, … whereas today, …',
        exampleFr: 'Autrefois, on écrivait des lettres à la main, alors qu’aujourd’hui, on envoie un message en deux secondes.',
        exampleEn: 'In the past, people used to write letters by hand, whereas today, people send a message in two seconds.',
        note: '« Alors que » (“whereas”) works especially well for broader topics like technology, transport, school, and family life.',
      },
      {
        fr: 'Pendant longtemps, j’ai + participe passé, mais récemment, j’ai décidé de + infinitif',
        en: 'For a long time I …, but recently I decided to …',
        exampleFr:
          'Pendant longtemps, j’ai mangé trop de sucre, mais récemment, j’ai décidé de cuisiner des repas plus équilibrés.',
        exampleEn: 'For a long time I ate too much sugar, but recently I decided to cook more balanced meals.',
        note: 'Uses the perfect tense for a completed period in the past and a turning point that leads to your current routine.',
      },
      {
        fr: 'Il y a quelques années, …, mais depuis …, …',
        en: 'A few years ago, …, but since …, …',
        exampleFr:
          'Il y a quelques années, notre quartier était très bruyant, mais depuis l’ouverture de la zone piétonne, c’est beaucoup plus agréable.',
        exampleEn:
          'A few years ago, our neighbourhood was very noisy, but since the pedestrian zone opened, it’s much nicer.',
        note: '« Il y a » before a time phrase means “ago”, and « depuis » brings the comparison right up to the present.',
      },
      {
        fr: 'Je ne … plus autant qu’avant, parce que …',
        en: 'I don’t … as much as before anymore, because …',
        exampleFr: 'Je ne regarde plus la télévision autant qu’avant, parce que je préfère écouter des podcasts dans le train.',
        exampleEn: 'I don’t watch television as much as before anymore, because I prefer listening to podcasts on the train.',
        note: 'Combines a negative (« ne … plus ») with a comparison (« autant qu’avant ») and leaves room for a reason.',
      },
    ],
  },
  {
    id: 'future-hypothetical',
    title: 'Future plans and hypotheticals',
    lead:
      'Conversations regularly shift from what you plan to do next year to “what if?” scenarios. Knowing both real-plan frames and imaginary conditional frames prevents tense slips under time pressure.',
    tip: 'Never put the conditional directly after « si »: use « si + présent → futur » for real plans, and « si + imparfait → conditionnel » for imagined situations.',
    frames: [
      {
        fr: 'À l’avenir, j’espère + infinitif',
        en: 'In the future, I hope to …',
        exampleFr: 'À l’avenir, j’espère travailler à l’étranger pendant quelques mois pour perfectionner mon français.',
        exampleEn: 'In the future, I hope to work abroad for a few months to improve my French.',
        note: 'Do not add « de » or « à » after « espérer » before an infinitive: say « j’espère travailler », not « j’espère de travailler ».',
      },
      {
        fr: 'L’année prochaine, j’ai l’intention de + infinitif',
        en: 'Next year, I intend to …',
        exampleFr: 'L’année prochaine, j’ai l’intention de continuer les sciences et de m’inscrire au club de théâtre.',
        exampleEn: 'Next year, I intend to continue sciences and join the drama club.',
        note: 'Signals a clear future plan with an infinitive verb, complementing « je vais » and the simple future.',
      },
      {
        fr: 'Dès que j’aurai fini …, je + futur simple',
        en: 'As soon as I finish …, I will …',
        exampleFr: 'Dès que j’aurai fini mes examens en juin, je partirai en randonnée avec mes cousins.',
        exampleEn: 'As soon as I finish my exams in June, I will go hiking with my cousins.',
        note: 'After « dès que » or « quand » pointing to the future, French requires a future tense (here future perfect « j’aurai fini », or simple future « je finirai »), not the present.',
      },
      {
        fr: 'Si j’avais le choix, je + conditionnel présent',
        en: 'If I had the choice, I would …',
        exampleFr: 'Si j’avais le choix, je vivrais dans une ville côtière comme La Rochelle pour être près de la mer.',
        exampleEn: 'If I had the choice, I would live in a coastal town like La Rochelle to be near the sea.',
        note: 'Always pair « si + imparfait » (« si j’avais », « si je pouvais ») with the conditional in the other half of the sentence.',
      },
      {
        fr: 'Si c’était possible, j’aimerais vraiment + infinitif',
        en: 'If it were possible, I would really like to …',
        exampleFr: 'Si c’était possible, j’aimerais vraiment apprendre à cuisiner des plats traditionnels avec un chef.',
        exampleEn: 'If it were possible, I would really like to learn to cook traditional dishes with a chef.',
        note: 'Combining « si c’était possible » with « j’aimerais » lets you plug in any infinitive cleanly for hypothetical questions.',
      },
      {
        fr: 'Si tout se passe bien, je + futur simple',
        en: 'If everything goes well, I will …',
        exampleFr: 'Si tout se passe bien, j’obtiendrai mon permis de conduire avant d’entrer à l’université.',
        exampleEn: 'If everything goes well, I will get my driving licence before starting university.',
        note: 'For a realistic condition rather than a daydream, pair « si + présent » (« se passe ») with the simple future (« j’obtiendrai »).',
      },
    ],
  },
  {
    id: 'narrating',
    title: 'Narrating an event',
    lead:
      'When asked about a recent trip, celebration, or unexpected incident, sequence markers keep your story easy to follow while giving you natural spots to mix background description with completed actions.',
    tip: 'Use the imperfect to paint the scene (« il faisait beau », « j’attendais ») and the perfect tense for each event that moves the story forward.',
    frames: [
      {
        fr: 'D’abord, … ensuite, …',
        en: 'First, … then / next, …',
        exampleFr: 'D’abord, nous avons visité le château, ensuite nous avons déjeuné sur une petite place ensoleillée.',
        exampleEn: 'First, we visited the castle, then we had lunch in a small sunny square.',
        note: 'Sets events in clear order using the perfect tense for finished actions.',
      },
      {
        fr: 'Pendant que je + imparfait, … + passé composé',
        en: 'While I was …-ing, … happened',
        exampleFr: 'Pendant que je faisais la queue à la boulangerie, j’ai rencontré mon ancien professeur de sport.',
        exampleEn: 'While I was queuing at the bakery, I bumped into my former PE teacher.',
        note: 'A reliable pattern showing the difference between an ongoing background action (imperfect) and a sudden event (perfect).',
      },
      {
        fr: 'Tout à coup, …',
        en: 'All of a sudden, …',
        exampleFr:
          'Il faisait beau le matin, mais tout à coup, un orage a éclaté et tout le monde a couru se mettre à l’abri.',
        exampleEn:
          'The weather was nice in the morning, but all of a sudden, a storm broke out and everyone ran for shelter.',
        note: 'Introduces an unexpected twist in your anecdote; follow it with the perfect tense for what happened next.',
      },
      {
        fr: 'Malheureusement, … mais heureusement, …',
        en: 'Unfortunately, … but fortunately, …',
        exampleFr: 'Malheureusement, j’ai raté le premier bus, mais heureusement, mon père a pu me conduire au stade.',
        exampleEn: 'Unfortunately, I missed the first bus, but fortunately, my dad was able to drive me to the stadium.',
        note: 'Adds reaction and contrast so your story sounds engaged rather than like a dry list of verbs.',
      },
      {
        fr: 'Finalement, …',
        en: 'Finally / in the end, …',
        exampleFr: 'Finalement, nous avons retrouvé notre chemin et nous sommes arrivés juste à l’heure pour le spectacle.',
        exampleEn: 'In the end, we found our way again and arrived just in time for the show.',
        note: 'Avoid translating “eventually” as « éventuellement » (which means “possibly”); use « finalement » or « à la fin ».',
      },
      {
        fr: 'Ce que je n’oublierai jamais, c’est …',
        en: 'What I will never forget is …',
        exampleFr: 'Ce que je n’oublierai jamais, c’est la vue magnifique depuis le sommet de la montagne.',
        exampleEn: 'What I will never forget is the magnificent view from the top of the mountain.',
        note: 'Closes an anecdote with a personal reflection and works a future tense smoothly into a past-tense answer.',
      },
    ],
  },
  {
    id: 'role-play',
    title: 'Solving role-play problems',
    lead:
      'In role plays you speak to receptionists, waiters, ticket clerks, or teachers using « vous ». Keep your replies short, direct, and polite—every piece of information requested is what counts.',
    tip: 'Always default to « vous » with staff and strangers, and open complaints or requests with « Excusez-moi » or « Pardon ».',
    frames: [
      {
        fr: 'Excusez-moi, il y a un problème avec …',
        en: 'Excuse me, there is a problem with …',
        exampleFr: 'Excusez-moi, il y a un problème avec ma chambre : le chauffage ne fonctionne pas.',
        exampleEn: 'Excuse me, there is a problem with my room: the heating isn’t working.',
        note: 'Opens a complaint politely and leaves space for one concise detail explaining what is wrong.',
      },
      {
        fr: 'Est-ce qu’il serait possible de + infinitif ?',
        en: 'Would it be possible to …?',
        exampleFr: 'Est-ce qu’il serait possible de changer de table, près de la fenêtre ?',
        exampleEn: 'Would it be possible to change tables, near the window?',
        note: 'Polite conditional phrasing that fits hotels, cafés, shops, and tourist offices alike.',
      },
      {
        fr: 'Je voudrais + nom / infinitif, s’il vous plaît.',
        en: 'I would like …, please.',
        exampleFr: 'Je voudrais réserver deux billets pour la visite guidée de demain après-midi, s’il vous plaît.',
        exampleEn: 'I would like to book two tickets for tomorrow afternoon’s guided tour, please.',
        note: 'Polite and direct for requests or orders. Prefer « je voudrais » over « je veux », which sounds abrupt to service staff.',
      },
      {
        fr: 'Pourriez-vous me dire + mot interrogatif … ?',
        en: 'Could you tell me …?',
        exampleFr: 'Pourriez-vous me dire à quelle heure part le prochain train pour Lyon ?',
        exampleEn: 'Could you tell me what time the next train to Lyon leaves?',
        note: 'A clean frame whenever a role-play task asks you to find out a time, price, platform, or opening hour.',
      },
      {
        fr: 'Je suis désolé(e), mais … ne me convient pas.',
        en: 'I’m sorry, but … doesn’t suit me.',
        exampleFr: 'Je suis désolé, mais mardi matin ne me convient pas parce que j’ai un rendez-vous chez le dentiste.',
        exampleEn: 'I’m sorry, but Tuesday morning doesn’t suit me because I have a dentist appointment.',
        note: 'Helps when the other speaker suggests an inconvenient time or alternative and you need to decline politely with a reason.',
      },
      {
        fr: 'Pardon, je n’ai pas bien compris. Pouvez-vous répéter, s’il vous plaît ?',
        en: 'Sorry, I didn’t quite catch that. Could you repeat, please?',
        exampleFr: 'Pardon, je n’ai pas bien compris le prix. Pouvez-vous répéter un peu plus lentement, s’il vous plaît ?',
        exampleEn: 'Sorry, I didn’t quite catch the price. Could you repeat a bit more slowly, please?',
        note: 'Staying in French to ask for a repetition keeps the exchange flowing naturally without breaking character.',
      },
    ],
  },
];
