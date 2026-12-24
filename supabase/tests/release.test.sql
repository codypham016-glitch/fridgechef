-- Run with: npm run test:db
begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select is((select ai_allowed_at from public.user_preferences), null, 'AI is off until someone allows it');

-- The same request sent twice
select public.add_shopping_item('Milk', 'dairy', 2, 'l', 'aaaaaaaa-0000-0000-0000-000000000001');
select is((public.add_shopping_item('Milk', 'dairy', 2, 'l', 'aaaaaaaa-0000-0000-0000-000000000001')).quantity,
  2::numeric, 'sending one add twice adds it once');
select is((public.add_shopping_item('Milk', 'dairy', 2, 'l', 'aaaaaaaa-0000-0000-0000-000000000002')).quantity,
  4::numeric, 'a new add still adds up');

select public.save_shopping_list('Basics', 'bbbbbbbb-0000-0000-0000-000000000001');
select lives_ok($$select public.save_shopping_list('Basics', 'bbbbbbbb-0000-0000-0000-000000000001')$$,
  'saving a list twice is fine');
select is((select count(*) from public.shopping_lists where not is_current), 1::bigint, 'and saves one list');
select is((select count(*) from public.shopping_items where shopping_list_id = 'bbbbbbbb-0000-0000-0000-000000000001'),
  1::bigint, 'with its items once');

insert into public.recipes (id, title, difficulty, servings, instructions) values
  ('20000000-0000-0000-0000-000000000001', 'Soup', 'easy', 2, '[]');
insert into public.planned_meals (recipe_id, scheduled_date, meal_type, servings) values
  ('20000000-0000-0000-0000-000000000001', '2030-01-01', 'dinner', 2);
select public.save_meal_plan('Week', '2030-01-01', 'cccccccc-0000-0000-0000-000000000001');
select lives_ok($$select public.save_meal_plan('Week', '2030-01-01', 'cccccccc-0000-0000-0000-000000000001')$$,
  'saving a week twice is fine');
select is((select count(*) from public.meal_plan_meals), 1::bigint, 'and keeps its meals once');

insert into public.ingredients (id, name, storage_location) values
  ('10000000-0000-0000-0000-000000000001', 'Spinach', 'refrigerator');
select public.discard_ingredient('10000000-0000-0000-0000-000000000001', 'spoiled');
select lives_ok($$select public.discard_ingredient('10000000-0000-0000-0000-000000000001', 'spoiled')$$,
  'throwing food away twice is fine');
select is((select count(*) from public.food_waste_logs), 1::bigint, 'and logs it once');
select throws_ok($$select public.discard_ingredient('10000000-0000-0000-0000-000000000009', 'spoiled')$$,
  'P0002', null, 'food that was never there is still an error');

update public.shopping_items set is_purchased = true
where shopping_list_id = (select id from public.shopping_lists where is_current);
create temporary table bought as
  select jsonb_agg(jsonb_build_object('id', id, 'storage_location', 'refrigerator', 'category', 'dairy')) as items
  from public.shopping_items where is_purchased;
select public.put_away_shopping_items((select items from bought), '2030-01-01');
select lives_ok($$select public.put_away_shopping_items((select items from bought), '2030-01-01')$$,
  'putting shopping away twice is fine');
select is((select count(*) from public.ingredients where name = 'Milk'), 1::bigint, 'and stores it once');

-- Reports go in and never come out
select lives_ok($$select public.report_content('dddddddd-0000-0000-0000-000000000001', 'unsafe', 'Raw chicken')$$,
  'people can report an answer');
select lives_ok($$select public.report_app_error('Boom', null, '/kitchen', 'web', '0.1.0')$$, 'the app can report an error');
select throws_ok($$select * from public.content_reports$$, '42501', null, 'people cannot read reports');
select throws_ok($$select * from public.app_errors$$, '42501', null, 'people cannot read errors');
select lives_ok($$select public.report_app_error(repeat('x', 5000), repeat('y', 9000), null, 'web', '1') from generate_series(1, 60)$$,
  'long and frequent errors are not an error');

reset role;
select is((select count(*) from public.app_errors where user_id = '00000000-0000-0000-0000-00000000000a'),
  50::bigint, 'errors stop at 50 a day');
select is((select user_id from public.content_reports where user_id = '00000000-0000-0000-0000-00000000000a'), '00000000-0000-0000-0000-00000000000a'::uuid,
  'a report belongs to who sent it');

set local role anon;
set local request.jwt.claims = '{"role": "anon"}';
select throws_ok($$select public.report_app_error('x', null, null, 'web', '1')$$, '42501', null,
  'signed-out visitors cannot send reports');

select * from finish();
rollback;
