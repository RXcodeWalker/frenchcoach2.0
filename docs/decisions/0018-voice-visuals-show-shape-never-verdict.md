# 0018 — On-device voice visuals show shape, never a verdict

Date: 2026-11-30
Status: Accepted (scopes, does not amend, 0010)

## Context

ADR 0010 rule 5 says exam pronunciation analysis never *reports* vowel colour or intonation, and that "intonation cannot
be measured for fr-FR, so nothing claims to assess it". The Pronunciation Lab now draws a learner's pitch curve over a
native one (Melody Mirror) and is planned to draw vowel position (Vowel Pilot, `docs/plans/melody-mirror-and-vowel-pilot.md`).
Without a record, a later session could read those features as contradicting 0010, or extend them into scores.

## Decision

1. **A voice visual is a picture, not an assessment.** It draws the learner's own measurement next to a reference (a native
   curve, a target zone) and stops there: no score, percentage, match/similarity figure, distance, band, colour-coded
   good/bad segment, tick, chime, XP or "correct / wrong / better" wording. The display types carry only plotted points
   and neutral flags, pinned by a type test; the copy is pinned by a banned-words test.
2. **It runs on the device and keeps nothing.** The learner's audio is analysed in the browser and dropped with the view:
   no request carries it or anything measured from it, nothing is written to storage, the snapshot, `labStore` or the learner
   model, and analytics carry no measured value.
3. **It never reaches marking.** The DSP lives in `src/domain/pronunciation/dsp/` and the visual's domain logic beside it
   (`melody/`), both pure; nothing under `src/domain/igcse/`, `scripts/scoring/` or `server/` may import or name them, and
   they import nothing from the engine or exam feedback (ESLint blocks + isolation tests). They are not ADR 0010 evidence and
   never feed exam pronunciation.
4. **Every number is `UNVALIDATED` app policy**, held in one hash-pinned config (`VOICE_DSP_CONFIG`, `VOICE_DSP_VERSION`).
5. **A visual that cannot be drawn honestly is not drawn.** When the voice isn't clear enough, the native recording is
   missing, or the alignment isn't trusted, the screen says so plainly (about the room, the recording or the alignment —
   never about the learner) rather than drawing a guess.

## Consequences

- Adding a score, a "how close" number, a stored history of curves or vowel positions, or a server call with audio-derived
  data to these features contradicts this decision.
- 0010's rule 5 still holds for exam pronunciation: the exam report says nothing about intonation or vowel colour.
- A Vowel Pilot that ships must also pass its own feasibility gate (plan §4); this ADR does not lower that bar.
