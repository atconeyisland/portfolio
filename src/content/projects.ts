export type ArchiveColor = 'cobalt' | 'vermilion' | 'moss';
export type Project = {
  slug: string; title: string; year: string; color: ArchiveColor; oneLiner: string;
  problem: string; built: string; result: string; role: string; team: string;
  timeline: string; stack: string[]; links: { live?: string; repo?: string };
  cover: string; media: string[]; kind: 'work' | 'sandbox';
};
const item = (slug: string, title: string, year: string, color: ArchiveColor, kind: Project['kind']): Project => ({
  slug, title, year, color, kind, oneLiner: 'TODO: replace with a specific, one-line project description.',
  problem: 'TODO: describe the problem and who experienced it.', built: 'TODO: describe the implementation and key engineering decisions.',
  result: 'TODO: add a concrete result or metric.', role: 'TODO: your role', team: 'TODO: team size', timeline: 'TODO: timeline',
  stack: ['TODO: replace', 'TODO: replace'], links: { repo: 'https://github.com/' },
  cover: `/covers/${slug}.svg`, media: [],
});
export const projects: Project[] = [
  item('city-graph', 'City Graph', '2026', 'cobalt', 'work'), item('sahay', 'SAHAY', '2026', 'vermilion', 'work'),
  item('indic-nmt', 'Indic NMT', '2025', 'cobalt', 'work'), item('queue-mate', 'QueueMate', '2025', 'vermilion', 'work'),
];
export const experiments: Project[] = [
  item('unindexed', 'UNINDEXED', '2026', 'moss', 'sandbox'), item('memory-invaders', 'Memory Invaders', '2026', 'moss', 'sandbox'),
  item('color-index', 'Color Index', '2025', 'cobalt', 'sandbox'), item('orbit-atlas', 'Orbit Atlas', '2025', 'moss', 'sandbox'),
];
