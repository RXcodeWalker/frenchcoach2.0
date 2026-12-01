import { slug } from '../../domain/gender/rules';
import type { GenderLevel, Twin } from '../../domain/gender/types';

/**
 * Words that are spelt the same and change meaning with the gender: le tour is
 * a trip, la tour is a tower. Each one is worth learning as a pair. Ids are
 * permanent (`slug(fr)`).
 */
const t = (fr: string, m: string, f: string, level: GenderLevel): Twin => ({ id: slug(fr), fr, m, f, level });

export const TWINS: readonly Twin[] = [
  t('livre', 'book', 'pound (weight or money)', 'A1'),
  t('tour', 'tour, turn, trick', 'tower', 'A1'),
  t('poste', 'job, position, set (le poste de télévision)', 'post office, mail', 'A1'),
  t('mode', 'way, mode', 'fashion', 'A1'),
  t('manche', 'handle', 'sleeve', 'A2'),
  t('mort', 'dead man', 'death', 'A2'),
  t('poêle', 'stove', 'frying pan', 'A2'),
  t('vapeur', 'steamship', 'steam', 'B1'),
  t('voile', 'veil', 'sail', 'B1'),
  t('vase', 'vase', 'mud, silt', 'B1'),
  t('critique', 'critic (a man)', 'criticism, review', 'B1'),
  t('mémoire', 'dissertation, report', 'memory', 'B1'),
  t('physique', 'physique, looks', 'physics', 'B1'),
  t('moule', 'mould, baking tin', 'mussel', 'B1'),
  t('page', 'page boy', 'page of a book', 'B1'),
  t('somme', 'nap', 'sum, amount', 'B1'),
  t('pendule', 'pendulum', 'clock', 'B1'),
  t('garde', 'guard (a man)', 'guard duty, care', 'B1'),
];
