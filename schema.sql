-- =====================================================================
-- Cook3D — database (Phase 2)
-- Run in a NEW, separate Supabase project (not the Life OS project):
-- Supabase dashboard → SQL Editor → New query → paste → Run.
-- Same approach as Life OS: one generic "entries" table with JSONB content.
-- =====================================================================

create table if not exists public.entries (
  id          text        not null,                                  -- stable id used by the app (e.g. demo_pho_ga, session_demo_pho_ga)
  user_id     uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  mod         text        not null check (mod in ('recipe','collection','cooking_session','cooking_note','favorite','settings')),
  content     jsonb       not null default '{}'::jsonb,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  primary key (user_id, id)                                          -- ids only need to be unique per user
);

create index if not exists entries_user_mod_idx     on public.entries (user_id, mod);
create index if not exists entries_user_updated_idx on public.entries (user_id, updated_at desc);

-- updated_at is written by the app (the time you actually made the change).
-- Sync uses it to decide which version is newer, so the database must not overwrite it.
-- (Removes the trigger from an earlier draft of this file, if you ran it.)
drop trigger if exists entries_touch on public.entries;
drop function if exists public.cook3d_touch_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security: every user can only see and change their own rows
-- ---------------------------------------------------------------------
alter table public.entries enable row level security;

drop policy if exists "entries: select own" on public.entries;
drop policy if exists "entries: insert own" on public.entries;
drop policy if exists "entries: update own" on public.entries;
drop policy if exists "entries: delete own" on public.entries;

create policy "entries: select own" on public.entries for select to authenticated using (auth.uid() = user_id);
create policy "entries: insert own" on public.entries for insert to authenticated with check (auth.uid() = user_id);
create policy "entries: update own" on public.entries for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "entries: delete own" on public.entries for delete to authenticated using (auth.uid() = user_id);

-- signed-out visitors get nothing
revoke all on public.entries from anon;
grant select, insert, update, delete on public.entries to authenticated;
