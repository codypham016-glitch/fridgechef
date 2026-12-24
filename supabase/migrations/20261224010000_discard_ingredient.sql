-- Logs an ingredient as waste and removes it from the kitchen, together or not at all.
-- Runs as the caller, so RLS limits it to their own ingredients.

create function public.discard_ingredient(p_ingredient_id uuid, p_reason public.waste_reason)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  with removed as (
    delete from public.ingredients
    where id = p_ingredient_id and consumed_at is null
    returning name, quantity, unit
  )
  insert into public.food_waste_logs (ingredient_name, quantity, unit, reason)
  select btrim(name), quantity, unit, p_reason from removed;

  if not found then
    raise exception 'Ingredient not found' using errcode = 'P0002';
  end if;
end;
$$;

revoke execute on function public.discard_ingredient(uuid, public.waste_reason) from public, anon;
grant execute on function public.discard_ingredient(uuid, public.waste_reason) to authenticated;

comment on column public.ingredients.image_url is
  'Path in the private ingredient-photos bucket: <user id>/<file>. Not a public URL.';
