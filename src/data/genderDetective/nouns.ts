import { slug } from '../../domain/gender/rules';
import type { Gender, GenderLevel, Noun } from '../../domain/gender/types';

/**
 * The noun bank, written for this app. A noun is one line; which rule it
 * follows (or breaks) is worked out from the word itself, so the lines carry
 * no rule and no "exception" flag to drift out of date. Ids are permanent
 * (`slug(fr)`): "my case file" refers to them.
 */

type Row = readonly [fr: string, en: string, level: GenderLevel];
type Extra = Partial<Pick<Noun, 'rule' | 'say' | 'why'>>;

const make = (gender: Gender, rows: readonly Row[], extra: Extra = {}): Noun[] =>
  rows.map(([fr, en, level]) => ({ id: slug(fr), fr, en, gender, level, ...extra }));

const m = (rows: readonly Row[], extra?: Extra) => make('m', rows, extra);
const f = (rows: readonly Row[], extra?: Extra) => make('f', rows, extra);

/** One word with its own reason or phrase. */
const one = (gender: Gender, fr: string, en: string, level: GenderLevel, extra: Extra): Noun => ({ id: slug(fr), fr, en, gender, level, ...extra });

// ── masculine endings ────────────────────────────────────────────────────────

const AGE = [
  ...m([
    ['voyage', 'trip', 'A1'], ['fromage', 'cheese', 'A1'], ['garage', 'garage', 'A1'], ['village', 'village', 'A1'],
    ['bagage', 'piece of luggage', 'A2'], ['nuage', 'cloud', 'A2'], ['courage', 'courage', 'A2'], ['visage', 'face', 'A2'],
    ['message', 'message', 'A2'], ['étage', 'floor, storey', 'A2'], ['paysage', 'landscape', 'A2'], ['mariage', 'wedding', 'A2'],
    ['stage', 'course, work placement', 'A2'], ['orage', 'thunderstorm', 'A2'], ['virage', 'bend', 'B1'], ['avantage', 'advantage', 'B1'],
  ]),
  ...f([['image', 'picture', 'A1'], ['page', 'page', 'A1'], ['plage', 'beach', 'A1'], ['cage', 'cage', 'A2'], ['nage', 'swimming', 'A2'], ['rage', 'rage, rabies', 'B1']]),
];

const MENT = [
  ...m([
    ['moment', 'moment', 'A1'], ['appartement', 'flat', 'A1'], ['logement', 'housing', 'A2'], ['vêtement', 'item of clothing', 'A2'],
    ['médicament', 'medicine', 'A2'], ['instrument', 'instrument', 'A2'], ['monument', 'monument', 'A2'], ['document', 'document', 'A2'],
    ['bâtiment', 'building', 'A2'], ['événement', 'event', 'A2'], ['changement', 'change', 'A2'], ['mouvement', 'movement', 'A2'],
    ['sentiment', 'feeling', 'A2'], ['gouvernement', 'government', 'B1'], ['département', 'department', 'B1'], ['équipement', 'equipment', 'B1'],
  ]),
  ...f([['jument', 'mare', 'B1']]),
];

const EAU = [
  ...m([
    ['bateau', 'boat', 'A1'], ['gâteau', 'cake', 'A1'], ['château', 'castle', 'A1'], ['chapeau', 'hat', 'A1'], ['manteau', 'coat', 'A1'],
    ['couteau', 'knife', 'A1'], ['tableau', 'picture, board', 'A1'], ['cadeau', 'present', 'A1'], ['bureau', 'desk, office', 'A1'],
    ['oiseau', 'bird', 'A1'], ['rideau', 'curtain', 'A2'], ['panneau', 'sign', 'A2'], ['plateau', 'tray, plateau', 'A2'],
    ['drapeau', 'flag', 'A2'], ['marteau', 'hammer', 'A2'], ['ruisseau', 'stream', 'B1'], ['anneau', 'ring', 'B1'], ['troupeau', 'herd', 'B1'],
  ]),
  ...f([['eau', 'water', 'A1'], ['peau', 'skin', 'A2']]),
];

const IER = m([
  ['cahier', 'exercise book', 'A1'], ['papier', 'paper', 'A1'], ['escalier', 'staircase', 'A1'], ['panier', 'basket', 'A2'],
  ['quartier', 'neighbourhood', 'A2'], ['métier', 'trade, job', 'A2'], ['clavier', 'keyboard', 'A2'], ['dossier', 'file', 'A2'],
  ['pompier', 'firefighter', 'A2'], ['ouvrier', 'worker', 'A2'], ['atelier', 'workshop', 'A2'], ['calendrier', 'calendar', 'A2'],
  ['grenier', 'attic', 'B1'], ['sentier', 'path', 'B1'], ['cavalier', 'rider', 'B1'],
]);

const OIR = m([
  ['soir', 'evening', 'A1'], ['devoir', 'duty, homework', 'A1'], ['miroir', 'mirror', 'A2'], ['couloir', 'corridor', 'A2'],
  ['tiroir', 'drawer', 'A2'], ['espoir', 'hope', 'A2'], ['trottoir', 'pavement', 'A2'], ['mouchoir', 'handkerchief', 'A2'],
  ['pouvoir', 'power', 'B1'], ['rasoir', 'razor', 'B1'], ['comptoir', 'counter', 'B1'], ['réservoir', 'tank', 'B1'],
]);

const AL = m([
  ['animal', 'animal', 'A1'], ['journal', 'newspaper', 'A1'], ['hôpital', 'hospital', 'A1'], ['cheval', 'horse', 'A1'], ['mal', 'pain, harm', 'A1'],
  ['bal', 'dance, ball', 'A2'], ['festival', 'festival', 'A2'], ['canal', 'canal', 'B1'], ['signal', 'signal', 'B1'],
  ['métal', 'metal', 'B1'], ['rival', 'rival', 'B1'], ['carnaval', 'carnival', 'B1'], ['cristal', 'crystal', 'B1'],
]);

const ISME = m([
  ['tourisme', 'tourism', 'A2'], ['cyclisme', 'cycling', 'A2'], ['racisme', 'racism', 'A2'], ['optimisme', 'optimism', 'B1'],
  ['pessimisme', 'pessimism', 'B1'], ['journalisme', 'journalism', 'B1'], ['capitalisme', 'capitalism', 'B1'], ['organisme', 'organism', 'B1'],
]);

const AIN = [
  ...m([['pain', 'bread', 'A1'], ['train', 'train', 'A1'], ['bain', 'bath', 'A1'], ['copain', 'friend, mate', 'A1'], ['terrain', 'ground, pitch', 'A2'], ['gain', 'gain', 'B1'], ['nain', 'dwarf', 'B1']]),
  ...f([['main', 'hand', 'A1']]),
];

const IN = [
  ...m([
    ['jardin', 'garden', 'A1'], ['matin', 'morning', 'A1'], ['vin', 'wine', 'A1'], ['voisin', 'neighbour', 'A1'], ['médecin', 'doctor', 'A1'],
    ['chemin', 'path, way', 'A1'], ['lapin', 'rabbit', 'A1'], ['magasin', 'shop', 'A1'], ['cousin', 'cousin', 'A1'], ['marin', 'sailor', 'A2'],
    ['bassin', 'basin, pool', 'B1'], ['câlin', 'cuddle', 'B1'],
  ]),
  ...f([['fin', 'end', 'A1']]),
];

const ING = m([
  ['parking', 'car park', 'A1'], ['camping', 'campsite', 'A1'], ['shopping', 'shopping', 'A2'], ['jogging', 'jogging', 'A2'],
  ['meeting', 'rally, meeting', 'B1'], ['smoking', 'dinner jacket', 'B1'], ['marketing', 'marketing', 'B1'], ['bowling', 'bowling', 'B1'],
]);

const OU = m([
  ['trou', 'hole', 'A2'], ['genou', 'knee', 'A2'], ['chou', 'cabbage', 'A2'], ['bijou', 'jewel', 'A2'], ['hibou', 'owl', 'A2'],
  ['bisou', 'kiss', 'A2'], ['kangourou', 'kangaroo', 'A2'], ['clou', 'nail', 'B1'], ['cou', 'neck', 'B1'], ['verrou', 'bolt', 'B1'], ['caillou', 'pebble', 'B1'],
]);

const EME = [
  ...m([['problème', 'problem', 'A1'], ['système', 'system', 'A2'], ['thème', 'theme', 'A2'], ['poème', 'poem', 'A2'], ['théorème', 'theorem', 'B1'], ['emblème', 'emblem', 'B1'], ['diadème', 'tiara', 'B1']]),
  ...f([['crème', 'cream', 'A1']]),
];

const ET = m([
  ['billet', 'ticket, note', 'A1'], ['jouet', 'toy', 'A1'], ['projet', 'plan, project', 'A1'], ['objet', 'object', 'A1'], ['poulet', 'chicken', 'A1'],
  ['robinet', 'tap', 'A2'], ['sujet', 'subject', 'A2'], ['secret', 'secret', 'A2'], ['bracelet', 'bracelet', 'A2'], ['gilet', 'waistcoat, cardigan', 'A2'],
  ['budget', 'budget', 'A2'], ['chalet', 'chalet', 'A2'], ['alphabet', 'alphabet', 'A2'], ['cabinet', 'office, surgery', 'B1'], ['filet', 'net, fillet', 'B1'],
  ['buffet', 'buffet, sideboard', 'B1'], ['navet', 'turnip', 'B1'],
]);

const ARD = m([
  ['retard', 'delay', 'A1'], ['canard', 'duck', 'A1'], ['regard', 'look', 'A2'], ['hasard', 'chance', 'A2'], ['brouillard', 'fog', 'A2'],
  ['lézard', 'lizard', 'A2'], ['renard', 'fox', 'A2'], ['vieillard', 'old man', 'B1'], ['têtard', 'tadpole', 'B1'],
]);

const OT = [
  ...m([
    ['mot', 'word', 'A1'], ['pot', 'jar, pot', 'A1'], ['chariot', 'trolley', 'A2'], ['robot', 'robot', 'A2'], ['escargot', 'snail', 'A2'],
    ['haricot', 'bean', 'A2'], ['abricot', 'apricot', 'A2'], ['lot', 'prize, batch', 'B1'], ['sabot', 'clog', 'B1'], ['idiot', 'fool', 'B1'], ['tricot', 'knitting', 'B1'],
  ]),
  ...f([['dot', 'dowry', 'B1']]),
];

const ON = [
  ...m([
    ['ballon', 'ball, balloon', 'A1'], ['garçon', 'boy', 'A1'], ['cochon', 'pig', 'A1'], ['citron', 'lemon', 'A1'], ['salon', 'living room', 'A1'],
    ['pantalon', 'trousers', 'A1'], ['crayon', 'pencil', 'A1'], ['jambon', 'ham', 'A1'], ['poisson', 'fish', 'A1'], ['bouton', 'button, spot', 'A2'],
    ['menton', 'chin', 'A2'], ['mouton', 'sheep', 'A2'], ['melon', 'melon', 'A2'], ['wagon', 'carriage', 'A2'], ['oignon', 'onion', 'A2'],
    ['chaton', 'kitten', 'A2'], ['balcon', 'balcony', 'A2'], ['champignon', 'mushroom', 'A2'], ['pigeon', 'pigeon', 'A2'], ['violon', 'violin', 'B1'], ['bidon', 'can, drum', 'B1'],
  ]),
  ...f([['chanson', 'song', 'A1'], ['leçon', 'lesson', 'A1'], ['boisson', 'drink', 'A1'], ['façon', 'way, manner', 'A2'], ['prison', 'prison', 'A2'], ['cloison', 'partition', 'B1']]),
];

const PHONE = m([
  ['téléphone', 'telephone', 'A1'], ['microphone', 'microphone', 'A2'], ['saxophone', 'saxophone', 'A2'], ['smartphone', 'smartphone', 'A2'],
  ['microscope', 'microscope', 'A2'], ['xylophone', 'xylophone', 'B1'], ['télescope', 'telescope', 'B1'], ['périscope', 'periscope', 'B1'], ['horoscope', 'horoscope', 'B1'],
]);

const EGE = m([
  ['collège', 'secondary school', 'A1'], ['manège', 'merry-go-round', 'A2'], ['siège', 'seat', 'A2'], ['piège', 'trap', 'A2'],
  ['cortège', 'procession', 'B1'], ['privilège', 'privilege', 'B1'], ['sortilège', 'spell', 'B1'],
]);

const AIRE = [
  ...m([
    ['dictionnaire', 'dictionary', 'A1'], ['anniversaire', 'birthday', 'A1'], ['vocabulaire', 'vocabulary', 'A2'], ['salaire', 'salary', 'A2'],
    ['commentaire', 'comment', 'A2'], ['horaire', 'timetable', 'A2'], ['questionnaire', 'questionnaire', 'B1'], ['itinéraire', 'route', 'B1'],
  ]),
  ...f([['affaire', 'matter, bargain', 'A1'], ['grammaire', 'grammar', 'A1'], ['paire', 'pair', 'A2']]),
];

// ── feminine endings ─────────────────────────────────────────────────────────

const TION = [
  ...f([
    ['question', 'question', 'A1'], ['station', 'station', 'A1'], ['attention', 'attention', 'A1'], ['télévision', 'television', 'A1'],
    ['nation', 'nation', 'A2'], ['solution', 'solution', 'A2'], ['situation', 'situation', 'A2'], ['tradition', 'tradition', 'A2'],
    ['condition', 'condition', 'A2'], ['addition', 'bill, sum', 'A2'], ['réaction', 'reaction', 'A2'], ['décision', 'decision', 'A2'],
    ['version', 'version', 'A2'], ['conversation', 'conversation', 'A2'], ['expression', 'expression', 'A2'], ['discussion', 'discussion', 'A2'],
    ['impression', 'impression', 'A2'], ['passion', 'passion', 'A2'], ['mission', 'mission', 'A2'], ['occasion', 'chance, bargain', 'A2'],
    ['profession', 'profession', 'A2'], ['information', 'piece of information', 'A2'], ['éducation', 'education', 'A2'], ['invitation', 'invitation', 'A2'],
    ['connexion', 'connection', 'B1'], ['réflexion', 'reflection', 'B1'], ['vision', 'vision', 'B1'], ['révision', 'revision', 'B1'], ['fonction', 'function', 'B1'],
  ]),
  ...m([['bastion', 'bastion', 'B1']]),
];

const TE = [
  ...f([
    ['santé', 'health', 'A1'], ['université', 'university', 'A1'], ['liberté', 'freedom', 'A2'], ['beauté', 'beauty', 'A2'], ['qualité', 'quality', 'A2'],
    ['société', 'society, company', 'A2'], ['vérité', 'truth', 'A2'], ['sécurité', 'safety', 'A2'], ['réalité', 'reality', 'A2'],
    ['difficulté', 'difficulty', 'A2'], ['nationalité', 'nationality', 'A2'], ['quantité', 'quantity', 'A2'], ['activité', 'activity', 'A2'],
    ['majorité', 'majority', 'A2'], ['cité', 'housing estate, city', 'B1'], ['personnalité', 'personality', 'B1'], ['fierté', 'pride', 'B1'],
    ['bonté', 'kindness', 'B1'], ['clarté', 'clarity', 'B1'], ['identité', 'identity', 'B1'], ['propriété', 'property', 'B1'], ['curiosité', 'curiosity', 'B1'],
  ]),
  ...m([['côté', 'side', 'A1'], ['invité', 'guest', 'A2'], ['comté', 'county', 'B1'], ['pâté', 'pâté', 'B1'], ['traité', 'treaty', 'B1'], ['député', 'member of parliament', 'B1'], ['comité', 'committee', 'B1']]),
];

const TIE = f([['amitié', 'friendship', 'A2'], ['moitié', 'half', 'A2'], ['pitié', 'pity', 'B1']]);

const EE = [
  ...f([
    ['journée', 'day', 'A1'], ['soirée', 'evening, party', 'A1'], ['année', 'year', 'A1'], ['idée', 'idea', 'A1'], ['entrée', 'entrance, starter', 'A2'],
    ['pensée', 'thought', 'A2'], ['durée', 'length of time', 'A2'], ['armée', 'army', 'A2'], ['allée', 'path, lane', 'A2'], ['cheminée', 'fireplace, chimney', 'A2'],
    ['araignée', 'spider', 'A2'], ['poupée', 'doll', 'A2'], ['purée', 'mash', 'A2'], ['randonnée', 'hike', 'A2'], ['dictée', 'dictation', 'A2'],
    ['fée', 'fairy', 'B1'], ['marée', 'tide', 'B1'], ['montée', 'climb', 'B1'], ['bouchée', 'mouthful', 'B1'],
  ]),
  ...m([['lycée', 'sixth-form school', 'A1'], ['musée', 'museum', 'A1'], ['trophée', 'trophy', 'A2'], ['mausolée', 'mausoleum', 'B1']]),
];

const IE = [
  ...f([
    ['vie', 'life', 'A1'], ['boulangerie', 'bakery', 'A1'], ['pharmacie', 'chemist', 'A1'], ['géographie', 'geography', 'A1'], ['boucherie', 'butcher’s', 'A1'],
    ['librairie', 'bookshop', 'A1'], ['sortie', 'exit, outing', 'A1'], ['envie', 'wish, urge', 'A1'], ['pluie', 'rain', 'A1'], ['pâtisserie', 'cake shop', 'A1'],
    ['maladie', 'illness', 'A2'], ['poésie', 'poetry', 'A2'], ['énergie', 'energy', 'A2'], ['partie', 'part', 'A2'], ['série', 'series', 'A2'], ['copie', 'copy', 'A2'],
    ['bougie', 'candle', 'A2'], ['théorie', 'theory', 'A2'], ['économie', 'economy', 'A2'], ['joie', 'joy', 'A2'], ['voie', 'way, track', 'A2'],
    ['folie', 'madness', 'B1'], ['mélodie', 'melody', 'B1'], ['jalousie', 'jealousy', 'B1'], ['prairie', 'meadow', 'B1'], ['patrie', 'homeland', 'B1'],
    ['symphonie', 'symphony', 'B1'], ['stratégie', 'strategy', 'B1'], ['scie', 'saw', 'B1'], ['soie', 'silk', 'B1'],
  ]),
  ...m([['parapluie', 'umbrella', 'A1'], ['incendie', 'fire', 'A2'], ['foie', 'liver', 'A2'], ['génie', 'genius', 'B1'], ['sosie', 'lookalike', 'B1']]),
];

const URE = [
  ...f([
    ['voiture', 'car', 'A1'], ['nature', 'nature', 'A1'], ['confiture', 'jam', 'A1'], ['chaussure', 'shoe', 'A1'], ['nourriture', 'food', 'A1'],
    ['lecture', 'reading', 'A2'], ['ceinture', 'belt', 'A2'], ['culture', 'culture', 'A2'], ['peinture', 'paint, painting', 'A2'], ['couverture', 'blanket, cover', 'A2'],
    ['température', 'temperature', 'A2'], ['aventure', 'adventure', 'A2'], ['mesure', 'measure', 'A2'], ['écriture', 'writing', 'A2'], ['ouverture', 'opening', 'A2'],
    ['signature', 'signature', 'A2'], ['pointure', 'shoe size', 'A2'], ['facture', 'bill', 'A2'], ['figure', 'face, figure', 'A2'], ['serrure', 'lock', 'A2'],
    ['brochure', 'brochure', 'A2'], ['fourrure', 'fur', 'B1'], ['structure', 'structure', 'B1'], ['couture', 'sewing', 'B1'], ['capture', 'capture', 'B1'], ['torture', 'torture', 'B1'],
  ]),
  ...m([['murmure', 'murmur', 'B1'], ['augure', 'omen', 'B1']]),
];

const ETTE = [
  ...f([
    ['fourchette', 'fork', 'A1'], ['assiette', 'plate', 'A1'], ['casquette', 'cap', 'A1'], ['baguette', 'baguette', 'A1'], ['chaussette', 'sock', 'A1'],
    ['omelette', 'omelette', 'A1'], ['recette', 'recipe', 'A1'], ['serviette', 'towel, napkin', 'A1'], ['cigarette', 'cigarette', 'A2'], ['raquette', 'racket', 'A2'],
    ['bicyclette', 'bicycle', 'A2'], ['poussette', 'pushchair', 'A2'], ['tablette', 'tablet, bar', 'A2'], ['fillette', 'little girl', 'A2'], ['trompette', 'trumpet', 'A2'],
    ['galette', 'pancake, flat cake', 'A2'], ['camionnette', 'van', 'A2'], ['silhouette', 'outline, figure', 'B1'], ['dette', 'debt', 'B1'], ['clochette', 'little bell', 'B1'],
    ['salopette', 'dungarees', 'B1'], ['brochette', 'skewer', 'B1'], ['disquette', 'floppy disk', 'B1'],
  ]),
  ...m([['squelette', 'skeleton', 'B1']]),
];

const ANCE = [
  ...f([
    ['chance', 'luck', 'A1'], ['distance', 'distance', 'A1'], ['science', 'science', 'A1'], ['balance', 'scales', 'A2'], ['enfance', 'childhood', 'A2'],
    ['ambulance', 'ambulance', 'A2'], ['patience', 'patience', 'A2'], ['absence', 'absence', 'A2'], ['différence', 'difference', 'A2'], ['présence', 'presence', 'A2'],
    ['conférence', 'lecture, conference', 'A2'], ['expérience', 'experience', 'A2'], ['violence', 'violence', 'A2'], ['confiance', 'trust', 'A2'],
    ['naissance', 'birth', 'A2'], ['connaissance', 'knowledge, acquaintance', 'A2'], ['importance', 'importance', 'A2'], ['tendance', 'trend', 'A2'],
    ['agence', 'agency', 'A2'], ['urgence', 'emergency', 'A2'], ['essence', 'petrol', 'A2'], ['référence', 'reference', 'B1'], ['fréquence', 'frequency', 'B1'],
    ['résidence', 'residence', 'B1'], ['puissance', 'power', 'B1'], ['croyance', 'belief', 'B1'], ['prudence', 'caution', 'B1'], ['conscience', 'conscience', 'B1'],
  ]),
  ...m([['silence', 'silence', 'A1']]),
];

const INE = [
  ...f([
    ['cuisine', 'kitchen, cooking', 'A1'], ['machine', 'machine', 'A1'], ['piscine', 'swimming pool', 'A1'], ['cousine', 'female cousin', 'A1'], ['voisine', 'female neighbour', 'A1'],
    ['cantine', 'canteen', 'A1'], ['farine', 'flour', 'A1'], ['routine', 'routine', 'A2'], ['médecine', 'medicine', 'A2'], ['usine', 'factory', 'A2'], ['racine', 'root', 'A2'],
    ['vitamine', 'vitamin', 'A2'], ['mine', 'look, mine', 'A2'], ['discipline', 'discipline', 'A2'], ['tartine', 'slice of bread and butter', 'A2'], ['origine', 'origin', 'A2'],
    ['colline', 'hill', 'A2'], ['marine', 'navy', 'B1'], ['ruine', 'ruin', 'B1'], ['poitrine', 'chest', 'B1'], ['bobine', 'reel', 'B1'], ['bottine', 'ankle boot', 'B1'], ['doctrine', 'doctrine', 'B1'],
  ]),
  ...m([['magazine', 'magazine', 'A1'], ['trampoline', 'trampoline', 'B1']]),
];

const UDE = [
  ...f([['étude', 'study', 'A1'], ['habitude', 'habit', 'A2'], ['attitude', 'attitude', 'A2'], ['solitude', 'loneliness', 'B1'], ['certitude', 'certainty', 'B1'], ['gratitude', 'gratitude', 'B1'], ['altitude', 'altitude', 'B1'], ['multitude', 'crowd, multitude', 'B1']]),
  ...m([['prélude', 'prelude', 'B1'], ['interlude', 'interlude', 'B1']]),
];

const ADE = [
  ...f([
    ['salade', 'salad', 'A1'], ['promenade', 'walk', 'A1'], ['limonade', 'lemonade', 'A1'], ['façade', 'front of a building', 'A2'], ['balade', 'stroll', 'A2'],
    ['parade', 'parade', 'A2'], ['cascade', 'waterfall', 'A2'], ['orangeade', 'orange squash', 'A2'], ['grenade', 'grenade', 'B1'], ['barricade', 'barricade', 'B1'],
    ['brigade', 'brigade', 'B1'], ['croisade', 'crusade', 'B1'], ['marmelade', 'stewed fruit', 'B1'], ['baignade', 'swim', 'B1'], ['arcade', 'arch', 'B1'],
  ]),
  ...m([['stade', 'stadium', 'A1'], ['grade', 'rank', 'B1'], ['jade', 'jade', 'B1']]),
];

const ESSE = f([
  ['vitesse', 'speed', 'A1'], ['maîtresse', 'teacher, mistress', 'A1'], ['princesse', 'princess', 'A1'], ['adresse', 'address', 'A1'],
  ['tristesse', 'sadness', 'A2'], ['richesse', 'wealth', 'A2'], ['politesse', 'politeness', 'A2'], ['jeunesse', 'youth', 'A2'], ['paresse', 'laziness', 'A2'],
  ['promesse', 'promise', 'A2'], ['messe', 'mass', 'A2'], ['presse', 'press', 'A2'], ['tendresse', 'tenderness', 'B1'], ['sagesse', 'wisdom', 'B1'],
  ['faiblesse', 'weakness', 'B1'], ['déesse', 'goddess', 'B1'], ['détresse', 'distress', 'B1'], ['caresse', 'caress', 'B1'], ['vieillesse', 'old age', 'B1'],
]);

const ELLE = [
  ...f([
    ['poubelle', 'bin', 'A1'], ['vaisselle', 'dishes', 'A1'], ['échelle', 'ladder, scale', 'A2'], ['ficelle', 'string', 'A2'], ['nouvelle', 'piece of news, short story', 'A2'],
    ['ruelle', 'alley', 'A2'], ['selle', 'saddle', 'A2'], ['pelle', 'spade', 'A2'], ['chapelle', 'chapel', 'A2'], ['voyelle', 'vowel', 'A2'],
    ['chandelle', 'candle', 'B1'], ['querelle', 'quarrel', 'B1'], ['citadelle', 'citadel', 'B1'], ['bretelle', 'strap', 'B1'], ['gazelle', 'gazelle', 'B1'],
    ['hirondelle', 'swallow', 'B1'], ['sauterelle', 'grasshopper', 'B1'], ['dentelle', 'lace', 'B1'], ['cervelle', 'brain', 'B1'], ['jumelle', 'twin sister', 'B1'], ['étincelle', 'spark', 'B1'],
  ]),
  ...m([['violoncelle', 'cello', 'B1']]),
];

const AISON = f([
  ['maison', 'house', 'A1'], ['saison', 'season', 'A1'], ['raison', 'reason', 'A1'], ['comparaison', 'comparison', 'A2'], ['conjugaison', 'conjugation', 'A2'],
  ['livraison', 'delivery', 'A2'], ['liaison', 'link', 'B1'], ['terminaison', 'ending', 'B1'], ['floraison', 'blossoming', 'B1'],
]);

const IERE = [
  ...f([
    ['lumière', 'light', 'A1'], ['rivière', 'river', 'A1'], ['bière', 'beer', 'A1'], ['manière', 'way', 'A1'], ['matière', 'subject, material', 'A1'],
    ['frontière', 'border', 'A2'], ['cuisinière', 'cooker, female cook', 'A2'], ['prière', 'prayer', 'A2'], ['poussière', 'dust', 'A2'], ['fermière', 'female farmer', 'A2'],
    ['carrière', 'career', 'A2'], ['ouvrière', 'female worker', 'A2'], ['barrière', 'barrier, fence', 'A2'], ['fourmilière', 'anthill', 'B1'], ['lisière', 'edge of a wood', 'B1'],
  ]),
  ...m([['cimetière', 'cemetery', 'A2']]),
];

const ISE = f([
  ['valise', 'suitcase', 'A1'], ['chemise', 'shirt', 'A1'], ['cerise', 'cherry', 'A1'], ['surprise', 'surprise', 'A1'], ['église', 'church', 'A1'], ['chaise', 'chair', 'A1'],
  ['crise', 'crisis', 'A2'], ['bêtise', 'silly thing', 'A2'], ['prise', 'plug, capture', 'A2'], ['brise', 'breeze', 'A2'], ['bise', 'kiss on the cheek', 'A2'],
  ['entreprise', 'company', 'A2'], ['marchandise', 'goods', 'B1'], ['franchise', 'frankness', 'B1'], ['remise', 'discount', 'B1'], ['banquise', 'ice floe', 'B1'], ['devise', 'motto', 'B1'],
]);

const ILLE = [
  ...f([
    ['famille', 'family', 'A1'], ['fille', 'girl, daughter', 'A1'], ['feuille', 'leaf, sheet', 'A1'], ['bouteille', 'bottle', 'A1'], ['oreille', 'ear', 'A1'], ['ville', 'town', 'A1'],
    ['abeille', 'bee', 'A2'], ['bataille', 'battle', 'A2'], ['médaille', 'medal', 'A2'], ['paille', 'straw', 'A2'], ['cheville', 'ankle', 'A2'], ['coquille', 'shell', 'A2'],
    ['grille', 'grille, grid', 'A2'], ['aiguille', 'needle', 'A2'], ['nouille', 'noodle', 'A2'], ['grenouille', 'frog', 'A2'], ['citrouille', 'pumpkin', 'A2'], ['bille', 'marble', 'B1'],
  ]),
  ...m([['gorille', 'gorilla', 'A2'], ['mille', 'mile', 'B1'], ['vaudeville', 'light comedy', 'B1']]),
];

// ── rules of thumb and mixed endings ─────────────────────────────────────────

const ERE = [
  ...f([['mère', 'mother', 'A1'], ['colère', 'anger', 'A2'], ['galère', 'hassle', 'B1'], ['misère', 'poverty', 'B1'], ['panthère', 'panther', 'B1'], ['sphère', 'sphere', 'B1'], ['atmosphère', 'atmosphere', 'B1'], ['bergère', 'shepherdess', 'B1'], ['fougère', 'fern', 'B1']]),
  ...m([['père', 'father', 'A1'], ['frère', 'brother', 'A1'], ['mystère', 'mystery', 'A2'], ['caractère', 'character', 'A2'], ['cratère', 'crater', 'B1'], ['hémisphère', 'hemisphere', 'B1']]),
];

const IQUE = [
  ...f([
    ['musique', 'music', 'A1'], ['boutique', 'shop', 'A1'], ['politique', 'politics, policy', 'A2'], ['république', 'republic', 'A2'], ['technique', 'technique', 'A2'],
    ['clinique', 'clinic', 'A2'], ['panique', 'panic', 'A2'], ['brique', 'brick', 'A2'], ['fabrique', 'factory', 'B1'], ['pratique', 'practice', 'B1'],
    ['réplique', 'reply, line', 'B1'], ['chronique', 'column, chronicle', 'B1'], ['statistique', 'statistic', 'B1'], ['mécanique', 'mechanics', 'B1'],
  ]),
  ...m([['pique-nique', 'picnic', 'A1'], ['moustique', 'mosquito', 'A2'], ['graphique', 'graph', 'A2'], ['plastique', 'plastic', 'A2'], ['tropique', 'tropic', 'B1']]),
];

const mixed = (gender: Gender, rows: readonly Row[], why: string) => make(gender, rows, { why });

const EUR = [
  ...mixed('m', [['ordinateur', 'computer', 'A1'], ['moteur', 'engine', 'A2'], ['aspirateur', 'vacuum cleaner', 'A2'], ['ascenseur', 'lift', 'A2'], ['radiateur', 'radiator', 'B1']], 'a machine'),
  ...mixed('m', [['acteur', 'actor', 'A2'], ['directeur', 'head, director', 'A2'], ['vendeur', 'seller', 'A2'], ['voyageur', 'traveller', 'A2'], ['chanteur', 'singer', 'A2'], ['joueur', 'player', 'A2'], ['docteur', 'doctor', 'A2']], 'a man who does something'),
  one('m', 'bonheur', 'happiness', 'A2', { why: 'a feeling, but one of the masculine ones' }),
  one('m', 'malheur', 'misfortune', 'A2', { why: 'a feeling, but one of the masculine ones' }),
  one('m', 'honneur', 'honour', 'A2', { why: 'a feeling, but one of the masculine ones' }),
  ...mixed('f', [['peur', 'fear', 'A1'], ['douleur', 'pain', 'A2'], ['erreur', 'mistake', 'A2'], ['sueur', 'sweat', 'B1'], ['lueur', 'glimmer', 'B1']], 'a feeling or a thing that happens'),
  ...mixed('f', [['couleur', 'colour', 'A1'], ['chaleur', 'heat', 'A1'], ['odeur', 'smell', 'A2'], ['valeur', 'value', 'A2'], ['saveur', 'flavour', 'B1']], 'a quality'),
  ...mixed('f', [['longueur', 'length', 'A2'], ['largeur', 'width', 'A2'], ['hauteur', 'height', 'A2'], ['profondeur', 'depth', 'B1']], 'a size'),
  one('f', 'fleur', 'flower', 'A1', { why: 'a thing in nature' }),
  one('f', 'heure', 'hour', 'A1', { why: 'a unit of time' }),
];

const OIRE = [
  ...mixed('f', [['histoire', 'story, history', 'A1'], ['victoire', 'victory', 'A2'], ['gloire', 'glory', 'B1']], 'an idea'),
  ...mixed('f', [['armoire', 'wardrobe', 'A1'], ['baignoire', 'bath', 'A2'], ['poire', 'pear', 'A1'], ['passoire', 'sieve', 'B1'], ['bouilloire', 'kettle', 'A2'], ['balançoire', 'swing', 'B1'], ['patinoire', 'ice rink', 'A2'], ['mâchoire', 'jaw', 'B1']], 'an everyday object'),
  ...mixed('m', [['laboratoire', 'laboratory', 'A2'], ['observatoire', 'observatory', 'B1'], ['conservatoire', 'music school', 'B1'], ['auditoire', 'audience', 'B1']], 'a place, and a -atoire word'),
  ...mixed('m', [['territoire', 'territory', 'B1'], ['répertoire', 'repertoire', 'B1'], ['pourboire', 'tip', 'A2'], ['accessoire', 'accessory', 'B1']], 'one of the masculine -oire words'),
];

const ION = [
  ...mixed('m', [['avion', 'plane', 'A1'], ['camion', 'lorry', 'A1']], 'a vehicle'),
  ...mixed('m', [['lion', 'lion', 'A1'], ['scorpion', 'scorpion', 'B1']], 'an animal'),
  ...mixed('m', [['champion', 'champion', 'A2'], ['espion', 'spy', 'A2']], 'a person'),
  one('m', 'million', 'million', 'A2', { why: 'a number' }),
  one('m', 'pion', 'pawn', 'B1', { why: 'a piece in a game' }),
  ...mixed('f', [['région', 'region', 'A2'], ['réunion', 'meeting', 'A2'], ['union', 'union', 'B1'], ['légion', 'legion', 'B1']], 'a group or a place'),
  ...mixed('f', [['opinion', 'opinion', 'A2'], ['religion', 'religion', 'A2']], 'an idea'),
];

// ── meaning rules ────────────────────────────────────────────────────────────

const rule = (id: string, gender: Gender, rows: readonly Row[]) => make(gender, rows, { rule: id });

const CALENDAR = rule('calendar', 'm', [
  ['lundi', 'Monday', 'A1'], ['mardi', 'Tuesday', 'A1'], ['jeudi', 'Thursday', 'A1'], ['dimanche', 'Sunday', 'A1'],
  ['janvier', 'January', 'A1'], ['mars', 'March', 'A1'], ['juin', 'June', 'A1'], ['juillet', 'July', 'A1'], ['août', 'August', 'A1'], ['décembre', 'December', 'A1'],
  ['printemps', 'spring', 'A1'], ['été', 'summer', 'A1'], ['automne', 'autumn', 'A1'], ['hiver', 'winter', 'A1'],
]);

const LANGUAGES = rule('languages', 'm', [
  ['français', 'French', 'A1'], ['anglais', 'English', 'A1'], ['espagnol', 'Spanish', 'A1'], ['allemand', 'German', 'A1'], ['italien', 'Italian', 'A1'],
  ['chinois', 'Chinese', 'A1'], ['japonais', 'Japanese', 'A1'], ['arabe', 'Arabic', 'A2'], ['russe', 'Russian', 'A2'], ['portugais', 'Portuguese', 'A2'],
]);

const COLOURS = rule('colours', 'm', [
  ['rouge', 'red', 'A1'], ['bleu', 'blue', 'A1'], ['vert', 'green', 'A1'], ['jaune', 'yellow', 'A1'], ['noir', 'black', 'A1'], ['blanc', 'white', 'A1'],
  ['gris', 'grey', 'A1'], ['violet', 'purple', 'A1'], ['marron', 'brown', 'A1'],
]);

const TREES = rule('trees', 'm', [
  ['sapin', 'fir tree', 'A1'], ['chêne', 'oak', 'A2'], ['pin', 'pine', 'A2'], ['palmier', 'palm tree', 'A2'], ['pommier', 'apple tree', 'A2'], ['cerisier', 'cherry tree', 'A2'],
  ['olivier', 'olive tree', 'A2'], ['érable', 'maple', 'B1'], ['saule', 'willow', 'B1'], ['hêtre', 'beech', 'B1'], ['bouleau', 'birch', 'B1'],
]);

const COMPASS = rule('compass', 'm', [['nord', 'north', 'A2'], ['sud', 'south', 'A2'], ['est', 'east', 'A2'], ['ouest', 'west', 'A2']]);

const METALS = rule('metals', 'm', [['or', 'gold', 'A2'], ['argent', 'silver, money', 'A2'], ['fer', 'iron', 'A2'], ['cuivre', 'copper', 'A2'], ['plomb', 'lead', 'B1'], ['acier', 'steel', 'B1'], ['étain', 'tin', 'B1']]);

const country = (gender: Gender, ruleId: string, rows: ReadonlyArray<readonly [string, string, GenderLevel, string]>, extra: Extra = {}) =>
  rows.map(([fr, en, level, say]) => ({ id: slug(fr), fr, en, gender, level, rule: ruleId, say, ...extra }));

const COUNTRIES = [
  ...country('f', 'country-e', [
    ['France', 'France', 'A1', 'en France'], ['Italie', 'Italy', 'A1', 'en Italie'], ['Espagne', 'Spain', 'A1', 'en Espagne'], ['Allemagne', 'Germany', 'A1', 'en Allemagne'],
    ['Angleterre', 'England', 'A1', 'en Angleterre'], ['Belgique', 'Belgium', 'A1', 'en Belgique'], ['Suisse', 'Switzerland', 'A1', 'en Suisse'], ['Chine', 'China', 'A1', 'en Chine'],
    ['Inde', 'India', 'A2', 'en Inde'], ['Russie', 'Russia', 'A2', 'en Russie'], ['Pologne', 'Poland', 'A2', 'en Pologne'], ['Grèce', 'Greece', 'A2', 'en Grèce'],
    ['Turquie', 'Turkey', 'A2', 'en Turquie'], ['Irlande', 'Ireland', 'A2', 'en Irlande'],
  ]),
  ...country('m', 'country-e', [
    ['Mexique', 'Mexico', 'A2', 'au Mexique'], ['Cambodge', 'Cambodia', 'B1', 'au Cambodge'], ['Mozambique', 'Mozambique', 'B1', 'au Mozambique'],
  ], { why: 'ends in -e but is masculine' }),
  ...country('m', 'country-other', [
    ['Canada', 'Canada', 'A1', 'au Canada'], ['Japon', 'Japan', 'A1', 'au Japon'], ['Portugal', 'Portugal', 'A1', 'au Portugal'], ['Brésil', 'Brazil', 'A1', 'au Brésil'],
    ['Maroc', 'Morocco', 'A1', 'au Maroc'], ['Danemark', 'Denmark', 'A2', 'au Danemark'], ['Sénégal', 'Senegal', 'A2', 'au Sénégal'], ['Luxembourg', 'Luxembourg', 'A2', 'au Luxembourg'],
    ['Pérou', 'Peru', 'B1', 'au Pérou'], ['Liban', 'Lebanon', 'B1', 'au Liban'], ['Vietnam', 'Vietnam', 'B1', 'au Vietnam'], ['Chili', 'Chile', 'B1', 'au Chili'],
  ]),
];

// ── words the endings say nothing about ──────────────────────────────────────

const NONE = [
  ...make('m', [
    ['lit', 'bed', 'A1'], ['mur', 'wall', 'A1'], ['sac', 'bag', 'A1'], ['stylo', 'pen', 'A1'], ['chat', 'cat', 'A1'], ['chien', 'dog', 'A1'], ['pays', 'country', 'A1'],
    ['jour', 'day', 'A1'], ['soleil', 'sun', 'A1'], ['cœur', 'heart', 'A1'], ['bras', 'arm', 'A1'], ['pied', 'foot', 'A1'], ['travail', 'work', 'A1'], ['mois', 'month', 'A1'],
    ['temps', 'time, weather', 'A1'], ['oncle', 'uncle', 'A1'], ['sucre', 'sugar', 'A1'], ['lait', 'milk', 'A1'], ['beurre', 'butter', 'A1'], ['œuf', 'egg', 'A1'], ['arbre', 'tree', 'A1'],
    ['fleuve', 'river', 'A2'], ['ciel', 'sky', 'A2'], ['riz', 'rice', 'A1'], ['sel', 'salt', 'A1'], ['homme', 'man', 'A1'], ['livre', 'book', 'A1'],
  ], { rule: 'none' }),
  ...make('f', [
    ['table', 'table', 'A1'], ['fenêtre', 'window', 'A1'], ['porte', 'door', 'A1'], ['nuit', 'night', 'A1'], ['mer', 'sea', 'A1'], ['sœur', 'sister', 'A1'], ['dent', 'tooth', 'A1'],
    ['tête', 'head', 'A1'], ['jambe', 'leg', 'A1'], ['rue', 'street', 'A1'], ['fois', 'time (occasion)', 'A1'], ['voix', 'voice', 'A2'], ['noix', 'nut, walnut', 'A2'],
    ['paix', 'peace', 'A2'], ['femme', 'woman, wife', 'A1'], ['tante', 'aunt', 'A1'], ['soupe', 'soup', 'A1'], ['montagne', 'mountain', 'A1'], ['clé', 'key', 'A2'],
    ['tortue', 'tortoise', 'A2'], ['souris', 'mouse', 'A2'],
  ], { rule: 'none' }),
];

export const NOUNS: readonly Noun[] = [
  ...AGE, ...MENT, ...EAU, ...IER, ...OIR, ...AL, ...ISME, ...AIN, ...IN, ...ING, ...OU, ...EME, ...ET, ...ARD, ...OT, ...ON, ...PHONE, ...EGE, ...AIRE,
  ...TION, ...TE, ...TIE, ...EE, ...IE, ...URE, ...ETTE, ...ANCE, ...INE, ...UDE, ...ADE, ...ESSE, ...ELLE, ...AISON, ...IERE, ...ISE, ...ILLE,
  ...ERE, ...IQUE, ...EUR, ...OIRE, ...ION,
  ...CALENDAR, ...LANGUAGES, ...COLOURS, ...TREES, ...COMPASS, ...METALS, ...COUNTRIES,
  ...NONE,
];
