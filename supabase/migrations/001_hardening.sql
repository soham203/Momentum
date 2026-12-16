-- For databases created from schema.sql before this file existed.
-- Run once in the Supabase SQL Editor. Fresh projects don't need it.
-- Nothing is deleted; the only rows changed are goals still pointing at
-- habits that no longer exist.

begin;

-- 1. Length limits. "not valid" applies them to new writes without failing on
--    any existing over-long row.
alter table public.profiles add constraint profiles_display_name_len
  check (char_length(display_name) <= 80) not valid;
alter table public.habits add constraint habits_name_len
  check (char_length(name) between 1 and 80) not valid;
alter table public.habits add constraint habits_icon_len
  check (char_length(icon) <= 40) not valid;
alter table public.goals add constraint goals_title_len
  check (char_length(title) between 1 and 120) not valid;

-- 2. Trim long names at signup so the new limit can't block account creation.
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

-- 3.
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

drop trigger if exists habits_unlink_goals on public.habits;
create trigger habits_unlink_goals after delete on public.habits
  for each row execute function public.unlink_deleted_habit();

-- 4. Repair goals already pointing at deleted habits.
update public.goals g
  set linked_habit_ids = array(
    select l.id from unnest(g.linked_habit_ids) as l(id)
    where exists (select 1 from public.habits h where h.id = l.id)
  )
  where exists (
    select 1 from unnest(g.linked_habit_ids) as l(id)
    where not exists (select 1 from public.habits h where h.id = l.id)
  );

commit;
