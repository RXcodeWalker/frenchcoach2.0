/**
 * Every number the on-device voice DSP uses (Melody Mirror now, Vowel Pilot
 * later — docs/plans/melody-mirror-and-vowel-pilot.md, ADR 0018). One object,
 * so a change to any number is one visible diff.
 *
 * Every value is UNVALIDATED app policy, tuned on synthetic signals only: no
 * real phone recordings have been measured with it yet. A change bumps
 * VOICE_DSP_VERSION and VOICE_DSP_HASH in the same commit
 * (`__tests__/config.test.ts` fails until both change).
 *
 * Nothing here is a Cambridge figure and nothing here can reach marking.
 */

export const VOICE_DSP_CONFIG = {
  /** All analysis runs on 16 kHz mono (what `normalizeToWav16kMono` produces, for the learner and the native line alike). */
  sampleRate: 16_000,
  pitch: {
    /** YIN integration window. */
    windowMs: 25,
    hopMs: 10,
    /** Search range: Henri is ~90–150 Hz, teen and female voices reach ~400 Hz in lively speech. */
    minHz: 60,
    maxHz: 500,
    /** YIN absolute threshold: the first dip of the normalised difference below this is the period. */
    yinThreshold: 0.12,
    /** A frame whose best dip is above this is unvoiced. */
    voicedMaxAperiodicity: 0.25,
    /** Local minima at most this deep are kept as candidates for the octave-error pass. */
    candidateMaxAperiodicity: 0.5,
    maxCandidates: 3,
    /** A frame is loud enough to be voiced if its RMS is at least max(this, relativeToLoudFrames × the 95th-percentile frame RMS). */
    absoluteFloorRms: 0.004,
    relativeToLoudFrames: 0.1,
  },
  smooth: {
    /** Viterbi transition cost per semitone between neighbouring voiced frames (octave errors cost 12×). */
    jumpCostPerSemitone: 0.05,
    /** Extra cost for leaving YIN's own pick (its first dip): sub-harmonics dip just as deep, so they must win on continuity alone. */
    nonPrimaryPenalty: 0.1,
    /** Median filter length, frames. */
    medianFrames: 5,
    /** Unvoiced gaps up to this long are bridged (a consonant inside a phrase); longer gaps break the line. */
    maxBridgeMs: 60,
    /** A voiced run shorter than this is dropped as a blip. */
    minRunMs: 40,
  },
  mfcc: {
    frameMs: 25,
    hopMs: 10,
    fftSize: 512,
    melBands: 26,
    /** Coefficients c1..cN are used (c0, loudness, is dropped). */
    coefficients: 12,
    minHz: 100,
    maxHz: 7_600,
    preEmphasis: 0.97,
  },
  align: {
    /** Sakoe–Chiba band, as a fraction of the longer sequence. */
    bandFraction: 0.25,
    /**
     * DTW path cost relative to chance (`DtwResult.relativeCost`) above which the alignment is not trusted and the
     * learner's speech span is stretched evenly instead ("rough alignment"). Synthetic runs: the same vowels by another
     * voice ≈ 0.60–0.70 (20 dB noise included), one held vowel against five ≈ 0.9+. Absolute cost could not tell them apart.
     */
    maxRelativeCost: 0.8,
  },
  melody: {
    /** Below this share of the learner's speech span voiced, there is not enough voice to draw. */
    minVoicedRatio: 0.3,
    /** The chart's half-height, semitones from each speaker's own median. */
    rangeSemitones: 12,
    /** Longest take analysed. */
    maxTakeSeconds: 15,
  },
} as const;

/** Bump with any change to VOICE_DSP_CONFIG (and update the hash). */
export const VOICE_DSP_VERSION = 'voice-dsp-v1';

/** sha256(JSON.stringify(VOICE_DSP_CONFIG)), pinned by `__tests__/config.test.ts`. */
export const VOICE_DSP_HASH = '18837814a9b0b0e52b2fd32c10934032391c95eccdbaff8d6717358d69467945';
