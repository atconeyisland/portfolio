export type NoteColor = 'paper' | 'rose' | 'butter' | 'white';
export type Note = { id: string; name: string; message: string; color: NoteColor; createdAt: string; drawing?: Stroke[]; x?: number; y?: number };
export type Stroke = { color: string; width: number; points: Array<[number, number]> };
// TODO: replace these owner-written placeholder notes with your own words.
export const seedNotes: Note[] = [
  { id: 'seed-1', name: 'ARCHIVE', message: 'A wall is more useful when somebody leaves a note.', color: 'rose', createdAt: '2026-06-01' },
  { id: 'seed-2', name: 'FIELD NOTE 02', message: 'TODO: Add a note from a teammate or mentor.', color: 'butter', createdAt: '2026-06-02' },
  { id: 'seed-3', name: 'UNKNOWN', message: 'TODO: Replace with a real guestbook entry.', color: 'paper', createdAt: '2026-06-03' },
  { id: 'seed-4', name: 'MARGIN', message: 'The small details usually tell you where to look next.', color: 'white', createdAt: '2026-06-04' },
  { id: 'seed-5', name: 'TODO', message: 'A real note belongs here. Ask someone to leave one.', color: 'rose', createdAt: '2026-06-05' },
  { id: 'seed-6', name: 'DESK COPY', message: 'Filed under: things that compiled on the first try.', color: 'butter', createdAt: '2026-06-06' },
];
