-- Run this SQL once in Supabase SQL Editor if you want Cloud Reel Sync
create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  script text not null,
  voice_engine text not null default 'free',
  typo_style text not null default 'viral',
  vfx_style text not null default 'dynamic',
  created_at timestamptz not null default now()
);

alter table public.reels enable row level security;
create policy "Allow service role full access" on public.reels
  for all using (true) with check (true);
