import { useEffect, useState } from 'react';
import { useScrollToId } from '../lib/smoothScroll';

const sections = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Selected work' },
  { id: 'field-notes', label: 'Sandbox' },
  { id: 'contact', label: 'Contact' },
];

export default function SectionTimeline() {
  const scrollToId = useScrollToId();
  const [active, setActive] = useState('about');
  useEffect(() => {
    const nodes = sections.map(({ id }) => document.getElementById(id)).filter((node): node is HTMLElement => Boolean(node));
    if (!nodes.length) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: '-18% 0px -55% 0px', threshold: [0, .15, .35, .6] });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return <nav className="section-timeline" aria-label="Page sections">
    <span className="section-timeline__rule" aria-hidden="true" />
    {sections.map((section, index) => <button key={section.id} type="button" className={`section-timeline__item cursor-target${active === section.id ? ' is-active' : ''}`} aria-current={active === section.id ? 'location' : undefined} onClick={() => scrollToId(section.id)}>
      <span className="section-timeline__dot" aria-hidden="true" /><span className="section-timeline__label">{section.label}</span><span className="section-timeline__number mono">0{index + 1}</span>
    </button>)}
  </nav>;
}
