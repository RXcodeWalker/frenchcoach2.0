# Shadow-along — a free, feedback-only mode in the Pronunciation Lab (plan, no code)

Status: **built 2026-11-29** (code + tests; the back-fill run and the Henri measurement are still to do, see §12). Proposed the same day. Owner D1 / ADR 0010 apply: "words we caught", never a right/wrong verdict; every threshold is `UNVALIDATED`. Size: **L**.

## 1. Where it lives — recommendation: add it to the Lab; leave `ShadowingPanel` alone
- `ShadowingPanel` is metered (Azure via `assessPronunciation`), writes XP (`'shadowing'`) and `shad_*` mastery, and sits behind launch scope (pronunciation-lab plan §1.4). Replacing it would delete XP/mastery plumbing for a screen few can reach; a free mode inside it would be a second hidden copy.
- The Lab already has what Shadow-along needs: 6,268 recorded Learn sentences (the catalogue grew since the first count) (`lab-sentences`), `SpeakingConsentGate`, `PlayButton`, the flag, and a rule that it writes no XP. New screen `features/pronunciation/ShadowAlong.tsx`, opened from the sentence picker (`PracticePicker`) and `LabPractice`'s Listen step ("Shadow it").
- Retiring `ShadowingPanel` stays a later owner call (Q4). Its 24 phrases are catalogued, so they get timings for free if it is ever revived.
- **No XP.** "Caught" depends on Chrome's recogniser, which mishears accents; paying XP for it rewards luck and punishes accent. The Lab writes none today; a source would also need an `xp_source_limits` row (a source without one is worth 0). Revisit only with owner data.

## 2. Can timings be captured in the synthesis call at no extra cost? (the budget question)
- `recordVoices.ts` calls Azure's **REST** endpoint (`/cognitiveservices/v1`), which returns audio only. Word boundaries come from the **Speech SDK `WordBoundary` event** (WebSocket, same call, same characters billed) or from batch synthesis (`wordBoundaryEnabled`; I could not confirm F0 supports batch). Not verified here: no Azure key in this session. Needs a 20-line spike (~1k characters).
- Even if the SDK works, it costs a rewrite of `synthesize()` (throttle, retry and tests assume `fetch`) and does nothing for the existing files. Re-synthesising the 2,685 sentences is ≈ 264k+ characters: over half an F0 month, while the catalogue (≈ 830k) is already larger than one month and `/api/native-voice` needs 50k.
- **Recommendation: zero Azure characters.** Force-align the *existing MP3 + its known text* offline in Actions (alignment, not recognition). It times the exact file learners hear, backfills everything, and new lines get timings from the same step. The spike's one use: ~20 sentences re-synthesised with the SDK as ground truth to measure the aligner's error (acceptance ≤ 60 ms median, ≤ 100 ms p95).
- **Licence trap:** torchaudio's `MMS_FA` is CC-BY-NC, and the app sells Premium, so exclude it. Candidates: Montreal Forced Aligner (MIT, French models CC-BY 4.0), or wav2vec2 French (Apache-2.0) with `torchaudio.functional.forced_align`. Pick in the spike (Q2).

## 3. Storage and format — the key scheme does not change
- A sidecar next to the MP3 in `tts-audio`: `v2/henri/<hash>.json`. `voiceKey.ts`, `voice_key.py` and `voice_key_vectors.json` are untouched, so nothing changes in the backend repo (no backend commit). New pure module `src/services/tts/wordTimings.ts` owns `timingsPathFor(mp3Path)` (swap extension), the parser and `activeWordAt`.
- Format v1, ms integers, ~200 B per sentence (≈ 0.6 MB for all of them):
  `{"v":1,"by":"mfa-1","n":9,"dur":3412,"w":[[0,180],[180,420], …]}` — one `[start,end]` per whitespace-delimited word of `normalizeSpokenText(text)`. Punctuation stays on its word, so the client and script split the same way; Azure/aligner tokens (`l'été`, `peut-être`) are folded into those words by the script.
- Parser rejects (→ fallback): wrong `v`, `w.length !== n` or ≠ the displayed word count, non-monotone, end < start, last end > `dur` + 100 ms.
- Fetched lazily, once, when Shadow-along opens a line (public bucket, cached like the MP3; not our server). `ensureBucket` widens `allowed_mime_types` to `application/json` (bucket update call; today it is `['audio/mpeg']`).

## 4. Back-fill and the workflow
- New `scripts/tts/alignVoices.ts` (`npm run voices:timings`, `--dry-run`, `--limit`, `--force-version`): lists `v2/henri/`, maps path → text with the same `collectLines()` + `voiceObjectPath` as `recordVoices.ts`, picks MP3s with no JSON (or an older `by`), downloads, runs the Python aligner over a JSONL manifest, uploads the JSON (`x-upsert: true`, `max-age` 1 day, since a version bump re-aligns). Sources aligned: `lab-sentences` first, then the other multi-word lines. Words are skipped (single word, no use).
- `record-voices.yml`: second job `align` (`needs: record`, `if: !inputs.dry_run`, same `concurrency` group, setup-python, install the aligner, Supabase secrets only — no Azure key), plus a dispatch input `align_only`. The monthly run therefore times whatever it just recorded. First back-fill = one manual dispatch (≈ 3 h of audio; est. well under the 350-min cap).
- The catalogue gains no lines, so `catalogueCoverage` and the 1M guard are unaffected. AI-corrected sentences from `/api/native-voice` have hashed paths and no known text → no timings (fallback below). Timing them would need a worker in the backend: out of scope (Q3).

## 5. Fallbacks — never a dead end
- No JSON / invalid / no recording (browser-voice fallback): the sentence is shown static with a sentence-level progress bar and **no per-word claim**; "caught" lighting still works (it needs no timings). No char-weighted guesses: they would break the ~100 ms promise.
- No `SpeechRecognition` (iOS Safari, Firefox): Listen + highlight only, no mic, one honest line ("Listening along works in Chrome"). Recognition `error`/offline: stop quietly, keep the playback side.
- Mic denied: the Lab's existing wording. Under-13 pending consent: `SpeakingConsentGate` renders the guardian notice instead of the record control (it wraps only the control; Listen needs no mic).

## 6. Runtime design
- **Flow, per sentence:** Listen (Henri, words light on time, mic closed) → Your turn (mic open, a quiet pacing cursor from the timings, words light as heard) → replay or next. Speaking *over* the recording is not in v1: the recogniser would transcribe the loudspeaker (Q1).
- **Highlight sync:** `recordedVoice.ts` gains a read-only `getPlaybackPosition()` (shared `<audio>`; media time, so `playbackRate` 0.67 needs no maths). A rAF loop (not `timeupdate`, which is ~4 Hz) calls `activeWordAt(timings, ms + LEAD_MS)`; `LEAD_MS` starts at 0 and is tuned on a real phone (MP3 priming and output latency are the unknowns). Honour `prefers-reduced-motion` (colour change, no sliding).
- **Recogniser:** a small `useLiveHeard()` wraps `SpeechRecognition` (fr-FR, `interimResults`) and exposes interim + final text. `useRecording` is not reused: it shows final-heavy text, uploads audio and touches Whisper paths. Call `useMicSilence(open)` (sound-voice-recording rule 1). Stop playback before opening the mic (`claimPlayback`).
- **Matching, `domain/pronunciation/lab/caught.ts` (pure):** normalise target and heard — NFC, lower-case, `’`→`'`, split elisions/hyphens (`l'été`→`l'`,`été`), drop punctuation, strip diacritics for comparison, digits→French words (0–99; recognisers output "12" for *douze*), small homophone sets (a/à, ou/où, et/est, sont/son). Then a **monotone** word alignment (LCS, so a repeated *le* never lights two words); a word is caught on exact match, or edit distance ≤ 1 for words ≥ 5 letters (`UNVALIDATED`, one constant, `CAUGHT_VERSION`). Unlit means "not heard yet", never red; no count, no "wrong" (copy goes through the shared mark/band filter; ADR 0005 still holds). Nothing is stored: no audio, no transcript, no history.
- Isolation: the folder stays out of `lightContrast` allow-lists (`labDesignRules`), `lab/` imports nothing from marking (`labIsolation`), no import of `assessPronunciation`/`pronunciationClient` (a new test).

## 7. Files, in order
1. `src/services/tts/wordTimings.ts` + tests (path, parser, `activeWordAt`). 2. `scripts/tts/alignVoices.ts`, the Python aligner under `scripts/tts/align/`, `package.json` script. 3. `ensureBucket` mime change in `recordVoices.ts`. 4. `record-voices.yml` `align` job. 5. **Run it** (dry-run, 20-line spike vs SDK, then the back-fill) and log the measured error in `verification-log.md`. 6. `recordedVoice.ts` `getPlaybackPosition()`. 7. `lab/caught.ts` + tests. 8. `useLiveHeard.ts`, `useWordTimings.ts`. 9. `ShadowAlong.tsx`, `labCopy.ts` strings, picker entry. 10. telemetry event. 11. Docs: `.claude/rules/sound-voice-recording.md` + `pronunciation.md` (sidecar, no key change, no-XP), `docs/systems/` note.

## 8. Tests
- **Timing parse:** valid v1; each rejection rule in §3; sidecar path is the MP3 path with only the extension changed; a vector for a real sentence's word split matches `normalizeSpokenText`.
- **Highlight sync:** `activeWordAt` on boundaries, gaps, before start, after end; a rAF loop with a fake clock stays within 100 ms of the fixture; pause/resume and rate 0.67; a stopped line clears the highlight.
- **Matching:** accents, `’`/`'`, elision, hyphens, digits, homophones, repeated words, a skipped word, interim → final revision, empty transcript, a transcript in English; "an accented mishearing does not light a wrong word" cases; never a red state.
- **Wiring:** gate wraps the mic, not Listen; `useMicSilence`; nothing calls `fetch` to our API, `/api/*`, or `assessPronunciation` (spy); no XP dispatch. Script: `alignVoices` skips existing, retries, aborts on 401, `--dry-run` makes no network call.
- Done-when: `npm run typecheck`, `npm test`, `npm run lint`, plus a manual phone check (Chrome Android + the TWA) of ≤ 100 ms highlight lag.

## 9. PostHog (counts only, add to the telemetry props allow-list)
`shadow_along_round`: `{ timed: boolean, words_total, words_caught, speech_supported: boolean, exit: 'finished'|'left' }`. Answers: use, how often the timed path exists, and recogniser coverage. No text, no transcript.

## 10. Risks
- Aligner error or MP3 priming exceeds 100 ms → measured in step 5 before any UI; the fallback is §5.
- Chrome's recogniser is a Google cloud call, needs network, mishears learners: "caught" is a hint, which is why there is no score.
- Speakers feed the recogniser (hence turn-taking). iOS users never get the mic half.
- Forced alignment on synthetic speech with elision and liaison can mis-time a word; reject lines where aligner confidence is low (→ no JSON → fallback).
- Actions: Python/aligner install time and a 350-min cap; the job is resumable.

## 11. Decisions taken (the open questions, answered by the build)
1. **Turn-taking** (listen, then speak). Over-the-voice shadowing is not built: the recogniser would transcribe the loudspeaker.
2. **Aligner:** `wav2vec2-large-xlsr-53-french`, Apache-2.0, pinned commit, own numpy CTC alignment (no torchaudio, whose `forced_align` is deprecated). MMS_FA excluded (CC-BY-NC).
3. **AI-corrected sentences get no timings** (hashed paths, no known text). The picker offers model answers only.
4. **`ShadowingPanel` untouched** (metered, hidden). Retiring it stays an owner call.
5. **No count, no XP.** Lit words only.

## 12. Still to do (needs secrets or a device)
- Run `Record voices` → `align_only` once (≈ 6,268 sentences, hours on CPU, resumable); read the REJECTED list and tune `MIN_WORD_PROB`/`MIN_LINE_PROB`.
- Measure Henri: ~20 sentences against Azure SDK `WordBoundary` (≈ 1k characters), then fix `START_SHIFT_MS`. Measured so far only on an espeak composite (`verification-log.md` 2026-11-29).
- Phone check (Chrome Android + the TWA) of highlight lag; tune `HIGHLIGHT_LEAD_MS` (0 now).
- Not built: a "Shadow it" entry inside `LabPractice`'s Listen step (the Lab home card and picker are the entries).
