begin;
select plan(17);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');

create function pg_temp.idea(p_title text) returns jsonb language sql as $$
  select jsonb_build_object(
    'title', p_title, 'description', 'Good.', 'meals', array['lunch', 'dinner'],
    'prep_minutes', 5, 'cook_minutes', 10, 'difficulty', 'easy', 'servings', 2,
    'equipment', array['Pan'], 'steps', '[{"text": "Cook.", "timer_seconds": null}]'::jsonb,
    'ingredients', '[
      {"name": "Eggs", "quantity": 4, "unit": null, "essential": true, "swap": null},
      {"name": "Chives", "quantity": null, "unit": null, "essential": false, "swap": "Parsley"}
    ]'::jsonb)
$$;
create function pg_temp.sign_in(p_letter text) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-00000000000' || p_letter, 'role', 'authenticated')::text, true)
$$;

set local role service_role;
select is((select count(*) from public.store_recipe_suggestions(
  '00000000-0000-0000-0000-00000000000a', jsonb_build_array(pg_temp.idea('One'), pg_temp.idea('Two')))),
  2::bigint, 'every recipe is stored');
select is((select array_agg(ingredient_name order by position) from public.recipe_ingredients i
  join public.recipes r on r.id = i.recipe_id where r.title = 'One'),
  array['Eggs', 'Chives'], 'ingredients keep their order');
select is((select meals::text from public.recipes where title = 'One'), '{lunch,dinner}', 'so do meals');
select is((select is_favorite from public.recipes where title = 'One'), false, 'a suggestion is not saved');
select throws_ok(
  $$select public.store_recipe_suggestions('00000000-0000-0000-0000-00000000000a',
    jsonb_build_array(pg_temp.idea('Fine'), pg_temp.idea('')))$$,
  '23514', null, 'one bad recipe stops the whole answer');
select is((select count(*) from public.recipes where title = 'Fine'), 0::bigint, 'and nothing is stored');

-- Everything so far is old. One and Two are kept for different reasons.
update public.recipes set created_at = now() - interval '9 days';
update public.recipes set is_favorite = true where title = 'One';
insert into public.cooking_history (user_id, recipe_id, recipe_title, servings)
  select user_id, id, title, 2 from public.recipes where title = 'Two';
select public.store_recipe_suggestions('00000000-0000-0000-0000-00000000000a',
  jsonb_build_array(pg_temp.idea('Old')));
update public.recipes set created_at = now() - interval '8 days' where title = 'Old';
select public.store_recipe_suggestions('00000000-0000-0000-0000-00000000000b',
  jsonb_build_array(pg_temp.idea('Theirs')));
update public.recipes set created_at = now() - interval '9 days' where title = 'Theirs';
select public.store_recipe_suggestions('00000000-0000-0000-0000-00000000000a',
  (select jsonb_agg(pg_temp.idea('New ' || n)) from generate_series(1, 30) n));
select is((select count(*) from public.recipes where title = 'Old'), 0::bigint, 'old suggestions make room');
select is((select count(*) from public.recipes where title like 'New %'), 30::bigint, 'new ones stay');
select is((select count(*) from public.recipes where title in ('One', 'Two')), 2::bigint,
  'saved and cooked recipes stay');
select is((select count(*) from public.recipes where title = 'Theirs'), 1::bigint,
  'nobody else''s recipes are touched');

set local role authenticated;
select pg_temp.sign_in('b');
select throws_ok(
  $$select public.store_recipe_suggestions('00000000-0000-0000-0000-00000000000a', '[]')$$,
  '42501', null, 'people can not store suggestions themselves');
select is((select count(*) from public.recipes), 1::bigint, 'people see only their own recipes');
select is((select count(*) from public.recipe_ingredients), 2::bigint, 'and only their own ingredients');

create function pg_temp.need() returns integer language sql as $$
  select public.add_missing_to_list('[
    {"name": "Feta", "category": "dairy", "quantity": 200, "unit": "g"},
    {"name": "Basil", "category": "produce", "quantity": null, "unit": null}]')
$$;
select is(pg_temp.need(), 2, 'missing ingredients go on the list');
select is(pg_temp.need(), 0, 'a second time changes nothing');
update public.shopping_items set is_purchased = true where ingredient_name = 'Feta';
select is(pg_temp.need(), 1, 'something already bought is needed again');
select is((select quantity from public.shopping_items where ingredient_name = 'Feta'), 200::numeric,
  'with the amount the recipe needs');

select * from finish();
rollback;
