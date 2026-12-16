-- Run in the Supabase SQL Editor after 001_hardening.sql, and BEFORE deploying
-- the matching app version. Fresh projects don't need it. Safe to run twice;
-- nothing is deleted.

begin;

-- 1. More habit colours.
alter table public.habits drop constraint if exists habits_color_check;
alter table public.habits add constraint habits_color_check
  check (color in ('accent','good','ink','blue','gold','plum','teal','rose'));

-- 2. Custom order. null = never reordered; those sort last, oldest first.
alter table public.habits add column if not exists position integer;

-- Saves a whole new order in one request. Runs as the caller, so RLS applies.
create or replace function public.reorder_habits(habit_ids uuid[]) returns void as $$
  update public.habits h set position = o.n
  from unnest(habit_ids) with ordinality as o(id, n)
  where h.id = o.id and h.user_id = (select auth.uid());
$$ language sql security invoker set search_path = '';
revoke execute on function public.reorder_habits(uuid[]) from public, anon;
grant execute on function public.reorder_habits(uuid[]) to authenticated;

-- 3. Daily reminders.
create table if not exists public.reminder_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  remind_at time not null default '20:00',
  timezone text not null default 'UTC' check (char_length(timezone) <= 64),
  last_sent_on date
);

-- One row per browser that has allowed notifications. The server sends a
-- request to each endpoint, so only real push services are accepted.
create table if not exists public.push_subscriptions (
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

drop policy if exists "reminder_settings_own" on public.reminder_settings;
create policy "reminder_settings_own" on public.reminder_settings for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "push_subscriptions_own" on public.push_subscriptions;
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
drop trigger if exists reminder_settings_check_timezone on public.reminder_settings;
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

commit;
