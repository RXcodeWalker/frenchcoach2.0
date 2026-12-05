/**
 * IB DP French B — Paper 2 listening practice: the shapes of the app's original listening sets.
 * Spec `ibdp §6`, `ibdp §10` row 6, `ibdp §11`. Format facts come from `LISTENING_ITEM_FORMATS`,
 * `ASSESSMENT.*.paper2.listeningConduct` and `LISTENING_MARKING_RULES` (paraphrased from the May 2025
 * papers — their licence names app developers, so no passage, question, option or answer is ever
 * taken from them: every text and item here is original).
 *
 * Answer-key notation (`LISTENING_MARKING_RULES` rule 6): words in brackets are optional,
 * alternatives are separated by " / ". "(le) train / le TGV" accepts "train", "le train", "le TGV".
 * A key with several parts joined by " + " needs every part (an incomplete answer earns no mark).
 */
import type { Level, ThemeId } from '../../domain/ibdp';

/** One recorded voice per speaker; ids are keys of `RECORDED_VOICES` in `src/services/tts/voiceKey.ts`. */
export type ListeningVoiceId = string;

export interface ListeningSpeaker {
  /** `s1`, `s2`, … */
  id: string;
  /** How the paper names this speaker to the learner, in French (e.g. « Personne 1 », « Malik »). */
  label: string;
  voice: ListeningVoiceId;
  /** Where the voice's accent is from, in French, for the "who you heard" note (e.g. « Québec »). */
  appAccent: string;
}

export interface ListeningLine {
  speaker: string;
  /** One recording: at most 400 characters, French only, no stage directions. */
  text: string;
}

interface ItemBase {
  /** Stable: `<textId>-qNN`. */
  id: string;
  /** Marks this item is worth (1 unless stated; choose-n-true is worth `n`). */
  marks: number;
  /**
   * Indexes into the text's `lines` where the answer is heard (one line usually; for choose-n-true and
   * who-says-what, every line a true statement or a speaker's view rests on). The results highlight them.
   */
  appLines: readonly number[];
}

export interface ShortAnswerItem extends ItemBase {
  kind: 'short-answer';
  /** The question, in French. */
  prompt: string;
  /** Answer-key notation (see the file header). Several entries = several accepted answers. */
  accept: readonly string[];
  /**
   * Words or phrases that change or shift the meaning when they appear in an answer (a negation, a
   * distractor from the audio, a wrong number): an answer containing one earns no mark even if it
   * also contains an accepted answer (rule 1, "shifts the focus").
   */
  reject?: readonly string[];
  /** The model answer shown after checking (the first `accept` form, written out in full). */
  appModel: string;
}

export interface WhoSaysWhatItem extends ItemBase {
  kind: 'who-says-what';
  /** The statement, in French. */
  statement: string;
  /** Speaker ids of the text (two), or `both`. */
  answer: string | 'both';
}

export interface MultipleChoiceItem extends ItemBase {
  kind: 'multiple-choice-abc';
  /** The sentence to complete, in French. */
  stem: string;
  options: readonly [string, string, string];
  answer: 0 | 1 | 2;
}

export interface ChooseTrueItem extends ItemBase {
  kind: 'choose-n-true';
  /** Ten statements, in French. */
  statements: readonly string[];
  /** Indexes of the true ones (`marks` of them). */
  answer: readonly number[];
}

export interface GapFillItem extends ItemBase {
  kind: 'gap-fill';
  /** The note or summary sentence with exactly one gap written `___`, in French. */
  sentence: string;
  /** Answer-key notation; each accepted answer is at most three words and fits the gap grammatically. */
  accept: readonly string[];
  reject?: readonly string[];
  appModel: string;
}

export type ListeningItem = ShortAnswerItem | WhoSaysWhatItem | MultipleChoiceItem | ChooseTrueItem | GapFillItem;

export interface ListeningText {
  /** Stable: `l2-<sl|hl>-<set>-<a|b|c>`. */
  id: string;
  themeId: ThemeId;
  /** The French line printed above the questions, e.g. « Vous allez entendre une interview à la radio… ». */
  intro: string;
  /** What kind of oral text this is (from `TEXT_FORMS`' oral and broadcast forms), app label in English. */
  appForm: string;
  speakers: readonly ListeningSpeaker[];
  lines: readonly ListeningLine[];
  items: readonly ListeningItem[];
  /** One-line English gloss for review. */
  appEn: string;
}

export interface ListeningSet {
  /** Stable: `l2-<sl|hl>-<n>`. */
  id: string;
  level: Level;
  /** Three texts from three different themes. */
  texts: readonly [ListeningText, ListeningText, ListeningText];
}
