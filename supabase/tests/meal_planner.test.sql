begin;
select plan(21);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.com');

create function pg_temp.idea(p_title text) returns jsonb language sql as $$
  select jsonb_build_object(
    'title', p_title, 'description', 'Good.', 'meals', array['dinner'],
    'prep_minutes', 5, 'cook_minutes', 10, 'difficulty', 'easy', 'servings', 2,
    'equipment', array[]::text[], 'steps', '[{"text": "Cook.", "timer_seconds": null}]'::jsonb,
    'ingredients', '[{"name": "Eggs", "quantity": 4, "unit": null, "essential": true, "swap": null}]'::jsonb)
$$;
create function pg_temp.sign_in(p_letter text) returns void language sql as $$
  select set_config('request.jwt.claims',
    json_build_object('sub', '00000000-0000-0000-0000-00000000000' || p_letter, 'role', 'authenticated')::text, true)
$$;
create function pg_temp.calendar() returns text language sql as $$
  select string_agg(to_char(scheduled_date, 'DD') || ' ' || meal_type || ' ' || title || ' ' || m.servings,
    ', ' order by scheduled_date, meal_type, title)
  from public.planned_meals m join public.recipes r on r.id = m.recipe_id
  where m.user_id = '00000000-0000-0000-0000-00000000000a'
$$;

insert into public.recipes (id, user_id, source, title, difficulty, servings, instructions) values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-00000000000a', 'manual', 'Soup', 'easy', 2, '[]'),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-00000000000a', 'manual', 'Tacos', 'easy', 2, '[]');

set local role service_role;
insert into public.planned_meals (user_id, recipe_id, scheduled_date, meal_type, servings) values
  ('00000000-0000-0000-0000-00000000000a', '20000000-0000-0000-0000-000000000001', '2030-01-01', 'dinner', 2);
select is((select count(*) from public.store_meal_plan(
  '00000000-0000-0000-0000-00000000000a', jsonb_build_array(pg_temp.idea('Rice'), pg_temp.idea('Pasta')),
  '[{"date": "2030-01-01", "meal": "dinner", "new": 0},
    {"date": "2030-01-02", "meal": "dinner", "new": 1},
    {"date": "2030-01-03", "meal": "lunch", "new": 1},
    {"date": "2030-01-03", "meal": "dinner", "recipe_id": "20000000-0000-0000-0000-000000000002"}]', 3)),
  3::bigint, 'a plan fills only empty meals');
select is(pg_temp.calendar(), '01 dinner Soup 2, 02 dinner Pasta 3, 03 lunch Pasta 3, 03 dinner Tacos 3',
  'each dish lands on its own meal');
select throws_ok($$select public.store_meal_plan('00000000-0000-0000-0000-00000000000b', '[]',
  '[{"date": "2030-01-05", "meal": "dinner", "recipe_id": "20000000-0000-0000-0000-000000000002"}]', 3)$$,
  '23503', null, 'nobody can plan someone else''s recipe');
select throws_ok($$select public.store_meal_plan('00000000-0000-0000-0000-00000000000a',
  jsonb_build_array(pg_temp.idea('')), '[{"date": "2030-01-05", "meal": "lunch", "new": 0}]', 3)$$,
  '23514', null, 'a broken recipe stops the whole plan');

set local role authenticated;
select pg_temp.sign_in('a');
select lives_ok($$select public.save_meal_plan(' Usual week ', '2030-01-01')$$, 'a week can be saved');
select is((select name from public.meal_plans), 'Usual week', 'under its name');
select is((select string_agg(day || ' ' || meal_type, ', ' order by day, meal_type) from public.meal_plan_meals),
  '0 dinner, 1 dinner, 2 lunch, 2 dinner', 'with days instead of dates');
select throws_ok($$select public.save_meal_plan('Empty', '2031-01-01')$$, 'P0002', null,
  'an empty week is not saved');
select is((select count(*) from public.meal_plans), 1::bigint, 'and leaves nothing behind');
select throws_ok($$select public.save_meal_plan(' ', '2030-01-01')$$, '23514', null, 'a week needs a name');

insert into public.planned_meals (recipe_id, scheduled_date, meal_type, servings) values
  ('20000000-0000-0000-0000-000000000001', '2030-02-02', 'dinner', 5);
select is((select count(*) from public.use_meal_plan((select id from public.meal_plans), '2030-02-01', '2030-02-01')),
  3::bigint, 'a saved week skips meals that are taken');
select is((select servings from public.planned_meals where scheduled_date = '2030-02-02'), 5::smallint,
  'and leaves them alone');
select is((select count(*) from public.use_meal_plan((select id from public.meal_plans), '2030-02-01', '2030-02-01')),
  0::bigint, 'using it twice changes nothing');
select is((select count(*) from public.use_meal_plan((select id from public.meal_plans), '2030-03-01', '2030-03-03')),
  2::bigint, 'days that have passed stay empty');
select is((select upcoming_meals from public.get_kitchen_overview('2029-12-01', 5)), 0::bigint,
  'saved weeks are not upcoming meals');

-- Someone else
select pg_temp.sign_in('b');
select is((select count(*) from public.meal_plan_meals), 0::bigint, 'B cannot read A''s saved weeks');
select is((select count(*) from public.use_meal_plan(
  (select id from public.meal_plans limit 1), '2030-02-01', '2030-02-01')), 0::bigint, 'or use them');
select throws_ok($$select public.store_meal_plan('00000000-0000-0000-0000-00000000000b', '[]', '[]', 2)$$,
  '42501', null, 'people cannot store AI plans themselves');
select throws_ok($$select public.plan_meals('00000000-0000-0000-0000-00000000000a', 2, '[]')$$,
  '42501', null, 'or plan for someone else');

-- A recipe that is only in a saved week survives new suggestions.
reset role;
delete from public.planned_meals;
update public.recipes set created_at = now() - interval '9 days';
set local role service_role;
select is((select count(*) from public.store_recipe_suggestions('00000000-0000-0000-0000-00000000000a',
  (select jsonb_agg(pg_temp.idea('New ' || n)) from generate_series(1, 30) n))), 30::bigint, 'thirty new ideas');
select is((select string_agg(title, ', ' order by title) from public.recipes
  where user_id = '00000000-0000-0000-0000-00000000000a' and source = 'ai' and title not like 'New %'), 'Pasta', 'only the one in a saved week stays');

select * from finish();
rollback;
