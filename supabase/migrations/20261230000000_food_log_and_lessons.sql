-- What people ate, for those who want to keep track. Every number is an estimate, or one that the
-- person typed. NULL means "not known" and is never filled with a guess.
create table public.food_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  eaten_on date not null,
  meal text not null check (meal in ('breakfast', 'lunch', 'dinner', 'snack')),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  -- How much, in words: "2 servings", "150 g".
  portion text check (char_length(btrim(portion)) between 1 and 60),
  calories numeric(7, 1) check (calories between 0 and 20000),
  protein numeric(6, 1) check (protein between 0 and 5000),
  carbs numeric(6, 1) check (carbs between 0 and 5000),
  fat numeric(6, 1) check (fat between 0 and 5000),
  -- Something in it could not be counted, so the real numbers are higher.
  is_partial boolean not null default false,
  source text not null check (source in ('recipe', 'food', 'label', 'own')),
  created_at timestamptz not null default now()
);

create index food_log_user_idx on public.food_log (user_id, eaten_on desc, created_at);

alter table public.food_log enable row level security;
revoke all on public.food_log from anon, authenticated;
grant select, insert, update, delete on public.food_log to authenticated;
grant all on public.food_log to service_role;

create policy "Users manage their own food log" on public.food_log
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- The number someone chose to compare a day with. The app never suggests one.
alter table public.user_preferences
  add column daily_calories smallint check (daily_calories between 1000 and 9000);

-- Which cooking lessons someone finished. The lessons themselves are part of the app.
create table public.lessons_done (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson text not null check (lesson ~ '^[a-z0-9-]{1,60}$'),
  done_on date not null,
  primary key (user_id, lesson)
);

alter table public.lessons_done enable row level security;
revoke all on public.lessons_done from anon, authenticated;
grant select, insert, delete on public.lessons_done to authenticated;
grant all on public.lessons_done to service_role;

create policy "Users manage their own lessons" on public.lessons_done
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Where an imported recipe came from, so its author is always one tap away.
alter table public.recipes
  add column source_url text check (source_url ~ '^https://' and char_length(source_url) <= 2000);
