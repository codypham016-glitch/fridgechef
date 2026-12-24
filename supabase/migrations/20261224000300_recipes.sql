-- Saved recipes, their ingredients, and cooking history.

create type public.recipe_difficulty as enum ('easy', 'medium', 'hard');
create type public.recipe_source as enum ('ai', 'manual');
create type public.cooking_feedback as enum ('loved', 'liked', 'disliked');

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  source public.recipe_source not null default 'manual',
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text not null default '' check (char_length(description) <= 2000),
  image_url text,
  prep_minutes smallint not null default 0 check (prep_minutes between 0 and 2880),
  cook_minutes smallint not null default 0 check (cook_minutes between 0 and 2880),
  difficulty public.recipe_difficulty not null,
  servings smallint not null check (servings between 1 and 50),
  -- Ordered steps: [{ "text": "...", "timer_seconds": 300 }]. Validated by the app
  -- schema; always read and written as one document.
  instructions jsonb not null check (jsonb_typeof(instructions) = 'array'),
  equipment text[] not null default '{}',
  dietary_tags text[] not null default '{}',
  -- NULL when no reliable estimate exists. Never fill with a guess.
  nutritional_information jsonb,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index recipes_user_idx on public.recipes (user_id, created_at desc);
create index recipes_favorites_idx on public.recipes (user_id, created_at desc) where is_favorite;

create trigger recipes_set_updated_at before update on public.recipes
  for each row execute function public.set_updated_at();

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null,
  user_id uuid not null default auth.uid(),
  position smallint not null default 0 check (position >= 0),
  ingredient_name text not null check (char_length(btrim(ingredient_name)) between 1 and 120),
  normalized_name text not null generated always as (public.normalize_food_name(ingredient_name)) stored,
  quantity numeric(10, 3) check (quantity > 0),
  unit text check (char_length(btrim(unit)) between 1 and 24),
  is_essential boolean not null default true,
  foreign key (recipe_id, user_id) references public.recipes (id, user_id) on delete cascade
);

create index recipe_ingredients_recipe_idx on public.recipe_ingredients (recipe_id, user_id, position);
create index recipe_ingredients_user_idx on public.recipe_ingredients (user_id);

create table public.cooking_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- Cleared if the recipe is deleted; the title keeps the history readable.
  recipe_id uuid,
  recipe_title text not null check (char_length(btrim(recipe_title)) between 1 and 200),
  servings smallint not null check (servings between 1 and 50),
  feedback public.cooking_feedback,
  cooked_at timestamptz not null default now(),
  foreign key (recipe_id, user_id) references public.recipes (id, user_id) on delete set null (recipe_id)
);

create index cooking_history_user_idx on public.cooking_history (user_id, cooked_at desc);
create index cooking_history_recipe_idx on public.cooking_history (recipe_id, user_id);

alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.cooking_history enable row level security;

revoke all on public.recipes, public.recipe_ingredients, public.cooking_history from anon, authenticated;
grant select, insert, update, delete
  on public.recipes, public.recipe_ingredients, public.cooking_history to authenticated;
grant all on public.recipes, public.recipe_ingredients, public.cooking_history to service_role;

create policy "Users manage their own recipes" on public.recipes
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own recipe ingredients" on public.recipe_ingredients
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own cooking history" on public.cooking_history
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
