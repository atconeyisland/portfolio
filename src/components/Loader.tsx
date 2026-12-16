import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { profile } from '../content/profile';

type LoaderProps = { ready: boolean; onDone: () => void };

export default function Loader({ ready, onDone }: LoaderProps) {
  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(onDone, 560);
    return () => window.clearTimeout(timer);
  }, [ready, onDone]);

  return <motion.div className="loader" role="dialog" aria-label="Portfolio loading screen" aria-modal="true" aria-live="polite" aria-busy={!ready} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10, transition: { duration: .45, ease: [.22, 1, .36, 1] } }}>
    <div className="loader__content">
      <span className="loader__identity mono">{profile.name.toUpperCase()} / PORTFOLIO</span>
      <p className="loader__message">{ready ? 'All set.' : 'Gathering the pieces.'}</p>
      <div className="loader__dots" aria-hidden="true">{[0, 1, 2].map((dot) => <motion.i key={dot} animate={{ y: ready ? 0 : [0, -7, 0], opacity: ready ? 1 : [.35, 1, .35] }} transition={ready ? { duration: .2 } : { duration: .9, repeat: Infinity, delay: dot * .14, ease: 'easeInOut' }} />)}</div>
      <button type="button" className="loader__skip mono" disabled={!ready} onClick={onDone}>{ready ? 'ENTER THE PORTFOLIO ↗' : 'LOADING'}</button>
    </div>
  </motion.div>;
}
