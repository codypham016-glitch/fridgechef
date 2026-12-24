-- Kitchen inventory and food-waste history.

create type public.storage_location as enum ('refrigerator', 'freezer', 'pantry');

create type public.ingredient_category as enum (
  'fruits', 'vegetables', 'meat', 'seafood', 'dairy', 'eggs', 'grains', 'pasta', 'bread',
  'frozen_foods', 'condiments', 'spices', 'beverages', 'snacks', 'other'
);

-- Where a date came from. The UI must never present an estimate as a printed label.
create type public.expiration_date_type as enum ('manufacturer_label', 'user_entered', 'ai_estimated');

create type public.waste_reason as enum ('expired', 'spoiled', 'leftover', 'disliked', 'other');

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  normalized_name text not null generated always as (public.normalize_food_name(name)) stored,
  category public.ingredient_category not null default 'other',
  quantity numeric(10, 3) check (quantity > 0),
  unit text check (char_length(btrim(unit)) between 1 and 24),
  storage_location public.storage_location not null,
  purchase_date date,
  expiration_date date,
  expiration_date_type public.expiration_date_type,
  image_url text,
  notes text check (char_length(notes) <= 1000),
  -- NULL while the ingredient is still in the kitchen.
  consumed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ingredients_expiration_has_source
    check ((expiration_date is null) = (expiration_date_type is null)),
  constraint ingredients_unit_needs_quantity check (unit is null or quantity is not null)
);

create index ingredients_kitchen_idx
  on public.ingredients (user_id, storage_location, created_at desc) where consumed_at is null;
create index ingredients_expiration_idx
  on public.ingredients (user_id, expiration_date) where consumed_at is null and expiration_date is not null;
create index ingredients_name_idx
  on public.ingredients (user_id, normalized_name) where consumed_at is null;

create trigger ingredients_set_updated_at before update on public.ingredients
  for each row execute function public.set_updated_at();

create table public.food_waste_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  ingredient_name text not null check (char_length(btrim(ingredient_name)) between 1 and 120),
  quantity numeric(10, 3) check (quantity > 0),
  unit text check (char_length(btrim(unit)) between 1 and 24),
  estimated_value numeric(10, 2) check (estimated_value >= 0),
  reason public.waste_reason not null,
  logged_at timestamptz not null default now()
);

create index food_waste_logs_user_idx on public.food_waste_logs (user_id, logged_at desc);

alter table public.ingredients enable row level security;
alter table public.food_waste_logs enable row level security;

revoke all on public.ingredients, public.food_waste_logs from anon, authenticated;
grant select, insert, update, delete on public.ingredients, public.food_waste_logs to authenticated;
grant all on public.ingredients, public.food_waste_logs to service_role;

create policy "Users manage their own ingredients" on public.ingredients
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own waste logs" on public.food_waste_logs
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
