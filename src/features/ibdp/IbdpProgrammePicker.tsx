/**
 * Exam programme picker (Onboarding for exam learners, Profile): Cambridge IGCSE French (0520) or
 * IB Diploma French B, and for IB the level and exam session. Local only (AppState.examProgramme /
 * ibdpProfile). Choosing never deletes anything. An IB session whose guide is not transcribed yet
 * is said plainly (ibdp §9.3) — it can still be saved, and nothing from another edition is shown.
 */
import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CEFR_PLACEMENT, LEVELS, LEVEL_FACTS } from '../../domain/ibdp/course';
import type { ExamSession } from '../../domain/ibdp/editions';
import {
  formatSession, ibdpReadiness, isSessionPast, ibdpSessionOptions, levelLabel, sessionKey,
  type ExamProgramme, type IbdpLevel, type IbdpProfile,
} from './profile';
import { NotCoveredNotice } from './NotCoveredNotice';

const PROGRAMMES: { id: ExamProgramme; title: string; sub: string }[] = [
  { id: 'igcse0520', title: 'Cambridge IGCSE French (0520)', sub: 'Speaking practice and mock exams.' },
  { id: 'ibdp', title: 'IB Diploma French B', sub: 'Language B, SL or HL.' },
];

const LEVEL_NAMES: Record<IbdpLevel, string> = { SL: 'Standard Level', HL: 'Higher Level' };

const optionClass = (selected: boolean) =>
  `w-full rounded-card border p-3 text-left transition-[background-color,border-color] duration-state ease-smooth ${
    selected ? 'border-action bg-action-soft' : 'border-hairline hover:border-hairline-strong hover:bg-track'
  }`;

const [SL_LO, SL_HI] = LEVEL_FACTS.SL.suggestedEntryCefr;
const [HL_LO, HL_HI] = LEVEL_FACTS.HL.suggestedEntryCefr;
const CEFR_HINT = `Not sure? An IB-commissioned study suggests learners at CEFR ${SL_LO}–${SL_HI} can comfortably take SL, and ${HL_LO}–${HL_HI} HL (Language B guide, p.${CEFR_PLACEMENT.source.page}). It is only a hint — choose what your school entered you for.`;

interface PickerProps {
  /** The hub shows the not-covered notice itself. */
  showNotice?: boolean;
  /** Onboarding's IB step: only level and session, whatever programme is saved. */
  forceIb?: boolean;
}

export function IbdpProgrammePicker({ showNotice = true, forceIb = false }: PickerProps = {}) {
  const { state, dispatch } = useApp();
  const sessions = useMemo(() => ibdpSessionOptions(new Date()), []);
  const ibdp = forceIb || state.examProgramme === 'ibdp';
  const now = useMemo(() => new Date(), []);
  const profile = state.ibdpProfile;

  // Level and session can be picked in either order; the profile is saved once both are chosen.
  const [draftLevel, setDraftLevel] = useState<IbdpLevel | null>(null);
  const [draftSession, setDraftSession] = useState<ExamSession | null>(null);
  const level = draftLevel ?? profile?.level ?? null;
  const session = draftSession ?? profile?.session ?? null;

  const choose = (next: { level?: IbdpLevel; session?: ExamSession }) => {
    const l = next.level ?? level;
    const s = next.session ?? session;
    if (l && s) {
      dispatch({ type: 'SET_IBDP_PROFILE', profile: { level: l, session: s } satisfies IbdpProfile });
      setDraftLevel(null);
      setDraftSession(null);
    } else {
      if (next.level) setDraftLevel(next.level);
      if (next.session) setDraftSession(next.session);
    }
  };

  const readiness = profile ? ibdpReadiness(profile) : null;

  return (
    <div className="flex flex-col gap-4" data-testid="ibdp-picker">
      {!forceIb && <div role="radiogroup" aria-label="Exam programme" className="grid gap-2">
        {PROGRAMMES.map(({ id, title, sub }) => {
          const selected = state.examProgramme === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={selected}
              data-testid={`programme-${id}`}
              onClick={() => { if (!selected) dispatch({ type: 'SET_EXAM_PROGRAMME', programme: id }); }}
              className={optionClass(selected)}
            >
              <span className="block text-[14px] font-semibold leading-tight text-ink">{title}</span>
              <span className="mt-0.5 block text-[13px] leading-snug text-ink-muted">{sub}</span>
            </button>
          );
        })}
      </div>}

      {ibdp && (
        <>
          <div>
            <p id="ibdp-level-label" className="text-label text-ink-muted">Level</p>
            <div role="radiogroup" aria-labelledby="ibdp-level-label" className="mt-2 grid gap-2 sm:grid-cols-2">
              {LEVELS.map((lv) => {
                const selected = level === lv;
                return (
                  <button
                    key={lv}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-testid={`ibdp-level-${lv}`}
                    onClick={() => choose({ level: lv })}
                    className={optionClass(selected)}
                  >
                    <span className="block text-[14px] font-semibold leading-tight text-ink">
                      {lv} <span className="font-normal text-ink-muted">· {LEVEL_NAMES[lv]}</span>
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-snug text-ink-muted" lang="fr">
                      {levelLabel(lv, true)}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-body-s text-ink-muted" data-testid="ibdp-cefr-hint">
              {CEFR_HINT}
            </p>
          </div>

          <div>
            <label htmlFor="ibdp-session" className="text-label text-ink-muted">Exam session</label>
            <select
              id="ibdp-session"
              data-testid="ibdp-session"
              value={session ? sessionKey(session) : ''}
              onChange={(e) => {
                const picked = sessions.find((s) => sessionKey(s) === e.target.value);
                if (picked) choose({ session: picked });
              }}
              className="mt-2 h-11 w-full rounded-control border border-hairline-strong bg-surface px-3 text-body-base text-ink"
            >
              <option value="" disabled>Choose the session you will sit</option>
              {session && !sessions.some((s) => sessionKey(s) === sessionKey(session)) && (
                <option value={sessionKey(session)} disabled={isSessionPast(session, now)}>
                  {formatSession(session)} (passed)
                </option>
              )}
              {sessions.map((s) => (
                <option key={sessionKey(s)} value={sessionKey(s)}>{formatSession(s)}</option>
              ))}
            </select>
          </div>

          {showNotice && readiness?.status === 'not-covered' && <NotCoveredNotice />}
        </>
      )}
    </div>
  );
}
