import type { Project } from '../content/projects';
import { profile } from '../content/profile';
import ProjectAccordion from './ProjectAccordion';

function ProjectFolder({ project }: { project: Project }) {
  return <div className="project-folder-art"><span className="project-folder-art__tab" aria-hidden="true" /><div className="project-folder-art__face">
    <h4>{project.title}</h4><div className="project-folder-art__visual">
      <div className="file-art file-art--minimal">
      <svg viewBox="0 0 240 140" role="img" aria-label={`${project.title} project mark`}>
        {project.slug === 'city-graph' && <><path d="M24 102H216M48 82 94 52l42 22 56-42" /><circle cx="48" cy="82" r="5" /><circle cx="94" cy="52" r="5" /><circle cx="136" cy="74" r="5" /><circle cx="192" cy="32" r="5" /></>}
        {project.slug === 'sahay' && <><path d="M25 72h48l18-27 26 52 21-38 16 13h61" /><path d="M120 22v20m-10-10h20" /></>}
        {project.slug === 'indic-nmt' && <><path d="M36 103h168M58 74h44m34 0h44m-10-10 10 10-10 10" /><circle cx="58" cy="74" r="4" /><circle cx="176" cy="74" r="4" /></>}
        {project.slug === 'queue-mate' && <><path d="M24 70h32l12-25 17 51 19-64 19 75 18-54 18 35 14-20h42" /><path d="M32 112h176" /></>}
      </svg>
        <a className="file-art__control cursor-target mono" href={project.links.repo || profile.github} target="_blank" rel="noreferrer">GITHUB <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </div></div>;
}

export default function WorkShelf({ items }: { items: Project[] }) {
  return <ProjectAccordion id="work" label="SELECTED WORK" title={<>A few things,<br /><em>made useful.</em></>} intro="Choose a project. Hover, focus, or tap to take a closer look." items={items}>
    {(project) => <div className="project-detail project-detail--work"><div className="project-detail__body">
      <div className="project-detail__copy"><p className="eyebrow">BUILT WITH INTENT</p><h3>{project.oneLiner}</h3>
        <div className="project-detail__note"><span className="mono">THE BUILD</span><p>{project.built}</p></div>
        {project.result && <div className="project-detail__note"><span className="mono">RESULT / NOTES</span><p>{project.result}</p></div>}
        <ul className="project-detail__tags mono" aria-label="Technology stack">{project.stack.map((tag) => <li key={tag}>{tag}</li>)}</ul>
      </div><div className="project-detail__art"><ProjectFolder project={project} /></div>
    </div></div>}
  </ProjectAccordion>;
}
