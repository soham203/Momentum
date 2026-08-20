-- Momentum habit tracker schema
-- Run this once in the Supabase SQL Editor for a fresh project.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null check (category in ('Health','Mind','Work','Creative','Home')),
  icon text not null default 'Target',
  color text not null default 'accent' check (color in ('accent','good','ink')),
  target_per_week smallint not null default 7 check (target_per_week between 1 and 7),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index habits_user_active_idx on public.habits (user_id) where archived = false;

create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  completed boolean not null default true,
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);
create index habit_logs_user_date_idx on public.habit_logs (user_id, date);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null check (category in ('Health','Mind','Work','Creative','Home')),
  progress smallint not null default 0 check (progress between 0 and 100),
  deadline date,
  status text not null default 'active' check (status in ('active','done','archived')),
  -- Optional link to one or more habits: when non-empty AND a deadline is
  -- set, progress is computed automatically as completions-so-far divided
  -- by (linked habit count × days from creation to deadline) — see
  -- computeGoalsWithProgress in stats.ts — rather than the manual
  -- `progress` field above. No FK/cascade on the array elements (Postgres
  -- arrays can't carry one); a deleted habit's id just stops matching any
  -- logs, which degrades gracefully.
  linked_habit_ids uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index goals_user_active_idx on public.goals (user_id) where status = 'active';

-- PostgREST also needs table-level grants in addition to RLS policies.
-- Only `authenticated` gets any grant at all — this app has no public/anon
-- surface, so `anon` shouldn't even be able to attempt a query (RLS would
-- block it anyway via auth.uid() being null, but there's no reason to grant
-- the privilege in the first place).
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.habits, public.habit_logs, public.goals
  to authenticated;

alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.goals enable row level security;

create policy "profiles_select_own" on public.profiles for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles for update
  using (id = auth.uid()) with check (id = auth.uid());

create policy "habits_own" on public.habits for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- habit_logs additionally requires that habit_id actually points at a habit
-- owned by the same user — otherwise a client could insert a log row (with
-- their own user_id, so it'd pass a plain ownership check) that references
-- someone else's habit id. RLS alone doesn't enforce cross-table integrity
-- the way a foreign key does, so this closes that gap explicitly.
create policy "habit_logs_own" on public.habit_logs for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and habit_id in (select id from public.habits where user_id = auth.uid())
  );

-- Same idea for goals.linked_habit_ids: every linked id must belong to a
-- habit the user actually owns.
create policy "goals_own" on public.goals for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and linked_habit_ids <@ (
      select coalesce(array_agg(id), '{}'::uuid[]) from public.habits where user_id = auth.uid()
    )
  );

-- auto-provision a profile row on signup. Prefers the name entered on our
-- own signup form (display_name), then Google OAuth's metadata shape
-- (full_name / name), then falls back to the email's local part.
create or replace function public.handle_new_user() returns trigger as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'display_name',
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    )
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at maintenance
create function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql set search_path = public;

create trigger habits_set_updated_at before update on public.habits
  for each row execute function public.set_updated_at();
create trigger goals_set_updated_at before update on public.goals
  for each row execute function public.set_updated_at();
