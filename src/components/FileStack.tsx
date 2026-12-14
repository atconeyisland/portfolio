import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import type { Project } from '../content/projects';
import { stackPose } from '../lib/archiveMath';

type Props = { id: string; title: string; label: string; items: Project[]; variant: 'main' | 'sandbox'; open: (item: Project) => void };
export default function FileStack({ id, title, label, items, variant, open }: Props) {
  const [progress, setProgress] = useState(0); const [focus, setFocus] = useState(0); const [hovered, setHovered] = useState<number | null>(null);
  const active = Math.min(items.length - 1, Math.max(0, progress * (items.length - 1)));
  useEffect(() => {
    const measure = () => { const el = document.getElementById(id); if (!el) return; const rect = el.getBoundingClientRect(); const total = el.offsetHeight - innerHeight; setProgress(Math.min(1, Math.max(0, -rect.top / Math.max(1, total)))); };
    addEventListener('scroll', measure, { passive: true }); measure(); return () => removeEventListener('scroll', measure);
  }, [id]);
  useEffect(() => { const next = Math.round(active); if (next !== focus) setFocus(next); }, [active, focus]);
  const moveFocus = (delta: number) => setFocus((n) => Math.min(items.length - 1, Math.max(0, n + delta)));
  const ordered = useMemo(() => items.map((item, i) => ({ item, i })), [items]);
  return <section id={id} className={`file-section ${variant}`} style={{ height: `${Math.max(260, items.length * 72)}vh` }}>
    <div className="file-sticky"><header className="section-heading"><p className="eyebrow">{label}</p><h2>{title}</h2><p className="section-aside">{String(focus + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} <span>SCROLL TO FILE</span></p></header>
      <div className="stack-scene" role="list" aria-label={`${title} files`} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); moveFocus(1); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); moveFocus(-1); } if (e.key === 'Enter') open(items[focus]!); }}>
        {ordered.map(({ item, i }) => { const pose = stackPose(i, active); const isHot = hovered === i || focus === i; return <motion.button key={item.slug} layoutId={`file-${item.slug}`} className={`folder ${item.color} ${isHot ? 'is-hot' : ''}`} role="listitem" aria-label={`${String(i + 1).padStart(2, '0')}: ${item.title}`} aria-current={focus === i ? 'true' : undefined} tabIndex={i === focus ? 0 : -1}
          onFocus={() => setFocus(i)} onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)} onClick={() => { setFocus(i); open(item); }}
          style={{ transform: `translate3d(0, ${pose.y}px, ${pose.z}px) rotateX(${pose.rotateX}deg) scale(${isHot ? 1.035 : 1})`, opacity: pose.opacity, zIndex: 80 - Math.round(Math.abs(i - active) * 3) }}
          whileHover={{ y: -8 }} transition={{ duration: .45, ease: [.22, 1, .36, 1] }}>
          <span className="folder-back"><span className="folder-topline"><span>FILE {String(i + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}</span><span>{item.year}</span></span><span className="folder-ghost-title">{item.title}</span><span className="folder-sticker">{variant === 'sandbox' ? 'TEST' : item.year.slice(2)}</span></span>
          <span className="folder-tab"><span className="tab-index">{String(i + 1).padStart(2, '0')}</span><span className="tab-name">{item.title}</span><span className="tab-arrow">↗</span></span>
          <span className="folder-preview"><em>{item.title}</em><span>{item.oneLiner}</span><span className="chips">{item.stack.join(' / ')}</span></span>
        </motion.button>; })}
      </div><p className="stack-instruction">↑ ↓ SELECT FILE <span>ENTER TO OPEN</span></p>
    </div>
  </section>;
}
