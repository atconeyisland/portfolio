import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useScrollToId } from '../lib/smoothScroll';
import { profile } from '../content/profile';

const LINKS = [
  ['about', 'About'],
  ['work', 'Work'],
  ['field-notes', 'Sandbox'],
  ['contact', 'Contact'],
] as const;

export default function Topbar() {
  const scrollTo = useScrollToId();
  const [active, setActive] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    LINKS.forEach(([id]) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <header className="topbar mono">
      <a className="topbar__mark mono cursor-target" href="#top" onClick={(event) => { event.preventDefault(); scrollTo('top'); }} aria-label={`${profile.name}, back to top`}>AT</a>
      <nav className="topbar__nav" aria-label="Sections">
        {LINKS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className={`cursor-target${active === id ? ' is-active' : ''}`} onClick={(event) => { event.preventDefault(); scrollTo(id); }}>
            {label}
            {active === id && <motion.i className="topbar__underline" layoutId="nav-underline" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
          </a>
        ))}
      </nav>
    </header>
  );
}
