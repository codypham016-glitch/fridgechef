-- What a public release needs: permission before anything goes to the AI provider, a way to report
-- its answers, error reports from the app, and requests that can be sent twice without harm.

-- Permission to send data to the AI provider. NULL means no. The Edge Functions check it too.
alter table public.user_preferences add column ai_allowed_at timestamptz;

-- Answers people reported. Only the project owner reads them, in the dashboard.
create type public.report_reason as enum ('unsafe', 'allergy', 'offensive', 'wrong', 'other');

create table public.content_reports (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  reason public.report_reason not null,
  -- What the AI wrote, as the person saw it: a suggestion can be gone by the time someone reads this.
  content text not null check (char_length(content) between 1 and 6000),
  created_at timestamptz not null default now()
);
create index content_reports_user_idx on public.content_reports (user_id, created_at desc);

-- Errors the app didn't expect. Never the content of a form or a row.
create table public.app_errors (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null check (char_length(message) <= 300),
  stack text check (char_length(stack) <= 2000),
  screen text check (char_length(screen) <= 100),
  platform text not null check (char_length(platform) <= 40),
  app_version text not null check (char_length(app_version) <= 40),
  created_at timestamptz not null default now()
);
create index app_errors_user_idx on public.app_errors (user_id, created_at desc);
create index app_errors_created_idx on public.app_errors (created_at);

alter table public.content_reports enable row level security;
alter table public.app_errors enable row level security;
revoke all on public.content_reports, public.app_errors from anon, authenticated;
grant all on public.content_reports, public.app_errors to service_role;

-- Both functions run as their owner, because people may add to these tables but never read them.
create function public.report_content(p_id uuid, p_reason public.report_reason, p_content text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
begin
  if v_user is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  if (select count(*) from public.content_reports
      where user_id = v_user and created_at > now() - interval '1 day') >= 30 then
    raise exception 'Too many reports' using errcode = 'P0001';
  end if;
  insert into public.content_reports (id, user_id, reason, content)
  values (p_id, v_user, p_reason, left(p_content, 6000))
  on conflict (id) do nothing;
end;
$$;

-- Keeps 50 a day for each person and 90 days in all, so a broken screen can't fill the database.
create function public.report_app_error(
  p_message text, p_stack text, p_screen text, p_platform text, p_app_version text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
begin
  if v_user is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  delete from public.app_errors where created_at < now() - interval '90 days';
  if (select count(*) from public.app_errors
      where user_id = v_user and created_at > now() - interval '1 day') >= 50 then
    return;
  end if;
  insert into public.app_errors (user_id, message, stack, screen, platform, app_version)
  values (v_user, left(p_message, 300), left(p_stack, 2000), left(p_screen, 100),
    left(p_platform, 40), left(p_app_version, 40));
end;
$$;

revoke execute on function
  public.report_content(uuid, public.report_reason, text),
  public.report_app_error(text, text, text, text, text)
from public, anon;
grant execute on function
  public.report_content(uuid, public.report_reason, text),
  public.report_app_error(text, text, text, text, text)
to authenticated;

-- Requests that can be sent twice. When a reply is lost the app can't tell whether the change was
-- saved, so it sends the same id again.

alter table public.shopping_items add column last_request uuid;

drop function public.add_shopping_item(text, public.grocery_category, numeric, text);
create function public.add_shopping_item(
  p_name text,
  p_category public.grocery_category,
  p_quantity numeric default null,
  p_unit text default null,
  p_request uuid default null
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

  if p_request is not null then
    select * into v_item from public.shopping_items
    where shopping_list_id = v_list_id and user_id = (select auth.uid())
      and last_request = p_request
    limit 1;
    if v_item.id is not null then
      return v_item;
    end if;
  end if;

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
    insert into public.shopping_items
      (shopping_list_id, ingredient_name, quantity, unit, category, last_request)
    values (v_list_id, btrim(p_name), p_quantity, p_unit, p_category, p_request)
    returning * into v_item;
  elsif v_item.is_purchased then
    update public.shopping_items
    set is_purchased = false, quantity = p_quantity, unit = p_unit, last_request = p_request
    where id = v_item.id
    returning * into v_item;
  elsif p_quantity is not null then
    update public.shopping_items
    set quantity = coalesce(quantity, 0) + p_quantity, unit = p_unit, last_request = p_request
    where id = v_item.id
    returning * into v_item;
  end if;
  return v_item;
end;
$$;

drop function public.save_shopping_list(text);
create function public.save_shopping_list(p_name text, p_id uuid default gen_random_uuid())
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.shopping_lists (id, name) values (p_id, btrim(p_name))
  on conflict (id) do nothing;
  if not found then
    return p_id;
  end if;

  insert into public.shopping_items
    (shopping_list_id, ingredient_name, quantity, unit, category, estimated_price)
  select p_id, item.ingredient_name, item.quantity, item.unit, item.category, item.estimated_price
  from public.shopping_items item
  join public.shopping_lists list on list.id = item.shopping_list_id
  where list.user_id = (select auth.uid()) and list.is_current and item.cleared_at is null;

  if not found then
    raise exception 'There is nothing on the list to save' using errcode = 'P0002';
  end if;
  return p_id;
end;
$$;

drop function public.save_meal_plan(text, date);
create function public.save_meal_plan(
  p_name text, p_start date, p_id uuid default gen_random_uuid()
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.meal_plans (id, name) values (p_id, btrim(p_name))
  on conflict (id) do nothing;
  if not found then
    return p_id;
  end if;
  insert into public.meal_plan_meals (meal_plan_id, recipe_id, day, meal_type, servings)
  select p_id, recipe_id, scheduled_date - p_start, meal_type, servings
  from public.planned_meals
  where user_id = (select auth.uid()) and scheduled_date between p_start and p_start + 6;
  if not found then
    raise exception 'There are no meals to save' using errcode = 'P0002';
  end if;
  return p_id;
end;
$$;

revoke execute on function
  public.add_shopping_item(text, public.grocery_category, numeric, text, uuid),
  public.save_shopping_list(text, uuid),
  public.save_meal_plan(text, date, uuid)
from public, anon;
grant execute on function
  public.add_shopping_item(text, public.grocery_category, numeric, text, uuid),
  public.save_shopping_list(text, uuid),
  public.save_meal_plan(text, date, uuid)
to authenticated;

-- The waste log remembers which ingredient it came from, so throwing something away twice is not
-- an error and is logged once.
alter table public.food_waste_logs add column ingredient_id uuid;
create unique index food_waste_logs_once_idx on public.food_waste_logs (user_id, ingredient_id);

create or replace function public.discard_ingredient(
  p_ingredient_id uuid, p_reason public.waste_reason
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  with removed as (
    delete from public.ingredients
    where id = p_ingredient_id and consumed_at is null
    returning id, name, quantity, unit
  )
  insert into public.food_waste_logs (ingredient_id, ingredient_name, quantity, unit, reason)
  select id, btrim(name), quantity, unit, p_reason from removed;

  if not found and not exists (
    select 1 from public.food_waste_logs
    where user_id = (select auth.uid()) and ingredient_id = p_ingredient_id
  ) then
    raise exception 'Ingredient not found' using errcode = 'P0002';
  end if;
end;
$$;

-- As before, but shopping that was put away already is left alone instead of being an error.
create or replace function public.put_away_shopping_items(p_items jsonb, p_bought_on date)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_total integer := jsonb_array_length(p_items);
  v_cleared integer;
begin
  if v_total > 0 and v_total = (
    select count(*) from public.shopping_items item
    where item.user_id = (select auth.uid()) and item.cleared_at is not null
      and item.id in (select (value ->> 'id')::uuid from jsonb_array_elements(p_items))
  ) then
    return;
  end if;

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

  if v_cleared <> v_total then
    raise exception 'Some items are no longer crossed off the list' using errcode = 'P0002';
  end if;
end;
$$;
