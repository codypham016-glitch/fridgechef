-- Suggested recipes. A suggestion is an ordinary recipe that is not a favorite yet, so it opens,
-- reloads and shows on Home without asking the AI again.

alter type public.ai_feature add value 'recipes';

create type public.recipe_meal as enum ('breakfast', 'lunch', 'dinner', 'snack', 'dessert');

alter table public.recipes
  add column meals public.recipe_meal[] not null default '{}';

alter table public.recipe_ingredients
  add column swap text check (char_length(btrim(swap)) between 1 and 200);

-- Saves one answer, all or nothing, and drops old suggestions nobody kept. A recipe stays if it is
-- a favorite, planned, cooked, written by hand or among the 30 newest suggestions.
-- Called by the suggest-recipes function, which has already checked every recipe.
create function public.store_recipe_suggestions(p_user_id uuid, p_recipes jsonb)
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
    and not exists (select 1 from public.cooking_history where recipe_id = old.id)
    and old.id not in (
      select id from public.recipes
      where user_id = p_user_id and source = 'ai' and not is_favorite
      order by created_at desc, id
      limit 30
    );
end;
$$;

revoke execute on function public.store_recipe_suggestions(uuid, jsonb)
from public, anon, authenticated;
grant execute on function public.store_recipe_suggestions(uuid, jsonb) to service_role;

-- Adds what a recipe needs to the current shopping list and returns how many items were added.
-- Anything still needed on the list is skipped, so adding twice changes nothing.
-- p_items: [{ name, category, quantity, unit }]
create function public.add_missing_to_list(p_items jsonb)
returns integer
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_item jsonb;
  v_count integer := 0;
begin
  for v_item in select value from jsonb_array_elements(p_items)
  loop
    continue when exists (
      select 1 from public.shopping_items needed
      join public.shopping_lists list on list.id = needed.shopping_list_id
      where list.user_id = (select auth.uid()) and list.is_current
        and needed.cleared_at is null and not needed.is_purchased
        and needed.normalized_name = public.normalize_food_name(v_item ->> 'name')
    );
    perform public.add_shopping_item(
      v_item ->> 'name', (v_item ->> 'category')::public.grocery_category,
      (v_item ->> 'quantity')::numeric, v_item ->> 'unit');
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

revoke execute on function public.add_missing_to_list(jsonb) from public, anon;
grant execute on function public.add_missing_to_list(jsonb) to authenticated;
