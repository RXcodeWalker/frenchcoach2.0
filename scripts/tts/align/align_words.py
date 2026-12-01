#!/usr/bin/env python3
"""Force-aligns known French words to audio: when is each word spoken?

Shadow-along (docs/plans/shadow-along.md §2, §4). Called by
`scripts/tts/alignVoices.ts` with a manifest of jobs; writes one JSON line per
job to stdout, and nothing else there (logs go to stderr):

    manifest.json: [{"id": "<mp3 object path>", "file": "<local mp3>", "words": ["Je", "m'appelle", ...]}]
    stdout:        {"id": ..., "dur": <ms>, "w": [[startMs, endMs], ...], "minProb": <0-1>}
                or {"id": ..., "error": "<reason>"}

This is ALIGNMENT, not recognition: the words are known and only their times
are found, by a CTC forced alignment of the text to a wav2vec2 French model's
frame probabilities. No network call is made at run time except the one-off
model download. Costs no Azure characters and calls no paid API.

Licence: the model (jonatasgrosman/wav2vec2-large-xlsr-53-french) is
Apache-2.0, pinned to a commit below. Do NOT swap in torchaudio's MMS_FA
(CC-BY-NC): the app sells Premium.

Every number here is app policy, `UNVALIDATED` until measured against known
boundaries (docs/plans/shadow-along.md §2). Changing any of them, or the model,
means bumping ALIGNER_VERSION in alignVoices.ts.
"""
import json
import re
import subprocess
import sys
import unicodedata

import numpy as np

MODEL_ID = "jonatasgrosman/wav2vec2-large-xlsr-53-french"
MODEL_REVISION = "7c79e105a6525d38e1e69f640b974b4a679723cc"
SAMPLE_RATE = 16000
FRAME_MS = 20  # wav2vec2's stride: 320 samples at 16 kHz
# A word of 3+ letters whose letters were, on average, below this probability at
# their best frame is not trusted, nor is a line whose words average below
# MIN_LINE_PROB: no timings are written for the line (the app falls back).
# Short function words (y, a, à, en, le) are reduced in speech and peak low, so
# they only count towards the line average.
MIN_WORD_PROB = 0.3
MIN_LINE_PROB = 0.25
MIN_CHECKED_LETTERS = 3
# Added to every word start (ms; negative = earlier). CTC peaks come a little
# after the acoustic onset: measured +29 ms median (start errors -14..+61 ms) on
# a known-boundary espeak composite (2026-11-29). A neural voice (Henri) has not
# been measured yet: re-measure against Azure SDK word boundaries (plan §2).
START_SHIFT_MS = -25
# CTC marks a letter's single peak frame, so a word's end comes out early
# (measured -75 ms mean); extend it, but never past the next word's start.
END_PAD_MS = 70

UNITS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize"]
TENS = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"]


def _upto19(n):
    return [UNITS[n]] if n < 17 else ["dix", UNITS[n - 10]]


def number_words(n):
    """0-99 as French words (the same words the app's matcher uses)."""
    if n < 20:
        return _upto19(n)
    if n < 70:
        t, u = divmod(n, 10)
        if u == 0:
            return [TENS[t]]
        return [TENS[t], "et", "un"] if u == 1 else [TENS[t], UNITS[u]]
    if n < 80:
        return ["soixante", "et", "onze"] if n == 71 else ["soixante"] + _upto19(n - 60)
    return ["quatre", "vingt"] if n == 80 else ["quatre", "vingt"] + _upto19(n - 80)


def word_chars(word, vocab):
    """The vocabulary characters a shown word is spoken as, with '|' between spoken parts."""
    text = unicodedata.normalize("NFC", word).lower().replace("’", "'").replace("`", "'")
    digits = re.sub(r"[^\d]", "", text)
    if digits and digits == re.sub(r"[^\w]", "", text) and len(digits) <= 2:
        parts = number_words(int(digits))
    else:
        parts = re.split(r"[\s\-–—]+", text)
    out = []
    for part in parts:
        chars = [c for c in part if c in vocab and c not in "|-"]
        if not chars:
            continue
        if out:
            out.append("|")
        out.extend(chars)
    return out


def ctc_align(log_probs, tokens, blank):
    """Viterbi CTC forced alignment. log_probs: [T, V]; tokens: list[int].

    Returns, per token, (first_frame, last_frame_exclusive, best_prob), or None
    when the audio is too short for the text."""
    T = log_probs.shape[0]
    L = len(tokens)
    S = 2 * L + 1
    ext = np.full(S, blank, dtype=np.int64)
    ext[1::2] = tokens
    NEG = -1e30
    skip_ok = np.zeros(S, dtype=bool)
    for s in range(2, S):
        skip_ok[s] = ext[s] != blank and ext[s] != ext[s - 2]
    dp = np.full((T, S), NEG)
    back = np.zeros((T, S), dtype=np.int8)
    dp[0, 0] = log_probs[0, blank]
    if S > 1:
        dp[0, 1] = log_probs[0, ext[1]]
    for t in range(1, T):
        prev = dp[t - 1]
        from1 = np.concatenate(([NEG], prev[:-1]))
        from2 = np.where(skip_ok, np.concatenate(([NEG, NEG], prev[:-2])), NEG)
        stack = np.stack((prev, from1, from2))
        pick = stack.argmax(axis=0)
        dp[t] = stack.max(axis=0) + log_probs[t, ext]
        back[t] = pick
    end = S - 1 if S == 1 or dp[T - 1, S - 1] >= dp[T - 1, S - 2] else S - 2
    if dp[T - 1, end] <= NEG / 2:
        return None
    states = np.zeros(T, dtype=np.int64)
    s = end
    for t in range(T - 1, -1, -1):
        states[t] = s
        s -= int(back[t, s])
    spans = []
    for i in range(L):
        frames = np.nonzero(states == 2 * i + 1)[0]
        if len(frames) == 0:
            return None
        spans.append((int(frames[0]), int(frames[-1]) + 1, float(np.exp(log_probs[frames, tokens[i]].max()))))
    return spans


def decode(path):
    out = subprocess.run(
        ["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(out, dtype=np.float32)


def load_model():
    import torch
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

    processor = Wav2Vec2Processor.from_pretrained(MODEL_ID, revision=MODEL_REVISION)
    model = Wav2Vec2ForCTC.from_pretrained(MODEL_ID, revision=MODEL_REVISION).eval()
    return torch, processor, model


def align_job(job, torch, processor, model):
    words = job["words"]
    vocab = processor.tokenizer.get_vocab()
    blank = vocab["<pad>"]
    delimiter = vocab["|"]
    per_word = [word_chars(w, vocab) for w in words]
    if not any(per_word):
        return {"id": job["id"], "error": "no_readable_text"}
    wave = decode(job["file"])
    if len(wave) < SAMPLE_RATE // 4:
        return {"id": job["id"], "error": "audio_too_short"}
    inputs = processor.feature_extractor(wave, sampling_rate=SAMPLE_RATE, return_tensors="pt").input_values
    with torch.no_grad():
        logits = model(inputs).logits[0]
    log_probs = torch.log_softmax(logits, dim=-1).numpy()

    tokens, owner = [], []  # owner: index of the shown word each token belongs to, -1 for a delimiter
    for i, chars in enumerate(per_word):
        if not chars:
            continue
        if tokens:
            tokens.append(delimiter)
            owner.append(-1)
        for c in chars:
            tokens.append(vocab[c] if c != "|" else delimiter)
            owner.append(i if c != "|" else -1)
    spans = ctc_align(log_probs, tokens, blank)
    if spans is None:
        return {"id": job["id"], "error": "audio_too_short_for_text"}

    first, last, probs = {}, {}, {}
    for (a, b, p), who in zip(spans, owner):
        if who < 0:
            continue
        first[who] = min(first.get(who, a), a)
        last[who] = max(last.get(who, b), b)
        probs.setdefault(who, []).append(p)
    word_prob = {i: float(np.mean(v)) for i, v in probs.items()}
    checked = [p for i, p in word_prob.items() if len(per_word[i]) >= MIN_CHECKED_LETTERS]
    worst = min(checked) if checked else min(word_prob.values())
    line = float(np.mean(list(word_prob.values())))
    if worst < MIN_WORD_PROB or line < MIN_LINE_PROB:
        return {"id": job["id"], "error": "low_confidence(word %.2f, line %.2f)" % (worst, line)}

    dur = int(round(len(wave) / SAMPLE_RATE * 1000))
    out, prev_start, prev_end = [], 0, 0
    for i in range(len(words)):
        if i in first:
            start = max(prev_start, int(first[i] * FRAME_MS + START_SHIFT_MS))
            end = max(start, int(last[i] * FRAME_MS))
        else:  # punctuation only: nothing spoken, a zero-length point after the previous word
            start = end = prev_end
        out.append([start, end])
        prev_start, prev_end = start, end
    for i in range(len(out)):
        ceiling = out[i + 1][0] if i + 1 < len(out) else dur
        out[i][1] = max(out[i][0], min(out[i][1] + END_PAD_MS, max(ceiling, out[i][1])))
    out[-1][0] = min(out[-1][0], out[-1][1])
    return {"id": job["id"], "dur": dur, "w": out, "minProb": round(worst, 3)}


def main():
    with open(sys.argv[1], encoding="utf-8") as f:
        jobs = json.load(f)
    try:
        subprocess.run(["ffmpeg", "-version"], capture_output=True, check=True)
    except (OSError, subprocess.CalledProcessError) as exc:
        sys.exit("ffmpeg is required to decode the MP3s: %s" % exc)
    torch, processor, model = load_model()
    torch.set_num_threads(max(1, torch.get_num_threads()))
    for job in jobs:
        try:
            result = align_job(job, torch, processor, model)
        except Exception as exc:  # one bad file must not lose the batch
            result = {"id": job["id"], "error": "exception: %s" % exc}
        print(json.dumps(result, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
