import type { Gender, Rule } from './types';

const end = (
  id: string, label: string, endings: string[], gender: Rule['gender'], strength: Rule['strength'], level: Rule['level'], tip: string,
): Rule => ({ id, label, kind: 'ending', endings, gender, strength, level, tip });

const meaning = (id: string, label: string, gender: 'm' | 'f', strength: Rule['strength'], level: Rule['level'], tip: string): Rule => ({
  id, label, kind: 'meaning', endings: [], gender, strength, level, tip,
});

/**
 * The classic noun-ending rules, written for this app. Which noun follows or
 * breaks each rule is *derived* from the bank (`ruleOf`), never stored, and
 * `genderDetective.bank.test.ts` checks the bank against a hand-written list
 * of the exceptions it expects.
 */
export const RULES: readonly Rule[] = [
  // masculine endings
  end('age', '-age', ['age'], 'm', 'good', 'A1', 'Words ending in -age are masculine: un voyage, un fromage, un garage.'),
  end('ment', '-ment', ['ment'], 'm', 'good', 'A1', 'Words ending in -ment are masculine: un moment, un appartement, un vêtement. Exception: la jument.'),
  end('eau', '-eau', ['eau'], 'm', 'good', 'A1', 'Words ending in -eau are masculine: un bateau, un gâteau, un bureau.'),
  end('ier', '-ier', ['ier'], 'm', 'solid', 'A1', 'Words ending in -ier are masculine: un cahier, un papier, un escalier.'),
  end('oir', '-oir', ['oir'], 'm', 'solid', 'A2', 'Words ending in -oir are masculine: un miroir, un couloir, un soir.'),
  end('al', '-al', ['al'], 'm', 'solid', 'A1', 'Words ending in -al are masculine: un animal, un journal, un hôpital.'),
  end('isme', '-isme', ['isme'], 'm', 'solid', 'A2', 'Words ending in -isme are masculine: le tourisme, le cyclisme, le racisme.'),
  end('ain', '-ain', ['ain'], 'm', 'good', 'A1', 'Words ending in -ain are masculine: un pain, un train, un bain. The big exception is la main.'),
  end('in', '-in', ['in'], 'm', 'good', 'A1', 'Words ending in -in are masculine: un jardin, un matin, un magasin. The big exception is la fin.'),
  end('ing', '-ing', ['ing'], 'm', 'solid', 'A2', 'English words in -ing are masculine: un parking, un camping, le shopping.'),
  end('ou', '-ou', ['ou'], 'm', 'solid', 'A2', 'Words ending in -ou are masculine: un trou, un genou, un bijou.'),
  end('eme', '-ème', ['ème'], 'm', 'good', 'A2', 'Words ending in -ème are masculine: un problème, un système, un poème. Exception: la crème.'),
  end('et', '-et', ['et'], 'm', 'solid', 'A1', 'Words ending in -et are masculine: un billet, un jouet, un projet.'),
  end('ard', '-ard', ['ard'], 'm', 'solid', 'A2', 'Words ending in -ard are masculine: un canard, un retard, un brouillard.'),
  end('ot', '-ot', ['ot'], 'm', 'good', 'A1', 'Words ending in -ot are masculine: un mot, un pot, un robot. Exception: la dot.'),
  end('on', '-on', ['on'], 'm', 'good', 'A1', 'Words ending in -on are masculine: un ballon, un pantalon, un citron. Watch the -son and -çon words: la chanson, la leçon, la boisson.'),
  end('phone', '-phone / -scope', ['phone', 'scope'], 'm', 'solid', 'A2', 'Words ending in -phone or -scope are masculine: un téléphone, un microscope.'),
  end('ege', '-ège', ['ège'], 'm', 'solid', 'A2', 'Words ending in -ège are masculine: un collège, un manège, un piège.'),
  end('aire', '-aire', ['aire'], 'm', 'good', 'A1', 'Words ending in -aire are masculine: un dictionnaire, un anniversaire, un salaire. Exceptions: une affaire, la grammaire, une paire.'),
  // feminine endings
  end('tion', '-tion / -sion / -xion', ['tion', 'sion', 'xion'], 'f', 'good', 'A1', 'Words ending in -tion, -sion or -xion are feminine: une question, la télévision, la connexion.'),
  end('te', '-té', ['té'], 'f', 'good', 'A1', 'Words ending in -té are feminine: la santé, la liberté, une qualité. Watch un côté, un invité, un été.'),
  end('tie', '-tié', ['tié'], 'f', 'solid', 'A2', 'Words ending in -tié are feminine: l’amitié, la moitié, la pitié.'),
  end('ee', '-ée', ['ée'], 'f', 'good', 'A1', 'Words ending in -ée are feminine: une journée, une année, une idée. Watch un musée, un lycée.'),
  end('ie', '-ie', ['ie'], 'f', 'good', 'A1', 'Words ending in -ie are feminine: la vie, la pharmacie, la boulangerie. Watch un parapluie, un incendie.'),
  end('ure', '-ure', ['ure'], 'f', 'good', 'A1', 'Words ending in -ure are feminine: la voiture, la nature, la ceinture.'),
  end('ette', '-ette', ['ette'], 'f', 'good', 'A1', 'Words ending in -ette are feminine: une fourchette, une assiette, une baguette.'),
  end('ance', '-ance / -ence', ['ance', 'ence'], 'f', 'good', 'A1', 'Words ending in -ance or -ence are feminine: la chance, la patience, la science. Watch le silence.'),
  end('ine', '-ine', ['ine'], 'f', 'good', 'A1', 'Words ending in -ine are feminine: la cuisine, la machine, la piscine. Watch un magazine.'),
  end('ude', '-ude', ['ude'], 'f', 'good', 'A2', 'Words ending in -ude are feminine: une étude, une habitude, la solitude.'),
  end('ade', '-ade', ['ade'], 'f', 'good', 'A1', 'Words ending in -ade are feminine: la salade, la promenade, la limonade. Watch le stade.'),
  end('esse', '-esse', ['esse'], 'f', 'solid', 'A1', 'Words ending in -esse are feminine: la vitesse, la richesse, la princesse.'),
  end('elle', '-elle', ['elle'], 'f', 'good', 'A1', 'Words ending in -elle are feminine: une poubelle, la vaisselle, une échelle.'),
  end('aison', '-aison', ['aison'], 'f', 'solid', 'A1', 'Words ending in -aison are feminine: la maison, la saison, la raison.'),
  end('iere', '-ière', ['ière'], 'f', 'good', 'A1', 'Words ending in -ière are feminine: la lumière, la rivière, la bière. Watch un cimetière.'),
  end('ise', '-ise', ['ise'], 'f', 'solid', 'A1', 'Words ending in -ise are feminine: une valise, la chemise, la surprise, une église.'),
  end('ille', '-ille', ['ille'], 'f', 'good', 'A1', 'Words ending in -ille are feminine: la famille, une fille, la ville. Watch un gorille, un mille.'),
  // rules of thumb and mixed endings
  end('ere', '-ère', ['ère'], 'f', 'rough', 'A2', 'Words ending in -ère are mostly feminine: la mère, la colère. But un père, un frère, un mystère, un caractère are masculine.'),
  end('ique', '-ique', ['ique'], 'f', 'rough', 'A2', 'Words ending in -ique are mostly feminine: la musique, une boutique, la politique. But un moustique, un plastique, un pique-nique are masculine.'),
  end('eur', '-eur', ['eur'], null, 'mixed', 'A1', '-eur does not decide: people and machines are masculine (un acteur, un ordinateur), feelings, colours and qualities are feminine (la peur, la couleur, la chaleur).'),
  end('oire', '-oire', ['oire'], null, 'mixed', 'B1', '-oire does not decide: ideas and everyday objects are feminine (une histoire, une armoire), places and -atoire words are masculine (un laboratoire, un territoire).'),
  end('ion', '-ion (not -tion)', ['ion'], null, 'mixed', 'A2', '-ion after a letter other than t, s or x does not decide: vehicles, animals and people are masculine (un avion, un lion), ideas and groups are feminine (une région, une réunion).'),
  // meaning rules
  meaning('calendar', 'Days, months and seasons', 'm', 'solid', 'A1', 'Days, months and seasons are masculine: le lundi, janvier, le printemps, l’été.'),
  meaning('languages', 'Languages', 'm', 'solid', 'A1', 'Languages are masculine: le français, l’anglais, l’espagnol.'),
  meaning('colours', 'Colours', 'm', 'solid', 'A1', 'Colours are masculine: le rouge, le bleu, le vert.'),
  meaning('trees', 'Trees', 'm', 'solid', 'A2', 'Trees are masculine, even a fruit tree whose fruit is feminine: le chêne, le sapin, le pommier (la pomme).'),
  meaning('compass', 'Points of the compass', 'm', 'solid', 'A2', 'Points of the compass are masculine: le nord, le sud, l’est, l’ouest.'),
  meaning('metals', 'Metals', 'm', 'solid', 'A2', 'Metals are masculine: l’or, l’argent, le fer, le cuivre.'),
  meaning('country-e', 'Countries ending in -e', 'f', 'good', 'A1', 'A country that ends in -e is feminine, so it goes with en: la France, en Italie, en Espagne. Exceptions: le Mexique, le Cambodge, le Mozambique.'),
  meaning('country-other', 'Other countries', 'm', 'good', 'A1', 'A country that does not end in -e is masculine, so it goes with au: le Canada, au Japon, au Portugal.'),
];

export const RULES_BY_ID: ReadonlyMap<string, Rule> = new Map(RULES.map(r => [r.id, r]));

/** Longest endings first, so -aison beats -on and -tion beats -ion. */
const ENDING_RULES = RULES.filter(r => r.kind === 'ending')
  .flatMap(rule => rule.endings.map(ending => ({ rule, ending })))
  .sort((a, b) => b.ending.length - a.ending.length);

/** The ending rule that applies to a bare word, or undefined when none does. */
export function matchEnding(word: string): Rule | undefined {
  const w = word.toLowerCase().normalize('NFC');
  return ENDING_RULES.find(({ ending }) => w.endsWith(ending))?.rule;
}

/** The ending the rule matched, so it can be underlined. */
export function matchedEnding(word: string, rule: Rule): string | undefined {
  const w = word.toLowerCase().normalize('NFC');
  return rule.endings.filter(e => w.endsWith(e)).sort((a, b) => b.length - a.length)[0];
}

export interface NounLike {
  fr: string;
  gender: Gender;
  rule?: string;
}

/**
 * The rule that applies to a noun: its meaning rule if it has one, else the
 * longest matching ending. undefined means "no rule: learn it with its article".
 */
export function ruleOf(noun: NounLike): Rule | undefined {
  if (noun.rule === 'none') return undefined;
  if (noun.rule) return RULES_BY_ID.get(noun.rule);
  return matchEnding(noun.fr);
}

/** True when the noun's rule predicts the other gender. A mixed rule, or no rule, has no exceptions. */
export function breaksRule(noun: NounLike): boolean {
  const rule = ruleOf(noun);
  return !!rule && rule.gender !== null && rule.gender !== noun.gender;
}

export function slug(fr: string): string {
  return fr
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
