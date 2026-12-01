import { Check, MessageCircle, Volume2 } from 'lucide-react';
import {
  formatFrenchWord,
  GENDER_META,
  wordTopicPath,
  type VocabTopic,
  type VocabWord,
  type WordGender,
} from '../../../data/reference/words';
import { Fr } from '../../publicContent/parts';
import { FAINT, MUTED } from '../../publicContent/styles';
import type { LocalMasterySummary } from './mastery';

function genderBadgeStyle(gender: WordGender): { background: string; color: string; borderColor: string } {
  switch (gender) {
    case 'm':
    case 'mpl':
      return {
        background: 'var(--mk-accent-soft)',
        color: 'var(--mk-accent)',
        borderColor: 'color-mix(in srgb, var(--mk-accent) 40%, transparent)',
      };
    case 'f':
    case 'fpl':
      return {
        background: 'color-mix(in srgb, var(--mk-warn) 14%, transparent)',
        color: 'var(--mk-warn)',
        borderColor: 'color-mix(in srgb, var(--mk-warn) 38%, transparent)',
      };
    case 'verb':
      return {
        background: 'color-mix(in srgb, var(--mk-good) 14%, transparent)',
        color: 'var(--mk-good)',
        borderColor: 'color-mix(in srgb, var(--mk-good) 38%, transparent)',
      };
    case 'adj':
    case 'inv':
    default:
      return {
        background: 'var(--mk-surface)',
        color: 'var(--mk-ink-muted)',
        borderColor: 'var(--mk-hairline-strong)',
      };
  }
}

export function AudioButton({
  label,
  isActive,
  onPlay,
  compact = false,
}: {
  label: string;
  isActive: boolean;
  onPlay: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onPlay}
      aria-label={label}
      aria-pressed={isActive}
      className={`mk-focus inline-flex items-center justify-center gap-1.5 rounded-lg border transition-colors shrink-0 ${
        compact ? 'min-h-[36px] min-w-[36px] px-2.5 text-xs' : 'min-h-[44px] min-w-[44px] px-3 text-xs font-semibold'
      }`}
      style={{
        borderColor: isActive ? 'var(--mk-accent)' : 'var(--mk-hairline-strong)',
        background: isActive ? 'var(--mk-accent-soft)' : 'var(--mk-surface)',
        color: isActive ? 'var(--mk-accent)' : 'var(--mk-ink)',
      }}
    >
      <Volume2 className="w-4 h-4" aria-hidden="true" />
      {!compact && <span>{isActive ? 'Playing' : 'Listen'}</span>}
    </button>
  );
}

export function WordCard({
  word,
  topic,
  showTopicLink = false,
  isKnown,
  topicMastery,
  activeAudioId,
  onSpeak,
  onToggleKnown,
}: {
  word: VocabWord;
  topic?: VocabTopic;
  showTopicLink?: boolean;
  isKnown: boolean;
  topicMastery: LocalMasterySummary;
  activeAudioId: string | null;
  onSpeak: (audioId: string, text: string) => void;
  onToggleKnown: (wordId: string) => void;
}) {
  const displayFr = formatFrenchWord(word);
  const genderInfo = GENDER_META[word.gender];
  const badgeStyle = genderBadgeStyle(word.gender);
  const wordAudioId = `${word.id}:word`;
  const sentenceAudioId = `${word.id}:example`;

  const masteryLabel = isKnown
    ? 'Marked known'
    : topicMastery.isTracked
      ? `Topic: ${topicMastery.label}`
      : 'Guest / Not tracked yet';

  return (
    <article className="mk-card rounded-2xl p-5 md:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-md border text-xs font-semibold uppercase tracking-wide"
              style={badgeStyle}
              title={genderInfo.label}
              aria-label={genderInfo.label}
            >
              {genderInfo.short}
            </span>
            <span className="text-xs" style={FAINT}>
              {genderInfo.label}
            </span>
            {showTopicLink && topic && (
              <a
                href={wordTopicPath(topic.slug)}
                className="mk-link mk-focus text-xs font-medium rounded"
                style={{ color: 'var(--mk-accent)' }}
              >
                {topic.title}
              </a>
            )}
          </div>

          <h3 className="font-display text-2xl leading-snug">
            <Fr>{displayFr}</Fr>
          </h3>
          <p className="text-base font-medium mt-0.5">{word.en}</p>
          <p className="text-xs mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5" style={MUTED}>
            <span className="font-mono">{word.ipa}</span>
            <span aria-hidden="true">·</span>
            <span>Say: “{word.hint}”</span>
          </p>
        </div>

        <AudioButton
          label={`Listen to ${displayFr}`}
          isActive={activeAudioId === wordAudioId}
          onPlay={() => onSpeak(wordAudioId, displayFr)}
        />
      </div>

      <div className="rounded-xl border mk-hairline p-4" style={{ background: 'var(--mk-surface)' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wide mb-1" style={FAINT}>
              Example sentence
            </p>
            <Fr as="p" className="text-base leading-relaxed">
              {word.exampleFr}
            </Fr>
            <p className="text-sm mt-1" style={MUTED}>
              {word.exampleEn}
            </p>
          </div>
          <AudioButton
            compact
            label={`Listen to example sentence for ${displayFr}`}
            isActive={activeAudioId === sentenceAudioId}
            onPlay={() => onSpeak(sentenceAudioId, word.exampleFr)}
          />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5" style={FAINT}>
          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Speaking questions using this word</span>
        </p>
        <ul className="flex flex-col gap-2">
          {word.speakingQuestions.map((q, index) => {
            const qAudioId = `${word.id}:q:${index}`;
            return (
              <li
                key={q.fr}
                className="rounded-lg border mk-hairline px-3.5 py-2.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <Fr as="p" className="text-sm font-medium leading-snug">
                    {q.fr}
                  </Fr>
                  <p className="text-xs mt-0.5" style={MUTED}>
                    {q.en}
                  </p>
                </div>
                <AudioButton
                  compact
                  label={`Listen to speaking question: ${q.fr}`}
                  isActive={activeAudioId === qAudioId}
                  onPlay={() => onSpeak(qAudioId, q.fr)}
                />
              </li>
            );
          })}
        </ul>
      </div>

      <div className="pt-3 border-t mk-hairline flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs" style={isKnown ? { color: 'var(--mk-good)' } : MUTED}>
          <span className="font-semibold" style={FAINT}>
            Your mastery:{' '}
          </span>
          <span className="font-medium">{masteryLabel}</span>
        </div>

        <button
          type="button"
          onClick={() => onToggleKnown(word.id)}
          aria-pressed={isKnown}
          className="mk-focus inline-flex items-center gap-1.5 rounded-lg border px-3 min-h-[44px] text-xs font-semibold transition-colors"
          style={
            isKnown
              ? {
                  borderColor: 'var(--mk-good)',
                  background: 'color-mix(in srgb, var(--mk-good) 14%, transparent)',
                  color: 'var(--mk-good)',
                }
              : {
                  borderColor: 'var(--mk-hairline-strong)',
                  background: 'var(--mk-surface)',
                  color: 'var(--mk-ink)',
                }
          }
        >
          <Check className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isKnown ? 'Known' : 'Mark as known'}</span>
        </button>
      </div>
    </article>
  );
}
