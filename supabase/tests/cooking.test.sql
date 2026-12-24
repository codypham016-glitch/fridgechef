begin;
select plan(13);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');
insert into public.recipes (id, user_id, source, title, difficulty, servings, instructions) values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'manual', 'Soup', 'easy', 2, '[]');
insert into public.ingredients (id, user_id, name, storage_location, quantity, unit) values
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'Rice', 'pantry', 500, 'g'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', 'Milk', 'refrigerator', 1, 'l'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000b', 'Eggs', 'refrigerator', 6, null);
insert into public.planned_meals (id, user_id, recipe_id, scheduled_date, meal_type, servings) values
  ('30000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-000000000001', '2030-01-01', 'lunch', 2),
  ('30000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-000000000001', '2030-01-01', 'dinner', 2),
  ('30000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-000000000001', '2030-01-02', 'dinner', 2);

create function pg_temp.finish(p_id text, p_food jsonb default '[]', p_meal uuid default null, p_title text default 'Soup')
returns void language sql as $$
  select public.finish_cooking(p_id::uuid, '20000000-0000-0000-0000-000000000001', p_title, 3, 'loved', p_food, p_meal, '2030-01-01')
$$;
create function pg_temp.cooked() returns text language sql as $$
  select coalesce(string_agg(right(id::text, 1), ',' order by id), '') from public.planned_meals where cooked_at is not null
    and user_id = '00000000-0000-0000-0000-00000000000a'
$$;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}', true);

select throws_ok($$select pg_temp.finish('40000000-0000-0000-0000-000000000001',
  '[{"id": "10000000-0000-0000-0000-000000000001", "left": 0}]')$$, '23514', null, 'nothing can be left at zero');
select is((select count(*) from public.cooking_history), 0::bigint, 'and then nothing is recorded');

select lives_ok($$select pg_temp.finish('40000000-0000-0000-0000-000000000001',
  '[{"id": "10000000-0000-0000-0000-000000000001", "left": 200},
    {"id": "10000000-0000-0000-0000-000000000002", "left": null},
    {"id": "10000000-0000-0000-0000-000000000003", "left": null}]')$$, 'a meal can be finished');
select is((select recipe_title || ' ' || servings || ' ' || feedback from public.cooking_history), 'Soup 3 loved', 'it is in the history');
select is((select quantity from public.ingredients where name = 'Rice'), 200::numeric, 'what is left is updated');
select isnt((select consumed_at from public.ingredients where name = 'Milk'), null, 'what is used up leaves the kitchen');
select is(pg_temp.cooked(), '1', 'the first meal planned for today is ticked off');

select pg_temp.finish('40000000-0000-0000-0000-000000000001',
  '[{"id": "10000000-0000-0000-0000-000000000001", "left": 50}]');
select is((select quantity from public.ingredients where name = 'Rice'), 200::numeric, 'the same meal counts once');
select is(pg_temp.cooked(), '1', 'and ticks off one meal');

select pg_temp.finish('40000000-0000-0000-0000-000000000002', '[]', '30000000-0000-0000-0000-000000000003');
select is(pg_temp.cooked(), '1,3', 'a meal opened from the week is the one ticked off');

delete from public.recipes;
select pg_temp.finish('40000000-0000-0000-0000-000000000003', '[]', null, 'Old soup');
select is((select recipe_id is null from public.cooking_history where recipe_title = 'Old soup'), true, 'a recipe that is gone can still be finished');

reset role;
select is((select consumed_at from public.ingredients where id = '10000000-0000-0000-0000-000000000003'), null, 'nobody can use up someone else''s food');
set local role anon;
select throws_ok($$select pg_temp.finish('40000000-0000-0000-0000-000000000004')$$, '42501', null, 'visitors cannot call it');

select * from finish();
rollback;
