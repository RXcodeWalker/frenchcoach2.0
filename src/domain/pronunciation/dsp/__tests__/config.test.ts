/**
 * Version pin for the voice DSP's numbers (ADR 0017 rule 4): any change to
 * VOICE_DSP_CONFIG fails here until VOICE_DSP_VERSION is bumped and
 * VOICE_DSP_HASH updated in the same commit.
 */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { VOICE_DSP_CONFIG, VOICE_DSP_HASH, VOICE_DSP_VERSION } from '../config';

describe('voice DSP config version pin', () => {
  it('VOICE_DSP_VERSION is voice-dsp-v1', () => {
    expect(VOICE_DSP_VERSION).toBe('voice-dsp-v1');
  });

  it('VOICE_DSP_CONFIG matches the pinned hash', () => {
    const hash = createHash('sha256').update(JSON.stringify(VOICE_DSP_CONFIG)).digest('hex');
    expect(hash, `VOICE_DSP_CONFIG changed — bump VOICE_DSP_VERSION (currently "${VOICE_DSP_VERSION}") and update VOICE_DSP_HASH`).toBe(VOICE_DSP_HASH);
  });

  it('keeps a sane shape: the pitch range covers low male and high teen voices', () => {
    expect(VOICE_DSP_CONFIG.pitch.minHz).toBeLessThanOrEqual(70);
    expect(VOICE_DSP_CONFIG.pitch.maxHz).toBeGreaterThanOrEqual(450);
    expect(VOICE_DSP_CONFIG.pitch.yinThreshold).toBeLessThan(VOICE_DSP_CONFIG.pitch.voicedMaxAperiodicity);
  });
});
