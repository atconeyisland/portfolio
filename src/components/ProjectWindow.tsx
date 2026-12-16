import { lazy, Suspense, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Project } from '../content/projects';
import { clamp } from '../lib/archiveMath';
import { EASE } from '../lib/motion';
import { useModal } from '../lib/useModal';

const Snake = lazy(() => import('./Snake'));

type Props = { project: Project; origin: DOMRect | null; onClose: () => void; onNext: () => void };

/** Where the window travels from and back to: the folder that was clicked, tilted like the stack, or a soft drop when deep-linked. */
function departure(origin: DOMRect | null) {
  if (!origin) return { x: 0, y: 56, scale: 0.94, rotateX: 10 };
  const width = Math.min(820, window.innerWidth * 0.94);
  return {
    x: origin.left + origin.width / 2 - window.innerWidth / 2,
    y: origin.top + origin.height / 2 - window.innerHeight / 2,
    scale: clamp(origin.width / width, 0.3, 0.92),
    rotateX: 56,
  };
}

export default function ProjectWindow({ project, origin, onClose, onNext }: Props) {
  const ref = useRef<HTMLElement>(null);
  const from = useMemo(() => departure(origin), [origin]);
  const facts = [
    ['Problem', project.problem],
    ['Built', project.built],
    ['Result', project.result],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]) && !fact[1].startsWith('TODO'));
  const meta = [project.role, project.timeline, project.team].filter((value) => Boolean(value) && !value.startsWith('TODO'));
  const tags = project.stack.filter((value) => !value.startsWith('TODO'));
  useModal(ref, onClose);

  return (
    <motion.div
      className="scrim"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: EASE }}
      onPointerDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <motion.section
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="window-title"
        tabIndex={-1}
        className="window"
        style={{ transformPerspective: 1400 }}
        initial={{ ...from, opacity: 0 }}
        animate={{ x: 0, y: 0, scale: 1, rotateX: 0, opacity: 1, transition: { type: 'spring', stiffness: 150, damping: 23, mass: 0.95, opacity: { duration: 0.22 } } }}
        exit={{ ...from, opacity: 0, transition: { duration: 0.42, ease: EASE, opacity: { duration: 0.28, delay: 0.1 } } }}
      >
        <svg className="window__clip" viewBox="0 0 24 56" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M17 14v30a6.5 6.5 0 0 1-13 0V11a9 9 0 0 1 18 0v31" />
        </svg>
        <header className="window__bar mono">
          <span className="window__dots" onPointerDown={(event) => event.stopPropagation()}>
            <button className="window__close mono" onClick={onClose} aria-label="Close project details" data-autofocus>CLOSE <span aria-hidden="true">×</span></button>
          </span>
          <b>{project.slug}.file</b>
          <span>
            {project.kind.toUpperCase()} / {project.year}
          </span>
        </header>

        <motion.div
              className="window__scroll"
              data-lenis-prevent
        >
              <AnimatePresence mode="wait" initial={false}>
                <motion.article
                  key={project.slug}
                  className="window__content"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.26, ease: EASE }}
                >
                  <p className="eyebrow">{project.kind === 'sandbox' ? 'PLAY' : 'PROJECT'}</p>
                  <h2 id="window-title">{project.title}</h2>
                  {project.oneLiner && !project.oneLiner.startsWith('TODO') && <p className="window__summary">{project.oneLiner}</p>}

                  {project.slug === 'unindexed' ? (
                    <Suspense fallback={<p className="mono">OPENING FILE…</p>}>
                      <Snake />
                    </Suspense>
                  ) : (
                    <img className="window__cover" src={project.cover} alt={`${project.title} typographic cover`} loading="lazy" width="1200" height="640" />
                  )}

                  {facts.length > 0 && (
                    <div className="window__facts">
                    {facts.map(([heading, body]) => (
                      <div key={heading}>
                        <span className="mono">{heading}</span>
                        <p>{body}</p>
                      </div>
                    ))}
                    </div>
                  )}

                  {meta.length > 0 && (
                    <div className="window__meta mono">
                      {meta.map((value) => <span key={value}>{value}</span>)}
                    </div>
                  )}
                  {tags.length > 0 && <ul className="window__tags mono">
                    {tags.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>}
                  <div className="window__actions mono">
                    {project.links.live && (
                      <a href={project.links.live} target="_blank" rel="noreferrer">
                        LIVE ↗
                      </a>
                    )}
                    {project.links.repo && (
                      <a href={project.links.repo} target="_blank" rel="noreferrer">
                        GITHUB ↗
                      </a>
                    )}
                    <button onClick={onNext}>NEXT →</button>
                  </div>
                </motion.article>
              </AnimatePresence>
        </motion.div>
      </motion.section>
    </motion.div>
  );
}
