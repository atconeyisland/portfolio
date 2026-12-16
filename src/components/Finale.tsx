import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../content/profile';
import { useModal } from '../lib/useModal';
import { useQuests } from '../lib/quests';

function Receipt({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useModal(ref, onClose);
  return (
    <motion.div className="scrim scrim--clear" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        ref={ref}
        className="finale"
        role="dialog"
        aria-modal="true"
        aria-labelledby="finale-title"
        tabIndex={-1}
        initial={{ y: '-120vh', rotate: 9 }}
        animate={{ y: 0, rotate: -1.5, transition: { type: 'spring', stiffness: 90, damping: 13, mass: 1.2 } }}
        exit={{ y: '-120vh', rotate: 6, transition: { duration: 0.6, ease: [0.5, 0, 0.75, 0] } }}
      >
        <span className="mono">ARCHIVE / FINAL RECEIPT</span>
        <h2 id="finale-title">All five files found.</h2>
        <p>You read the margins. That is most of the job, so here is the rest of the paperwork.</p>
        <div className="finale__actions">
          <a data-autofocus className="stamp-button" href={`mailto:${profile.email}`}>
            LET’S TALK ↗
          </a>
          <a className="stamp-button" href={profile.resume} download>
            RÉSUMÉ ↓
          </a>
          <button className="stamp-button" onClick={onClose}>
            CLOSE ×
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Finale() {
  const { finale, closeFinale } = useQuests();
  return <AnimatePresence>{finale && <Receipt onClose={closeFinale} />}</AnimatePresence>;
}