import type { FrenchGender, GenderGuessResult } from './types';

export const GENDER_PRESETS: readonly string[] = [
  'maison',
  'problème',
  'université',
  'fromage',
  'plage',
  'télévision',
  'musée',
  'ordinateur',
  'fleur',
  'nuit',
  'gouvernement',
  'photo',
] as const;

interface KnownNounEntry {
  gender: FrenchGender;
  ruleTitle: string;
  explanation: string;
  isException?: boolean;
}

const KNOWN_NOUNS: Record<string, KnownNounEntry> = {
  // -ème / -ôme / -amme / -ume (Greek origin masculine nouns ending in -e)
  problème: {
    gender: 'masculin',
    ruleTitle: 'Greek-origin -ème noun (exception)',
    explanation: 'Nouns ending in -ème (from Greek) are almost always masculin despite ending in -e.',
    isException: true,
  },
  système: {
    gender: 'masculin',
    ruleTitle: 'Greek-origin -ème noun (exception)',
    explanation: 'Nouns ending in -ème (from Greek) are masculin despite ending in -e.',
    isException: true,
  },
  poème: {
    gender: 'masculin',
    ruleTitle: 'Greek-origin -ème noun (exception)',
    explanation: 'Nouns ending in -ème are masculin despite ending in -e.',
    isException: true,
  },
  thème: {
    gender: 'masculin',
    ruleTitle: 'Greek-origin -ème noun (exception)',
    explanation: 'Nouns ending in -ème are masculin despite ending in -e.',
    isException: true,
  },
  programme: {
    gender: 'masculin',
    ruleTitle: 'Greek-origin -amme noun (exception)',
    explanation: 'Nouns ending in -gramme / -amme are masculin.',
    isException: true,
  },
  // -ée masculine exceptions
  musée: {
    gender: 'masculin',
    ruleTitle: 'Exception to -ée (masculin)',
    explanation: 'Most -ée nouns are féminin, but musée, lycée, trophée, and apogée are masculin.',
    isException: true,
  },
  lycée: {
    gender: 'masculin',
    ruleTitle: 'Exception to -ée (masculin)',
    explanation: 'Most -ée nouns are féminin, but lycée, musée, trophée, and apogée are masculin.',
    isException: true,
  },
  trophée: {
    gender: 'masculin',
    ruleTitle: 'Exception to -ée (masculin)',
    explanation: 'Most -ée nouns are féminin, but trophée, musée, and lycée are masculin.',
    isException: true,
  },
  // -age feminine exceptions
  plage: {
    gender: 'féminin',
    ruleTitle: 'Exception to -age (féminin)',
    explanation: 'Almost all -age nouns are masculin, but plage, page, image, cage, rage, and nage are féminin.',
    isException: true,
  },
  page: {
    gender: 'féminin',
    ruleTitle: 'Exception to -age (féminin)',
    explanation: 'Almost all -age nouns are masculin, but page, plage, image, cage, rage, and nage are féminin.',
    isException: true,
  },
  image: {
    gender: 'féminin',
    ruleTitle: 'Exception to -age (féminin)',
    explanation: 'Almost all -age nouns are masculin, but image, page, plage, cage, rage, and nage are féminin.',
    isException: true,
  },
  cage: {
    gender: 'féminin',
    ruleTitle: 'Exception to -age (féminin)',
    explanation: 'Almost all -age nouns are masculin, but cage, page, plage, image, rage, and nage are féminin.',
    isException: true,
  },
  rage: {
    gender: 'féminin',
    ruleTitle: 'Exception to -age (féminin)',
    explanation: 'Almost all -age nouns are masculin, but rage, page, plage, image, cage, and nage are féminin.',
    isException: true,
  },
  nage: {
    gender: 'féminin',
    ruleTitle: 'Exception to -age (féminin)',
    explanation: 'Almost all -age nouns are masculin, but nage, page, plage, image, cage, and rage are féminin.',
    isException: true,
  },
  // -eau feminine exceptions
  eau: {
    gender: 'féminin',
    ruleTitle: 'Exception to -eau (féminin)',
    explanation: 'Nearly all -eau nouns are masculin (château, bateau), but eau and peau are féminin.',
    isException: true,
  },
  peau: {
    gender: 'féminin',
    ruleTitle: 'Exception to -eau (féminin)',
    explanation: 'Nearly all -eau nouns are masculin, but peau and eau are féminin.',
    isException: true,
  },
  // -té / -tié masculine exceptions
  été: {
    gender: 'masculin',
    ruleTitle: 'Exception to -té (masculin)',
    explanation: 'Most -té nouns are féminin, but été, côté, comité, pâté, and traité are masculin.',
    isException: true,
  },
  côté: {
    gender: 'masculin',
    ruleTitle: 'Exception to -té (masculin)',
    explanation: 'Most -té nouns are féminin, but côté, été, comité, pâté, and traité are masculin.',
    isException: true,
  },
  comité: {
    gender: 'masculin',
    ruleTitle: 'Exception to -té (masculin)',
    explanation: 'Most -té nouns are féminin, but comité, été, and côté are masculin.',
    isException: true,
  },
  // -o feminine (clipped words)
  photo: {
    gender: 'féminin',
    ruleTitle: 'Clipped feminine noun (-o)',
    explanation: 'Photo (from photographie) keeps its original féminin gender even though it ends in -o.',
    isException: true,
  },
  moto: {
    gender: 'féminin',
    ruleTitle: 'Clipped feminine noun (-o)',
    explanation: 'Moto (from motocyclette) is féminin.',
    isException: true,
  },
  radio: {
    gender: 'féminin',
    ruleTitle: 'Clipped feminine noun (-o)',
    explanation: 'Radio (from radiophonie) is féminin.',
    isException: true,
  },
  vidéo: {
    gender: 'féminin',
    ruleTitle: 'Feminine -o loan/clipped noun',
    explanation: 'Vidéo is féminin in French.',
    isException: true,
  },
  météo: {
    gender: 'féminin',
    ruleTitle: 'Clipped feminine noun (-o)',
    explanation: 'Météo (from météorologie) is féminin.',
    isException: true,
  },
  auto: {
    gender: 'féminin',
    ruleTitle: 'Clipped feminine noun (-o)',
    explanation: 'Auto (from automobile) is féminin.',
    isException: true,
  },
  // -ence / -ance masculine exception
  silence: {
    gender: 'masculin',
    ruleTitle: 'Exception to -ence (masculin)',
    explanation: 'Almost all -ence/-ance nouns are féminin, but silence is a notable masculin exception.',
    isException: true,
  },
  // Common irregular feminine nouns without -e
  nuit: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Nuit is féminin (la nuit) despite ending in -t.',
    isException: true,
  },
  main: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Main is féminin (la main) despite ending in -in.',
    isException: true,
  },
  faim: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Faim is féminin (avoir faim / la faim).',
    isException: true,
  },
  fin: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Fin is féminin (la fin) despite ending in -in.',
    isException: true,
  },
  mer: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Mer is féminin (la mer) despite ending in -r.',
    isException: true,
  },
  fleur: {
    gender: 'féminin',
    ruleTitle: 'Concrete -eur noun (exception, féminin)',
    explanation: 'Most concrete -eur nouns are masculin, but fleur, couleur, and odeur are féminin.',
    isException: true,
  },
  couleur: {
    gender: 'féminin',
    ruleTitle: 'Féminin -eur noun',
    explanation: 'Couleur is féminin (la couleur).',
    isException: true,
  },
  erreur: {
    gender: 'féminin',
    ruleTitle: 'Féminin -eur noun',
    explanation: 'Erreur is féminin (une erreur).',
    isException: true,
  },
  peur: {
    gender: 'féminin',
    ruleTitle: 'Féminin -eur noun',
    explanation: 'Peur is féminin (la peur).',
    isException: true,
  },
  voix: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Voix is féminin (la voix) despite ending in -x.',
    isException: true,
  },
  fois: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Fois is féminin (une fois) despite ending in -s.',
    isException: true,
  },
  maison: {
    gender: 'féminin',
    ruleTitle: 'Féminin -son noun',
    explanation: 'Maison is féminin (la maison), like most -aison / -son nouns.',
    isException: false,
  },
  chanson: {
    gender: 'féminin',
    ruleTitle: 'Féminin -son noun',
    explanation: 'Chanson is féminin (la chanson).',
    isException: false,
  },
  boisson: {
    gender: 'féminin',
    ruleTitle: 'Féminin -sson noun',
    explanation: 'Boisson is féminin (la boisson), unlike poisson (masculin).',
    isException: true,
  },
  leçon: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Leçon is féminin (la leçon).',
    isException: true,
  },
  forêt: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Forêt is féminin (la forêt) despite ending in -t.',
    isException: true,
  },
  dent: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Dent is féminin (la dent) despite ending in -t.',
    isException: true,
  },
  souris: {
    gender: 'féminin',
    ruleTitle: 'Common irregular féminin noun',
    explanation: 'Souris is féminin (la souris) despite ending in -s.',
    isException: true,
  },
  // Common masculine nouns ending in -e
  livre: {
    gender: 'masculin',
    ruleTitle: 'Common masculin noun ending in -e',
    explanation: 'Livre (book) is masculin (le livre). Note: la livre means pound.',
    isException: true,
  },
  monde: {
    gender: 'masculin',
    ruleTitle: 'Common masculin noun ending in -e',
    explanation: 'Monde is masculin (le monde).',
    isException: true,
  },
  groupe: {
    gender: 'masculin',
    ruleTitle: 'Common masculin noun ending in -e',
    explanation: 'Groupe is masculin (le groupe).',
    isException: true,
  },
  beurre: {
    gender: 'masculin',
    ruleTitle: 'Common masculin noun ending in -e',
    explanation: 'Beurre is masculin (le beurre).',
    isException: true,
  },
  verre: {
    gender: 'masculin',
    ruleTitle: 'Common masculin noun ending in -e',
    explanation: 'Verre is masculin (le verre).',
    isException: true,
  },
  frère: {
    gender: 'masculin',
    ruleTitle: 'Masculin family noun',
    explanation: 'Frère is masculin (le frère).',
    isException: false,
  },
  père: {
    gender: 'masculin',
    ruleTitle: 'Masculin family noun',
    explanation: 'Père is masculin (le père).',
    isException: false,
  },
  homme: {
    gender: 'masculin',
    ruleTitle: 'Masculin person noun',
    explanation: 'Homme is masculin (l’homme / un homme).',
    isException: false,
  },
  // Common -e masculine nouns
  café: {
    gender: 'masculin',
    ruleTitle: 'Masculin -é noun',
    explanation: 'Nouns ending in -é (not -té/-tié) are typically masculin (le café, le marché).',
    isException: false,
  },
  hôtel: {
    gender: 'masculin',
    ruleTitle: 'Masculin consonant ending (-l)',
    explanation: 'Nouns ending in -l are typically masculin (l’hôtel / un hôtel).',
    isException: false,
  },
  école: {
    gender: 'féminin',
    ruleTitle: 'Féminin -e noun',
    explanation: 'École is féminin (l’école / une école).',
    isException: false,
  },
};

interface SuffixRule {
  suffix: string;
  gender: FrenchGender;
  confidence: 'high' | 'medium';
  ruleTitle: string;
  explanation: string;
  exceptionNote?: string;
}

// Ordered from longest/most specific to shortest/most general
const SUFFIX_RULES: readonly SuffixRule[] = [
  // Strongly féminin
  {
    suffix: 'ation',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ation',
    explanation: 'Nouns ending in -ation (e.g. conversation, information) are almost 100% féminin.',
  },
  {
    suffix: 'ition',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ition',
    explanation: 'Nouns ending in -ition (e.g. tradition, télévision) are féminin.',
  },
  {
    suffix: 'tion',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -tion',
    explanation: 'Nouns ending in -tion (e.g. solution, question) are almost always féminin.',
    exceptionNote: 'Rare exceptions: le bastion.',
  },
  {
    suffix: 'sion',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -sion',
    explanation: 'Nouns ending in -sion (e.g. décision, télévision) are féminin.',
  },
  {
    suffix: 'xion',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -xion',
    explanation: 'Nouns ending in -xion (e.g. réflexion, connexion) are féminin.',
  },
  {
    suffix: 'aison',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -aison',
    explanation: 'Nouns ending in -aison (e.g. maison, raison, saison) are féminin.',
  },
  {
    suffix: 'ance',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ance',
    explanation: 'Nouns ending in -ance (e.g. vacances, enfance, chance) are féminin.',
  },
  {
    suffix: 'ence',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ence',
    explanation: 'Nouns ending in -ence (e.g. différence, patience) are féminin.',
    exceptionNote: 'Main exception: le silence.',
  },
  {
    suffix: 'esse',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -esse',
    explanation: 'Nouns ending in -esse (e.g. vitesse, richesse, adresse) are féminin.',
  },
  {
    suffix: 'ette',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ette',
    explanation: 'Nouns ending in -ette (e.g. bicyclette, fourchette, baguette) are féminin.',
    exceptionNote: 'Rare exception: le squelette.',
  },
  {
    suffix: 'elle',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -elle',
    explanation: 'Nouns ending in -elle (e.g. poubelle, nouvelle, chapelle) are féminin.',
  },
  {
    suffix: 'ille',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ille',
    explanation: 'Nouns ending in -ille (e.g. famille, fille, ville) are usually féminin.',
    exceptionNote: 'Exceptions: le gorille, le portefeuille.',
  },
  {
    suffix: 'euse',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -euse',
    explanation: 'Nouns ending in -euse (e.g. chanteuse, perceuse) are féminin.',
  },
  {
    suffix: 'trice',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -trice',
    explanation: 'Nouns ending in -trice (e.g. actrice, directrice) are féminin.',
  },
  {
    suffix: 'ière',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ière',
    explanation: 'Nouns ending in -ière (e.g. rivière, lumière, frontière) are féminin.',
    exceptionNote: 'Exception: le cimetière.',
  },
  {
    suffix: 'ure',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ure',
    explanation: 'Nouns ending in -ure (e.g. voiture, nature, culture) are féminin.',
    exceptionNote: 'Rare exceptions: le mur, le murmure.',
  },
  {
    suffix: 'ude',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ude',
    explanation: 'Nouns ending in -ude (e.g. étude, attitude, habitude) are féminin.',
  },
  {
    suffix: 'ade',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ade',
    explanation: 'Nouns ending in -ade (e.g. promenade, salade, limonade) are féminin.',
    exceptionNote: 'Exceptions: le stade, le grade.',
  },
  {
    suffix: 'ise',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ise',
    explanation: 'Nouns ending in -ise (e.g. église, valise, surprise) are féminin.',
  },
  {
    suffix: 'ose',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ose',
    explanation: 'Nouns ending in -ose (e.g. chose, rose, pause) are féminin.',
  },
  {
    suffix: 'té',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -té',
    explanation: 'Abstract nouns ending in -té (e.g. liberté, université, santé) are féminin.',
    exceptionNote: 'Exceptions: l’été, le côté, le comité, le pâté.',
  },
  {
    suffix: 'tié',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -tié',
    explanation: 'Nouns ending in -tié (e.g. amitié, moitié, pitié) are féminin.',
  },
  {
    suffix: 'ée',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ée',
    explanation: 'Nouns ending in -ée (e.g. journée, idée, soirée) are usually féminin.',
    exceptionNote: 'Exceptions: le musée, le lycée, le trophée.',
  },
  {
    suffix: 'ie',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ie',
    explanation: 'Nouns ending in -ie (e.g. boulangerie, vie, pluie, chimie) are usually féminin.',
    exceptionNote: 'Exceptions: le génie, l’incendie, le parapluie.',
  },
  {
    suffix: 'ine',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -ine',
    explanation: 'Nouns ending in -ine (e.g. cuisine, piscine, médecine) are usually féminin.',
  },

  // Strongly masculin
  {
    suffix: 'ment',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ment',
    explanation: 'Nouns ending in -ment (e.g. gouvernement, appartement, moment) are masculin.',
    exceptionNote: 'Main exception: la jument.',
  },
  {
    suffix: 'isme',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -isme',
    explanation: 'Nouns ending in -isme (e.g. tourisme, réalisme) are 100% masculin.',
  },
  {
    suffix: 'phone',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -phone',
    explanation: 'Nouns ending in -phone (e.g. téléphone, microphone) are masculin.',
  },
  {
    suffix: 'scope',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -scope',
    explanation: 'Nouns ending in -scope (e.g. télescope, microscope) are masculin.',
  },
  {
    suffix: 'gramme',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -gramme',
    explanation: 'Nouns ending in -gramme (e.g. programme, kilogramme) are masculin.',
  },
  {
    suffix: 'age',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -age',
    explanation: 'Nouns ending in -age (e.g. fromage, voyage, village, message) are almost always masculin.',
    exceptionNote: '6 common exceptions (féminin): la page, la plage, l’image, la cage, la rage, la nage.',
  },
  {
    suffix: 'eau',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -eau',
    explanation: 'Nouns ending in -eau (e.g. château, bateau, bureau, cadeau) are almost always masculin.',
    exceptionNote: 'Main exceptions (féminin): l’eau, la peau.',
  },
  {
    suffix: 'teur',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -teur',
    explanation: 'Nouns ending in -teur (e.g. ordinateur, acteur, moteur) are masculin.',
  },
  {
    suffix: 'oir',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -oir',
    explanation: 'Nouns ending in -oir (e.g. miroir, couloir, devoir) are masculin.',
  },
  {
    suffix: 'ier',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ier',
    explanation: 'Nouns ending in -ier (e.g. cahier, escalier, métier) are masculin.',
  },
  {
    suffix: 'aire',
    gender: 'masculin',
    confidence: 'medium',
    ruleTitle: 'Ending in -aire',
    explanation: 'Nouns ending in -aire (e.g. dictionnaire, salaire, anniversaire) are usually masculin.',
    exceptionNote: 'Some exceptions: la grammaire, la paire.',
  },
  {
    suffix: 'ème',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ème',
    explanation: 'Greek-origin nouns ending in -ème (e.g. problème, système, poème) are masculin.',
  },
  {
    suffix: 'ôme',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ôme',
    explanation: 'Nouns ending in -ôme (e.g. diplôme, fantôme, symptôme) are masculin.',
  },
  {
    suffix: 'ail',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ail',
    explanation: 'Nouns ending in -ail (e.g. travail, détail) are masculin.',
  },
  {
    suffix: 'eil',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -eil',
    explanation: 'Nouns ending in -eil (e.g. soleil, conseil, réveil) are masculin.',
  },
  {
    suffix: 'euil',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -euil',
    explanation: 'Nouns ending in -euil (e.g. fauteuil, accueil) are masculin.',
  },
  {
    suffix: 'al',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -al',
    explanation: 'Nouns ending in -al (e.g. journal, cheval, hôpital) are masculin.',
  },
  {
    suffix: 'ain',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ain',
    explanation: 'Nouns ending in -ain (e.g. pain, train, bain) are masculin.',
    exceptionNote: 'Main exception: la main.',
  },
  {
    suffix: 'ien',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ien',
    explanation: 'Nouns ending in -ien (e.g. chien, musicien, bien) are masculin.',
  },
  {
    suffix: 'in',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -in',
    explanation: 'Nouns ending in -in (e.g. jardin, matin, vin) are usually masculin.',
    exceptionNote: 'Exceptions: la fin, la main.',
  },
  {
    suffix: 'on',
    gender: 'masculin',
    confidence: 'medium',
    ruleTitle: 'Ending in -on',
    explanation: 'Nouns ending in -on (excluding -tion/-sion/-aison) are usually masculin (e.g. garçon, ballon, poisson).',
    exceptionNote: 'Exceptions: la maison, la chanson, la boisson, la leçon.',
  },
  {
    suffix: 'et',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -et',
    explanation: 'Nouns ending in -et (e.g. billet, projet, objet, secret) are masculin.',
  },
  {
    suffix: 'ot',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -ot',
    explanation: 'Nouns ending in -ot (e.g. mot, restaurant? no, chariot, complot) are masculin.',
  },
  {
    suffix: 'at',
    gender: 'masculin',
    confidence: 'high',
    ruleTitle: 'Ending in -at',
    explanation: 'Nouns ending in -at (e.g. chocolat, résultat, chat) are masculin.',
  },
  {
    suffix: 'é',
    gender: 'masculin',
    confidence: 'medium',
    ruleTitle: 'Ending in -é',
    explanation: 'Nouns ending in -é (other than -té/-tié) are usually masculin (e.g. café, marché, résumé).',
  },
  // General -eur (after -teur)
  {
    suffix: 'eur',
    gender: 'féminin',
    confidence: 'medium',
    ruleTitle: 'Ending in -eur',
    explanation: 'Abstract nouns ending in -eur (e.g. peur, erreur, chaleur) are often féminin, while concrete objects/professions (e.g. professeur, moteur) are masculin.',
  },
  // General double-consonant + e
  {
    suffix: 'nne',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -nne',
    explanation: 'Nouns ending in -nne (e.g. personne, couronne, colonne) are féminin.',
  },
  {
    suffix: 'sse',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -sse',
    explanation: 'Nouns ending in -sse (e.g. classe, tasse, brosse) are féminin.',
  },
  {
    suffix: 'tte',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -tte',
    explanation: 'Nouns ending in -tte (e.g. carotte, chaussette, recette) are féminin.',
  },
  {
    suffix: 'lle',
    gender: 'féminin',
    confidence: 'high',
    ruleTitle: 'Ending in -lle',
    explanation: 'Nouns ending in -lle (e.g. salle, balle, feuille) are usually féminin.',
  },
  // General -e vs consonant fallback
  {
    suffix: 'e',
    gender: 'féminin',
    confidence: 'medium',
    ruleTitle: 'Ending in -e',
    explanation: 'Roughly 70% of French nouns ending in -e (without a masculine suffix like -age or -isme) are féminin.',
    exceptionNote: 'Common exceptions exist (le livre, le monde, le groupe).',
  },
];

const ELISION_START_RE = /^[aeiouyàâäéèêëîïôöùûüÿœæh]/i;

function buildArticles(noun: string, gender: FrenchGender): { definite: string; indefinite: string } {
  const indefinite = gender === 'masculin' ? 'un' : 'une';
  const definite = ELISION_START_RE.test(noun) ? "l'" : gender === 'masculin' ? 'le' : 'la';
  return { definite, indefinite };
}

function formatWithArticle(article: string, noun: string): string {
  return article.endsWith("'") ? `${article}${noun}` : `${article} ${noun}`;
}

export function cleanNounInput(raw: string): string {
  const trimmed = raw.trim().toLowerCase();
  return trimmed.replace(/^(?:le|la|un|une|du|des)\s+|^l['’]/i, '').trim();
}

export function guessGender(rawInput: string): GenderGuessResult {
  const cleanedNoun = cleanNounInput(rawInput);

  if (!cleanedNoun) {
    throw new Error('Please enter a French noun.');
  }

  const known = KNOWN_NOUNS[cleanedNoun];
  if (known) {
    const { definite, indefinite } = buildArticles(cleanedNoun, known.gender);
    return {
      input: rawInput,
      cleanedNoun,
      gender: known.gender,
      definiteArticle: definite,
      indefiniteArticle: indefinite,
      withDefinite: formatWithArticle(definite, cleanedNoun),
      withIndefinite: formatWithArticle(indefinite, cleanedNoun),
      confidence: 'exact',
      ruleTitle: known.ruleTitle,
      explanation: known.explanation,
      isException: Boolean(known.isException),
    };
  }

  for (const rule of SUFFIX_RULES) {
    if (cleanedNoun.endsWith(rule.suffix) && cleanedNoun.length > rule.suffix.length) {
      const { definite, indefinite } = buildArticles(cleanedNoun, rule.gender);
      return {
        input: rawInput,
        cleanedNoun,
        gender: rule.gender,
        definiteArticle: definite,
        indefiniteArticle: indefinite,
        withDefinite: formatWithArticle(definite, cleanedNoun),
        withIndefinite: formatWithArticle(indefinite, cleanedNoun),
        confidence: rule.confidence,
        ruleTitle: rule.ruleTitle,
        explanation: rule.explanation,
        isException: false,
        exceptionNote: rule.exceptionNote,
      };
    }
  }

  // Fallback: nouns not ending in -e are ~80% masculin
  const gender: FrenchGender = 'masculin';
  const { definite, indefinite } = buildArticles(cleanedNoun, gender);
  return {
    input: rawInput,
    cleanedNoun,
    gender,
    definiteArticle: definite,
    indefiniteArticle: indefinite,
    withDefinite: formatWithArticle(definite, cleanedNoun),
    withIndefinite: formatWithArticle(indefinite, cleanedNoun),
    confidence: 'medium',
    ruleTitle: 'Ending in a consonant or non-e vowel',
    explanation: 'French nouns that do not end in -e are masculin around 80% of the time.',
    isException: false,
    exceptionNote: 'Watch out for common feminine exceptions like la nuit, la main, la mer, la fleur.',
  };
}
