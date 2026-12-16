import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '../lib/toast';
import { EASE } from '../lib/motion';

export default function ToastHost() {
  const state = useToast();
  return (
    <div className="toast-host" role="status" aria-live="polite">
      <AnimatePresence mode="wait">
        {state && (
          <motion.div
            key={state.id}
            className="toast"
            initial={{ y: 30, opacity: 0, rotate: -3, scale: 1.12 }}
            animate={{ y: 0, opacity: 1, rotate: -1, scale: 1, transition: { type: 'spring', stiffness: 360, damping: 20 } }}
            exit={{ y: 12, opacity: 0, transition: { duration: 0.25, ease: EASE } }}
          >
            {state.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}