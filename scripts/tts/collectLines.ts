/**
 * collectLines.ts — every fixed French line the app can play as a recording
 * (recorded-voices plan §4.3). `recordVoices.ts` records exactly this list;
 * `__tests__/catalogueCoverage.test.ts` drives the real conduct engine to
 * prove the exam can never say a line that is missing from it.
 *
 * Only static, authored text belongs here. AI-written French (Story, Visual
 * Novel, feedback sentences) and English never do: those stay on the browser
 * voice.
 */

import { OFFLINE_FIXTURES } from '../../src/data/exam/bank/fixtures';
import type { AuthoredQuestion, AuthoredQuestionSet } from '../../src/data/exam/bank/types';
import {
  AUTHORIZED_EXTENSION_PROMPTS,
  EXAM_CLOSING_TEXT,
  TRANSITION_MARKERS,
} from '../../src/domain/igcse/session/conductEngine';
import {
  GREETING_TEXT,
  ROLE_PLAY_FINISHED_TEXT,
  TOPIC1_ANNOUNCEMENT_TEXT,
  TOPIC2_ANNOUNCEMENT_TEXT,
  topicAnnouncementText,
} from '../../src/screens/exam/examAnnouncements';
import { QUESTIONS } from '../../src/data/questions';
import { LISTENING_QUESTIONS } from '../../src/data/listeningQuestions';
import { SHADOWING_PHRASES } from '../../src/data/shadowingPhrases';
import { PRONUNCIATION_DRILLS, drillSpokenText } from '../../src/data/pronunciationDrills';
import { listScenarios } from '../../src/data/scenarios/registry';
import { BENCHMARK_SENTENCES } from '../../src/domain/pronunciation/lab/benchmark';
import { splitSentences } from '../../src/domain/pronunciation/lab/sentences';
import { guideTexts, lexiconTexts } from '../../src/domain/pronunciation/lab/lexicon';
import { normalizeSpokenText, type RecordedVoiceId } from '../../src/services/tts/voiceKey';
import { LISTENING_SETS } from '../../src/data/ibdp/listeningSets';
import { NEWS_EDITIONS } from '../../src/data/news';
import { NEWS_LEVELS } from '../../src/data/news/types';
import { DICTEE_ITEMS, acceptedSpellings } from '../../src/data/dictee';

export type LineSource =
  | 'exam'
  | 'learn'
  | 'listening'
  | 'shadowing'
  | 'accent'
  | 'flashcards'
  | 'lab-guide'
  | 'lab-words'
  | 'lab-sentences'
  | 'news'
  | 'dictee'
  | 'ibdp-listening';

export interface CatalogueLine {
  /** The authored text, exactly as the app speaks it (and as Azure receives it). */
  text: string;
  /** Where it first came from — a line used in two places is listed once. */
  source: LineSource;
  /**
   * The voice that records this line. Absent = Henri, the app's general voice. A regional voice
   * (IB Paper 2 listening) records only the lines tagged with it, never the whole catalogue.
   */
  voice?: RecordedVoiceId;
}

/**
 * Every line the examiner can speak for one set: what the UI speaks itself
 * (setup, topic announcements) plus every text the conduct engine can put in
 * `action.text` from the set (each part of a two-part question, every
 * alternative part, further questions).
 */
export function examSetLines(set: AuthoredQuestionSet): string[] {
  const { rolePlay, topic1, topic2 } = set.content;
  const questionLines = (q: AuthoredQuestion) => [
    q.mainText,
    ...(q.secondPartText !== undefined ? [q.secondPartText] : []),
    ...q.alternativeTexts,
  ];
  return [
    rolePlay.setup,
    ...rolePlay.tasks.flatMap(questionLines),
    topicAnnouncementText('topic1', topic1.title),
    ...topic1.questions.flatMap(questionLines),
    ...topic1.furtherQuestions,
    topicAnnouncementText('topic2', topic2.title),
    ...topic2.questions.flatMap(questionLines),
    ...topic2.furtherQuestions,
  ];
}

/**
 * Fixed lines that belong to no set: the UI's greeting and part boundary, and
 * every constant string the conduct engine emits (it never composes text — a
 * REPEAT re-reads the authored prompt verbatim, exam-conduct §8).
 */
export function examFixedLines(): string[] {
  return [
    GREETING_TEXT,
    ROLE_PLAY_FINISHED_TEXT,
    // The unnamed announcements ExamMode speaks when the set's title can't be resolved (e.g. a resume whose set lookup failed).
    TOPIC1_ANNOUNCEMENT_TEXT,
    TOPIC2_ANNOUNCEMENT_TEXT,
    ...AUTHORIZED_EXTENSION_PROMPTS,
    ...TRANSITION_MARKERS,
    EXAM_CLOSING_TEXT,
  ];
}

/**
 * The Pronunciation Lab's native audio (pronunciation-lab plan §4.2, Stage 4).
 *
 * - `lab-guide`: the sound guide's example words and groups and every
 *   ear-training minimal-pair word (`lab/minimalPairs.ts`, `lab/tips.ts`).
 * - `lab-words`: the word lexicon — every distinct word (and liaison group) of
 *   Learn's question texts, model answers and key vocabulary, written as the
 *   Lab plays a word (`lab/lexicon.ts`), so an AI-corrected sentence that has
 *   no recording of its own is still covered word by word.
 * - `lab-sentences`: every Learn model answer, one sentence at a time with the
 *   Lab's own splitter (`lab/sentences.ts`), because the Lab practises one
 *   sentence at a time and finds a recording by its exact text.
 *
 * The monthly check's five benchmark sentences (`lab/benchmark.ts`, Stage 6)
 * are in `lab-sentences` exactly as written (the check plays and asks Azure
 * about that text), and their words in `lab-words`.
 * Isolated words lose liaison and intonation; the sentence recording is the
 * source for those (plan §4.2).
 */
export function labGuideLines(): string[] {
  return guideTexts();
}

export function labSentenceLines(): string[] {
  return [...QUESTIONS.flatMap((q) => splitSentences(q.modelAnswer)), ...BENCHMARK_SENTENCES];
}

/**
 * Key vocabulary is written for a glossary, not to be said: "chargé(e)",
 * "cadet/cadette", "un(e)". Drop the bracketed ending and split the slash so
 * each alternative is a word on its own.
 */
function vocabWords(fr: string): string[] {
  return fr.replace(/\([^)]*\)/g, '').split('/');
}

export function labWordLines(): string[] {
  const sources = [
    ...QUESTIONS.flatMap((q) => [q.text, q.modelAnswer, ...q.keyVocab.flatMap((v) => vocabWords(v.fr))]),
    ...BENCHMARK_SENTENCES,
  ];
  return lexiconTexts(sources);
}

/**
 * The Accent Analyzer's drills (`AccentAnalyzer.tsx`): "Listen to native"
 * plays `drillSpokenText(drill)`, and the word map's ▶ plays a word as the
 * Lab's lexicon writes it (`normalizeWord`), so both are listed.
 */
export function accentLines(): string[] {
  const spoken = PRONUNCIATION_DRILLS.map(drillSpokenText);
  return [...spoken, ...lexiconTexts(spoken)];
}

/**
 * Daily News (docs/systems/daily-news.md §5, §7): the hand-written bank, one
 * line per sentence, because `useBroadcast` plays a story sentence by sentence
 * and finds each recording by that sentence's exact text. Also every line
 * Henri says in the show: the « Intox ou info ? » fake sentence, the interview
 * questions and (with a fact sheet) his reaction after each answer, the debate question, his answers in « Le journaliste, c'est toi »,
 * the « Et après ? » prompts and his own guess (each spoken as is).
 */
export function newsLines(): string[] {
  return NEWS_EDITIONS.flatMap((e) =>
    NEWS_LEVELS.flatMap((l) => {
      const lvl = e.levels[l];
      return [
        ...lvl.sentences.map((s) => s.fr),
        lvl.fake.fr,
        ...lvl.interview.questions.flatMap((q) => (q.reaction ? [q.fr, q.reaction.fr] : [q.fr])),
        lvl.debate.motion.fr,
        ...lvl.journalist.targets.map((t) => t.answer.fr),
        lvl.predict.next.fr,
        lvl.predict.ifYou.fr,
        lvl.predict.henri.fr,
      ];
    }),
  );
}

/**
 * Dictée (listen and type): every word and sentence of the hand-written bank,
 * exactly as the screen plays it (`TTS.speak(item.fr, { recorded: true })`, at
 * normal and slow speed — the same file, played slower), plus any alternative
 * spelling that is equally right.
 */
export function dicteeLines(): string[] {
  return DICTEE_ITEMS.flatMap((item) => acceptedSpellings(item));
}

/**
 * IB Paper 2 listening: every line of every text of every set, with its speaker's voice (`ibdp §6`).
 * Henri's lines are untagged, like the rest of the catalogue.
 */
export function ibdpListeningLines(): CatalogueLine[] {
  const out: CatalogueLine[] = [];
  for (const set of LISTENING_SETS) {
    for (const text of set.texts) {
      const voiceOf = new Map(text.speakers.map((s) => [s.id, s.voice]));
      for (const line of text.lines) {
        const voice = voiceOf.get(line.speaker);
        if (!voice) throw new Error(`${text.id}: line spoken by unknown speaker "${line.speaker}"`);
        out.push({ text: line.text, source: 'ibdp-listening', ...(voice === 'henri' ? {} : { voice: voice as RecordedVoiceId }) });
      }
    }
  }
  return out;
}

/** The voice that records a line (Henri unless tagged). */
export function lineVoice(line: CatalogueLine): RecordedVoiceId {
  return line.voice ?? 'henri';
}

/**
 * The whole catalogue, deduplicated by `normalizeSpokenText` (the key the
 * recording is stored under). Henri's lines are unique by text; a regional voice's line is unique by voice + text, so
 * a sentence two voices both say is listed once for each. Exam sets come from the bundled fixtures, which
 * `npm run authoring:parity` keeps identical to the backend's published bank.
 */
export function collectLines(): CatalogueLine[] {
  const bySource: [LineSource, string[]][] = [
    ['exam', [...examFixedLines(), ...Object.values(OFFLINE_FIXTURES).flatMap(examSetLines)]],
    ['learn', QUESTIONS.map((q) => q.text)],
    ['listening', LISTENING_QUESTIONS.map((q) => q.audioText)],
    ['shadowing', SHADOWING_PHRASES.map((p) => p.french)],
    // Accent Analyzer: each drill as ▶ Native says it, and every word its word map can play.
    ['accent', accentLines()],
    // Scenario prep flashcards (FlashcardDeck speaks `fr`): authored decks, so static.
    ['flashcards', listScenarios().flatMap((s) => s.deck.entries.map((e) => e.fr))],
    // The Pronunciation Lab. Words before sentences: a word covers every
    // AI-corrected sentence, so a run cut short by the Actions time limit has
    // spent its Azure time where it helps most (the script resumes).
    ['lab-guide', labGuideLines()],
    ['lab-words', labWordLines()],
    ['lab-sentences', labSentenceLines()],
    // Daily News (daily-news §5, §7): every sentence of every level, plus every line Henri says in the show.
    ['news', newsLines()],
    // Dictée: its own hand-written words and sentences (a few are also in the lexicon; the first source wins).
    ['dictee', dicteeLines()],
  ];

  const seen = new Set<string>();
  const lines: CatalogueLine[] = [];
  for (const [source, texts] of bySource) {
    for (const text of texts) {
      const key = normalizeSpokenText(text);
      if (key === '' || seen.has(key)) continue;
      seen.add(key);
      lines.push({ text, source });
    }
  }
  // IB Paper 2 listening: each line in its speaker's voice (a line Henri says that is already catalogued is skipped).
  for (const line of ibdpListeningLines()) {
    const text = normalizeSpokenText(line.text);
    const key = line.voice ? `${line.voice}|${text}` : text;
    if (text === '' || seen.has(key)) continue;
    seen.add(key);
    lines.push(line);
  }
  return lines;
}
