/**
 * Known liaison cases for `liaisonSpans` (pronunciation Lab). Every case names
 * the rule or the silence policy it pins and where that comes from. A fixture
 * edit is a rule edit: read `liaisonRules.ts` first. Source keys:
 *   OBLIG / INTERD / HASP / NOMBRE — the OQLF pages cited in `liaisonRules.ts`
 *   OQLF-EX  an example sentence the OQLF page itself prints
 *   POLICY   a case the rules deliberately leave silent (no source needed:
 *            we claim nothing)
 *   UNVALIDATED  claimed on a category name or a headword not read from a list
 */

export interface LiaisonCase {
  sentence: string;
  /** Expected spans in reading order, as `[rule, 'first second']`. */
  spans: ReadonlyArray<readonly [string, string]>;
  /** Why: the rule id and/or the silence policy. */
  note: string;
  source: 'OBLIG' | 'INTERD' | 'HASP' | 'NOMBRE' | 'OQLF-EX' | 'POLICY' | 'UNVALIDATED';
}

const c = (sentence: string, spans: ReadonlyArray<readonly [string, string]>, source: LiaisonCase['source'], note: string): LiaisonCase => ({ sentence, spans, source, note });

export const LIAISON_CASES: readonly LiaisonCase[] = [
  // ── compulsory: determiner + noun (C1) ───────────────────────────────────
  c('Les amis arrivent.', [['C1', 'les amis']], 'OQLF-EX', 'les amis [z]; amis→arrivent (noun + verb) is never claimed'),
  c('Mes amis sont là.', [['C1', 'mes amis']], 'OQLF-EX', 'mes amis [z]'),
  c('Il a un intérêt.', [['C1', 'un intérêt']], 'OQLF-EX', 'un intérêt [n]'),
  c('Elle a deux heures de libre.', [['C1', 'deux heures']], 'OQLF-EX', 'deux heures [z]; heures is h muet (OQLF-HMUET: quart d\'heure)'),
  c('Un ami habite ici.', [['C1', 'un ami']], 'OBLIG', 'un ami [n] — the trap case'),
  c('Mon oncle est gentil.', [['C1', 'mon oncle']], 'OBLIG', 'possessive + noun [n]; oncle→est not claimed'),
  c('Des hommes et des femmes.', [['C1', 'des hommes']], 'UNVALIDATED', 'homme is on the h-muet list as a dictionary headword; hommes→et is not a trigger; et des: des is a consonant'),
  c('Les heures passent.', [['C1', 'les heures']], 'OQLF-EX', 'h muet: les heures [z] (the pair of les héros)'),
  c('Ses amis arrivent.', [['C1', 'ses amis']], 'OBLIG', 'possessive'),
  c('Leurs idées sont bonnes.', [['C1', 'leurs idées']], 'OBLIG', 'possessive'),
  c('Ces écoles sont grandes.', [['C1', 'ces écoles']], 'OBLIG', 'demonstrative'),
  c('Les enfants jouent dans le jardin.', [['C1', 'les enfants']], 'OBLIG', 'enfants→jouent and dans→le (consonant) are silent'),
  c('Trois amis viennent.', [['C1', 'trois amis']], 'UNVALIDATED', 'trois is claimed as a "numéral" determiner; the page prints only deux heures'),
  c('Dix euros et six ans.', [['C1', 'dix euros'], ['C1', 'six ans']], 'UNVALIDATED', 'numeral determiners; et six: six is a consonant, so no F1'),
  // ── compulsory: pronoun + verb (C2) ──────────────────────────────────────
  c('Nous avons un chien.', [['C2', 'nous avons']], 'OQLF-EX', 'nous avons [z]; un chien: consonant'),
  c('Ils ont faim.', [['C2', 'ils ont']], 'OBLIG', 'ils ont [z] — the trap pair of ils sont'),
  c('Ils sont là.', [], 'POLICY', 'sont starts with a consonant: no liaison, so no arc (ils sont vs ils ont)'),
  c('Elles arrivent demain.', [['C2', 'elles arrivent']], 'OBLIG', 'elles: same category as ils'),
  c('On apercevait la mer.', [['C2', 'on apercevait']], 'OQLF-EX', 'on apercevait [n]'),
  c('Vous êtes ici.', [['C2', 'vous êtes']], 'OBLIG', 'vous + verb [z]'),
  c('Il vous a vus.', [['C2', 'vous a']], 'OQLF-EX', 'il vous a [z]; previous word il is not a preposition'),
  c('Nous en prendrons deux.', [['C2', 'nous en']], 'OQLF-EX', 'two pronouns in a row; en→prendrons is a consonant'),
  c('On y va.', [['C2', 'on y']], 'OBLIG', 'pronoun y after a pronoun'),
  c('Nous y allons.', [['C2', 'nous y']], 'OBLIG', 'pronoun y after a pronoun'),
  c('Nous habitons ici.', [['C2', 'nous habitons']], 'OQLF-EX', 'h muet: nous habitons (OQLF-HMUET)'),
  c('Il voyage en avion.', [['C2', 'en avion']], 'OBLIG', 'en links as pronoun (j\'en ai) and as preposition: both readings link'),
  c('Il habite en Angleterre.', [], 'POLICY', 'a capital letter mid-sentence is a proper noun: not claimed (en Angleterre is lost on purpose)'),
  c('Je les aime.', [['C1', 'les aime']], 'OBLIG', 'complement pronoun les + verb; same [z] as determiner les'),
  // ── compulsory: one-syllable preposition / adverb (C3) ───────────────────
  c('Elle habite dans une maison.', [['C3', 'dans une']], 'OQLF-EX', 'dans une [z]'),
  c('Je pars sans un sou.', [['C3', 'sans un']], 'OBLIG', 'sans [z]'),
  c('Ils sont chez eux.', [['C3', 'chez eux']], 'OQLF-EX', 'chez eux [z]'),
  c('Le chat est sous une table.', [['C3', 'sous une']], 'OQLF-EX', 'sous une [z]; chat→est (singular noun) forbidden/not claimed'),
  c('Il est moins aimable.', [], 'POLICY', 'moins is not claimed: it also heads "au moins un" and "moins il y a" (OQLF prints moins aimable)'),
  c('Il a au moins un ami.', [['C1', 'un ami']], 'POLICY', 'au moins un: moins is silent; un ami links'),
  c('Elle est très intelligente.', [['C3', 'très intelligente']], 'OBLIG', 'très + adjective [z]'),
  c('Elle est très habile.', [['C3', 'très habile']], 'OQLF-EX', 'très habile (OQLF-HMUET example)'),
  c('Il est très honnête.', [['C3', 'très honnête']], 'OQLF-EX', 'très honnête (OQLF-OBLIG example)'),
  // ── forbidden: after et (F1) ─────────────────────────────────────────────
  c('Un garçon et une fille.', [['F1', 'et une']], 'OQLF-EX', 'et une: never [t] (OQLF-INTERD example)'),
  c('Il économise et investit.', [['F1', 'et investit']], 'OQLF-EX', 'OQLF-INTERD example'),
  c('Mon père et un ami.', [['F1', 'et un'], ['C1', 'un ami']], 'INTERD', 'et un: no link; un ami: link — the pair in one sentence'),
  c('Il y a un homme et une femme.', [['C1', 'un homme'], ['F1', 'et une']], 'UNVALIDATED', 'un homme linked, et une not; a un: a is not a trigger'),
  c('Toi et elle.', [['F1', 'et elle']], 'INTERD', 'et before a vowel'),
  c('Vous et eux.', [['F1', 'et eux']], 'INTERD', 'vous→et is NOT claimed (a link into et is not taught), et→eux is forbidden'),
  c('Le chien et un oiseau.', [['F1', 'et un'], ['C1', 'un oiseau']], 'INTERD', 'same shape'),
  // ── forbidden: before h aspiré (F2) ──────────────────────────────────────
  c('Les héros sont courageux.', [['F2', 'les héros']], 'HASP', 'les héros: no [z] — the trap pair of les heures'),
  c('Des haricots verts.', [['F2', 'des haricots']], 'HASP', 'haricot is on the list'),
  c('Les hamsters dorment.', [['F2', 'les hamsters']], 'HASP', 'hamster is on the list'),
  c('Un hibou chante.', [['F2', 'un hibou']], 'HASP', 'hibou is on the list'),
  c('Ces hamacs sont beaux.', [['F2', 'ces hamacs']], 'OQLF-EX', 'OQLF-HASP: ces hamacs [seamak], not [sezamak]'),
  c('Vous hurlez trop.', [['F2', 'vous hurlez']], 'OQLF-EX', 'OQLF-HASP: vous hurlez [vuyʁle], not [vuzyʁle] (-er verb forms are covered)'),
  c('Les hublots sont ouverts.', [['F2', 'les hublots']], 'OQLF-EX', 'OQLF-INTERD example'),
  c('Mes hanches me font mal.', [['F2', 'mes hanches']], 'HASP', 'hanche is on the list'),
  c('Les handicaps sont variés.', [['F2', 'les handicaps']], 'HASP', 'handicap is on the list'),
  c('Les huit amis jouent.', [['F2', 'les huit']], 'NOMBRE', 'huit: "il n\'y a jamais d\'élision ni de liaison" (and on the h-aspiré list)'),
  // ── forbidden: onze (F3) and hors/vers (F4) ──────────────────────────────
  c('Les onze joueurs sont là.', [['F3', 'les onze']], 'NOMBRE', 'onze: no liaison'),
  c('Il va vers elle.', [['F4', 'vers elle']], 'OBLIG', 'vers: the named exception to the one-syllable-preposition rule'),
  c('Hors un cas particulier, tout va bien.', [['F4', 'hors un']], 'OBLIG', 'hors: the other named exception'),
  // ── silence: optional, unclassified or unsafe ────────────────────────────
  c('Quand il pleut, je reste.', [], 'POLICY', 'quand + vowel is optional (register-dependent): not claimed'),
  c('Il est arrivé hier.', [], 'POLICY', 'est + participle is optional (OQLF-FACULT): not claimed'),
  c('Je sors avec un ami.', [['C1', 'un ami']], 'POLICY', 'avec un is optional: silent; un ami is C1'),
  c('Elles partent avec nous, elles aussi.', [], 'POLICY', 'a comma between nous and elles: a pause blocks liaison'),
  c('Les États-Unis sont grands.', [], 'POLICY', 'hyphenated capitalised proper noun: not claimed'),
  c('Les Alpes sont belles.', [], 'POLICY', 'a capital letter mid-sentence is a proper noun: not claimed'),
  c('Les Hollandais arrivent.', [], 'POLICY', 'capitalised h-word: not claimed'),
  c('Les 3 enfants jouent.', [], 'POLICY', 'a digit: not claimed'),
  c('Est-il ici ?', [], 'POLICY', 'a hyphenated inversion: not claimed'),
  c('Les hippopotames dorment.', [], 'POLICY', 'h-word on neither list: silent, even though it is h muet'),
  c('Il a des hérissons.', [], 'POLICY', 'hérisson is not on the OQLF headword list (hérisser is): silent'),
  c('Ils haïssent le bruit.', [], 'POLICY', 'an irregular form of an aspiré verb is not claimed'),
  c('Je mange des yaourts.', [], 'POLICY', 'y-initial words are silent (OQLF-INTERD: certain [j] nouns)'),
  c('Les yeux sont bleus.', [], 'POLICY', 'yeux is not sourced here: silent'),
  c('Les oui sont rares.', [], 'POLICY', 'oui is not sourced here: silent'),
  c('Un petit ami arrive.', [], 'POLICY', 'adjective + noun needs a tagger: not claimed in v1'),
  c('Le son est fort.', [], 'POLICY', 'son is a noun here (after le): no link'),
  c('Les deux ont gagné.', [], 'POLICY', 'deux is a pronoun here (after les): no link'),
  c('Pour nous aider, il vient.', [], 'POLICY', 'a stressed pronoun after a preposition is not pronoun + verb'),
  c('Chez nous en France, on mange bien.', [], 'POLICY', 'chez nous en: nous is stressed after chez'),
  c('Il y en a un à Paris.', [['C2', 'en a']], 'OBLIG', 'il y en a: en a [n]; un à: un is a pronoun here, silent'),
  c("J'en ai peur.", [], 'POLICY', "an elided token (j'en) is not read in v1"),
];
