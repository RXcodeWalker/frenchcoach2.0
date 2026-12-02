import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_VERBS,
  CONJUGATE_HUB_PATH,
  HUB_PATH,
  LEAF_PATHS,
  TENSE_ORDER,
  buildVerbDrill,
  conjugateVerbPath,
  getSeoForPath,
  getVerbBySlug,
  normalizeVerbQuery,
} from '../index';

const REQUIRED_INFINITIVES = [
  'être',
  'avoir',
  'aller',
  'faire',
  'pouvoir',
  'vouloir',
  'devoir',
  'savoir',
  'connaître',
  'voir',
  'venir',
  'prendre',
  'mettre',
  'dire',
  'lire',
  'écrire',
  'boire',
  'manger',
  'parler',
  'finir',
  'choisir',
  'attendre',
  'vendre',
  'se lever',
  "s'appeler",
  'partir',
  'sortir',
  'dormir',
  'ouvrir',
  'courir',
  'recevoir',
  'vivre',
  'suivre',
  'croire',
  'falloir',
  'pleuvoir',
  "s'asseoir",
  'se souvenir',
  'se taire',
  'plaire',
  'valoir',
  'résoudre',
  'vaincre',
  'acquérir',
  'cueillir',
  'haïr',
  'devenir',
  'tomber',
];

describe('conjugate verb dataset', () => {
  it('contains at least 165 essential verbs with unique slugs and infinitives', () => {
    expect(ALL_VERBS.length).toBeGreaterThanOrEqual(165);
    const slugs = ALL_VERBS.map((v) => v.slug);
    const infinitives = ALL_VERBS.map((v) => v.infinitive);
    expect(new Set(slugs).size).toBe(ALL_VERBS.length);
    expect(new Set(infinitives).size).toBe(ALL_VERBS.length);
  });

  it('includes every essential French verb specified in the curriculum list', () => {
    const infinitiveSet = new Set(ALL_VERBS.map((v) => v.infinitive));
    for (const inf of REQUIRED_INFINITIVES) {
      expect(infinitiveSet.has(inf), `missing verb: ${inf}`).toBe(true);
    }
  });

  it('resolves every relatedSlug to an existing verb other than itself', () => {
    for (const verb of ALL_VERBS) {
      expect(verb.relatedSlugs.length).toBeGreaterThanOrEqual(3);
      for (const rel of verb.relatedSlugs) {
        expect(rel, `${verb.slug} links to itself`).not.toBe(verb.slug);
        expect(getVerbBySlug(rel), `${verb.slug} has broken relatedSlug "${rel}"`).toBeDefined();
      }
    }
  });

  it('has valid conjugation segments, spoken text, and examples for all 7 tenses plus periphrastic forms', () => {
    for (const verb of ALL_VERBS) {
      expect(verb.patternNote.length).toBeGreaterThan(20);
      expect(verb.futurProche.forms.length).toBeGreaterThan(0);
      expect(verb.passeRecent.forms.length).toBeGreaterThan(0);
      expect(verb.futurProche.example.fr.length).toBeGreaterThan(5);
      expect(verb.passeRecent.example.fr.length).toBeGreaterThan(5);

      for (const tenseKey of TENSE_ORDER) {
        const tense = verb.tenses[tenseKey];
        expect(tense.example.fr.length, `${verb.slug} ${tenseKey} example fr`).toBeGreaterThan(5);
        expect(tense.example.en.length, `${verb.slug} ${tenseKey} example en`).toBeGreaterThan(5);

        if (tenseKey === 'imperatif' && (verb.impersonal || verb.slug === 'pouvoir' || verb.slug === 'devoir')) {
          expect(tense.forms).toHaveLength(0);
          expect(tense.note).toBeTruthy();
        } else {
          expect(tense.forms.length, `${verb.slug} ${tenseKey} forms`).toBeGreaterThan(0);
        }

        for (const form of tense.forms) {
          expect(form.segments.map((s) => s.text).join('')).toBe(form.verbText);
          expect(form.spoken).not.toMatch(/\([es]\)/);
          expect(form.spoken).not.toContain('/');
        }
      }
    }
  });

  it('accurately conjugates high-frequency irregular, stem-changing, and reflexive verbs', () => {
    const presentOf = (slug: string) => getVerbBySlug(slug)!.tenses.present.forms.map((f) => f.display);
    const pcOf = (slug: string) => getVerbBySlug(slug)!.tenses.passe_compose.forms.map((f) => f.display);
    const futurOf = (slug: string) => getVerbBySlug(slug)!.tenses.futur_simple.forms.map((f) => f.display);
    const subjOf = (slug: string) => getVerbBySlug(slug)!.tenses.subjonctif.forms.map((f) => f.display);
    const impOf = (slug: string) => getVerbBySlug(slug)!.tenses.imperatif.forms.map((f) => f.display);

    expect(presentOf('etre')).toEqual([
      'je suis',
      'tu es',
      'il / elle / on est',
      'nous sommes',
      'vous êtes',
      'ils / elles sont',
    ]);
    expect(subjOf('etre')).toEqual([
      'que je sois',
      'que tu sois',
      "qu'il / qu'elle soit",
      'que nous soyons',
      'que vous soyez',
      "qu'ils / qu'elles soient",
    ]);
    expect(presentOf('avoir')[0]).toBe("j'ai");
    expect(pcOf('avoir')[0]).toBe("j'ai eu");
    expect(futurOf('avoir')[0]).toBe("j'aurai");

    expect(presentOf('aller')).toEqual([
      'je vais',
      'tu vas',
      'il / elle / on va',
      'nous allons',
      'vous allez',
      'ils / elles vont',
    ]);
    expect(pcOf('aller')[0]).toBe('je suis allé(e)');
    expect(impOf('aller')).toEqual(['va', 'allons', 'allez']);

    expect(presentOf('faire')[4]).toBe('vous faites');
    expect(presentOf('faire')[5]).toBe('ils / elles font');
    expect(presentOf('dire')[4]).toBe('vous dites');

    expect(presentOf('manger')[3]).toBe('nous mangeons');
    expect(presentOf('commencer')[3]).toBe('nous commençons');
    expect(futurOf('acheter')[0]).toBe("j'achèterai");
    expect(futurOf('preferer')[0]).toBe('je préférerai');
    expect(futurOf('envoyer')[0]).toBe("j'enverrai");

    expect(presentOf('se-lever')[0]).toBe('je me lève');
    expect(pcOf('se-lever')[1]).toBe("tu t'es levé(e)");
    expect(impOf('se-lever')).toEqual(['lève-toi', 'levons-nous', 'levez-vous']);

    expect(presentOf('s-appeler')[0]).toBe("je m'appelle");
    expect(presentOf('s-habiller')[0]).toBe("je m'habille");

    expect(presentOf('falloir')).toEqual(['il / elle / on faut']);
    expect(subjOf('falloir')).toEqual(["qu'il / qu'elle faille"]);
    expect(pcOf('pleuvoir')).toEqual(['il / elle / on a plu']);
    expect(pcOf('naitre')[0]).toBe('je suis né(e)');
    expect(pcOf('mourir')[2]).toBe('il / elle / on est mort(e)');
    expect(presentOf('recevoir')[0]).toBe('je reçois');
    expect(pcOf('recevoir')[0]).toBe("j'ai reçu");

    // Tricky new irregulars & pronominals
    expect(presentOf('s-asseoir')[0]).toBe("je m'assieds");
    expect(pcOf('s-asseoir')[3]).toBe('nous nous sommes assis(e)s');
    expect(futurOf('s-asseoir')[0]).toBe("je m'assiérai");
    expect(impOf('s-asseoir')).toEqual(['assieds-toi', 'asseyons-nous', 'asseyez-vous']);

    expect(presentOf('se-souvenir')[5]).toBe('ils / elles se souviennent');
    expect(pcOf('se-souvenir')[2]).toBe("il / elle / on s'est souvenu(e)");
    expect(subjOf('se-souvenir')[3]).toBe('que nous nous souvenions');

    expect(presentOf('se-taire')[3]).toBe('nous nous taisons');
    expect(pcOf('se-taire')[3]).toBe('nous nous sommes tu(e)s');
    expect(impOf('se-taire')).toEqual(['tais-toi', 'taisons-nous', 'taisez-vous']);

    expect(presentOf('plaire')[2]).toBe('il / elle / on plaît');
    expect(pcOf('plaire')[0]).toBe("j'ai plu");

    expect(presentOf('valoir')[0]).toBe('je vaux');
    expect(futurOf('valoir')[2]).toBe('il / elle / on vaudra');
    expect(subjOf('valoir')[2]).toBe("qu'il / qu'elle vaille");

    expect(presentOf('resoudre')[3]).toBe('nous résolvons');
    expect(futurOf('resoudre')[0]).toBe('je résoudrai');
    expect(pcOf('resoudre')[0]).toBe("j'ai résolu");

    expect(presentOf('vaincre')[2]).toBe('il / elle / on vainc');
    expect(presentOf('vaincre')[3]).toBe('nous vainquons');
    expect(pcOf('vaincre')[0]).toBe("j'ai vaincu");

    expect(presentOf('hair')[0]).toBe('je hais');
    expect(presentOf('hair')[3]).toBe('nous haïssons');
    expect(impOf('cueillir')[0]).toBe('cueille');
    expect(futurOf('cueillir')[0]).toBe('je cueillerai');
    expect(presentOf('acquerir')[5]).toBe('ils / elles acquièrent');
    expect(pcOf('devenir')[2]).toBe('il / elle / on est devenu(e)');
    expect(pcOf('tomber')[0]).toBe('je suis tombé(e)');
  });

  it('supports accent-insensitive lookup and builds valid 5-question drills', () => {
    expect(normalizeVerbQuery('Être')).toBe('etre');
    expect(getVerbBySlug('être')?.slug).toBe('etre');
    expect(getVerbBySlug('connaître')?.slug).toBe('connaitre');

    for (const verb of ALL_VERBS) {
      const drill = buildVerbDrill(verb);
      expect(drill).toHaveLength(5);
      for (const q of drill) {
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options.length);
        expect(q.spoken).not.toMatch(/\([es]\)/);
      }
    }
  });

  it('satisfies the SEO & path export contract', () => {
    expect(HUB_PATH).toBe('/conjugate');
    expect(CONJUGATE_HUB_PATH).toBe('/conjugate');
    expect(LEAF_PATHS).toHaveLength(ALL_VERBS.length);

    const allPaths = [HUB_PATH, ...LEAF_PATHS];
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const path of allPaths) {
      const seo = getSeoForPath(path);
      expect(seo, path).toBeDefined();
      expect(getSeoForPath(path)).toBe(seo); // stable identity across calls
      expect(seo!.canonicalPath).toBe(path);
      expect(seo!.robots).toBe('index, follow');
      expect(seo!.title.length).toBeLessThanOrEqual(75);
      expect(seo!.description.length).toBeGreaterThanOrEqual(80);
      expect(seo!.description.length).toBeLessThanOrEqual(190);
      titles.add(seo!.title);
      descriptions.add(seo!.description);
      expect(seo!.jsonLd?.some((b) => b['@type'] === 'BreadcrumbList')).toBe(true);
    }

    expect(titles.size).toBe(allPaths.length);
    expect(descriptions.size).toBe(allPaths.length);
    expect(getSeoForPath(conjugateVerbPath('etre'))?.title).toContain('être');
    expect(getSeoForPath('/conjugate/unknown-verb')).toBeUndefined();
  });

  it('never imports Learn, exam, or past paper banks', () => {
    const files = [
      'types.ts',
      'conjugationEngine.ts',
      'verbsRegular.ts',
      'verbsStemReflexive.ts',
      'verbsIrregular.ts',
      'verbs.ts',
      'paths.ts',
      'seo.ts',
      'index.ts',
    ];
    for (const file of files) {
      const source = readFileSync(join(process.cwd(), 'src/data/reference/conjugate', file), 'utf-8');
      expect(source).not.toMatch(/data\/learn|data\/exam|pastPaper|questionBank/i);
    }
  });
});
