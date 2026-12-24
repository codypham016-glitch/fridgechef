-- The calendar and saved weeks.
--
-- planned_meals is the calendar: one row is one meal on one date. Saved weeks are copies with days
-- counted from 0 instead of dates, in a table of their own, so a copy can never be taken for a plan.

alter type public.ai_feature add value 'meal_plan';

alter table public.planned_meals drop column meal_plan_id;
-- Sending the same request twice, or tapping twice, plans a meal once.
create unique index planned_meals_once_idx
  on public.planned_meals (user_id, scheduled_date, meal_type, recipe_id);
drop index public.planned_meals_schedule_idx;

alter table public.meal_plans drop column start_date, drop column end_date;
comment on table public.meal_plans is 'A week someone saved to use again.';

create table public.meal_plan_meals (
  id uuid primary key default gen_random_uuid(),
  meal_plan_id uuid not null,
  user_id uuid not null default auth.uid(),
  recipe_id uuid not null,
  -- Days after the first day of the week it is used for.
  day smallint not null check (day between 0 and 6),
  meal_type public.meal_type not null,
  servings smallint not null check (servings between 1 and 50),
  unique (meal_plan_id, day, meal_type, recipe_id),
  foreign key (meal_plan_id, user_id) references public.meal_plans (id, user_id) on delete cascade,
  foreign key (recipe_id, user_id) references public.recipes (id, user_id) on delete cascade
);

create index meal_plan_meals_recipe_idx on public.meal_plan_meals (recipe_id, user_id);

alter table public.meal_plan_meals enable row level security;
revoke all on public.meal_plan_meals from anon, authenticated;
grant select, insert, update, delete on public.meal_plan_meals to authenticated;
grant all on public.meal_plan_meals to service_role;
create policy "Users manage their own saved weeks" on public.meal_plan_meals
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Saves the seven days from p_start under a name.
create function public.save_meal_plan(p_name text, p_start date)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  insert into public.meal_plans (name) values (btrim(p_name)) returning id into v_id;
  insert into public.meal_plan_meals (meal_plan_id, recipe_id, day, meal_type, servings)
  select v_id, recipe_id, scheduled_date - p_start, meal_type, servings
  from public.planned_meals
  where user_id = (select auth.uid()) and scheduled_date between p_start and p_start + 6;
  if not found then
    raise exception 'There are no meals to save' using errcode = 'P0002';
  end if;
  return v_id;
end;
$$;

-- Puts a saved week on the calendar from p_start. Meals that already have something planned stay as
-- they are, and days before p_today are skipped. Returns the meals it added.
create function public.use_meal_plan(p_plan_id uuid, p_start date, p_today date)
returns setof uuid
language sql
security invoker
set search_path = ''
as $$
  insert into public.planned_meals (recipe_id, scheduled_date, meal_type, servings)
  select saved.recipe_id, p_start + saved.day, saved.meal_type, saved.servings
  from public.meal_plan_meals saved
  where saved.meal_plan_id = p_plan_id and saved.user_id = (select auth.uid())
    and p_start + saved.day >= p_today
    and not exists (
      select 1 from public.planned_meals taken
      where taken.user_id = saved.user_id and taken.scheduled_date = p_start + saved.day
        and taken.meal_type = saved.meal_type
    )
  on conflict do nothing
  returning id;
$$;

revoke execute on function public.save_meal_plan(text, date) from public, anon;
revoke execute on function public.use_meal_plan(uuid, date, date) from public, anon;
grant execute on function public.save_meal_plan(text, date) to authenticated;
grant execute on function public.use_meal_plan(uuid, date, date) to authenticated;

-- As before, and a recipe in a saved week stays too.
create or replace function public.store_recipe_suggestions(p_user_id uuid, p_recipes jsonb)
returns setof uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_recipe jsonb;
  v_id uuid;
begin
  for v_recipe in select value from jsonb_array_elements(p_recipes)
  loop
    insert into public.recipes (
      user_id, source, title, description, meals, prep_minutes, cook_minutes, difficulty,
      servings, instructions, equipment
    )
    values (
      p_user_id, 'ai', v_recipe ->> 'title', v_recipe ->> 'description',
      array(select jsonb_array_elements_text(v_recipe -> 'meals'))::public.recipe_meal[],
      (v_recipe ->> 'prep_minutes')::smallint, (v_recipe ->> 'cook_minutes')::smallint,
      (v_recipe ->> 'difficulty')::public.recipe_difficulty, (v_recipe ->> 'servings')::smallint,
      v_recipe -> 'steps', array(select jsonb_array_elements_text(v_recipe -> 'equipment'))
    )
    returning id into v_id;

    insert into public.recipe_ingredients (
      recipe_id, user_id, position, ingredient_name, quantity, unit, is_essential, swap
    )
    select v_id, p_user_id, item.position - 1, item.value ->> 'name',
      (item.value ->> 'quantity')::numeric, item.value ->> 'unit',
      (item.value ->> 'essential')::boolean, item.value ->> 'swap'
    from jsonb_array_elements(v_recipe -> 'ingredients') with ordinality as item (value, position);

    return next v_id;
  end loop;

  delete from public.recipes old
  where old.user_id = p_user_id and old.source = 'ai' and not old.is_favorite
    and not exists (select 1 from public.planned_meals where recipe_id = old.id)
    and not exists (select 1 from public.meal_plan_meals where recipe_id = old.id)
    and not exists (select 1 from public.cooking_history where recipe_id = old.id)
    and old.id not in (
      select id from public.recipes
      where user_id = p_user_id and source = 'ai' and not is_favorite
      order by created_at desc, id
      limit 30
    );
end;
$$;

-- Saves an AI plan, all or nothing: its new recipes, then the meals. Returns the meals it added.
-- p_meals: [{ date, meal, recipe_id }] for recipes they have, or [{ date, meal, new }] with a
-- position in p_recipes. A meal that was planned in the meantime is left alone.
-- Called by the suggest-plan function, which has already checked every recipe.
create function public.store_meal_plan(
  p_user_id uuid, p_recipes jsonb, p_meals jsonb, p_servings integer
)
returns setof uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_new uuid[];
begin
  -- Known recipes first: storing new ones clears away old suggestions nobody planned.
  return query select public.plan_meals(p_user_id, p_servings, (
    select coalesce(jsonb_agg(value), '[]') from jsonb_array_elements(p_meals)
    where value ? 'recipe_id'
  ));

  v_new := array(select public.store_recipe_suggestions(p_user_id, p_recipes));
  return query select public.plan_meals(p_user_id, p_servings, (
    select coalesce(
      jsonb_agg(value || jsonb_build_object('recipe_id', v_new[(value ->> 'new')::integer + 1])), '[]')
    from jsonb_array_elements(p_meals)
    where value ? 'new'
  ));
end;
$$;

create function public.plan_meals(p_user_id uuid, p_servings integer, p_meals jsonb)
returns setof uuid
language sql
security invoker
set search_path = ''
as $$
  insert into public.planned_meals (user_id, recipe_id, scheduled_date, meal_type, servings)
  select p_user_id, meal.recipe_id, meal.date, meal.meal, p_servings
  from jsonb_to_recordset(p_meals) as meal (recipe_id uuid, date date, meal public.meal_type)
  where not exists (
    select 1 from public.planned_meals taken
    where taken.user_id = p_user_id and taken.scheduled_date = meal.date
      and taken.meal_type = meal.meal
  )
  on conflict do nothing
  returning id;
$$;

revoke execute on function public.store_meal_plan(uuid, jsonb, jsonb, integer)
from public, anon, authenticated;
revoke execute on function public.plan_meals(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.store_meal_plan(uuid, jsonb, jsonb, integer) to service_role;
grant execute on function public.plan_meals(uuid, integer, jsonb) to service_role;
