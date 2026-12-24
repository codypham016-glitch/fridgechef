-- Accounts: shared helpers, profiles and food preferences.
--
-- Conventions used by every migration:
--   * Each user-owned row carries user_id, and RLS compares it to auth.uid().
--   * Child rows reference parents through (parent_id, user_id), so a row can
--     never point at another user's data even if application code is wrong.
--   * NULL means "not known", e.g. a quantity the user has not confirmed.
--   * The anon role gets no table access; grants are explicit.

create type public.cooking_experience as enum ('beginner', 'intermediate', 'advanced');

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- Lets "  Red  Onion" and "red onion" match when comparing recipes to inventory.
create function public.normalize_food_name(name text)
returns text
language sql
immutable
strict
parallel safe
set search_path = ''
as $$
  select lower(btrim(regexp_replace(name, '\s+', ' ', 'g')));
$$;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  avatar_url text,
  household_size smallint not null default 1 check (household_size between 1 and 20),
  cooking_experience public.cooking_experience not null default 'beginner',
  weekly_budget numeric(10, 2) check (weekly_budget >= 0),
  -- NULL until the user finishes onboarding.
  onboarded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  favorite_foods text[] not null default '{}',
  favorite_cuisines text[] not null default '{}',
  disliked_ingredients text[] not null default '{}',
  -- Hard constraints for recipe generation. Only ever set by the user, never inferred.
  dietary_preferences text[] not null default '{}',
  allergies text[] not null default '{}',
  preferred_cooking_minutes smallint check (preferred_cooking_minutes between 5 and 480),
  -- Notifications are opt-in.
  notify_expiring boolean not null default false,
  notify_planned_meals boolean not null default false,
  notify_shopping boolean not null default false,
  notify_weekly_planning boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger user_preferences_set_updated_at before update on public.user_preferences
  for each row execute function public.set_updated_at();

-- Every account gets its profile and preferences in the same transaction as sign-up.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', '')), 120));
  insert into public.user_preferences (user_id) values (new.id);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;

revoke all on public.profiles, public.user_preferences from anon, authenticated;
grant select, update on public.profiles, public.user_preferences to authenticated;
grant all on public.profiles, public.user_preferences to service_role;

create policy "Users read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "Users update their own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Users read their own preferences" on public.user_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users update their own preferences" on public.user_preferences
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
