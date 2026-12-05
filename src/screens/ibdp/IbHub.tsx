/**
 * IB DP French B hub (`/ib`, ibdp §2 rule 3, §10). Shows the learner's level and exam session and
 * what is available for them. A session whose guide edition is not transcribed here (May 2029 on)
 * is told so plainly — nothing from the 2020 guide is shown to them (ibdp §9.3). No grade, no
 * "official IB" claim (ibdp §9.1). The practice modes land in later stages.
 */
import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { TopContextBar } from '../../components/TopContextBar';
import { enter } from '../../components/motion/variants';
import { useApp } from '../../context/AppContext';
import { ASSESSMENT } from '../../domain/ibdp';
import { IbdpProgrammePicker } from '../../features/ibdp/IbdpProgrammePicker';
import { NotCoveredNotice } from '../../features/ibdp/NotCoveredNotice';
import { formatSession, ibdpReadiness, isSessionPast, levelLabel } from '../../features/ibdp/profile';

export function IbHub() {
  const { state } = useApp();
  const profile = state.ibdpProfile;
  const now = useMemo(() => new Date(), []);
  const passed = profile ? isSessionPast(profile.session, now) : false;
  const readiness = profile && !passed ? ibdpReadiness(profile) : null;
  const heading = profile
    ? `French B ${profile.level} · ${formatSession(profile.session)}`
    : 'IB Diploma French B';

  return (
    <>
      <TopContextBar title="IB French B" subtitle="Language B, SL and HL" />
      <main data-testid="ib-hub">
        <PageShell maxWidth="md" gap={24}>
          <motion.section variants={enter} aria-labelledby="ib-heading" className="surface rounded-card p-5">
            <h2 id="ib-heading" className="text-title text-ink">{heading}</h2>
            {profile && (
              <p className="mt-1 text-body-s text-ink-muted">
                Level {profile.level} (<span lang="fr">{levelLabel(profile.level, true)}</span>) · exam session {formatSession(profile.session)}
              </p>
            )}
          </motion.section>

          {!profile && (
            <motion.section variants={enter} aria-label="Choose your level and session" className="surface rounded-card p-5">
              <p className="mb-3 text-body-base text-ink-muted">
                Choose your level and the exam session you will sit, so we know which version of the course applies to you.
              </p>
              <IbdpProgrammePicker />
            </motion.section>
          )}

          {profile && passed && (
            <motion.section variants={enter} aria-label="Session passed" className="flex flex-col gap-4">
              <div role="status" data-testid="ibdp-session-passed" className="rounded-control border border-reward bg-reward-soft p-3 text-body-s text-reward-text">
                Your saved session, {formatSession(profile.session)}, has passed. Choose the session you will sit next.
              </div>
              <div className="surface rounded-card p-5">
                <IbdpProgrammePicker showNotice={false} />
              </div>
            </motion.section>
          )}

          {readiness?.status === 'not-covered' && (
            <motion.section variants={enter} aria-label="Not covered yet" className="flex flex-col gap-4">
              <NotCoveredNotice />
              <div className="surface rounded-card p-5">
                <p className="mb-3 text-label text-ink-muted">Change your session</p>
                <IbdpProgrammePicker showNotice={false} />
              </div>
            </motion.section>
          )}

          {readiness?.status === 'ready' && (
            <motion.section variants={enter} aria-label="Practice" className="surface rounded-card p-5" data-testid="ib-ready">
              <Link to="/ib/oral" data-testid="ib-oral-card" className="mb-3 block rounded-card border border-hairline-strong p-4 transition-colors duration-state ease-smooth hover:bg-track">
                <p className="text-title text-ink">Individual oral ({profile?.level === 'HL' ? 'HL' : 'SL'})</p>
                <p className="mt-1 text-body-s text-ink-muted">{profile?.level === 'HL'
                  ? 'The whole oral with an AI examiner: 20 minutes of preparation on an extract from one of your two literary works (you paste the extracts; they stay on this device), your presentation, a follow-up discussion and a general discussion. Feedback describes how your French matched the IB descriptors; it is practice, not a mark.'
                  : 'The whole oral with an AI examiner: 15 minutes of preparation on a photo, your presentation, a follow-up discussion and a general discussion. Feedback describes how your French matched the IB descriptors; it is practice, not a mark.'}</p>
              </Link>
              <Link to="/ib/writing" data-testid="ib-writing-card" className="mb-3 block rounded-card border border-hairline-strong p-4 transition-colors duration-state ease-smooth hover:bg-track">
                <p className="text-title text-ink">Paper 1 writing studio</p>
                <p className="mt-1 text-body-s text-ink-muted">Choose one of three writing tasks and a text type, write against the {ASSESSMENT[profile?.level === 'HL' ? 'HL' : 'SL'].paper1.durationMinutes}-minute countdown, then see how your text fits the task and which IB descriptors it matched. It is practice, not a mark.</p>
              </Link>
              <Link to="/ib/listening" data-testid="ib-listening-card" className="mb-3 block rounded-card border border-hairline-strong p-4 transition-colors duration-state ease-smooth hover:bg-track">
                <p className="text-title text-ink">Listening (Paper 2)</p>
                <p className="mt-1 text-body-s text-ink-muted">Three recordings, played twice, with questions in the exam's formats and voices from Québec, Belgium and Switzerland. Choose Exam timing (the exam's reading times and pause, {ASSESSMENT[profile?.level === 'HL' ? 'HL' : 'SL'].paper2.sections[0].durationMinutes} minutes in the exam) or Practice. Checked against this app's own answer key; it is practice, not an IB mark.</p>
              </Link>
              <Link to="/ib/part3" data-testid="ib-part3-card" className="block rounded-card border border-hairline-strong p-4 transition-colors duration-state ease-smooth hover:bg-track">
                <p className="text-title text-ink">Oral Part 3 — general discussion</p>
                <p className="mt-1 text-body-s text-ink-muted">5–6 minutes with an AI examiner, on the themes of the course. Feedback describes how your French matched the IB descriptors; it is practice, not a mark.</p>
              </Link>
              <p className="mt-3 text-body-s text-ink-subtle" data-testid="ib-more-coming">More practice modes are coming.</p>
            </motion.section>
          )}

          <motion.p variants={enter} className="text-body-s text-ink-subtle" data-testid="ib-disclaimer">
            Not affiliated with or endorsed by the International Baccalaureate.
          </motion.p>
        </PageShell>
      </main>
    </>
  );
}
