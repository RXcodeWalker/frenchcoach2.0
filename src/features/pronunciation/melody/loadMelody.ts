/**
 * The one way into Melody Mirror's analysis code (ADR 0017; plan §1.5): a
 * dynamic import, so the DSP is downloaded only when Melody Mirror opens —
 * never with the Lab home or at startup. One retry, and a failure is not
 * cached (like `lazyScreen`), so going back online and trying again works.
 * `voiceVisualsIsolation.test.ts` pins that nothing else imports it.
 */

export type MelodyEngine = typeof import('../../../domain/pronunciation/melody/buildMelody');

let engine: Promise<MelodyEngine> | null = null;

export function loadMelodyEngine(): Promise<MelodyEngine> {
  if (!engine) {
    engine = import('../../../domain/pronunciation/melody/buildMelody')
      .catch(() => import('../../../domain/pronunciation/melody/buildMelody'))
      .catch((err: unknown) => {
        engine = null;
        throw err;
      });
  }
  return engine;
}
