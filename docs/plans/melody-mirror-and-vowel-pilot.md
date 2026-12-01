# Melody Mirror and Vowel Pilot — plan

Status (2026-11-30): **Stages 0–2 built** (ADR 0018, DSP core, Melody Mirror behind flag `melodyMirror`, `live` since 2026-11-30 by the owner's decision, before any real-phone run).
Owner took every recommendation in §9: Q3 static zones, Q4 no caption, Q7 existing recordings only (Q1, Q2, Q5 apply to the
Vowel Pilot gate, not yet run; Q6 later). Stage 2b built the same day: "See the melody" on `LabPractice`'s Compare step draws the take just checked
(`melody/TakeMelody.tsx`, shared `useNativeMelody`). Stages 3–5 (Vowel Pilot) are not built.
Built differently from the text below: the alignment trust test is `relativeCost` (path cost over chance), because the absolute
mean step cost could not tell a matching take from a different one on synthetic data; the native and learner audio both go
through `normalizeToWav16kMono` (no separate resampler); `dsp/formants.ts` and `vowelNorm.ts` wait for Stage 3.

Two on-device voice visuals for the Pronunciation Lab. **Melody Mirror:** the learner's pitch curve drawn over a native
speaker's. **Vowel Pilot:** a live dot showing where the learner's vowel sits (F1/F2), with target zones placed on the learner's own
calibrated vowel space. Ship order: Melody Mirror first. Vowel Pilot is built only if its feasibility gate (§4) says so.

Owner rules in force: feedback-only shapes and visuals, never a word verdict (owner D1, ADR 0010); every threshold `UNVALIDATED`;
nothing leaves the device; record controls inside `SpeakingConsentGate`; no right/wrong; nothing under `src/domain/igcse/` is touched.

## 0. What already exists (reuse, don't rebuild)

| Need | Already in the repo |
|---|---|
| Raw mic samples, no decode | `useAudioBlobRecorder({ captureWav: true })` → `useMicLevel`'s capture (mono, at the context rate, usually 48 kHz) |
| 16 kHz mono PCM from any blob | `normalizeToWav16kMono` + `readWavPcm16Mono` (`domain/pronunciation/audioNormalizer.ts`) |
| Speech/silence spans | `trimSilence` (`domain/examPronunciation/trim.ts`, already used on-device by `answerPauses.ts`) |
| Native audio | Henri MP3s (24 kHz mono, 48 kbit/s) in the public `tts-audio` bucket, path from `voiceKey.ts`; `recordedLineUrl(text)` |
| Native audio readable by `fetch` | The service worker's `recordedVoice` route fetches the whole file **with CORS** and caches it, so `fetch(url).arrayBuffer()` from the page is readable, and works offline once the line has been played |
| Mic hygiene | `useMicSilence`, `useScreenWakeLock`, `trackMicPermission`, `useSpaceToRecord`, `RecordControl` |
| Lab home with one view at a time | `screens/LearnSounds.tsx` (`View` union), tiles in `SoundsHome` |
| Families and pairs | `SoundFamilyId` `uOu`, `eAccents`, `nasalAn`/`nasalOn`/`nasalIn`; `MINIMAL_PAIRS` (tu/tout, rue/roue, vent/vont, bon/banc…) |

Neither feature calls Azure, so the Lab rule "a new Lab recording surface must send `source: 'pronunciation_lab'`" does **not**
apply: they spend no allowance, need no `useLabAllowance`, and work for guests and offline (Melody Mirror only for lines already
cached). This is a selling point — unlimited practice that costs nothing.

## 1. DSP approach

### 1.1 Library vs hand-written: hand-written

| Option | Verdict |
|---|---|
| `pitchfinder` (YIN/AMDF) | Pitch only, ~60 lines we'd own anyway; no formants, no MFCC. Not worth a dependency. |
| `meyda` | MFCC yes, formants/pitch no; tens of KB for one feature. |
| `essentia.js` (WASM) | Has everything; ~2–3 MB WASM. Absurd for a phone PWA. |
| **Hand-written TS** | ~600 lines, pure, unit-testable against synthetic signals, no licence/maintenance risk. **Chosen.** |

Estimated cost: DSP core ≈ 10 KB minified / ≈ 4 KB gzip; Melody UI ≈ 8–12 KB gzip; Vowel Pilot UI ≈ 8 KB gzip. All in lazy chunks
(§1.5); startup bytes: zero.

### 1.2 Pitch (Melody Mirror)

- **Algorithm: YIN** (cumulative-mean-normalised difference, absolute threshold, parabolic interpolation), difference function via
  FFT autocorrelation so a 5 s clip is cheap on a low-end phone.
- **Signal:** 16 kHz mono (the existing normaliser output — same path for learner and native audio).
- **Frame / hop:** 40 ms window (640 samples; ≥ 2 periods at the 60 Hz floor), 10 ms hop.
- **Search range:** 60–500 Hz (Henri ~90–150 Hz; teen and female voices up to ~400 Hz in lively speech).
- **Voicing:** a frame is voiced when YIN's aperiodicity < threshold **and** frame RMS is above `trimSilence`'s speech gate.
- **Octave errors:** a Viterbi pass over the top 2 YIN candidates per frame with a jump cost in semitones, then a 5-frame median.
  Unvoiced gaps under 60 ms are bridged; longer gaps break the line (no invented pitch through consonants).
- **Speaker normalisation:** semitones relative to the speaker's own median f0 over voiced frames. This removes the male-TTS vs
  teen-girl difference (~1 octave) without flattening anyone's range: a flat voice should *look* flat, that is the feedback.
- **Prototype (2026-11-29, synthetic glottal-pulse vowels, 80–400 Hz, two vowel qualities):** YIN's 95th-percentile frame error
  was **≤ 1.9 % even at 10 dB SNR** white noise (clean: < 1 %). The 3 % target is comfortably reachable.

### 1.3 Formants (Vowel Pilot)

- **Algorithm:** pre-emphasis (0.97) → Gaussian window (25 ms) → **Burg LPC** → polynomial roots (Durand–Kerner, warm-started from
  the previous frame's roots for live use) → pole frequency/bandwidth → keep poles with bandwidth < 450 Hz.
- **Signal:** decimate to 2 × the speaker's formant ceiling (default ceiling 5 000 Hz → 10 kHz; 5 500 Hz → 11 kHz for higher
  voices); ceiling picked per speaker during calibration (try 4 500–6 500 Hz, keep the one with the steadiest calibration tracks —
  the standard per-speaker ceiling method).
- **Multi-order consensus:** run LPC at orders 10/12/14/16, keep the order whose F1/F2 tracks are steadiest over the last ~150 ms.
- **Abstain, never guess:** if orders disagree, the pole pattern looks merged (one wide pole below 1 100 Hz and no F2 under
  1 600 Hz on a back vowel's frame), or the frame is unvoiced/too quiet, the dot **fades out**. A missing dot is honest; a dot on
  the wrong side of the chart is a lie.
- **Prototype result — read this before building:**
  - Naive LPC (order 12, pick the first two poles): F2 median error 1–8 %, but **≈ 20–30 % of synthetic vowel tokens had a gross F2
    error (> 15 %)**, almost all on **/u/ (ou), /o/, /ɔ/**: at 15–20 dB SNR F1 and F2 merge into one pole and "F2" is read from F3
    (~2 400–3 100 Hz). That would draw *ou* next to *i* — exactly inverting the *u/ou* contrast the feature exists for.
  - Burg with Praat-style settings alone: no better.
  - Bandwidth filter + multi-order consensus: gross errors roughly halved (to ~10–20 %), **/u/ still failed 2–4 of 6 tokens** at
    some f0s.
  - F1 is biased up 15–17 % at f0 ≈ 320 Hz (harmonics capture the LPC peak) — the known high-voice LPC weakness, i.e. many teen
    and female learners.
  - So the abstain rule and the gate are not optional polish; they are the feature.
- **Speaker normalisation:** Watt–Fabricius S-centroid in log-Hz, from **"ee" and "ah" only**, with the third corner (/u′/) derived
  from /i/'s F1 as the method prescribes. Calibrating on English "oo" would bake in the error we're teaching against: British
  teens' "oo" (GOOSE-fronting) sits between French *u* and *ou*. Bark/log scale on the chart so equal distances look equal.

### 1.4 Alignment (Melody Mirror)

The two takes differ in speed, pauses and voice. Plan:

1. Trim leading/trailing silence on both (`trimSilence`).
2. **Align on MFCCs, never on pitch.** 13 MFCCs (25 ms / 10 ms, 26 mel bands, cepstral mean normalisation) for both; **banded DTW**
   (Sakoe–Chiba, 20 % of the longer length, slope-limited). A 5 s sentence is ~500 × 500 cells, < 50 ms. Aligning on the pitch
   curves would warp the learner's melody until it resembles the native one — erasing the very difference we want to show.
3. Map every learner pitch frame onto the native clock through the path; the native timeline is the x-axis.
4. **Fallback:** if the DTW's mean step cost is above a cut-off (different words, mostly silence, a clipped take) the alignment is
   not trusted: stretch the learner's speech span linearly over the native one and add a quiet "rough alignment" note.
5. Native word boundaries are not stored with the recordings, so v1 shows the sentence text under the chart, not word labels
   (owner question Q6).

### 1.5 Module layout and lazy loading

- `src/domain/pronunciation/dsp/` — pure, no DOM, no app imports (ESLint block like `lab/`): `fft.ts`, `resample.ts`,
  `pitch.ts`, `pitchSmooth.ts`, `mfcc.ts`, `dtw.ts`, `formants.ts`, `vowelNorm.ts`, `config.ts` (`VOICE_DSP_CONFIG` — every number,
  `UNVALIDATED`, hash-pinned by `VOICE_DSP_VERSION` like `LAB_THRESHOLDS_VERSION`).
- Feature code reaches it **only** through `features/pronunciation/voiceVisuals/loadDsp.ts` (`import()` with one retry, like
  `lazyScreen`), so opening the Lab home costs nothing until Melody or Vowel opens. A test pins that no file statically imports
  `domain/pronunciation/dsp/`.
- Main thread in v1. Melody analyses after the take (~100–300 ms on a low-end phone → a "Drawing…" state). Vowel Pilot's live
  budget is ~5 ms per 25 ms frame; the gate measures it (§4), and only a fail moves it to a Worker.
- Nothing is stored: no curve, no vowel position, no calibration. Vowel Pilot re-calibrates every sitting (another room or phone
  changes the frame anyway). Audio lives in memory only for the life of the view.

## 2. Melody Mirror — UI

A view in `LearnSounds` (`{ kind: 'melody', sentence }`), opened from a **Melody** tile on `SoundsHome` (sentence picker = the
existing model-answer/benchmark sentences that have a recording) and, in a later stage, from `LabPractice`'s Compare step using the
take already made.

1. **Listen** — ▶ Native (`PlayButton`). The native curve is computed on first open (fetch + decode the same MP3) and drawn.
2. **Say it** — `RecordControl` inside `SpeakingConsentGate`, `useSpaceToRecord`, max 15 s.
3. **See** — one SVG chart: native line (muted ink, thicker), "You" line (action colour), semitones re each speaker's median on y
   (±12 st, no axis numbers), native time on x, the sentence underneath. Buttons: ▶ Native, ▶ You (`clipPlayer`), ▶ Both
   (native then you), Try again.
- **Never:** a similarity score, a DTW distance, a %, colour-coded "good/bad" segments, a tick, a chime, an XP award, "match",
  "correct", "wrong", "better". Copy test (`melodyCopy.test.ts`) bans those words; a type test fails if the display shape gains a
  number field other than the plotted points.
- **Honest failure states (not verdicts):** "Couldn't hear a clear voice — try a quieter spot" (< 30 % voiced frames); "No native
  recording for this sentence yet" (missing line → no browser voice: speech synthesis can't be analysed); "rough alignment" note
  (§1.4 fallback).
- **Accessibility:** `aria-label` describing what the chart is; `prefers-reduced-motion` → no draw-in animation; Design System v2
  role tokens only (`labDesignRules.test.ts` extends to the new folder).

## 3. Vowel Pilot — UI (only if §4 says build)

A view in `LearnSounds` (`{ kind: 'vowels', pair }`), tile on `SoundsHome`.

1. **Room check** — 2 s of quiet. If the noise floor is too high: "This room is a bit loud for Vowel Pilot" + try again. It's about
   the room, never the learner.
2. **Calibrate** — "Say a long *ee*, as in *see*" (3 s), then "a long *ah*, as in *father*" (3 s). Sanity check: if the two points
   are implausibly close, redo. Picks the formant ceiling (§1.3).
3. **Pick a pair** — only contrasts that passed the gate: *u / ou* (tu/tout), *é / è* (été/fête — è taught in closed syllables,
   where it is stable), maybe *an / on* (§4.4).
4. **Steer** — live chart (front on the left, open at the bottom, like the IPA chart), two soft target zones labelled with an
   example word (▶ Henri's recording of it), a dot with a short fading trail while voiced; the dot fades when the tracker abstains.
   Stop button; auto-stop after 60 s; mic released on leave.
- **Position, not pass/fail:** zones never light up, no "you're in!", no chime, no count of hits. A zone is a landmark. (Lighting a
  zone whose size is `UNVALIDATED` would claim a verdict the numbers can't back — owner question Q3.)
- **Mic capture:** its own small hook `useLiveVowel` — `getUserMedia` with `echoCancellation`, `noiseSuppression` and
  `autoGainControl` **off** (spectral noise suppression smears formants; iOS may ignore the request — the gate records which),
  one `AudioContext` + `AnalyserNode` polled per animation frame; no `MediaRecorder`, no blob, nothing kept. It must call
  `useMicSilence`, `useScreenWakeLock`, `trackMicPermission`, sit inside `SpeakingConsentGate` and use `useSpaceToRecord` (start/stop).
- **Target centres** live in `domain/pronunciation/vowels/targets.ts` in normalised units, from published French vowel formant
  measurements (source to be named in the file and checked, e.g. a peer-reviewed corpus study of Parisian French vowels; no number
  guessed), zone radii `UNVALIDATED`.
- Not offered in Junior (child voices, f0 ~250–300 Hz, are where LPC is weakest).

## 4. Vowel Pilot feasibility gate (decides build vs drop)

### 4.1 The test

Real phone recordings through **the exact browser capture chain we would ship** (not a voice-memo app — different processing and
codec). A hidden, admin-only route `/admin/vowel-gate` records sustained vowels and carrier words as WAV and **downloads them to the
phone** — nothing is uploaded. A Node script (`npm run vowels:gate -- <folder>`) runs `dsp/formants.ts` + `vowelNorm.ts` on them and
writes a report.

- **Speakers:** ≥ 6 — at least 2 confident French speakers (without them we can't tell "tracker failed" from "speaker didn't make the
  contrast"), ≥ 2 teens 13–17, both sexes.
- **Phones:** ≥ 3 — one low-end Android, one iPhone, one mid-range Android.
- **Rooms:** quiet bedroom, and a realistic noisy one (kitchen with TV / classroom chatter, ~10–15 dB SNR — measured by the room check).
- **Items per speaker:** calibration (ee, ah, 2 s quiet); 5 tokens each, isolated and in words: *u/ou* (tu/tout, rue/roue,
  dessus/dessous), *é/è* (été/fête, les/lait in closed contexts), *an/on* (vent/vont, sans/son, lent/long), oral vs nasal
  (beau/bon, bonne/bon).

### 4.2 Metrics (per contrast, per phone, per room)

1. **Separability** after normalisation: AUC of a one-dimensional linear discriminant between the two vowels' token medians, per
   speaker.
2. **Gross-error rate:** tokens whose median F2 is > 15 % from the speaker's own clean-room median for that vowel (the prototype's
   failure mode).
3. **Abstain rate:** voiced vowel frames with no dot. High abstain is acceptable up to a point; wrong dots are not.
4. **Dot steadiness:** within-token SD on a steady vowel must be < 1/3 of the distance between the two target centres, or the dot
   wobbles across both zones and steering is impossible.
5. **Speed:** ≥ 15 chart updates per second on the low-end Android.

### 4.3 Decision rule (numbers `UNVALIDATED`, owner-set before the run, never moved after it)

Per contrast: **build** if, for the confident speakers, AUC ≥ 0.90 in the quiet room on every phone and ≥ 0.80 in the noisy room,
gross errors ≤ 5 % of tokens, abstain ≤ 30 %, steadiness passes, and speed passes. **The feature lives or dies on *u/ou*:** if it
fails, Vowel Pilot is dropped (the flag stays `coming-soon`, `dsp/formants.ts` is deleted). If only *é/è* or *an/on* fail, ship
with the contrasts that passed. Noisy room fails but quiet passes → build, with the room check as the guard. Result written to
`verification-log.md` and to §8 of this file; report + per-token summary (formant numbers only, no audio) committed under
`scripts/vowelGate/results/`; audio stays off git (owner question Q2).

### 4.4 Nasal vowels: excluded from the map, with one narrow exception

F1/F2 cannot see the velum: nasalisation adds nasal poles and antiformants and widens F1, so an oral /ɔ/ and nasal /ɔ̃/ can sit at
nearly the same F1/F2. **Oral vs nasal (bon/bonne, beau/bon) is never drawn**; Vowel Pilot says so plainly and points to the Lab's
ear training (already has those pairs). Exception: *an vs on* (/ɑ̃/ vs /ɔ̃/) differ in **quality** too (more open/unrounded vs
rounded/closer), which is the classic English-speaker confusion. It joins the map only if it passes §4.3 on its own, labelled as
"mouth shape for *an* vs *on*", never as a nasality measure. Expect it to be borderline. *in* (/ɛ̃/) is out of v1.

### 4.5 Blind spot to accept up front

*é/è* is weakly contrasted even among native speakers in open syllables (many merge it, the "loi de position"). Target zones for
it are softer evidence than *u/ou*; teach è only in closed syllables (fête, mère) and say "French speakers vary here".

## 5. Files, in order

**Stage 0 — docs (S).** 1 `docs/decisions/0018-voice-visuals-show-shape-never-verdict.md`: ADR 0010 rule 5 says vowel colour and
intonation are never *reported* by exam pronunciation; this ADR scopes the Lab visuals (practice only, no score/flag/word, nothing
stored or sent, never reaches Learn/exam marking, XP or the learner model) so a later session doesn't read them as contradicting
0010. 2 This plan.

**Stage 1 — DSP core (M).** 3 `dsp/config.ts` (+hash test). 4 `fft.ts`, `resample.ts`. 5 `pitch.ts`, `pitchSmooth.ts`.
6 `__tests__/synth.ts` (generators, test-only) + `pitch.test.ts`. 7 ESLint block + isolation test (`dsp/` pure; nothing under
`src/domain/igcse/`, `scripts/scoring/`, `server/` may import it — extend `scoredPipelineBoundary`).

**Stage 2 — Melody Mirror (M).** 8 `dsp/mfcc.ts`, `dsp/dtw.ts` (+tests). 9 `domain/pronunciation/melody/contour.ts` (semitones,
gaps, smoothing) and `melody/align.ts` (DTW path → learner on native clock, fallback) (+tests). 10 `features/pronunciation/
voiceVisuals/loadDsp.ts`, `nativeAudio.ts` (`recordedLineUrl` → fetch → `normalizeToWav16kMono`; in-memory cache per URL).
11 `MelodyChart.tsx`, `MelodyMirror.tsx`, `melodyCopy.ts`. 12 `featureFlags.ts` `melodyMirror: 'coming-soon'`, `LearnSounds` view,
`SoundsHome` tile. 13 Telemetry `melody_mirror_take` (no properties). 14 Component + copy + lazy-import tests. 15 Docs:
`.claude/rules/pronunciation.md` entry, `verification-log.md`.
Stage 2b (S, later): entry from `LabPractice`'s Compare step reusing the take.

**Stage 3 — Vowel gate harness (M).** 16 `dsp/formants.ts`, `dsp/vowelNorm.ts` (+tests). 17 `/admin/vowel-gate` recorder (local
download only). 18 `scripts/vowelGate/` report (+test on synthetic WAVs). **Stage 4 — owner runs the gate**; result recorded.

**Stage 5 — Vowel Pilot UI, only on "build" (M).** 19 `vowels/targets.ts` (sourced). 20 `useLiveVowel.ts`. 21 `VowelChart.tsx`,
`VowelPilot.tsx`, `vowelCopy.ts`. 22 Flag `vowelPilot`, view, tile, telemetry `vowel_pilot_session` (`calibrated`, `too_noisy`
booleans only). 23 Tests + docs.

## 6. Tests (synthetic signals with known answers)

- **Pitch:** pure sines 60–500 Hz; harmonic complexes with the fundamental removed (phone high-pass); glottal-pulse vowels
  80–400 Hz, clean and at 20/10 dB SNR; linear glide 120 → 240 Hz; strong-2nd-harmonic octave trap. **Pass: ≥ 95 % of voiced frames
  within 3 %**. White noise and silence → ≥ 95 % frames unvoiced.
- **Formants:** source-filter vowels (glottal pulses through resonators) at French-vowel F1/F2/F3 for i e ɛ a o ɔ u y ø.
  **Stated tolerance:** at f0 ≤ 250 Hz, clean: F1 within ±10 % (min ±50 Hz), F2 within ±7 % (min ±80 Hz) on the token median;
  at f0 250–350 Hz: F1 ±20 %, F2 ±10 % (the measured LPC high-voice bias). At 20 dB SNR: every frame is either within tolerance
  **or abstained**, and gross errors (F2 > 15 % off) on /u/ and /o/ ≤ 5 % of frames — the test that kills the merged-pole bug.
- **Normalisation:** the same vowel set synthesised at a "male" and a "teen" vocal-tract scale (formants × 1.0 vs × 1.18) lands
  within the zone-radius tolerance after S-centroid normalisation.
- **Alignment:** a synthetic "native" utterance (vowel sequence with a pitch pattern); "learner" = same, non-uniformly
  time-stretched, a 400 ms pause inserted, pitch +7 st. After alignment + normalisation ≥ 90 % of frames within 1 st of native. A
  learner with the final fall replaced by a rise must still end rising after alignment (alignment never erases a difference).
  Different words → fallback flag set.
- **Contracts:** hash-pinned config; no static import of `dsp/`; display shapes carry no score; copy bans verdict words; record
  control renders the consent notice for a `pending` account; no `fetch`/`FormData`/`track(` with audio-derived numbers from
  these folders (privacy test like `labStorePrivacy`).
- **Done when:** the synthetic tests above pass (f0 within 3 %, formants within the stated tolerance), the Vowel Pilot gate result
  is recorded in `verification-log.md` and §8, and `npm run typecheck`, `npm test`, `npm run lint` pass.

## 7. Risks

1. **Merged F1/F2 on back rounded vowels** (measured, §1.3) — the headline contrast. Mitigation: abstain + gate; drop if it fails.
2. **High voices** bias F1 up ~15–20 %; teen and female learners are the majority. Mitigation: per-speaker ceiling, normalisation
   on their own corners, high-f0 tolerance in tests, gate includes teens.
3. **Phone processing:** AGC/noise suppression can't always be turned off (iOS); Bluetooth headsets resample to 8–16 kHz (kills F2
   detail above ~4 kHz — fine — but adds codec smearing). Gate records it; the room check catches the worst.
4. **Henri is one synthetic male voice.** Melody compares against one speaker's reading of each line; many natural melodies exist.
   Copy says "one native reading", never "the correct melody".
5. **Looks like a verdict anyway.** Two curves that don't overlap read as "wrong" to a teen. Mitigation: no score, neutral copy,
   ▶ Both so the ear judges; Q4.
6. **Misalignment** on long or messy takes. Mitigation: one sentence at a time (`ChunkedPractice` already splits), DTW cost
   fallback, "rough alignment" note.
7. **Native lines missing** (catalogue backlog, F0 month spent) → no Melody for that sentence. Picker shows only recorded lines.
8. **Main-thread jank** on low-end Android during Vowel Pilot. Gate measures; Worker if needed.

## 8. Gate result

Not run yet.

## 9. Open owner questions

- **Q1** Who records the gate: you plus which confident French speakers and which teens? (Without ≥ 2 confident speakers the gate
  can't separate tracker error from speaker error.)
- **Q2** Gate audio: keep it off git on your machine (recommended), or commit your own voice's WAVs so the gate can be re-run in CI?
- **Q3** Vowel Pilot zones: static landmarks only (recommended), or may a zone light up when the dot is inside it?
- **Q4** Melody Mirror caption: none in v1 (recommended), or a neutral line describing each curve's end ("rises at the end")?
- **Q5** Gate thresholds in §4.3 (AUC 0.90 quiet / 0.80 noisy, ≤ 5 % gross errors, ≤ 30 % abstain): accept, or set your own —
  before the run, not after.
- **Q6** Word labels under the melody need word timings: add Azure word-boundary output to the "Record voices" workflow (a
  re-record, costs characters) later, or never?
- **Q7** Melody Mirror for AI-corrected sentences: only when the recording already exists (recommended), or let it trigger
  `/api/native-voice` (metered, 20/day, 50k chars/month)?

## 10. Size

| Piece | Size | Notes |
|---|---|---|
| Stage 0 docs | S | ADR + this plan |
| Stage 1 DSP core | M | ~350 lines + ~300 lines of tests |
| Stage 2 Melody Mirror | M | ~10 files, ~800 lines incl. tests; one session |
| Stage 2b Lab entry | S | |
| Stage 3 gate harness | M | admin recorder + Node report |
| Stage 4 gate run | owner time | ~2 h of recording across speakers/phones/rooms |
| Stage 5 Vowel Pilot UI | M | only on "build" |
