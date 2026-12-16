import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { questLabels } from '../content/quests';
import { EASE } from '../lib/motion';
import { BUGS_REQUIRED, useQuests } from '../lib/quests';

export default function QuestPanel() {
  const { completed, squashed, panelOpen, setPanelOpen } = useQuests();

  useEffect(() => {
    if (!panelOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setPanelOpen(false);
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Element && !event.target.closest('.quest-panel, .quest-chip')) setPanelOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [panelOpen, setPanelOpen]);

  return (
    <AnimatePresence>
      {panelOpen && (
        <motion.aside
          className="quest-panel"
          aria-label="Side quests"
          initial={{ opacity: 0, y: -14, rotate: 2.5, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, rotate: 0, scale: 1, transition: { type: 'spring', stiffness: 320, damping: 26 } }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.2, ease: EASE } }}
        >
          <p className="eyebrow">SIDE QUESTS / FIELD INDEX</p>
          <ol>
            {questLabels.map((quest, index) => {
              const done = completed.includes(quest.id);
              return (
                <li key={quest.id} className={done ? 'is-done' : ''}>
                  <span className="mono">{done ? '✓' : `0${index + 1}`}</span>
                  <b>{quest.label}</b>
                  <small>
                    {quest.hint}
                    {quest.id === 'bugs' && !done ? ` (${Math.min(squashed.length, BUGS_REQUIRED)}/${BUGS_REQUIRED})` : ''}
                  </small>
                </li>
              );
            })}
          </ol>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}