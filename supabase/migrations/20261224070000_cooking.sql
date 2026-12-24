-- Cooking Mode: what happens in the database when a meal is done, and help while cooking.

alter type public.ai_feature add value 'cooking_help';

alter table public.planned_meals add column cooked_at timestamptz;

-- Records a cooked meal, updates the food it used and ticks off the planned meal, all or nothing.
-- p_id is made on the device when cooking starts, so sending the same meal twice changes nothing.
-- p_food: [{ id, left }], where a null `left` means it is used up.
create function public.finish_cooking(
  p_id uuid,
  p_recipe_id uuid,
  p_title text,
  p_servings integer,
  p_feedback public.cooking_feedback,
  p_food jsonb,
  p_meal_id uuid,
  p_today date
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.cooking_history (id, recipe_id, recipe_title, servings, feedback)
  values (
    p_id,
    -- The recipe may have made room for newer ideas in the meantime.
    (select id from public.recipes where id = p_recipe_id and user_id = (select auth.uid())),
    btrim(p_title), p_servings, p_feedback
  )
  on conflict (id) do nothing;
  if not found then
    return;
  end if;

  update public.ingredients
  set quantity = coalesce(food.left, quantity),
    consumed_at = case when food.left is null then now() end
  from jsonb_to_recordset(p_food) as food (id uuid, "left" numeric)
  where ingredients.id = food.id and ingredients.user_id = (select auth.uid())
    and ingredients.consumed_at is null;

  update public.planned_meals
  set cooked_at = now()
  where user_id = (select auth.uid()) and cooked_at is null
    and id = coalesce(p_meal_id, (
      select id from public.planned_meals
      where user_id = (select auth.uid()) and recipe_id = p_recipe_id
        and scheduled_date = p_today and cooked_at is null
      order by meal_type
      limit 1
    ));
end;
$$;

revoke execute on function public.finish_cooking(
  uuid, uuid, text, integer, public.cooking_feedback, jsonb, uuid, date
) from public, anon;
grant execute on function public.finish_cooking(
  uuid, uuid, text, integer, public.cooking_feedback, jsonb, uuid, date
) to authenticated;
