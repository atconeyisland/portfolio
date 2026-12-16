import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { hash01 } from '../lib/archiveMath';
import { useGuestbook } from '../lib/useGuestBook';
import { MaskLine, Reveal } from './Reveal';
import Composer from './Composer';

const ROW = 238;
const live = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY);

function useColumns(ref: React.RefObject<HTMLElement>): number {
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry?.contentRect.width ?? 900;
      setColumns(width >= 980 ? 4 : width >= 640 ? 3 : 2);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return columns;
}

export default function Wall() {
  const { notes, submit } = useGuestbook();
  const surface = useRef<HTMLDivElement>(null);
  const columns = useColumns(surface);
  const [composing, setComposing] = useState(false);
  const [raised, setRaised] = useState<string | null>(null);
  const rows = Math.ceil(notes.length / columns);

  return (
    <section className="wall" id="wall">
      <header className="section-head wall__head">
        <div>
          <Reveal>
            <p className="eyebrow">GUESTBOOK</p>
          </Reveal>
          <h2>
            <MaskLine inView>Leave a note.</MaskLine>
          </h2>
        </div>
        <Reveal delay={0.2}>
          <button className="outline-button mono" onClick={() => setComposing(true)}>
            + LEAVE A NOTE
          </button>
        </Reveal>
      </header>

      <div ref={surface} className="wall__surface" style={{ minHeight: Math.max(260, rows * ROW + 90) }}>
        {notes.length === 0 && <p className="wall__empty">Leave the first note.</p>}
        {notes.map((note, index) => {
          const column = index % columns;
          const row = Math.floor(index / columns);
          const rotate = (hash01(note.id, 1) - 0.5) * 6;
          return (
            <motion.article
              key={note.id}
              layout="position"
              className={`note note--${note.color}`}
              style={{
                left: `calc(${(column / columns) * 100}% + ${12 + hash01(note.id, 2) * 26}px)`,
                top: row * ROW + 28 + hash01(note.id, 3) * 34,
                zIndex: raised === note.id ? 40 : 1 + (index % 7),
              }}
              initial={{ opacity: 0, y: -240, rotate: rotate + 16, scale: 1.1 }}
              whileInView={{ opacity: 1, y: 0, rotate, scale: 1, transition: { type: 'spring', stiffness: 120, damping: 12, mass: 1.15, delay: (index % columns) * 0.07 } }}
              viewport={{ once: true, margin: '0px 0px -6% 0px' }}
              drag
              dragConstraints={surface}
              dragElastic={0.14}
              dragTransition={{ power: 0.18, timeConstant: 220 }}
              whileHover={{ y: -4 }}
              whileDrag={{ scale: 1.06, rotate: 0, cursor: 'grabbing' }}
              onDragStart={() => setRaised(note.id)}
            >
              {hash01(note.id, 4) > 0.55 ? (
                <svg className="note__clip" viewBox="0 0 24 56" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M17 14v30a6.5 6.5 0 0 1-13 0V11a9 9 0 0 1 18 0v31" />
                </svg>
              ) : (
                <i className="note__tape" aria-hidden="true" />
              )}
              <small className="mono">
                {note.name} / {new Date(note.createdAt).toLocaleDateString('en', { month: 'short', year: 'numeric' })}
              </small>
              {note.message !== '[DRAWING]' && <p>{note.message}</p>}
              {note.drawing && (
                <svg className="note__drawing" viewBox="0 0 600 300" role="img" aria-label="Hand-drawn note">
                  {note.drawing.map((stroke, i) => (
                    <polyline key={i} points={stroke.points.map((point) => point.join(',')).join(' ')} fill="none" stroke={stroke.color} strokeWidth={stroke.width} strokeLinecap="round" strokeLinejoin="round" />
                  ))}
                </svg>
              )}
            </motion.article>
          );
        })}
      </div>
      {live && <p className="wall__caption mono">Notes are shared.</p>}

      <AnimatePresence>{composing && <Composer key="composer" onClose={() => setComposing(false)} onSubmit={submit} />}</AnimatePresence>
    </section>
  );
}