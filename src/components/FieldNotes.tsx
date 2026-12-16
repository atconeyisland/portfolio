import { useState } from 'react';
import type { Project } from '../content/projects';
import { profile } from '../content/profile';
import ProjectAccordion from './ProjectAccordion';

export default function FieldNotes({ items }: { items: Project[] }) {
  const [noteOpen, setNoteOpen] = useState(false);
  return <>
    <ProjectAccordion id="field-notes" label="SANDBOX / SIDE EXPERIMENTS" title={<>Loose ends,<br/><em>worth keeping.</em></>} intro="Small experiments and sketches. Open one if it catches your eye." items={items}>
      {(project,index) => <div className="sandbox-note">
        <div className="sandbox-note__copy"><p className="eyebrow">SIDE EXPERIMENT / {String(index+1).padStart(2,'0')} / {project.year}</p><p className="sandbox-note__description">{project.oneLiner}</p>{project.built && <p className="sandbox-note__build">{project.built}</p>}<ul className="project-detail__tags mono" aria-label="Tools and technologies">{(project.stack.length ? project.stack : ['Side project', 'Small experiment']).map((tag) => <li key={tag}>{tag}</li>)}</ul><a className="sandbox-note__github cursor-target mono" href={project.links.repo || profile.github} target="_blank" rel="noreferrer">GITHUB <span aria-hidden="true">↗</span></a></div>
        <div className={`sandbox-note__art sandbox-note__art--${index % 4}`} aria-hidden="true" onPointerMove={(event) => { if (event.pointerType !== 'mouse') return; const rect = event.currentTarget.getBoundingClientRect(); const x = (event.clientX - rect.left) / rect.width - .5; const y = (event.clientY - rect.top) / rect.height - .5; event.currentTarget.style.setProperty('--tilt-x', `${-y * 13}deg`); event.currentTarget.style.setProperty('--tilt-y', `${x * 16}deg`); }} onPointerLeave={(event) => { event.currentTarget.style.setProperty('--tilt-x', '0deg'); event.currentTarget.style.setProperty('--tilt-y', '0deg'); }}>
          <div className="sandbox-note__folder"><span className="sandbox-note__folder-tab" /><h3>{project.title}</h3><div className="sandbox-note__graphic"><i /><i /><i /><span>{String(index + 1).padStart(2, '0')}</span></div></div>
        </div>
      </div>}
    </ProjectAccordion>
    <aside className="margin-note">
      <button type="button" className="margin-note__button cursor-target" aria-expanded={noteOpen} aria-label={noteOpen ? 'Close the small margin note' : 'Open a small margin note'} onClick={() => setNoteOpen((open) => !open)}>+</button>
      {noteOpen && <p className="margin-note__text">Small experiments often leave useful ideas behind.</p>}
    </aside>
  </>;
}
