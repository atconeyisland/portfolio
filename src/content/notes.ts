export type NoteColor = 'paper' | 'rose' | 'butter' | 'white';
export type Note = { id: string; name: string; message: string; color: NoteColor; createdAt: string; drawing?: Stroke[]; x?: number; y?: number };
export type Stroke = { color: string; width: number; points: Array<[number, number]> };
export const seedNotes: Note[] = [];
