import { useState, type ReactNode } from 'react';
import type { Project } from '../content/projects';

type Props = {
  id: string;
  label: string;
  title: ReactNode;
  intro: string;
  items: Project[];
  children: (project: Project, index: number) => ReactNode;
};

export default function ProjectAccordion({ id, label, title, intro, items, children }: Props) {
  const [active, setActive] = useState(0);
  return (
    <section className={`project-accordion project-accordion--${id}`} id={id} aria-labelledby={`${id}-title`}>
      <header className="project-accordion__head">
        <div><p className="eyebrow">{label}</p><h2 id={`${id}-title`}>{title}</h2></div>
        <p>{intro}</p>
      </header>
      <div className="project-accordion__track" role="group" aria-label={`${label} projects`}>
        {items.map((project, index) => {
          const expanded = index === active;
          const panelId = `${id}-panel-${project.slug}`;
          return (
            <article key={project.slug} className={`project-accordion__item${expanded ? ' is-expanded' : ''}`} onPointerEnter={(event) => event.pointerType === 'mouse' && setActive(index)}>
              <button className="project-accordion__tab" type="button" aria-expanded={expanded} aria-controls={panelId} onFocus={() => setActive(index)} onClick={() => setActive(index)}>
                <span className="project-accordion__number mono">{String(index + 1).padStart(2, '0')}</span>
                <strong>{project.title}</strong>
                <span className="project-accordion__year mono">{project.year}</span>
              </button>
              <div className="project-accordion__panel" id={panelId} hidden={!expanded}>{expanded && children(project, index)}</div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
