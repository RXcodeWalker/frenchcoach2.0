/**
 * "Examiner survival & thinking-time guide" (/igcse-french-speaking/examiner-survival).
 *
 * Practical French phrases for buying thinking time, asking the examiner politely
 * to repeat or rephrase (using `vous`), and recovering when a curveball question
 * or forgotten noun crops up.
 */

export interface ThinkingFiller {
  fr: string;
  en: string;
  register: 'vous' | 'neutral';
  usageNote: string;
  pronunciationNote: string;
}

export interface RepairPhrase {
  id: string;
  situation: string;
  fr: string;
  en: string;
  note: string;
}

export interface RecoveryStep {
  step: number;
  title: string;
  goal: string;
  starterFr: string;
}

export interface CurveballExample {
  id: string;
  title: string;
  questionFr: string;
  questionEn: string;
  missingWordTrap: string;
  circumlocutionTrick: string;
  steps: {
    opinionFr: string;
    opinionEn: string;
    reasonFr: string;
    reasonEn: string;
    pivotFr: string;
    pivotEn: string;
  };
}

export const THINKING_FILLERS: readonly ThinkingFiller[] = [
  {
    fr: 'C’est une bonne question…',
    en: 'That’s a good question…',
    register: 'neutral',
    usageNote: 'Ideal right after an unexpected topic-conversation prompt to buy two calm seconds before your first verb.',
    pronunciationNote: 'Link « C’est une » smoothly (« say-toon ») and pause gently after « question » instead of rushing.',
  },
  {
    fr: 'Alors, en fait…',
    en: 'Well, actually…',
    register: 'neutral',
    usageNote: 'Works naturally at the start of almost any reply, or when steering toward a detail you know how to say.',
    pronunciationNote: 'Stretch « alors » slightly (« a-lor ») with a light falling-rising tone; keep the « t » silent in « en fait » or pronounce it lightly.',
  },
  {
    fr: 'Laissez-moi réfléchir une seconde…',
    en: 'Let me think for a second…',
    register: 'vous',
    usageNote: 'Best saved for once or twice when you genuinely need extra time to organise a past or future idea.',
    pronunciationNote: 'Sound the final « -ez » clearly (« lay-say mwa ») and keep both « r » sounds smooth in « réfléchir ».',
  },
  {
    fr: 'Si je me souviens bien…',
    en: 'If I remember rightly…',
    register: 'neutral',
    usageNote: 'Natural opener for past-tense questions when recalling a holiday, school trip, or weekend event.',
    pronunciationNote: 'Keep the nasal vowels soft in « souviens bien » without pronouncing a hard final « n ».',
  },
  {
    fr: 'Voyons voir…',
    en: 'Let’s see…',
    register: 'neutral',
    usageNote: 'Useful while choosing one concrete example (a school subject, a meal, or a town facility) from your topic.',
    pronunciationNote: 'Pronounced « vwa-yon vwar » — avoid dropping the final « r » on « voir ».',
  },
  {
    fr: 'Franchement, je dirais que…',
    en: 'Honestly, I would say that…',
    register: 'neutral',
    usageNote: 'Buys thinking time while immediately launching into an opinion clause using a conditional verb.',
    pronunciationNote: 'Stress the first syllable of « franchement » lightly and let « je dirais que » flow straight into your clause.',
  },
  {
    fr: 'Comment dire…',
    en: 'How should I put it…',
    register: 'neutral',
    usageNote: 'Much cleaner than English fillers (« um, like… ») when you are choosing a simpler French wording.',
    pronunciationNote: 'Pronounced « ko-man deer » — follow it immediately with a phrase you are sure of.',
  },
  {
    fr: 'À vrai dire…',
    en: 'To tell the truth…',
    register: 'neutral',
    usageNote: 'Handy when pivoting to a balanced or nuanced answer (e.g., admitting a habit you dislike).',
    pronunciationNote: 'Say it as one smooth phrase (« a vray deer ») with a clear « r » at the end of « dire ».',
  },
  {
    fr: 'Pour tout vous dire…',
    en: 'To be completely honest with you…',
    register: 'vous',
    usageNote: 'Polite conversational bridge addressed directly to the examiner before sharing a personal view.',
    pronunciationNote: 'Pronounce « vous » clearly (« poor too voo deer »); the « t » in « tout » stays silent before « vous ».',
  },
  {
    fr: 'Disons que…',
    en: 'Let’s say that…',
    register: 'neutral',
    usageNote: 'Useful when simplifying a tricky question into something straightforward you can explain accurately.',
    pronunciationNote: 'Pronounced « dee-zon keu » — links smoothly into any clause starting with a subject pronoun.',
  },
];

export const REPAIR_PHRASES: readonly RepairPhrase[] = [
  {
    id: 'repeat',
    situation: 'You missed a word or lost track of the question',
    fr: 'Pardon, pourriez-vous répéter la question, s’il vous plaît ?',
    en: 'Excuse me, could you repeat the question, please?',
    note: 'Uses the polite conditional « pourriez-vous » instead of staying silent or saying « What? » in English.',
  },
  {
    id: 'slow-down',
    situation: 'The examiner spoke too quickly for you to catch the tense',
    fr: 'Excusez-moi, pouvez-vous parler un peu plus lentement, s’il vous plaît ?',
    en: 'Excuse me, could you speak a little more slowly, please?',
    note: 'Polite « vous » request. Remember the adverb « lentement » (slowly), not the adjective « lent ».',
  },
  {
    id: 'rephrase',
    situation: 'You heard every word clearly, but did not understand the meaning',
    fr: 'Je suis désolé(e), je n’ai pas bien compris. Pourriez-vous le dire autrement ?',
    en: 'I’m sorry, I didn’t quite understand. Could you say it another way?',
    note: 'Tells the examiner to reword the prompt in simpler French rather than repeating the exact same phrase.',
  },
  {
    id: 'unknown-word',
    situation: 'One unfamiliar word at the end blocked the whole question',
    fr: 'Excusez-moi, je n’ai pas compris ce dernier mot. Pourriez-vous expliquer ce que vous voulez dire ?',
    en: 'Excuse me, I didn’t understand that last word. Could you explain what you mean?',
    note: 'Shows active listening in French and prompts a helpful explanation without breaking out of the language.',
  },
  {
    id: 'confirm',
    situation: 'You want to double-check what the question is asking before answering',
    fr: 'Si j’ai bien compris, vous me demandez mon avis là-dessus, c’est bien ça ?',
    en: 'If I’ve understood correctly, you’re asking me for my opinion on that, is that right?',
    note: 'Demonstrates natural interaction (« si j’ai bien compris », « c’est bien ça ») while organising your thoughts.',
  },
  {
    id: 'two-parts',
    situation: 'The prompt had two parts and you forgot the second one',
    fr: 'Excusez-moi, vous avez posé deux questions : quelle était la deuxième, s’il vous plaît ?',
    en: 'Excuse me, you asked two questions: what was the second one, please?',
    note: 'Especially useful on two-part questions so you do not lose marks by answering only the first half.',
  },
  {
    id: 'self-correct',
    situation: 'You notice a tense or word slip straight after saying it',
    fr: 'Excusez-moi, je voulais dire…',
    en: 'Excuse me, I meant to say…',
    note: 'Lets you fix a mistake calmly in French (« Excusez-moi, je voulais dire je suis allé(e)… ») and keep going.',
  },
];

export const RECOVERY_STEPS: readonly RecoveryStep[] = [
  {
    step: 1,
    title: 'React & give an opinion',
    goal: 'Start speaking within two seconds using a filler and a clear stance — even « ça dépend » counts.',
    starterFr: 'Alors… À mon avis / Je dirais que / Ça dépend, mais…',
  },
  {
    step: 2,
    title: 'Give a simple reason',
    goal: 'Talk around any missing noun with verbs and adjectives you already control.',
    starterFr: 'parce que / car + quelque chose qui… / un endroit où…',
  },
  {
    step: 3,
    title: 'Pivot to an example or tense shift',
    goal: 'Anchor the point in a real past moment or a future wish so the answer finishes strongly.',
    starterFr: 'L’année dernière, j’ai… / À l’avenir, j’aimerais…',
  },
];

export const CURVEBALL_EXAMPLES: readonly CurveballExample[] = [
  {
    id: 'renewable-energy',
    title: 'Environment: renewable energy',
    questionFr: 'Que penses-tu des énergies renouvelables dans ton pays ?',
    questionEn: 'What do you think of renewable energy in your country?',
    missingWordTrap: 'You blank on « les panneaux solaires » (solar panels) or « les éoliennes » (wind turbines).',
    circumlocutionTrick: 'Describe the source simply: « l’énergie qui vient du soleil ou du vent » (energy from the sun or wind) and « électricité propre » (clean electricity).',
    steps: {
      opinionFr: 'Alors, c’est une bonne question… À mon avis, l’énergie qui vient du soleil ou du vent est très importante aujourd’hui.',
      opinionEn: 'Well, that’s a good question… In my opinion, energy that comes from the sun or the wind is very important today.',
      reasonFr: 'Je pense ça parce que la pollution est un grand problème et nous devons protéger la planète.',
      reasonEn: 'I think that because pollution is a big problem and we have to protect the planet.',
      pivotFr: 'Chez moi, on a déjà vu beaucoup de progrès l’année dernière, et à l’avenir, j’espère que tout le monde utilisera ce type d’électricité propre.',
      pivotEn: 'Where I live, we already saw a lot of progress last year, and in the future, I hope everyone will use this kind of clean electricity.',
    },
  },
  {
    id: 'subtitles-films',
    title: 'Media: original language vs dubbed films',
    questionFr: 'Préfères-tu regarder des films étrangers en version originale ou doublés ?',
    questionEn: 'Do you prefer watching foreign films in the original version or dubbed?',
    missingWordTrap: 'You forget « les sous-titres » (subtitles) or feel unsure about « doublés » (dubbed).',
    circumlocutionTrick: 'Explain the action in plain French: « entendre les vrais acteurs et lire les mots en bas de l’écran » (hear the real actors and read the words at the bottom of the screen).',
    steps: {
      opinionFr: 'Franchement, je dirais que je préfère regarder un film avec les voix originales.',
      opinionEn: 'Honestly, I would say that I prefer watching a film with the original voices.',
      reasonFr: 'C’est beaucoup mieux parce qu’on peut entendre les vrais acteurs et lire les mots en bas de l’écran, ce qui aide aussi à apprendre une langue.',
      reasonEn: 'It’s much better because you can hear the real actors and read the words at the bottom of the screen, which also helps you learn a language.',
      pivotFr: 'La semaine dernière, par exemple, j’ai regardé une série française comme ça et j’ai compris presque toute l’histoire.',
      pivotEn: 'Last week, for example, I watched a French series like that and I understood almost the whole story.',
    },
  },
  {
    id: 'apprenticeship-work',
    title: 'Work & study: apprenticeships',
    questionFr: 'Est-ce qu’un apprentissage est mieux que l’université après le lycée ?',
    questionEn: 'Is an apprenticeship better than university after sixth form?',
    missingWordTrap: 'You cannot recall « un salaire » (wages) or how to define « un apprentissage » (apprenticeship).',
    circumlocutionTrick: 'Replace the noun with a verb phrase: « apprendre un métier directement en travaillant » (learning a job directly while working) and « gagner de l’argent » (earning money).',
    steps: {
      opinionFr: 'À vrai dire, ça dépend de la personne, mais je trouve que c’est une excellente option pour beaucoup de jeunes.',
      opinionEn: 'To tell the truth, it depends on the person, but I think it’s an excellent option for many young people.',
      reasonFr: 'En effet, apprendre un métier directement en travaillant permet de gagner de l’argent et d’avoir de l’expérience plus vite.',
      reasonEn: 'Indeed, learning a trade directly by working lets you earn money and get experience faster.',
      pivotFr: 'Mon cousin a choisi cette voie il y a deux ans et il est ravi ; pour ma part, si j’ai de bonnes notes, j’irai plutôt à l’université.',
      pivotEn: 'My cousin chose that path two years ago and he’s delighted; for my part, if I get good grades, I’ll go to university instead.',
    },
  },
  {
    id: 'traditional-festivals',
    title: 'Culture: local celebrations',
    questionFr: 'Comment célèbre-t-on les fêtes traditionnelles dans ta région ?',
    questionEn: 'How do people celebrate traditional festivals in your region?',
    missingWordTrap: 'You forget « le feu d’artifice » (fireworks) or « le défilé » (parade).',
    circumlocutionTrick: 'Use simple visual words: « des lumières magnifiques dans le ciel le soir » (wonderful lights in the sky in the evening) and « se retrouver dehors » (meeting up outside).',
    steps: {
      opinionFr: 'Disons que les fêtes locales sont toujours très animées chez nous, et j’adore cette ambiance.',
      opinionEn: 'Let’s say that local festivals are always very lively where we live, and I love that atmosphere.',
      reasonFr: 'Ce qui est bien, c’est que les familles et les voisins se retrouvent dehors pour manger ensemble et écouter de la musique.',
      reasonEn: 'What’s nice is that families and neighbours meet up outside to eat together and listen to music.',
      pivotFr: 'L’été dernier, nous sommes allé(e)s voir des lumières magnifiques dans le ciel le soir, et l’année prochaine je voudrais y retourner avec mes amis.',
      pivotEn: 'Last summer, we went to see wonderful lights in the sky in the evening, and next year I would like to go back there with my friends.',
    },
  },
];
