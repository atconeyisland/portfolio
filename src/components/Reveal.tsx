import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { EASE } from '../lib/motion';

const VIEWPORT = { once: true, margin: '0px 0px -10% 0px' } as const;

export function Reveal({ children, delay = 0, y = 28, className }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.95, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

type MaskProps = { children: ReactNode; delay?: number; className?: string } & ({ inView: true; play?: never } | { inView?: false; play?: boolean });

/** One line of type that rises out of a clipping mask. Use `play` for the hero and `inView` everywhere else. */
export function MaskLine({ children, delay = 0, className = '', inView, play = true }: MaskProps) {
  const transition = { duration: 1.1, ease: EASE, delay };
  return (
    <span className={`mask ${className}`.trim()}>
      {inView ? (
        <motion.span className="mask__inner" initial={{ y: '115%' }} whileInView={{ y: 0 }} viewport={VIEWPORT} transition={transition}>
          {children}
        </motion.span>
      ) : (
        <motion.span className="mask__inner" initial={{ y: '115%' }} animate={{ y: play ? 0 : '115%' }} transition={transition}>
          {children}
        </motion.span>
      )}
    </span>
  );
}