-- Makes writing down a meal faster, and keeps what belongs next to it: water, movement and weight.
-- Everything here is optional, and only adds to what is there.

-- What the AI may be asked for. Photos and words are read, never kept.
alter type public.ai_feature add value if not exists 'meal_from_photo';
alter type public.ai_feature add value if not exists 'meal_from_text';
alter type public.ai_feature add value if not exists 'meal_change';
alter type public.ai_feature add value if not exists 'label_from_photo';

-- The amount was judged from a photo or a few words, not weighed or chosen.
alter table public.food_log add column is_estimate boolean not null default false;

-- Numbers to compare a day with. People choose their own: the app never suggests one.
alter table public.user_preferences
  add column daily_protein smallint check (daily_protein between 10 and 500),
  add column daily_carbs smallint check (daily_carbs between 10 and 1500),
  add column daily_fat smallint check (daily_fat between 10 and 500),
  add column daily_water_ml smallint check (daily_water_ml between 200 and 8000),
  add column measures text not null default 'us' check (measures in ('us', 'metric'));

-- Food that someone described once, to add again with one tap. The numbers are for one serving.
create table public.my_foods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 200),
  serving text check (char_length(btrim(serving)) between 1 and 60),
  calories numeric(7, 1) check (calories between 0 and 20000),
  protein numeric(6, 1) check (protein between 0 and 5000),
  carbs numeric(6, 1) check (carbs between 0 and 5000),
  fat numeric(6, 1) check (fat between 0 and 5000),
  created_at timestamptz not null default now()
);
create index my_foods_user_idx on public.my_foods (user_id, created_at desc);

-- One row a day. NULL means nobody measured, which is not zero.
create table public.body_log (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  day date not null,
  water_ml integer not null default 0 check (water_ml between 0 and 20000),
  weight_kg numeric(5, 2) check (weight_kg between 20 and 500),
  waist_cm numeric(5, 1) check (waist_cm between 30 and 300),
  primary key (user_id, day)
);

create table public.exercise_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  done_on date not null,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  minutes smallint not null check (minutes between 1 and 1440),
  -- From a watch or a machine. The app never works it out.
  calories smallint check (calories between 0 and 10000),
  created_at timestamptz not null default now()
);
create index exercise_log_user_idx on public.exercise_log (user_id, done_on desc);

alter table public.my_foods enable row level security;
alter table public.body_log enable row level security;
alter table public.exercise_log enable row level security;
revoke all on public.my_foods, public.body_log, public.exercise_log from anon, authenticated;
grant select, insert, update, delete on public.my_foods, public.body_log, public.exercise_log
  to authenticated;
grant all on public.my_foods, public.body_log, public.exercise_log to service_role;

create policy "Users manage their own foods" on public.my_foods
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own body log" on public.body_log
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own exercise" on public.exercise_log
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Adds a glass, or takes one back, in one step, so quick taps and two devices never lose one.
create function public.add_water(p_day date, p_ml integer)
returns integer
language sql
security invoker
set search_path = ''
as $$
  insert into public.body_log as log (day, water_ml)
  values (p_day, greatest(p_ml, 0))
  on conflict (user_id, day)
  do update set water_ml = least(greatest(log.water_ml + p_ml, 0), 20000)
  returning water_ml;
$$;

-- How many days in a row have something written down. Today only counts once it has, and doesn't
-- break the row before that. It is about writing down, never about how much.
create function public.get_diary_streak(p_today date)
returns integer
language sql
stable
security invoker
set search_path = ''
as $$
  with days as (
    select distinct eaten_on from public.food_log
    where user_id = (select auth.uid()) and eaten_on <= p_today
  ), runs as (
    select eaten_on, eaten_on - (row_number() over (order by eaten_on))::integer as run from days
  ), latest as (
    select eaten_on, run from runs order by eaten_on desc limit 1
  )
  select count(*)::integer from runs, latest
  where runs.run = latest.run and latest.eaten_on >= p_today - 1;
$$;

revoke execute on function public.add_water(date, integer), public.get_diary_streak(date)
  from public, anon;
grant execute on function public.add_water(date, integer), public.get_diary_streak(date)
  to authenticated;
