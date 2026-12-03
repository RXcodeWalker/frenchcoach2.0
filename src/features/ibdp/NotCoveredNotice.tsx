/** The honest notice for an exam session whose guide edition is not transcribed here yet (ibdp §9.3). */
import { GUIDE_EDITIONS } from '../../domain/ibdp/editions';
import { formatSession } from './profile';

const FIRST = formatSession(GUIDE_EDITIONS.find((e) => e.id === 'LB2029')!.firstAssessment);

export function NotCoveredNotice() {
  return (
    <div
      role="status"
      data-testid="ibdp-not-covered"
      className="rounded-control border border-reward bg-reward-soft p-3 text-body-s text-reward-text"
    >
      Exams from {FIRST} follow the IB's revised Language B guide, which is not covered here yet, so there is
      nothing to practise against for that session. Only change the session if you chose the wrong one.
    </div>
  );
}
