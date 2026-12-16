import { useCallback, useEffect, useMemo, useState } from 'react';
import { seedNotes, type Note, type NoteColor, type Stroke } from '../content/notes';
import { fromRow, getGuestbookClient } from './guestbook';
import { serializeDrawing } from './archiveMath';
import { readJson, writeJson } from './storage';

const LOCAL_KEY = 'archive-notes-local';
const LIMIT = 60;

export type NoteDraft = { name: string; message: string; color: NoteColor; drawing: Stroke[] };

export function useGuestbook() {
  const [remote, setRemote] = useState<Note[]>([]);
  const [local, setLocal] = useState<Note[]>(() => readJson<Note[]>(LOCAL_KEY, []));

  useEffect(() => writeJson(LOCAL_KEY, local), [local]);

  useEffect(() => {
    let live = true;
    let teardown: (() => void) | undefined;
    void getGuestbookClient().then(async (client) => {
      if (!client || !live) return;
      const { data } = await client.from('notes').select('*').eq('hidden', false).order('created_at', { ascending: false }).limit(LIMIT);
      if (data && live) setRemote(data.map((row) => fromRow(row)));
      const channel = client
        .channel('archive-wall')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notes', filter: 'hidden=eq.false' }, (payload) => {
          const note = fromRow(payload.new as Record<string, unknown>);
          setRemote((old) => (old.some((item) => item.id === note.id) ? old : [note, ...old]));
        })
        .subscribe();
      teardown = () => void client.removeChannel(channel);
    });
    return () => {
      live = false;
      teardown?.();
    };
  }, []);

  const notes = useMemo(
    () => [...remote, ...local, ...seedNotes].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, LIMIT),
    [remote, local],
  );

  /** Resolves to where the note ended up: the shared database, or this device only. */
  const submit = useCallback(async (draft: NoteDraft): Promise<'remote' | 'local'> => {
    const base = {
      name: draft.name.trim().slice(0, 24) || 'ANONYMOUS',
      message: draft.message.trim().slice(0, 280) || '[DRAWING]',
      color: draft.color,
      drawing: draft.drawing.length ? draft.drawing : undefined,
    };
    try {
      const client = await getGuestbookClient();
      if (client) {
        const { data, error } = await client
          .from('notes')
          .insert({ ...base, drawing: base.drawing ? JSON.parse(serializeDrawing(base.drawing)) : null })
          .select()
          .single();
        if (!error && data) {
          const note = fromRow(data as Record<string, unknown>);
          setRemote((old) => (old.some((item) => item.id === note.id) ? old : [note, ...old]));
          return 'remote';
        }
      }
    } catch {
      /* The wall stays usable offline; fall through to local storage. */
    }
    setLocal((old) => [{ ...base, id: crypto.randomUUID(), createdAt: new Date().toISOString() }, ...old].slice(0, LIMIT));
    return 'local';
  }, []);

  return { notes, submit };
}