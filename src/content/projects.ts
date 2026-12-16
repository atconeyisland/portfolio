export type ArchiveColor = 'cobalt' | 'vermilion' | 'moss';
export type Project = {
  slug: string; title: string; year: string; color: ArchiveColor; oneLiner: string;
  problem: string; built: string; result: string; role: string; team: string;
  timeline: string; stack: string[]; links: { live?: string; repo?: string };
  cover: string; media: string[]; kind: 'work' | 'sandbox';
};
const item = (slug: string, title: string, year: string, color: ArchiveColor, kind: Project['kind']): Project => ({
  slug, title, year, color, kind, oneLiner: '',
  problem: '', built: '',
  result: '', role: '', team: '', timeline: '',
  stack: [], links: {},
  cover: `/covers/${slug}.svg`, media: [],
});
export const projects: Project[] = [
  {
    ...item('city-graph', 'City Graph', '2026', 'cobalt', 'work'),
    oneLiner: 'A map-based playground for building city graphs and exploring routes.',
    built: 'Place locations as graph nodes, connect roads, compare routes, find shortest paths, and explore with depth-first search.',
    stack: ['JavaScript', 'Leaflet', 'OpenStreetMap', 'OSRM'],
  },
  {
    ...item('sahay', 'SAHAY', '2026', 'vermilion', 'work'),
    oneLiner: 'An offline-first cognitive-care platform for older adults and their caregivers.',
    built: 'Patient app, caregiver and ASHA dashboard, plus a backend for accounts, reminders, care sessions, and sync.',
    stack: ['React', 'PWA', 'Express', 'PostgreSQL', 'IndexedDB'],
  },
  {
    ...item('indic-nmt', 'Indic NMT', '2025', 'cobalt', 'work'),
    oneLiner: 'A Transformer-based translation engine for English to Hindi, Tamil, and Telugu.',
    built: 'A multilingual SentencePiece tokenizer, encoder-decoder Transformer, greedy decoding, evaluation, and attention visualizer.',
    result: 'Reported BLEU: 11.71 for Telugu, 16.78 for Tamil, and 6.45 for Hindi. The small model is a clear baseline, with room to improve.',
    stack: ['Python', 'PyTorch', 'SentencePiece', 'NLP'],
    links: { repo: 'https://github.com/atconeyisland/indic-nmt' },
  },
  {
    ...item('queue-mate', 'QueueMate', '2025', 'vermilion', 'work'),
    oneLiner: 'A Windows voice assistant that turns spoken requests into Spotify queue actions.',
    built: 'Hold-to-talk, local faster-whisper transcription, Spotify search and queueing, with a floating status widget.',
    stack: ['Python', 'faster-whisper', 'Spotify API', 'Windows'],
  },
];
export const experiments: Project[] = [
  { ...item('unindexed', 'Snake', '2026', 'moss', 'sandbox'), oneLiner: 'A tiny arcade detour. Ten snacks, one very determined snake.' },
  { ...item('memory-invaders', 'Memory Invaders', '2026', 'moss', 'sandbox'), oneLiner: 'A tiny pattern-memory challenge inspired by a desktop diagnostics project.' },
  { ...item('color-index', 'Color Index', '2025', 'cobalt', 'sandbox'), oneLiner: 'A little color field to explore. Pick a swatch and shift the palette.' },
  { ...item('orbit-atlas', 'Orbit Atlas', '2025', 'moss', 'sandbox'), oneLiner: 'Find the hidden constellation, then let the stars go quiet again.' },
];
