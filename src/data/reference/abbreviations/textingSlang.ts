import type { AbbreviationEntry } from './types';

export const TEXTING_SLANG_ENTRIES: readonly AbbreviationEntry[] = [
  {
    slug: 'mdr',
    shortForm: 'MDR',
    fullForm: 'Mort de rire',
    formalEquivalent: 'C’est très drôle / Je ris beaucoup',
    englishMeaning: 'LOL (literally: dying of laughter)',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Usually typed rather than spoken; when read aloud jokingly, spelled out: èm-dé-èr (/ɛm.de.ɛʁ/).',
    usageNote:
      'The French equivalent of "LOL". Used constantly in texts, group chats, and social media comments among friends and family.',
    pitfall:
      'Never use "MDR" in an email to a teacher, boss, or landlord, and avoid it in exam writing.',
    examples: [
      {
        fr: 'MDR, tu m’as trop fait rire avec cette photo !',
        en: 'LOL, you made me laugh so hard with that photo!',
      },
      {
        fr: 'J’ai raté mon bus en courant devant le chauffeur, MDR.',
        en: 'I missed my bus while running right in front of the driver, LOL.',
      },
    ],
    related: ['ptdr', 'jpp', 'cc'],
    tags: ['texting', 'humour', 'chat'],
  },
  {
    slug: 'ptdr',
    shortForm: 'PTDR',
    fullForm: 'Pété de rire',
    formalEquivalent: 'C’est hilarant / Je suis mort de rire',
    englishMeaning: 'LMAO / ROFL (bursting with laughter)',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Typed in chat; if spoken ironically, spelled out pé-té-dé-èr (/pe.te.de.ɛʁ/).',
    usageNote:
      'A stronger, more slangy version of "MDR". From colloquial "péter de rire" (to burst with laughter). Strictly for casual chats with close friends.',
    pitfall:
      'More informal than "MDR" because "pété" is colloquial slang; avoid with anyone you address as "vous".',
    examples: [
      {
        fr: 'PTDR regarde la tête du chat sur la vidéo !',
        en: 'LMAO look at the cat’s face in the video!',
      },
      {
        fr: 'On a relu nos vieux messages d’il y a dix ans, PTDR.',
        en: 'We reread our old messages from ten years ago, LMAO.',
      },
    ],
    related: ['mdr', 'jpp', 'osef'],
    tags: ['texting', 'humour', 'slang'],
  },
  {
    slug: 'tkt',
    shortForm: 'TKT',
    fullForm: "T'inquiète (ne t'inquiète pas)",
    formalEquivalent: 'Ne vous inquiétez pas / Ne t’inquiète pas',
    englishMeaning: "Don't worry / No worries",
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Read aloud as "t’inquiète" (/tɛ̃.kjɛt/), never as the letters T-K-T.',
    usageNote:
      'One of the most frequent French text shortcuts. Reassures someone quickly in SMS, WhatsApp, or Discord.',
    pitfall:
      'Only for "tu" relationships (friends, peers, siblings). With someone you "vousvoie", write "Ne vous inquiétez pas".',
    examples: [
      {
        fr: 'TKT, je suis bientôt arrivé !',
        en: "Don't worry, I'll be there soon!",
      },
      {
        fr: 'TKT pas pour demain, tu vas gérer.',
        en: "Don't worry about tomorrow, you've got this.",
      },
    ],
    related: ['dacc', 'jsp', 'slt'],
    tags: ['texting', 'reassurance', 'chat'],
  },
  {
    slug: 'jpp',
    shortForm: 'JPP',
    fullForm: "J'en peux plus (je n'en peux plus)",
    formalEquivalent: 'Je suis épuisé(e) / Je n’en peux plus',
    englishMeaning: "I can't even / I'm exhausted / I'm done",
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Typed in messages; spoken aloud as "j’en peux plus" (/ʒɑ̃ pø ply/) or jokingly "ji-pé-pé".',
    usageNote:
      'Expresses either sheer exhaustion ("trop de boulot, JPP") or laughing so hard you cannot take any more ("JPP de toi").',
    pitfall:
      'Notice the dropped "ne" ("j’en peux plus" instead of "je n’en peux plus") — standard in spoken French and texting, but keep "ne" in formal writing.',
    examples: [
      {
        fr: 'Trois heures d’embouteillages, JPP.',
        en: "Three hours of traffic jams, I can't take it anymore.",
      },
      {
        fr: 'JPP de cette blague, elle est trop nulle !',
        en: "I can't with this joke, it's so bad!",
      },
    ],
    related: ['mdr', 'ptdr', 'osef'],
    tags: ['texting', 'emotion', 'chat'],
  },
  {
    slug: 'bjr',
    shortForm: 'BJR',
    fullForm: 'Bonjour',
    formalEquivalent: 'Bonjour',
    englishMeaning: 'Hello / Good morning / Good day',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Written shorthand only; read aloud as "bonjour" (/bɔ̃.ʒuʁ/).',
    usageNote:
      'Common in quick texts, delivery notes, or casual classified ads (e.g., Leboncoin). Still polite in intent, just abbreviated for speed.',
    pitfall:
      'Do not write "BJR" in a job application, cover letter, or email to a professor — spell out "Bonjour".',
    examples: [
      {
        fr: 'BJR, l’article est-il toujours disponible ?',
        en: 'Hi, is the item still available?',
      },
      {
        fr: 'BJR à tous, réunion décalée à 10 h.',
        en: 'Hi everyone, meeting moved to 10 a.m.',
      },
    ],
    related: ['bsr', 'slt', 'cc'],
    tags: ['greetings', 'texting', 'writing'],
  },
  {
    slug: 'bsr',
    shortForm: 'BSR',
    fullForm: 'Bonsoir',
    formalEquivalent: 'Bonsoir',
    englishMeaning: 'Good evening',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Written shorthand only; read aloud as "bonsoir" (/bɔ̃.swaʁ/).',
    usageNote:
      'Used in evening text messages or quick online chats from around 6 p.m. onward.',
    pitfall:
      'Like "BJR", keep "BSR" out of formal emails and essays; write "Bonsoir" in full.',
    examples: [
      {
        fr: 'BSR, tu es bien rentré ?',
        en: 'Evening, did you get home okay?',
      },
      {
        fr: 'BSR, merci pour votre message.',
        en: 'Good evening, thanks for your message.',
      },
    ],
    related: ['bjr', 'slt', 'cc'],
    tags: ['greetings', 'texting', 'writing'],
  },
  {
    slug: 'slt',
    shortForm: 'SLT',
    fullForm: 'Salut',
    formalEquivalent: 'Bonjour / Salut',
    englishMeaning: 'Hi / Hey (informal)',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Written shorthand only; read aloud as "salut" (/sa.ly/).',
    usageNote:
      'Quick casual greeting in texts and chats between friends, classmates, or teammates.',
    pitfall:
      'Only use with people you address as "tu". Never send "SLT" to a stranger in a professional context.',
    examples: [
      {
        fr: 'SLT ! Tu fais quoi ce soir ?',
        en: 'Hey! What are you doing tonight?',
      },
      {
        fr: 'SLT la team, on se retrouve au café ?',
        en: 'Hey team, shall we meet at the café?',
      },
    ],
    related: ['cc', 'bjr', 'tkt'],
    tags: ['greetings', 'texting', 'casual'],
  },
  {
    slug: 'pk',
    shortForm: 'PK',
    fullForm: 'Pourquoi',
    formalEquivalent: 'Pourquoi',
    englishMeaning: 'Why',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Written shorthand only; read aloud as "pourquoi" (/puʁ.kwa/).',
    usageNote:
      'Very common SMS shortcut replacing "pourquoi" in fast typing ("PK tu dis ça ?"). Sometimes written "pq".',
    pitfall:
      'Never use "PK" in schoolwork, exams, or professional messages.',
    examples: [
      {
        fr: 'PK tu n’es pas venu au ciné hier ?',
        en: "Why didn't you come to the cinema yesterday?",
      },
      {
        fr: 'Tu sais PK le métro est arrêté ?',
        en: 'Do you know why the metro is stopped?',
      },
    ],
    related: ['jsp', 'tkt', 'dacc'],
    tags: ['texting', 'questions', 'chat'],
  },
  {
    slug: 'dacc',
    shortForm: 'DACC',
    fullForm: "D'accord",
    formalEquivalent: "D'accord / Très bien",
    englishMeaning: 'Okay / Agreed / Got it',
    category: 'texting',
    register: 'casual',
    pronunciationTip: 'Pronounced "dak" (/dak/) in casual speech, or written "dacc" / "dak" in texts.',
    usageNote:
      'Unlike purely written abbreviations like "PK", "dacc" is also spoken aloud ("Ah, dacc !") to mean "oh, got it" or "alright".',
    pitfall:
      'Keep "dacc" for friends and informal chats; in formal speech or writing, always use "d’accord".',
    examples: [
      {
        fr: 'On se voit à 18 h devant la fac ? — Dacc !',
        en: 'Shall we meet at 6 p.m. in front of the uni? — Okay!',
      },
      {
        fr: 'Ah dacc, je comprends mieux maintenant.',
        en: 'Oh got it, I understand better now.',
      },
    ],
    related: ['tkt', 'rdv', 'cc'],
    tags: ['texting', 'spoken', 'agreement'],
  },
  {
    slug: 'jsp',
    shortForm: 'JSP',
    fullForm: 'Je sais pas (je ne sais pas)',
    formalEquivalent: 'Je ne sais pas',
    englishMeaning: "IDK (I don't know)",
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Written shorthand only; read aloud as "j’sais pas" (/ʒə sɛ pa/ or /ʃɛ pa/).',
    usageNote:
      'The direct French equivalent of English "IDK". Standard in teen and young-adult texting.',
    pitfall:
      'Remember that in formal French you must write "Je ne sais pas" — never "JSP" and never drop "ne" in formal essays.',
    examples: [
      {
        fr: 'À quelle heure commence le film ? — JSP, attends je vérifie.',
        en: 'What time does the film start? — IDK, wait let me check.',
      },
      {
        fr: 'JSP si le restau est ouvert le lundi.',
        en: "IDK if the restaurant is open on Mondays.",
      },
    ],
    related: ['pk', 'tkt', 'osef'],
    tags: ['texting', 'chat', 'informal'],
  },
  {
    slug: 'osef',
    shortForm: 'OSEF',
    fullForm: "On s'en fout",
    formalEquivalent: 'Cela n’a pas d’importance / Peu importe',
    englishMeaning: "Who cares / Whatever / We don't care",
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Often pronounced as a word: o-sèf (/ɔ.sɛf/).',
    usageNote:
      'Popular online and in friendly banter to brush something off ("OSEF de la météo"). Because it comes from "se foutre de", it is vulgar/crude.',
    pitfall:
      'Do NOT use "OSEF" with teachers, colleagues, parents, or anyone you do not know well — it sounds dismissive and rude.',
    examples: [
      {
        fr: 'Il pleut un peu, mais OSEF, on sort quand même.',
        en: "It's raining a bit, but whatever, we're going out anyway.",
      },
      {
        fr: 'Franchement, OSEF de ce détail.',
        en: 'Honestly, who cares about that detail.',
      },
    ],
    related: ['jpp', 'ptdr', 'tg'],
    tags: ['slang', 'internet', 'register-warning'],
  },
  {
    slug: 'bref',
    shortForm: 'BREF',
    fullForm: 'Bref (en résumé)',
    formalEquivalent: 'En résumé / Pour conclure',
    englishMeaning: 'Anyway / Long story short / In short',
    category: 'texting',
    register: 'everyday',
    pronunciationTip: 'Pronounced as a single crisp word: brèf (/bʁɛf/).',
    usageNote:
      'Used both in spoken French and in texts/stories to cut a long explanation short and jump to the point. Famous from the French comedy series "Bref."',
    pitfall:
      'In essays, prefer "en bref" or "en résumé" rather than a standalone "Bref," which feels conversational.',
    examples: [
      {
        fr: 'Le train avait du retard, puis il pleuvait… bref, je suis arrivé trempé.',
        en: 'The train was late, then it rained… anyway, I arrived soaked.',
      },
      {
        fr: 'Bref, on se retrouve à l’apéro ce soir ?',
        en: 'Anyway, shall we meet up for drinks tonight?',
      },
    ],
    related: ['dacc', 'apero', 'mdr'],
    tags: ['conversation', 'storytelling', 'everyday'],
  },
  {
    slug: 'bg',
    shortForm: 'BG',
    fullForm: 'Beau gosse / Belle gosse',
    formalEquivalent: 'Très élégant(e) / Séduisant(e)',
    englishMeaning: 'Good-looking / Handsome / Looking sharp',
    category: 'texting',
    register: 'casual',
    pronunciationTip: 'Spelled out letter by letter: bé-gé (/be.ʒe/).',
    usageNote:
      'Used playfully among friends to compliment someone’s outfit, haircut, or confidence ("Trop BG sur cette photo !"). Can be gender-neutral in texting.',
    pitfall:
      'Strictly casual slang; never use "BG" in professional settings or as a serious compliment to someone you barely know.',
    examples: [
      {
        fr: 'Avec ta nouvelle veste, tu es vraiment BG !',
        en: 'With your new jacket, you look really sharp!',
      },
      {
        fr: 'Merci pour le coup de main, t’es un BG.',
        en: 'Thanks for the hand, you’re a legend.',
      },
    ],
    related: ['sympa', 'mdr', 'cc'],
    tags: ['slang', 'compliments', 'youth'],
  },
  {
    slug: 'tg',
    shortForm: 'TG',
    fullForm: 'Ta gueule',
    formalEquivalent: 'Tais-toi / Silence, s’il te plaît',
    englishMeaning: 'Shut up (very rude / vulgar)',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Spelled out té-gé (/te.ʒe/) or spoken in full — but avoid saying it.',
    usageNote:
      'Learners see "TG" in gaming chats, memes, and heated online threads. It is helpful to recognize it when reading, but it is a strong insult.',
    pitfall:
      'Strong register warning: "TG" is vulgar and aggressive. Only close friends joking ironically ever use it without causing offence; avoid using it yourself.',
    examples: [
      {
        fr: 'Dans les commentaires en ligne, « TG » sert souvent à faire taire quelqu’un brutalement.',
        en: 'In online comments, "TG" is often used to tell someone to shut up rudely.',
      },
      {
        fr: 'Pour demander le silence poliment, dites plutôt « Silence, s’il vous plaît ».',
        en: 'To ask for silence politely, say "Silence, s’il vous plaît" instead.',
      },
    ],
    related: ['osef', 'ptdr', 'jpp'],
    tags: ['internet', 'register-warning', 'slang'],
  },
  {
    slug: 'cc',
    shortForm: 'CC',
    fullForm: 'Coucou',
    formalEquivalent: 'Bonjour / Salut',
    englishMeaning: 'Hey there / Hiya (warm, friendly)',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Written shorthand only; read aloud as "coucou" (/ku.ku/).',
    usageNote:
      'Warmer and softer than "SLT". Used when texting close friends, partners, or family ("CC, ça va ?").',
    pitfall:
      'Too affectionate/casual for work emails or strangers; stick to "Bonjour" in professional contexts.',
    examples: [
      {
        fr: 'CC ! Tu passes toujours prendre un café ?',
        en: 'Hey! Are you still popping by for a coffee?',
      },
      {
        fr: 'CC maman, je t’appelle dans cinq minutes.',
        en: "Hi Mum, I'll call you in five minutes.",
      },
    ],
    related: ['slt', 'bjr', 'tkt'],
    tags: ['greetings', 'texting', 'friendly'],
  },
  {
    slug: 'asap-vtp',
    shortForm: 'ASAP / VTP',
    fullForm: 'As Soon As Possible / Vite fait (au plus vite)',
    formalEquivalent: 'Dès que possible / Dans les plus brefs délais',
    englishMeaning: 'ASAP / As soon as possible',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'ASAP is pronounced a-zap (/a.zap/) or spelled A-S-A-P; "au plus vite" is used in natural spoken French.',
    usageNote:
      'French speakers frequently borrow English "ASAP" in startup/office chats and texts, alongside French "au plus vite" or shorthand "VTP" (vite fait / vite possible).',
    pitfall:
      'In formal French correspondence, write "dès que possible" or "dans les plus brefs délais" instead of "ASAP".',
    examples: [
      {
        fr: 'Tu peux m’envoyer le fichier ASAP ?',
        en: 'Can you send me the file ASAP?',
      },
      {
        fr: 'Réponds-moi au plus vite pour les billets de train.',
        en: 'Reply to me as soon as possible about the train tickets.',
      },
    ],
    related: ['rdv', 'svp', 'dm-mp'],
    tags: ['work', 'texting', 'anglicism'],
  },
  {
    slug: 'dm-mp',
    shortForm: 'DM / MP',
    fullForm: 'Direct Message / Message Privé',
    formalEquivalent: 'un message privé',
    englishMeaning: 'DM (Direct Message / Private Message)',
    category: 'texting',
    register: 'texting',
    pronunciationTip: 'Spelled out: dé-èm (/de.ɛm/) or èm-pé (/ɛm.pe/). Masculine: un DM, un MP.',
    usageNote:
      'Both "DM" (from English/Instagram/X) and "MP" (Message Privé) are used across French social media ("Envoie-moi un MP", "réponds en DM").',
    pitfall:
      'Use "message privé" or "courriel / e-mail" in formal writing rather than "DM".',
    examples: [
      {
        fr: 'Je t’envoie l’adresse exacte en MP.',
        en: "I'm sending you the exact address in a private message.",
      },
      {
        fr: 'Écris-moi en DM si tu veux les photos de la soirée.',
        en: 'DM me if you want the photos from the party.',
      },
    ],
    related: ['asap-vtp', 'cc', 'rdv'],
    tags: ['social-media', 'internet', 'chat'],
  },
];
