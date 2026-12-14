create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'ANONYMOUS' check (char_length(name) <= 24),
  message text not null check (char_length(message) between 1 and 280),
  drawing jsonb,
  color text not null check (color in ('paper','rose','butter','white')),
  created_at timestamptz not null default now(),
  hidden boolean not null default false
);
alter table public.notes enable row level security;
create policy "Anyone can read visible notes" on public.notes for select using (hidden = false);
create policy "Anyone can leave a note" on public.notes for insert with check (hidden = false and char_length(name) <= 24 and char_length(message) between 1 and 280);
-- Deliberately no anon UPDATE or DELETE policy.
