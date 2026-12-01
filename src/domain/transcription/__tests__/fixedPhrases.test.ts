import { describe, expect, it } from 'vitest';
import { repairFixedPhrases } from '../fixedPhrases';

describe('repairFixedPhrases', () => {
  it('writes « la grasse matinée » when a recogniser wrote « graisse »', () => {
    expect(repairFixedPhrases('Le samedi, je prends la graisse matinée. Donc, je me lève tard.'))
      .toBe('Le samedi, je prends la grasse matinée. Donc, je me lève tard.');
  });

  it('also fixes « gras » and keeps the case', () => {
    expect(repairFixedPhrases('je fais la gras matinée')).toBe('je fais la grasse matinée');
    expect(repairFixedPhrases('Graisse matinée')).toBe('Grasse matinée');
  });

  it('leaves real uses of the words alone and is idempotent', () => {
    const fat = 'Il y a trop de graisse dans ce plat, et le matin je mange gras.';
    expect(repairFixedPhrases(fat)).toBe(fat);
    const ok = 'la grasse matinée';
    expect(repairFixedPhrases(repairFixedPhrases(ok))).toBe(ok);
  });
});
