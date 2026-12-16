-- Momentum habit tracker schema
-- Run this once in the Supabase SQL Editor for a fresh project.

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  created_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  category text not null check (category in ('Health','Mind','Work','Creative','Home')),
  icon text not null default 'Target' check (char_length(icon) <= 40),
  color text not null default 'accent' check (color in ('accent','good','ink','blue','gold','plum','teal','rose')),
  target_per_week smallint not null default 7 check (target_per_week between 1 and 7),
  archived boolean not null default false,
  position integer, -- null = never reordered; those sort last, oldest first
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
  title text not null check (char_length(title) between 1 and 120),
  category text not null check (category in ('Health','Mind','Work','Creative','Home')),
  progress smallint not null default 0 check (progress between 0 and 100),
  deadline date,
  status text not null default 'active' check (status in ('active','done','archived')),
  -- Optional link to one or more habits: when non-empty AND a deadline is
  -- set, progress is computed automatically as completions-so-far divided
  -- by the completions each habit's weekly target calls for before the
  -- deadline — see computeGoalsWithProgress in stats.ts — rather than the
  -- manual `progress` field above. Postgres arrays can't carry a FK/cascade,
  -- so the habits_unlink_goals trigger below removes deleted habits' ids.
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
    left(coalesce(
      new.raw_user_meta_data->>'display_name',
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(new.email, '@', 1)
    ), 80)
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

-- When a habit is deleted, drop its id from any goal linked to it. Otherwise
-- the goals_own policy rejects every later edit to that goal. Security definer
-- so it also works when an account deletion cascades (that role has no grants
-- on goals); it only ever touches goals of the deleted habit's own user.
create or replace function public.unlink_deleted_habit() returns trigger as $$
begin
  update public.goals
    set linked_habit_ids = array_remove(linked_habit_ids, old.id)
    where user_id = old.user_id and old.id = any(linked_habit_ids);
  return null;
end;
$$ language plpgsql security definer set search_path = '';

create trigger habits_unlink_goals after delete on public.habits
  for each row execute function public.unlink_deleted_habit();

-- Saves a whole new order in one request. Runs as the caller, so RLS applies.
create or replace function public.reorder_habits(habit_ids uuid[]) returns void as $$
  update public.habits h set position = o.n
  from unnest(habit_ids) with ordinality as o(id, n)
  where h.id = o.id and h.user_id = (select auth.uid());
$$ language sql security invoker set search_path = '';
revoke execute on function public.reorder_habits(uuid[]) from public, anon;
grant execute on function public.reorder_habits(uuid[]) to authenticated;

-- Daily reminders (see docs/REMINDERS.md).
create table public.reminder_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  remind_at time not null default '20:00',
  timezone text not null default 'UTC' check (char_length(timezone) <= 64),
  last_sent_on date
);

-- One row per browser that has allowed notifications. The server sends a
-- request to each endpoint, so only real push services are accepted.
create table public.push_subscriptions (
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null check (
    char_length(endpoint) <= 1000
    and endpoint ~ '^https://(fcm\.googleapis\.com|jmt17\.google\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)/'
  ),
  created_at timestamptz not null default now(),
  primary key (user_id, endpoint)
);

alter table public.reminder_settings enable row level security;
alter table public.push_subscriptions enable row level security;
revoke all on public.reminder_settings, public.push_subscriptions from anon;
grant select, insert, update, delete on public.reminder_settings, public.push_subscriptions to authenticated;
grant select, delete on public.push_subscriptions to service_role;

create policy "reminder_settings_own" on public.reminder_settings for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "push_subscriptions_own" on public.push_subscriptions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Reject unknown time zones on save: one bad value would otherwise make
-- claim_due_reminders fail for everybody.
create or replace function public.check_reminder_timezone() returns trigger as $$
begin
  perform now() at time zone new.timezone;
  return new;
end;
$$ language plpgsql set search_path = '';
create trigger reminder_settings_check_timezone before insert or update on public.reminder_settings
  for each row execute function public.check_reminder_timezone();

-- Returns the devices to notify now and marks them as sent, so overlapping runs
-- can't notify twice. A reminder is due for an hour after its time, and is
-- skipped when nothing is left to do: every habit is either checked off for the
-- day or has already met its weekly target.
create or replace function public.claim_due_reminders()
returns table (user_id uuid, endpoint text) as $$
  with due as (
    select s.user_id, slot.day
    from public.reminder_settings s
    cross join lateral (select now() at time zone s.timezone as local_now) n
    cross join lateral (
      select n.local_now::date - (case when n.local_now::time >= s.remind_at then 0 else 1 end) as day
    ) slot
    where s.enabled
      and n.local_now - (slot.day + s.remind_at) < interval '1 hour'
      and s.last_sent_on is distinct from slot.day
      and exists (
        select 1 from public.habits h
        where h.user_id = s.user_id and not h.archived
          and not exists (
            select 1 from public.habit_logs l
            where l.habit_id = h.id and l.completed and l.date = slot.day
          )
          and (
            select count(*) from public.habit_logs l
            where l.habit_id = h.id and l.completed
              and l.date between date_trunc('week', slot.day::timestamp)::date and slot.day
          ) < h.target_per_week
      )
    for update of s skip locked
  ), claimed as (
    update public.reminder_settings s set last_sent_on = due.day
    from due where s.user_id = due.user_id
    returning s.user_id
  )
  select p.user_id, p.endpoint
  from claimed
  cross join lateral (
    select ps.user_id, ps.endpoint from public.push_subscriptions ps
    where ps.user_id = claimed.user_id order by ps.created_at desc limit 10
  ) p;
$$ language sql security definer set search_path = '';
revoke execute on function public.claim_due_reminders() from public, anon, authenticated;
grant execute on function public.claim_due_reminders() to service_role;
