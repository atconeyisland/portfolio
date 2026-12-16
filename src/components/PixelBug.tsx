import { AnimatePresence, motion } from 'framer-motion';
import { useQuests } from '../lib/quests';

const PATHS = [
  { x: [0, 90, 90, -40, 0], y: [0, 24, 96, 70, 0] },
  { x: [0, -80, -80, 40, 0], y: [0, 30, 110, 60, 0] },
  { x: [0, 120, 40, -60, 0], y: [0, -30, 40, 20, 0] },
];

type Props = { id: string; className?: string; path?: 0 | 1 | 2 };

/** A small side quest: three of these are hidden in plain sight. Each squashes once and stays squashed. */
export default function PixelBug({ id, className = '', path = 0 }: Props) {
  const { squashed, squash } = useQuests();
  const route = PATHS[path] ?? PATHS[0]!;
  return (
    <AnimatePresence>
      {!squashed.includes(id) && (
        <motion.button
          key={id}
          type="button"
          className={`pixel-bug ${className}`.trim()}
          aria-label="Squash a pixel bug"
          onClick={() => squash(id)}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1, x: route.x, y: route.y }}
          exit={{ scaleY: 0.15, scaleX: 1.7, opacity: 0, transition: { duration: 0.32 } }}
          transition={{ x: { duration: 17, ease: 'linear', repeat: Infinity }, y: { duration: 17, ease: 'linear', repeat: Infinity }, default: { duration: 0.5 } }}
          whileHover={{ scale: 1.25 }}
        >
          <svg viewBox="0 0 9 9" width="22" height="22" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="currentColor" d="M3 0h1v1H3zM5 0h1v1H5zM2 1h1v1H2zM6 1h1v1H6zM3 2h3v1H3zM1 3h1v1H1zM2 3h5v1H2zM7 3h1v1H7zM2 4h5v1H2zM1 5h1v1H1zM3 5h3v1H3zM7 5h1v1H7zM2 6h5v1H2zM3 7h3v1H3z" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}