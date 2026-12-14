import type { Note } from '../content/notes';
import type { SupabaseClient } from '@supabase/supabase-js';

let clientPromise: Promise<SupabaseClient | null> | undefined;
export function getGuestbookClient() {
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY) return Promise.resolve(null);
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) => createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY));
  return clientPromise;
}
export function fromRow(row: Record<string, unknown>): Note {
  return { id: String(row.id), name: String(row.name), message: String(row.message), color: row.color as Note['color'], createdAt: String(row.created_at), drawing: row.drawing as Note['drawing'] };
}
