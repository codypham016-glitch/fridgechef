-- Meal plans and shopping lists.

create type public.meal_type as enum ('breakfast', 'lunch', 'dinner', 'snack');
create type public.grocery_category as enum (
  'produce', 'meat_seafood', 'dairy', 'bakery', 'frozen', 'pantry', 'other'
);

create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  start_date date not null,
  end_date date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (end_date >= start_date)
);

create index meal_plans_user_idx on public.meal_plans (user_id, start_date desc);

create trigger meal_plans_set_updated_at before update on public.meal_plans
  for each row execute function public.set_updated_at();

create table public.planned_meals (
  id uuid primary key default gen_random_uuid(),
  meal_plan_id uuid not null,
  user_id uuid not null default auth.uid(),
  recipe_id uuid not null,
  scheduled_date date not null,
  meal_type public.meal_type not null,
  servings smallint not null check (servings between 1 and 50),
  created_at timestamptz not null default now(),
  foreign key (meal_plan_id, user_id) references public.meal_plans (id, user_id) on delete cascade,
  foreign key (recipe_id, user_id) references public.recipes (id, user_id) on delete cascade
);

create index planned_meals_schedule_idx on public.planned_meals (user_id, scheduled_date);
create index planned_meals_plan_idx on public.planned_meals (meal_plan_id, user_id);
create index planned_meals_recipe_idx on public.planned_meals (recipe_id, user_id);

create table public.shopping_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  budget numeric(10, 2) check (budget >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create index shopping_lists_user_idx on public.shopping_lists (user_id, updated_at desc);

create trigger shopping_lists_set_updated_at before update on public.shopping_lists
  for each row execute function public.set_updated_at();

create table public.shopping_items (
  id uuid primary key default gen_random_uuid(),
  shopping_list_id uuid not null,
  user_id uuid not null default auth.uid(),
  ingredient_name text not null check (char_length(btrim(ingredient_name)) between 1 and 120),
  normalized_name text not null generated always as (public.normalize_food_name(ingredient_name)) stored,
  quantity numeric(10, 3) check (quantity > 0),
  unit text check (char_length(btrim(unit)) between 1 and 24),
  category public.grocery_category not null default 'other',
  -- An estimate, never a retailer price. NULL when there is no basis for one.
  estimated_price numeric(10, 2) check (estimated_price >= 0),
  is_purchased boolean not null default false,
  created_at timestamptz not null default now(),
  foreign key (shopping_list_id, user_id) references public.shopping_lists (id, user_id) on delete cascade
);

create index shopping_items_list_idx on public.shopping_items (shopping_list_id, user_id);
create index shopping_items_open_idx
  on public.shopping_items (user_id, created_at desc) where not is_purchased;

alter table public.meal_plans enable row level security;
alter table public.planned_meals enable row level security;
alter table public.shopping_lists enable row level security;
alter table public.shopping_items enable row level security;

revoke all on public.meal_plans, public.planned_meals, public.shopping_lists, public.shopping_items
  from anon, authenticated;
grant select, insert, update, delete
  on public.meal_plans, public.planned_meals, public.shopping_lists, public.shopping_items to authenticated;
grant all on public.meal_plans, public.planned_meals, public.shopping_lists, public.shopping_items
  to service_role;

create policy "Users manage their own meal plans" on public.meal_plans
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own planned meals" on public.planned_meals
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own shopping lists" on public.shopping_lists
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own shopping items" on public.shopping_items
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
