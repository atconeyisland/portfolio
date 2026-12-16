import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMedia } from '../lib/useMedia';
import FlipCard from './FlipCard';

const SKILLS = [
  { label: 'JavaScript', logo: 'js', x: -158, y: -134, rotate: -8 },
  { label: 'Python', logo: 'py', x: 158, y: -134, rotate: 7 },
  { label: 'TypeScript', logo: 'ts', x: -176, y: 8, rotate: -5 },
  { label: 'SQL', logo: 'sql', x: 176, y: 8, rotate: 8 },
  { label: 'HTML + CSS', logo: 'web', x: 0, y: 151, rotate: -3 },
];

export default function About() {
  const [open, setOpen] = useState(false);
  const compact = useMedia('(max-width: 760px)');
  const mobilePositions = [{ x: -126, y: -132 }, { x: 126, y: -132 }, { x: -128, y: 4 }, { x: 128, y: 4 }, { x: 0, y: 146 }];
  return <section className="about-letter" id="about" aria-labelledby="about-title">
    <div className="about-letter__paper">
      <p className="eyebrow">A SHORT INTRODUCTION</p>
      <h2 id="about-title">A little about<br /><em>the person behind it.</em></h2>
      <p className="about-letter__body">I’m Anvi, a software engineering and machine learning student interested in building useful, thoughtful tools. This note is a placeholder for the personal details, interests, and experiences that make the work mine.</p>
      <p className="about-letter__signoff">More soon,<br /><span>Anvi</span></p>
    </div>
    <div className={`about-flip-wrap${open ? ' is-open' : ''}`}>
      <div className="about-flip-wrap__badges" role="group" aria-label="Languages and tools">
        {SKILLS.map((skill, index) => { const position = compact ? mobilePositions[index]! : skill; return <motion.span key={skill.label} className={`about-skill-badge about-skill-badge--${index + 1}`} aria-hidden="true"
          animate={open ? { x: position.x, y: position.y, rotate: skill.rotate, scale: 1, opacity: 1 } : { x: 0, y: 0, rotate: 0, scale: .55, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 155, damping: 19, delay: open ? index * .045 : (SKILLS.length - index - 1) * .035 }}>
          <i className={`about-skill-badge__logo about-skill-badge__logo--${skill.logo}`} aria-hidden="true">
            {skill.logo === 'js' && <b>JS</b>}
            {skill.logo === 'ts' && <b>TS</b>}
            {skill.logo === 'py' && <svg viewBox="0 0 32 32"><path d="M16 3c-6 0-7 2-7 6v4h9v2H6c-3 0-4 2-4 6s2 7 5 7h4v-5c0-3 2-5 5-5h6c2 0 4-2 4-4V9c0-4-4-6-10-6Z" fill="#3776ab"/><path d="M16 29c6 0 7-2 7-6v-4h-9v-2h12c3 0 4-2 4-6s-2-7-5-7h-4v5c0 3-2 5-5 5h-6c-2 0-4 2-4 4v5c0 4 4 6 10 6Z" fill="#ffd343"/><circle cx="12" cy="8" r="1.4" fill="white"/><circle cx="20" cy="24" r="1.4" fill="white"/></svg>}
            {skill.logo === 'sql' && <svg viewBox="0 0 32 32"><ellipse cx="16" cy="7" rx="10" ry="4" fill="#4c9f91"/><path d="M6 7v15c0 2 4 4 10 4s10-2 10-4V7M6 14c0 2 4 4 10 4s10-2 10-4M6 21c0 2 4 4 10 4s10-2 10-4" fill="none" stroke="#327b72" strokeWidth="2"/></svg>}
            {skill.logo === 'web' && <svg viewBox="0 0 36 32"><path d="M2 3h15l-2 24-8 3-7-3L2 3Z" fill="#e76f3c"/><path d="M19 3h15l-2 24-7 3-8-3 2-24Z" fill="#3976bd"/><path d="M6 9h8l-.5 4H6.5l.4 5h6.5l-.5 6-4 1-3.5-1-.2-3" fill="none" stroke="#fff" strokeWidth="1.8"/><path d="M23 9h7l-.5 4h-7l-.4 5h6.5l-.6 6-3.5 1-3.6-1" fill="none" stroke="#fff" strokeWidth="1.8"/></svg>}
          </i>
          <span>{skill.label}</span>
        </motion.span>; })}
      </div>
      <FlipCard className="about-flip-card" ariaLabel="Flip the About folder to read a note" flipped={open} onFlipChange={setOpen} front={
        <div className="about-flip-card__folder"><span className="mono">ANVI TRIVEDI / NOTES</span><strong>A little<br />about me</strong><i>FLIP TO OPEN ↗</i></div>
      } back={
        <article className="about-flip-card__note">
          <span className="mono">A NOTE FROM ANVI</span>
          <h3>How I work</h3>
          <p>I like to understand the real problem first, make a small version that works, and refine the details with care. This is a placeholder for a more personal account of my process and the things I’m learning.</p>
          <small className="mono">FLIP BACK TO FILE</small>
        </article>
      } />
    </div>
  </section>;
}
