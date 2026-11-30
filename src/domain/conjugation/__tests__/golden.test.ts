import { describe, expect, it } from 'vitest';
import { findVerb } from '../../../data/verbs';
import { conjugate } from '../conjugate';
import type { FormId, SubjectId } from '../types';

/**
 * Hand-written conjugation tables. Every line was written from the grammar,
 * not copied from the engine's output or from any outside table, so a test
 * here failing means the engine (or this line) is wrong — look at both.
 * Each row: verb, form, and the phrase for je, tu, il, nous, vous, ils (the
 * imperative: tu, nous, vous; the participles: the one form).
 */

const SIX: SubjectId[] = ['je', 'tu', 'il', 'nous', 'vous', 'ils'];
const IMP: SubjectId[] = ['tu', 'nous', 'vous'];

type Row = [inf: string, form: FormId, expected: string[]];

const ROWS: Row[] = [
  // ── être, avoir, aller, faire ──
  ['être', 'present', ['je suis', 'tu es', 'il est', 'nous sommes', 'vous êtes', 'ils sont']],
  ['être', 'imparfait', ["j'étais", 'tu étais', 'il était', 'nous étions', 'vous étiez', 'ils étaient']],
  ['être', 'futur-simple', ['je serai', 'tu seras', 'il sera', 'nous serons', 'vous serez', 'ils seront']],
  ['être', 'conditionnel', ['je serais', 'tu serais', 'il serait', 'nous serions', 'vous seriez', 'ils seraient']],
  ['être', 'subjonctif', ['que je sois', 'que tu sois', "qu'il soit", 'que nous soyons', 'que vous soyez', "qu'ils soient"]],
  ['être', 'passe-simple', ['je fus', 'tu fus', 'il fut', 'nous fûmes', 'vous fûtes', 'ils furent']],
  ['être', 'passe-compose', ["j'ai été", 'tu as été', 'il a été', 'nous avons été', 'vous avez été', 'ils ont été']],
  ['être', 'imperatif', ['sois', 'soyons', 'soyez']],
  ['être', 'participe-present', ['étant']],
  ['être', 'participe-passe', ['été']],
  ['avoir', 'present', ["j'ai", 'tu as', 'il a', 'nous avons', 'vous avez', 'ils ont']],
  ['avoir', 'imparfait', ["j'avais", 'tu avais', 'il avait', 'nous avions', 'vous aviez', 'ils avaient']],
  ['avoir', 'futur-simple', ["j'aurai", 'tu auras', 'il aura', 'nous aurons', 'vous aurez', 'ils auront']],
  ['avoir', 'subjonctif', ["que j'aie", 'que tu aies', "qu'il ait", 'que nous ayons', 'que vous ayez', "qu'ils aient"]],
  ['avoir', 'passe-simple', ["j'eus", 'tu eus', 'il eut', 'nous eûmes', 'vous eûtes', 'ils eurent']],
  ['avoir', 'imperatif', ['aie', 'ayons', 'ayez']],
  ['avoir', 'participe-present', ['ayant']],
  ['avoir', 'participe-passe', ['eu']],
  ['aller', 'present', ['je vais', 'tu vas', 'il va', 'nous allons', 'vous allez', 'ils vont']],
  ['aller', 'futur-simple', ["j'irai", 'tu iras', 'il ira', 'nous irons', 'vous irez', 'ils iront']],
  ['aller', 'conditionnel', ["j'irais", 'tu irais', 'il irait', 'nous irions', 'vous iriez', 'ils iraient']],
  ['aller', 'subjonctif', ["que j'aille", 'que tu ailles', "qu'il aille", 'que nous allions', 'que vous alliez', "qu'ils aillent"]],
  ['aller', 'passe-compose', ['je suis allé', 'tu es allé', 'il est allé', 'nous sommes allés', 'vous êtes allés', 'ils sont allés']],
  ['aller', 'imperatif', ['va', 'allons', 'allez']],
  ['aller', 'futur-proche', ['je vais aller', 'tu vas aller', 'il va aller', 'nous allons aller', 'vous allez aller', 'ils vont aller']],
  ['faire', 'present', ['je fais', 'tu fais', 'il fait', 'nous faisons', 'vous faites', 'ils font']],
  ['faire', 'imparfait', ['je faisais', 'tu faisais', 'il faisait', 'nous faisions', 'vous faisiez', 'ils faisaient']],
  ['faire', 'futur-simple', ['je ferai', 'tu feras', 'il fera', 'nous ferons', 'vous ferez', 'ils feront']],
  ['faire', 'subjonctif', ['que je fasse', 'que tu fasses', "qu'il fasse", 'que nous fassions', 'que vous fassiez', "qu'ils fassent"]],
  ['faire', 'passe-simple', ['je fis', 'tu fis', 'il fit', 'nous fîmes', 'vous fîtes', 'ils firent']],
  ['faire', 'imperatif', ['fais', 'faisons', 'faites']],
  ['faire', 'participe-passe', ['fait']],
  ['dire', 'present', ['je dis', 'tu dis', 'il dit', 'nous disons', 'vous dites', 'ils disent']],
  ['dire', 'passe-simple', ['je dis', 'tu dis', 'il dit', 'nous dîmes', 'vous dîtes', 'ils dirent']],
  ['dire', 'subjonctif', ['que je dise', 'que tu dises', "qu'il dise", 'que nous disions', 'que vous disiez', "qu'ils disent"]],
  // ── modals and the other very common irregulars ──
  ['pouvoir', 'present', ['je peux', 'tu peux', 'il peut', 'nous pouvons', 'vous pouvez', 'ils peuvent']],
  ['pouvoir', 'futur-simple', ['je pourrai', 'tu pourras', 'il pourra', 'nous pourrons', 'vous pourrez', 'ils pourront']],
  ['pouvoir', 'subjonctif', ['que je puisse', 'que tu puisses', "qu'il puisse", 'que nous puissions', 'que vous puissiez', "qu'ils puissent"]],
  ['vouloir', 'present', ['je veux', 'tu veux', 'il veut', 'nous voulons', 'vous voulez', 'ils veulent']],
  ['vouloir', 'futur-simple', ['je voudrai', 'tu voudras', 'il voudra', 'nous voudrons', 'vous voudrez', 'ils voudront']],
  ['vouloir', 'subjonctif', ['que je veuille', 'que tu veuilles', "qu'il veuille", 'que nous voulions', 'que vous vouliez', "qu'ils veuillent"]],
  ['vouloir', 'imperatif', ['veuille', 'veuillons', 'veuillez']],
  ['savoir', 'present', ['je sais', 'tu sais', 'il sait', 'nous savons', 'vous savez', 'ils savent']],
  ['savoir', 'futur-simple', ['je saurai', 'tu sauras', 'il saura', 'nous saurons', 'vous saurez', 'ils sauront']],
  ['savoir', 'subjonctif', ['que je sache', 'que tu saches', "qu'il sache", 'que nous sachions', 'que vous sachiez', "qu'ils sachent"]],
  ['savoir', 'imperatif', ['sache', 'sachons', 'sachez']],
  ['savoir', 'participe-present', ['sachant']],
  ['devoir', 'present', ['je dois', 'tu dois', 'il doit', 'nous devons', 'vous devez', 'ils doivent']],
  ['devoir', 'futur-simple', ['je devrai', 'tu devras', 'il devra', 'nous devrons', 'vous devrez', 'ils devront']],
  ['devoir', 'participe-passe', ['dû']],
  ['voir', 'present', ['je vois', 'tu vois', 'il voit', 'nous voyons', 'vous voyez', 'ils voient']],
  ['voir', 'imparfait', ['je voyais', 'tu voyais', 'il voyait', 'nous voyions', 'vous voyiez', 'ils voyaient']],
  ['voir', 'futur-simple', ['je verrai', 'tu verras', 'il verra', 'nous verrons', 'vous verrez', 'ils verront']],
  ['voir', 'subjonctif', ['que je voie', 'que tu voies', "qu'il voie", 'que nous voyions', 'que vous voyiez', "qu'ils voient"]],
  ['prévoir', 'futur-simple', ['je prévoirai', 'tu prévoiras', 'il prévoira', 'nous prévoirons', 'vous prévoirez', 'ils prévoiront']],
  ['revoir', 'futur-simple', ['je reverrai', 'tu reverras', 'il reverra', 'nous reverrons', 'vous reverrez', 'ils reverront']],
  ['boire', 'present', ['je bois', 'tu bois', 'il boit', 'nous buvons', 'vous buvez', 'ils boivent']],
  ['boire', 'imparfait', ['je buvais', 'tu buvais', 'il buvait', 'nous buvions', 'vous buviez', 'ils buvaient']],
  ['boire', 'subjonctif', ['que je boive', 'que tu boives', "qu'il boive", 'que nous buvions', 'que vous buviez', "qu'ils boivent"]],
  ['boire', 'participe-passe', ['bu']],
  ['croire', 'present', ['je crois', 'tu crois', 'il croit', 'nous croyons', 'vous croyez', 'ils croient']],
  ['croire', 'subjonctif', ['que je croie', 'que tu croies', "qu'il croie", 'que nous croyions', 'que vous croyiez', "qu'ils croient"]],
  ['recevoir', 'present', ['je reçois', 'tu reçois', 'il reçoit', 'nous recevons', 'vous recevez', 'ils reçoivent']],
  ['recevoir', 'futur-simple', ['je recevrai', 'tu recevras', 'il recevra', 'nous recevrons', 'vous recevrez', 'ils recevront']],
  ['recevoir', 'subjonctif', ['que je reçoive', 'que tu reçoives', "qu'il reçoive", 'que nous recevions', 'que vous receviez', "qu'ils reçoivent"]],
  ['recevoir', 'participe-passe', ['reçu']],
  ['recevoir', 'passe-simple', ['je reçus', 'tu reçus', 'il reçut', 'nous reçûmes', 'vous reçûtes', 'ils reçurent']],
  ['valoir', 'present', ['je vaux', 'tu vaux', 'il vaut', 'nous valons', 'vous valez', 'ils valent']],
  ['valoir', 'subjonctif', ['que je vaille', 'que tu vailles', "qu'il vaille", 'que nous valions', 'que vous valiez', "qu'ils vaillent"]],
  // ── -re with its own pattern ──
  ['prendre', 'present', ['je prends', 'tu prends', 'il prend', 'nous prenons', 'vous prenez', 'ils prennent']],
  ['prendre', 'subjonctif', ['que je prenne', 'que tu prennes', "qu'il prenne", 'que nous prenions', 'que vous preniez', "qu'ils prennent"]],
  ['prendre', 'passe-simple', ['je pris', 'tu pris', 'il prit', 'nous prîmes', 'vous prîtes', 'ils prirent']],
  ['comprendre', 'present', ['je comprends', 'tu comprends', 'il comprend', 'nous comprenons', 'vous comprenez', 'ils comprennent']],
  ['apprendre', 'participe-passe', ['appris']],
  ['mettre', 'present', ['je mets', 'tu mets', 'il met', 'nous mettons', 'vous mettez', 'ils mettent']],
  ['mettre', 'participe-passe', ['mis']],
  ['permettre', 'futur-simple', ['je permettrai', 'tu permettras', 'il permettra', 'nous permettrons', 'vous permettrez', 'ils permettront']],
  ['écrire', 'present', ["j'écris", 'tu écris', 'il écrit', 'nous écrivons', 'vous écrivez', 'ils écrivent']],
  ['écrire', 'imparfait', ["j'écrivais", 'tu écrivais', 'il écrivait', 'nous écrivions', 'vous écriviez', 'ils écrivaient']],
  ['écrire', 'futur-simple', ["j'écrirai", 'tu écriras', 'il écrira', 'nous écrirons', 'vous écrirez', 'ils écriront']],
  ['écrire', 'participe-passe', ['écrit']],
  ['décrire', 'passe-compose', ["j'ai décrit", 'tu as décrit', 'il a décrit', 'nous avons décrit', 'vous avez décrit', 'ils ont décrit']],
  ['lire', 'present', ['je lis', 'tu lis', 'il lit', 'nous lisons', 'vous lisez', 'ils lisent']],
  ['lire', 'participe-passe', ['lu']],
  ['vivre', 'present', ['je vis', 'tu vis', 'il vit', 'nous vivons', 'vous vivez', 'ils vivent']],
  ['vivre', 'participe-passe', ['vécu']],
  ['suivre', 'present', ['je suis', 'tu suis', 'il suit', 'nous suivons', 'vous suivez', 'ils suivent']],
  ['rire', 'imparfait', ['je riais', 'tu riais', 'il riait', 'nous riions', 'vous riiez', 'ils riaient']],
  ['rire', 'present', ['je ris', 'tu ris', 'il rit', 'nous rions', 'vous riez', 'ils rient']],
  ['connaître', 'present', ['je connais', 'tu connais', 'il connaît', 'nous connaissons', 'vous connaissez', 'ils connaissent']],
  ['connaître', 'futur-simple', ['je connaîtrai', 'tu connaîtras', 'il connaîtra', 'nous connaîtrons', 'vous connaîtrez', 'ils connaîtront']],
  ['connaître', 'participe-passe', ['connu']],
  ['paraître', 'participe-passe', ['paru']],
  ['naître', 'present', ['je nais', 'tu nais', 'il naît', 'nous naissons', 'vous naissez', 'ils naissent']],
  ['naître', 'passe-compose', ['je suis né', 'tu es né', 'il est né', 'nous sommes nés', 'vous êtes nés', 'ils sont nés']],
  ['conduire', 'present', ['je conduis', 'tu conduis', 'il conduit', 'nous conduisons', 'vous conduisez', 'ils conduisent']],
  ['conduire', 'participe-passe', ['conduit']],
  ['construire', 'passe-compose', ["j'ai construit", 'tu as construit', 'il a construit', 'nous avons construit', 'vous avez construit', 'ils ont construit']],
  ['craindre', 'present', ['je crains', 'tu crains', 'il craint', 'nous craignons', 'vous craignez', 'ils craignent']],
  ['craindre', 'futur-simple', ['je craindrai', 'tu craindras', 'il craindra', 'nous craindrons', 'vous craindrez', 'ils craindront']],
  ['craindre', 'participe-passe', ['craint']],
  ['peindre', 'present', ['je peins', 'tu peins', 'il peint', 'nous peignons', 'vous peignez', 'ils peignent']],
  ['rejoindre', 'participe-passe', ['rejoint']],
  ['éteindre', 'participe-passe', ['éteint']],
  ['convaincre', 'present', ['je convaincs', 'tu convaincs', 'il convainc', 'nous convainquons', 'vous convainquez', 'ils convainquent']],
  ['conclure', 'present', ['je conclus', 'tu conclus', 'il conclut', 'nous concluons', 'vous concluez', 'ils concluent']],
  ['conclure', 'participe-passe', ['conclu']],
  ['suffire', 'present', ['je suffis', 'tu suffis', 'il suffit', 'nous suffisons', 'vous suffisez', 'ils suffisent']],
  ['rompre', 'present', ['je romps', 'tu romps', 'il rompt', 'nous rompons', 'vous rompez', 'ils rompent']],
  ['battre', 'present', ['je bats', 'tu bats', 'il bat', 'nous battons', 'vous battez', 'ils battent']],
  ['plaire', 'present', ['je plais', 'tu plais', 'il plaît', 'nous plaisons', 'vous plaisez', 'ils plaisent']],
  ['plaire', 'participe-passe', ['plu']],
  // ── -ir with its own pattern ──
  ['venir', 'present', ['je viens', 'tu viens', 'il vient', 'nous venons', 'vous venez', 'ils viennent']],
  ['venir', 'futur-simple', ['je viendrai', 'tu viendras', 'il viendra', 'nous viendrons', 'vous viendrez', 'ils viendront']],
  ['venir', 'subjonctif', ['que je vienne', 'que tu viennes', "qu'il vienne", 'que nous venions', 'que vous veniez', "qu'ils viennent"]],
  ['venir', 'passe-simple', ['je vins', 'tu vins', 'il vint', 'nous vînmes', 'vous vîntes', 'ils vinrent']],
  ['venir', 'passe-compose', ['je suis venu', 'tu es venu', 'il est venu', 'nous sommes venus', 'vous êtes venus', 'ils sont venus']],
  ['devenir', 'passe-compose', ['je suis devenu', 'tu es devenu', 'il est devenu', 'nous sommes devenus', 'vous êtes devenus', 'ils sont devenus']],
  ['tenir', 'present', ['je tiens', 'tu tiens', 'il tient', 'nous tenons', 'vous tenez', 'ils tiennent']],
  ['obtenir', 'present', ["j'obtiens", 'tu obtiens', "il obtient", 'nous obtenons', 'vous obtenez', 'ils obtiennent']],
  ['obtenir', 'passe-simple', ["j'obtins", 'tu obtins', "il obtint", 'nous obtînmes', 'vous obtîntes', 'ils obtinrent']],
  ['obtenir', 'participe-passe', ['obtenu']],
  ['partir', 'present', ['je pars', 'tu pars', 'il part', 'nous partons', 'vous partez', 'ils partent']],
  ['partir', 'futur-simple', ['je partirai', 'tu partiras', 'il partira', 'nous partirons', 'vous partirez', 'ils partiront']],
  ['partir', 'subjonctif', ['que je parte', 'que tu partes', "qu'il parte", 'que nous partions', 'que vous partiez', "qu'ils partent"]],
  ['partir', 'passe-compose', ['je suis parti', 'tu es parti', 'il est parti', 'nous sommes partis', 'vous êtes partis', 'ils sont partis']],
  ['dormir', 'present', ['je dors', 'tu dors', 'il dort', 'nous dormons', 'vous dormez', 'ils dorment']],
  ['sortir', 'present', ['je sors', 'tu sors', 'il sort', 'nous sortons', 'vous sortez', 'ils sortent']],
  ['sentir', 'present', ['je sens', 'tu sens', 'il sent', 'nous sentons', 'vous sentez', 'ils sentent']],
  ['servir', 'present', ['je sers', 'tu sers', 'il sert', 'nous servons', 'vous servez', 'ils servent']],
  ['ouvrir', 'present', ["j'ouvre", 'tu ouvres', 'il ouvre', 'nous ouvrons', 'vous ouvrez', 'ils ouvrent']],
  ['ouvrir', 'futur-simple', ["j'ouvrirai", 'tu ouvriras', 'il ouvrira', 'nous ouvrirons', 'vous ouvrirez', 'ils ouvriront']],
  ['ouvrir', 'imperatif', ['ouvre', 'ouvrons', 'ouvrez']],
  ['ouvrir', 'participe-passe', ['ouvert']],
  ['offrir', 'passe-compose', ["j'ai offert", 'tu as offert', 'il a offert', 'nous avons offert', 'vous avez offert', 'ils ont offert']],
  ['découvrir', 'participe-passe', ['découvert']],
  ['courir', 'present', ['je cours', 'tu cours', 'il court', 'nous courons', 'vous courez', 'ils courent']],
  ['courir', 'futur-simple', ['je courrai', 'tu courras', 'il courra', 'nous courrons', 'vous courrez', 'ils courront']],
  ['mourir', 'present', ['je meurs', 'tu meurs', 'il meurt', 'nous mourons', 'vous mourez', 'ils meurent']],
  ['mourir', 'futur-simple', ['je mourrai', 'tu mourras', 'il mourra', 'nous mourrons', 'vous mourrez', 'ils mourront']],
  ['mourir', 'subjonctif', ['que je meure', 'que tu meures', "qu'il meure", 'que nous mourions', 'que vous mouriez', "qu'ils meurent"]],
  ['mourir', 'passe-compose', ['je suis mort', 'tu es mort', 'il est mort', 'nous sommes morts', 'vous êtes morts', 'ils sont morts']],
  ['cueillir', 'present', ['je cueille', 'tu cueilles', 'il cueille', 'nous cueillons', 'vous cueillez', 'ils cueillent']],
  ['cueillir', 'futur-simple', ['je cueillerai', 'tu cueilleras', 'il cueillera', 'nous cueillerons', 'vous cueillerez', 'ils cueilleront']],
  ['fuir', 'present', ['je fuis', 'tu fuis', 'il fuit', 'nous fuyons', 'vous fuyez', 'ils fuient']],
  ['fuir', 'subjonctif', ['que je fuie', 'que tu fuies', "qu'il fuie", 'que nous fuyions', 'que vous fuyiez', "qu'ils fuient"]],
  // ── regular, with the spelling changes ──
  ['parler', 'present', ['je parle', 'tu parles', 'il parle', 'nous parlons', 'vous parlez', 'ils parlent']],
  ['parler', 'imparfait', ['je parlais', 'tu parlais', 'il parlait', 'nous parlions', 'vous parliez', 'ils parlaient']],
  ['parler', 'passe-compose', ["j'ai parlé", 'tu as parlé', 'il a parlé', 'nous avons parlé', 'vous avez parlé', 'ils ont parlé']],
  ['parler', 'plus-que-parfait', ["j'avais parlé", 'tu avais parlé', 'il avait parlé', 'nous avions parlé', 'vous aviez parlé', 'ils avaient parlé']],
  ['parler', 'futur-proche', ['je vais parler', 'tu vas parler', 'il va parler', 'nous allons parler', 'vous allez parler', 'ils vont parler']],
  ['parler', 'futur-simple', ['je parlerai', 'tu parleras', 'il parlera', 'nous parlerons', 'vous parlerez', 'ils parleront']],
  ['parler', 'futur-anterieur', ["j'aurai parlé", 'tu auras parlé', 'il aura parlé', 'nous aurons parlé', 'vous aurez parlé', 'ils auront parlé']],
  ['parler', 'conditionnel', ['je parlerais', 'tu parlerais', 'il parlerait', 'nous parlerions', 'vous parleriez', 'ils parleraient']],
  ['parler', 'conditionnel-passe', ["j'aurais parlé", 'tu aurais parlé', 'il aurait parlé', 'nous aurions parlé', 'vous auriez parlé', 'ils auraient parlé']],
  ['parler', 'imperatif', ['parle', 'parlons', 'parlez']],
  ['parler', 'subjonctif', ['que je parle', 'que tu parles', "qu'il parle", 'que nous parlions', 'que vous parliez', "qu'ils parlent"]],
  ['parler', 'subjonctif-passe', ["que j'aie parlé", 'que tu aies parlé', "qu'il ait parlé", 'que nous ayons parlé', 'que vous ayez parlé', "qu'ils aient parlé"]],
  ['parler', 'passe-simple', ['je parlai', 'tu parlas', 'il parla', 'nous parlâmes', 'vous parlâtes', 'ils parlèrent']],
  ['parler', 'participe-present', ['parlant']],
  ['parler', 'participe-passe', ['parlé']],
  ['manger', 'present', ['je mange', 'tu manges', 'il mange', 'nous mangeons', 'vous mangez', 'ils mangent']],
  ['manger', 'imparfait', ['je mangeais', 'tu mangeais', 'il mangeait', 'nous mangions', 'vous mangiez', 'ils mangeaient']],
  ['manger', 'passe-simple', ['je mangeai', 'tu mangeas', 'il mangea', 'nous mangeâmes', 'vous mangeâtes', 'ils mangèrent']],
  ['manger', 'imperatif', ['mange', 'mangeons', 'mangez']],
  ['manger', 'participe-present', ['mangeant']],
  ['commencer', 'present', ['je commence', 'tu commences', 'il commence', 'nous commençons', 'vous commencez', 'ils commencent']],
  ['commencer', 'imparfait', ['je commençais', 'tu commençais', 'il commençait', 'nous commencions', 'vous commenciez', 'ils commençaient']],
  ['commencer', 'passe-simple', ['je commençai', 'tu commenças', 'il commença', 'nous commençâmes', 'vous commençâtes', 'ils commencèrent']],
  ['commencer', 'participe-present', ['commençant']],
  ['appeler', 'present', ["j'appelle", 'tu appelles', "il appelle", 'nous appelons', 'vous appelez', 'ils appellent']],
  ['appeler', 'futur-simple', ["j'appellerai", 'tu appelleras', "il appellera", 'nous appellerons', 'vous appellerez', 'ils appelleront']],
  ['appeler', 'subjonctif', ["que j'appelle", 'que tu appelles', "qu'il appelle", 'que nous appelions', 'que vous appeliez', "qu'ils appellent"]],
  ['jeter', 'present', ['je jette', 'tu jettes', 'il jette', 'nous jetons', 'vous jetez', 'ils jettent']],
  ['jeter', 'futur-simple', ['je jetterai', 'tu jetteras', 'il jettera', 'nous jetterons', 'vous jetterez', 'ils jetteront']],
  ['acheter', 'present', ["j'achète", 'tu achètes', 'il achète', 'nous achetons', 'vous achetez', 'ils achètent']],
  ['acheter', 'futur-simple', ["j'achèterai", 'tu achèteras', 'il achètera', 'nous achèterons', 'vous achèterez', 'ils achèteront']],
  ['acheter', 'imperatif', ['achète', 'achetons', 'achetez']],
  ['espérer', 'present', ["j'espère", 'tu espères', 'il espère', 'nous espérons', 'vous espérez', 'ils espèrent']],
  ['espérer', 'futur-simple', ["j'espérerai", 'tu espéreras', 'il espérera', 'nous espérerons', 'vous espérerez', 'ils espéreront']],
  ['préférer', 'present', ['je préfère', 'tu préfères', 'il préfère', 'nous préférons', 'vous préférez', 'ils préfèrent']],
  ['nettoyer', 'present', ['je nettoie', 'tu nettoies', 'il nettoie', 'nous nettoyons', 'vous nettoyez', 'ils nettoient']],
  ['nettoyer', 'futur-simple', ['je nettoierai', 'tu nettoieras', 'il nettoiera', 'nous nettoierons', 'vous nettoierez', 'ils nettoieront']],
  ['nettoyer', 'subjonctif', ['que je nettoie', 'que tu nettoies', "qu'il nettoie", 'que nous nettoyions', 'que vous nettoyiez', "qu'ils nettoient"]],
  ['payer', 'present', ['je paie', 'tu paies', 'il paie', 'nous payons', 'vous payez', 'ils paient']],
  ['payer', 'futur-simple', ['je paierai', 'tu paieras', 'il paiera', 'nous paierons', 'vous paierez', 'ils paieront']],
  ['envoyer', 'present', ["j'envoie", 'tu envoies', 'il envoie', 'nous envoyons', 'vous envoyez', 'ils envoient']],
  ['envoyer', 'futur-simple', ["j'enverrai", 'tu enverras', 'il enverra', 'nous enverrons', 'vous enverrez', 'ils enverront']],
  ['envoyer', 'conditionnel', ["j'enverrais", 'tu enverrais', 'il enverrait', 'nous enverrions', 'vous enverriez', 'ils enverraient']],
  ['protéger', 'present', ['je protège', 'tu protèges', 'il protège', 'nous protégeons', 'vous protégez', 'ils protègent']],
  ['protéger', 'imparfait', ['je protégeais', 'tu protégeais', 'il protégeait', 'nous protégions', 'vous protégiez', 'ils protégeaient']],
  ['étudier', 'imparfait', ["j'étudiais", 'tu étudiais', "il étudiait", 'nous étudiions', 'vous étudiiez', 'ils étudiaient']],
  ['finir', 'present', ['je finis', 'tu finis', 'il finit', 'nous finissons', 'vous finissez', 'ils finissent']],
  ['finir', 'imparfait', ['je finissais', 'tu finissais', 'il finissait', 'nous finissions', 'vous finissiez', 'ils finissaient']],
  ['finir', 'futur-simple', ['je finirai', 'tu finiras', 'il finira', 'nous finirons', 'vous finirez', 'ils finiront']],
  ['finir', 'subjonctif', ['que je finisse', 'que tu finisses', "qu'il finisse", 'que nous finissions', 'que vous finissiez', "qu'ils finissent"]],
  ['finir', 'passe-simple', ['je finis', 'tu finis', 'il finit', 'nous finîmes', 'vous finîtes', 'ils finirent']],
  ['finir', 'imperatif', ['finis', 'finissons', 'finissez']],
  ['finir', 'participe-present', ['finissant']],
  ['vendre', 'present', ['je vends', 'tu vends', 'il vend', 'nous vendons', 'vous vendez', 'ils vendent']],
  ['vendre', 'futur-simple', ['je vendrai', 'tu vendras', 'il vendra', 'nous vendrons', 'vous vendrez', 'ils vendront']],
  ['vendre', 'passe-simple', ['je vendis', 'tu vendis', 'il vendit', 'nous vendîmes', 'vous vendîtes', 'ils vendirent']],
  ['vendre', 'imperatif', ['vends', 'vendons', 'vendez']],
  ['vendre', 'participe-passe', ['vendu']],
  // ── impersonal ──
  ['falloir', 'present', ['il faut']],
  ['falloir', 'imparfait', ['il fallait']],
  ['falloir', 'futur-simple', ['il faudra']],
  ['falloir', 'conditionnel', ['il faudrait']],
  ['falloir', 'subjonctif', ["qu'il faille"]],
  ['falloir', 'passe-compose', ['il a fallu']],
  ['pleuvoir', 'present', ['il pleut']],
  ['pleuvoir', 'imparfait', ['il pleuvait']],
  ['pleuvoir', 'futur-simple', ['il pleuvra']],
  ['pleuvoir', 'subjonctif', ["qu'il pleuve"]],
  ['pleuvoir', 'passe-compose', ['il a plu']],
  ['neiger', 'imparfait', ['il neigeait']],
  // ── reflexive ──
  ['se laver', 'present', ['je me lave', 'tu te laves', 'il se lave', 'nous nous lavons', 'vous vous lavez', 'ils se lavent']],
  ['se laver', 'passe-compose', ['je me suis lavé', 'tu t\'es lavé', "il s'est lavé", 'nous nous sommes lavés', 'vous vous êtes lavés', 'ils se sont lavés']],
  ['se laver', 'imperatif', ['lave-toi', 'lavons-nous', 'lavez-vous']],
  ['se laver', 'futur-proche', ['je vais me laver', 'tu vas te laver', 'il va se laver', 'nous allons nous laver', 'vous allez vous laver', 'ils vont se laver']],
  ["s'habiller", 'present', ["je m'habille", "tu t'habilles", "il s'habille", 'nous nous habillons', 'vous vous habillez', "ils s'habillent"]],
  ["s'habiller", 'imparfait', ["je m'habillais", "tu t'habillais", "il s'habillait", 'nous nous habillions', 'vous vous habilliez', "ils s'habillaient"]],
  ["s'habiller", 'plus-que-parfait', ["je m'étais habillé", "tu t'étais habillé", "il s'était habillé", 'nous nous étions habillés', 'vous vous étiez habillés', "ils s'étaient habillés"]],
  ["s'habiller", 'futur-proche', ["je vais m'habiller", "tu vas t'habiller", "il va s'habiller", 'nous allons nous habiller', 'vous allez vous habiller', "ils vont s'habiller"]],
  ["s'habiller", 'imperatif', ['habille-toi', 'habillons-nous', 'habillez-vous']],
  ["s'habiller", 'subjonctif', ["que je m'habille", "que tu t'habilles", "qu'il s'habille", 'que nous nous habillions', 'que vous vous habilliez', "qu'ils s'habillent"]],
  ['se lever', 'present', ['je me lève', 'tu te lèves', 'il se lève', 'nous nous levons', 'vous vous levez', 'ils se lèvent']],
  ['se lever', 'futur-simple', ['je me lèverai', 'tu te lèveras', 'il se lèvera', 'nous nous lèverons', 'vous vous lèverez', 'ils se lèveront']],
  ["s'appeler", 'present', ["je m'appelle", "tu t'appelles", "il s'appelle", 'nous nous appelons', 'vous vous appelez', "ils s'appellent"]],
  ['se souvenir', 'present', ['je me souviens', 'tu te souviens', 'il se souvient', 'nous nous souvenons', 'vous vous souvenez', 'ils se souviennent']],
  ['se souvenir', 'passe-compose', ['je me suis souvenu', "tu t'es souvenu", "il s'est souvenu", 'nous nous sommes souvenus', 'vous vous êtes souvenus', 'ils se sont souvenus']],
  ['se taire', 'present', ['je me tais', 'tu te tais', 'il se tait', 'nous nous taisons', 'vous vous taisez', 'ils se taisent']],
  ["s'endormir", 'present', ["je m'endors", "tu t'endors", "il s'endort", 'nous nous endormons', 'vous vous endormez', "ils s'endorment"]],
  ['se mettre', 'present', ['je me mets', 'tu te mets', 'il se met', 'nous nous mettons', 'vous vous mettez', 'ils se mettent']],
];

describe('hand-written conjugation tables', () => {
  it('has a good spread of rows', () => {
    expect(ROWS.length).toBeGreaterThan(200);
  });

  it.each(ROWS.map(([inf, form, expected]) => [`${inf} · ${form}`, inf, form, expected] as const))(
    '%s',
    (_name, inf, form, expected) => {
      const verb = findVerb(inf);
      expect(verb, `${inf} is not in the verb list`).toBeDefined();
      const subjects: (SubjectId | null)[] = form === 'participe-present' || form === 'participe-passe'
        ? [null]
        : form === 'imperatif'
          ? IMP
          : verb!.impersonal
            ? ['il']
            : SIX;
      const got = subjects.map(s => conjugate(verb!, form, s)?.phrase);
      expect(got).toEqual(expected);
    },
  );
});

describe('agreement and alternatives', () => {
  const aller = findVerb('aller')!;
  const laver = findVerb('se laver')!;
  const payer = findVerb('payer')!;
  const espérer = findVerb('espérer')!;
  const sortir = findVerb('sortir')!;
  const arriver = findVerb('arriver')!;

  it('agrees the participle of an être verb with a known subject', () => {
    expect(conjugate(aller, 'passe-compose', 'elle')?.answer).toBe('est allée');
    expect(conjugate(aller, 'passe-compose', 'elles')?.answer).toBe('sont allées');
    expect(conjugate(aller, 'passe-compose', 'ils')?.answer).toBe('sont allés');
    expect(conjugate(aller, 'passe-compose', 'il')?.answer).toBe('est allé');
  });

  it('accepts both genders for je, tu, nous and vous', () => {
    const je = conjugate(aller, 'passe-compose', 'je')!;
    expect([je.answer, ...je.alts]).toEqual(['suis allé', 'suis allée']);
    const nous = conjugate(aller, 'passe-compose', 'nous')!;
    expect(nous.answer).toBe('sommes allés');
    expect(nous.alts).toEqual(expect.arrayContaining(['sommes allées', 'sommes allé', 'sommes allée']));
  });

  it('agrees a reflexive participle', () => {
    expect(conjugate(laver, 'passe-compose', 'elle')?.phrase).toBe("elle s'est lavée");
    expect(conjugate(laver, 'passe-compose', 'elles')?.phrase).toBe('elles se sont lavées');
    expect(conjugate(laver, 'plus-que-parfait', 'elle')?.phrase).toBe("elle s'était lavée");
  });

  it('does not agree a reflexive participle that the grammar leaves alone', () => {
    const parler = findVerb('se parler')!;
    expect(conjugate(parler, 'passe-compose', 'elles')?.phrase).toBe('elles se sont parlé');
  });

  it('never agrees the participle after avoir', () => {
    expect(conjugate(findVerb('manger')!, 'passe-compose', 'elles')?.phrase).toBe('elles ont mangé');
  });

  it('drills être for a verb that takes either and also accepts avoir', () => {
    const c = conjugate(sortir, 'passe-compose', 'il')!;
    expect(c.answer).toBe('est sorti');
    expect(c.alts).toContain('a sorti');
  });

  it('gives the other accepted spelling of payer', () => {
    const c = conjugate(payer, 'present', 'je')!;
    expect(c.answer).toBe('paie');
    expect(c.alts).toEqual(['paye']);
    expect(conjugate(payer, 'futur-simple', 'je')!.alts).toEqual(['payerai']);
    expect(conjugate(payer, 'imperatif', 'tu')!.alts).toEqual(['paye']);
  });

  it('gives the other accepted future of espérer', () => {
    expect(conjugate(espérer, 'futur-simple', 'je')!.alts).toEqual(['espèrerai']);
  });

  it('has the être forms of an être verb in every compound tense', () => {
    expect(conjugate(arriver, 'plus-que-parfait', 'nous')?.answer).toBe('étions arrivés');
    expect(conjugate(arriver, 'futur-anterieur', 'tu')?.answer).toBe('seras arrivé');
    expect(conjugate(arriver, 'conditionnel-passe', 'elle')?.answer).toBe('serait arrivée');
    expect(conjugate(arriver, 'subjonctif-passe', 'ils')?.answer).toBe('soient arrivés');
  });

  it('gives a participle all four agreements for an être verb, one for an avoir verb', () => {
    const c = conjugate(aller, 'participe-passe', null)!;
    expect([c.answer, ...c.alts]).toEqual(['allé', 'allée', 'allés', 'allées']);
    expect(conjugate(findVerb('manger')!, 'participe-passe', null)!.alts).toEqual([]);
  });

  it('has no imperative for a verb that has none, and only il for an impersonal one', () => {
    expect(conjugate(findVerb('pouvoir')!, 'imperatif', 'tu')).toBeNull();
    expect(conjugate(findVerb('falloir')!, 'present', 'je')).toBeNull();
    expect(conjugate(findVerb('falloir')!, 'present', 'il')?.phrase).toBe('il faut');
    expect(conjugate(findVerb('manger')!, 'imperatif', 'il')).toBeNull();
  });
});
