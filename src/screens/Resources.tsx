import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { PageShell } from '../components/layout/PageShell';
import { TopContextBar } from '../components/TopContextBar';
import { enter, enterReduced } from '../components/motion/variants';
import { ResourcesCatalogView } from '../features/resources/ResourcesCatalogView';

/**
 * In-app Guides & Reference Library (`/resources`), giving signed-in learners
 * and guests full, searchable access to every guide, model-answer hub, and
 * reference tool from the public home page.
 */
export function Resources() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const item = reduced ? enterReduced : enter;

  return (
    <>
      <TopContextBar
        title="Guides & Library"
        subtitle="Exam guides, model answers & reference"
        showBack
        onBack={() => navigate('/')}
        backLabel="Back to Home"
      />
      <PageShell maxWidth="xl" gap={24}>
        <motion.div variants={item}>
          <ResourcesCatalogView />
        </motion.div>
      </PageShell>
    </>
  );
}
