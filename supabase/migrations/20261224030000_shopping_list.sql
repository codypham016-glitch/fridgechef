-- The shopping list: one current list per person, saved lists to reuse, a history to buy from again,
-- and moving what was bought into the kitchen. Functions run as the caller, so RLS applies.

alter table public.shopping_lists add column is_current boolean not null default false;
create unique index shopping_lists_current_idx on public.shopping_lists (user_id) where is_current;

alter table public.shopping_items
  -- When it left the list after being bought. Kept as history for "Buy again".
  add column cleared_at timestamptz,
  add constraint shopping_items_cleared_was_purchased check (cleared_at is null or is_purchased),
  add constraint shopping_items_unit_needs_quantity check (unit is null or quantity is not null);

drop index public.shopping_items_open_idx;
create index shopping_items_on_list_idx
  on public.shopping_items (user_id, created_at) where cleared_at is null;
create index shopping_items_history_idx
  on public.shopping_items (user_id, cleared_at desc) where cleared_at is not null;

-- Adds to the current list, creating it the first time. Something already on the list is updated
-- instead of written twice: amounts in the same unit add up, and a crossed-off item is needed again.
create function public.add_shopping_item(
  p_name text,
  p_category public.grocery_category,
  p_quantity numeric default null,
  p_unit text default null
)
returns public.shopping_items
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_list_id uuid;
  v_item public.shopping_items;
begin
  insert into public.shopping_lists (name, is_current) values ('Shopping list', true)
  on conflict (user_id) where is_current do nothing;

  -- The lock makes two quick adds of the same thing take turns.
  select id into strict v_list_id from public.shopping_lists
  where user_id = (select auth.uid()) and is_current
  for update;

  select * into v_item from public.shopping_items
  where shopping_list_id = v_list_id
    and user_id = (select auth.uid())
    and cleared_at is null
    and normalized_name = public.normalize_food_name(p_name)
    and (
      is_purchased or quantity is null or p_quantity is null
      or lower(btrim(unit)) is not distinct from lower(btrim(p_unit))
    )
  order by is_purchased, created_at
  limit 1;

  if v_item.id is null then
    insert into public.shopping_items (shopping_list_id, ingredient_name, quantity, unit, category)
    values (v_list_id, btrim(p_name), p_quantity, p_unit, p_category)
    returning * into v_item;
  elsif v_item.is_purchased then
    update public.shopping_items
    set is_purchased = false, quantity = p_quantity, unit = p_unit
    where id = v_item.id
    returning * into v_item;
  elsif p_quantity is not null then
    update public.shopping_items
    set quantity = coalesce(quantity, 0) + p_quantity, unit = p_unit
    where id = v_item.id
    returning * into v_item;
  end if;
  return v_item;
end;
$$;

-- Moves crossed-off items into the kitchen and clears them from the list, together or not at all.
-- p_items: [{ id, storage_location, category, expiration_date }]. An item without a storage
-- location, such as soap, is only cleared. Dates are ones printed on the package.
create function public.put_away_shopping_items(p_items jsonb, p_bought_on date)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_cleared integer;
begin
  with chosen as (
    select * from jsonb_to_recordset(p_items) as item (
      id uuid,
      storage_location public.storage_location,
      category public.ingredient_category,
      expiration_date date
    )
  ), cleared as (
    update public.shopping_items item
    set cleared_at = now()
    from chosen
    where item.id = chosen.id
      and item.user_id = (select auth.uid())
      and item.is_purchased
      and item.cleared_at is null
    returning item.ingredient_name, item.quantity, item.unit,
      chosen.storage_location, chosen.category, chosen.expiration_date
  ), stored as (
    insert into public.ingredients
      (name, quantity, unit, storage_location, category, purchase_date,
       expiration_date, expiration_date_type)
    select ingredient_name, quantity, unit, storage_location, coalesce(category, 'other'), p_bought_on,
      expiration_date,
      case when expiration_date is not null
        then 'manufacturer_label'::public.expiration_date_type end
    from cleared
    where storage_location is not null
  )
  select count(*) into v_cleared from cleared;

  if v_cleared <> jsonb_array_length(p_items) then
    raise exception 'Some items are no longer crossed off the list' using errcode = 'P0002';
  end if;
end;
$$;

-- Keeps a copy of what is on the current list, to shop from again.
create function public.save_shopping_list(p_name text)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_list_id uuid;
begin
  insert into public.shopping_lists (name) values (btrim(p_name)) returning id into v_list_id;

  insert into public.shopping_items
    (shopping_list_id, ingredient_name, quantity, unit, category, estimated_price)
  select v_list_id, item.ingredient_name, item.quantity, item.unit, item.category, item.estimated_price
  from public.shopping_items item
  join public.shopping_lists list on list.id = item.shopping_list_id
  where list.user_id = (select auth.uid()) and list.is_current and item.cleared_at is null;

  if not found then
    raise exception 'There is nothing on the list to save' using errcode = 'P0002';
  end if;
  return v_list_id;
end;
$$;

-- Adds a saved list to the current one and returns how many items were added. Anything still
-- needed on the current list is skipped, so adding a list twice changes nothing.
create function public.add_saved_list(p_list_id uuid)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_saved public.shopping_items;
  v_added public.shopping_items;
  v_count integer := 0;
begin
  for v_saved in
    select item.* from public.shopping_items item
    join public.shopping_lists list on list.id = item.shopping_list_id
    where list.id = p_list_id and list.user_id = (select auth.uid()) and not list.is_current
      and not exists (
        select 1 from public.shopping_items needed
        join public.shopping_lists current_list on current_list.id = needed.shopping_list_id
        where current_list.user_id = (select auth.uid()) and current_list.is_current
          and needed.cleared_at is null and not needed.is_purchased
          and needed.normalized_name = item.normalized_name
      )
    order by item.ingredient_name, item.id
  loop
    v_added := public.add_shopping_item(
      v_saved.ingredient_name, v_saved.category, v_saved.quantity, v_saved.unit);
    update public.shopping_items
    set estimated_price = coalesce(estimated_price, v_saved.estimated_price)
    where id = v_added.id;
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

revoke execute on function
  public.add_shopping_item(text, public.grocery_category, numeric, text),
  public.put_away_shopping_items(jsonb, date),
  public.save_shopping_list(text),
  public.add_saved_list(uuid)
from public, anon;
grant execute on function
  public.add_shopping_item(text, public.grocery_category, numeric, text),
  public.put_away_shopping_items(jsonb, date),
  public.save_shopping_list(text),
  public.add_saved_list(uuid)
to authenticated;
