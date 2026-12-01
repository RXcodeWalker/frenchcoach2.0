export type CefrLevel = 'A1' | 'A2' | 'B1';

export type ListeningFormat = 'dialogue' | 'story';

export type SpeakerRole = 'speakerA' | 'speakerB' | 'narrator';

export interface ListeningSpeaker {
  id: SpeakerRole;
  name: string;
  /** Short English label shown in the transcript & speaker badge (e.g. "Customer", "Narrator"). */
  role: string;
  /** SpeechSynthesis pitch (0.85–1.18) so dialogue voices sound distinct. */
  pitch: number;
  /** Multiplier applied on top of the listener's chosen playback speed. */
  rateOffset: number;
  voiceHint?: 'female' | 'male';
}

export interface ListeningLine {
  id: string;
  speaker: SpeakerRole;
  fr: string;
  en: string;
}

export interface ListeningQuestion {
  id: string;
  prompt: string;
  options: readonly string[];
  correctIndex: number;
  explanation: string;
}

export interface KeyPhrase {
  fr: string;
  en: string;
}

export interface ListeningTrack {
  slug: string;
  title: string;
  frTitle: string;
  level: CefrLevel;
  format: ListeningFormat;
  topic: string;
  durationLabel: string;
  summary: string;
  listeningTip: string;
  speakers: readonly ListeningSpeaker[];
  lines: readonly ListeningLine[];
  keyPhrases: readonly KeyPhrase[];
  questions: readonly ListeningQuestion[];
  related: readonly string[];
}
