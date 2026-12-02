/**
 * Port of the backend's `_live_norm` (migration 20261202090000_classe_live.sql): the form two
 * answers are compared in. Case, accents, punctuation, œ/æ and a few spoken fillers are ignored;
 * nothing else. The server is the only marker — this copy exists so the deck editor can show a
 * teacher what an accepted answer reduces to, and refuse one that reduces to nothing. Shared
 * vectors: `__tests__/norm.test.ts` ↔ backend `classe_live_test.sql` Part 1.
 */
const FROM = 'àâäáãåçéèêëíìîïñóòôöõúùûüýÿÀÂÄÁÃÅÇÉÈÊËÍÌÎÏÑÓÒÔÖÕÚÙÛÜÝŸ';
const TO = 'aaaaaaceeeeiiiinooooouuuuyyaaaaaaceeeeiiiinooooouuuuyy';
const MAP = new Map([...FROM].map((ch, i) => [ch, TO[i]]));

export function liveNorm(text: string): string {
  const folded = [...text.replace(/œ/g, 'oe').replace(/Œ/g, 'oe').replace(/æ/g, 'ae').replace(/Æ/g, 'ae')]
    .map((ch) => MAP.get(ch) ?? ch)
    .join('')
    .toLowerCase();
  return folded
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\b(euh|heu|hum|hmm|bah|ben)\b/g, ' ')
    .replace(/ +/g, ' ')
    .trim();
}

/** Does any said/typed alternative match an accepted answer? (Mirror of `_live_say_correct`.) */
export function sayMatches(accept: readonly string[], said: readonly string[]): boolean {
  const keys = new Set(accept.map(liveNorm).filter(Boolean));
  return said.some((s) => {
    const n = liveNorm(s);
    return n !== '' && keys.has(n);
  });
}
