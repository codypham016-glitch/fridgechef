-- The four headline numbers on the Home dashboard, in one round trip.
--
-- p_today is the user's local date: the server cannot know their time zone.
-- Runs as the caller, so RLS applies.
--
-- ready_recipes is deliberately conservative. A recipe counts only when every
-- essential ingredient is in the kitchen and, if the recipe states an amount,
-- the kitchen has at least that much in the same unit. Unknown or differently
-- measured amounts do not count, because the app must never claim a recipe is
-- fully available when it might not be.

create function public.get_kitchen_overview(p_today date, p_attention_days integer)
returns table (
  tracked_ingredients bigint,
  needs_attention bigint,
  ready_recipes bigint,
  upcoming_meals bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with stock as (
    select normalized_name, lower(btrim(unit)) as unit, sum(quantity) as quantity
    from public.ingredients
    where user_id = (select auth.uid()) and consumed_at is null
    group by 1, 2
  )
  select
    (select count(*) from public.ingredients
      where user_id = (select auth.uid()) and consumed_at is null),
    (select count(*) from public.ingredients
      where user_id = (select auth.uid()) and consumed_at is null
        and expiration_date <= p_today + p_attention_days),
    (select count(*) from public.recipes r
      where r.user_id = (select auth.uid())
        and exists (
          select 1 from public.recipe_ingredients ri where ri.recipe_id = r.id and ri.is_essential
        )
        and not exists (
          select 1 from public.recipe_ingredients ri
          where ri.recipe_id = r.id and ri.is_essential
            and not exists (
              select 1 from stock s
              where s.normalized_name = ri.normalized_name
                and (
                  ri.quantity is null
                  or (s.unit is not distinct from lower(btrim(ri.unit)) and s.quantity >= ri.quantity)
                )
            )
        )),
    (select count(*) from public.planned_meals
      where user_id = (select auth.uid())
        and scheduled_date between p_today and p_today + 6);
$$;

revoke execute on function public.get_kitchen_overview(date, integer) from public, anon;
grant execute on function public.get_kitchen_overview(date, integer) to authenticated;
