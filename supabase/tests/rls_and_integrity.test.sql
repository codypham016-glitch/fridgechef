-- Run with: npm run test:db
begin;
create extension if not exists pgtap with schema extensions;
select plan(27);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test', '{"full_name": "  Avery Test "}'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test', '{}');

-- Sign-up trigger
select is((select full_name from public.profiles where id = '00000000-0000-0000-0000-00000000000a'),
  'Avery Test', 'sign-up creates a profile with a trimmed name');
select is((select count(*) from public.user_preferences
  where user_id in ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b')), 2::bigint, 'sign-up creates preferences');

-- Every public table is protected, including ones added later
select is_empty(
  $$select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity$$,
  'every public table has RLS enabled');
select is_empty(
  $$select table_name from information_schema.role_table_grants
    where table_schema = 'public' and grantee = 'anon'$$,
  'anon has no table grants');

-- User A creates data
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

insert into public.ingredients (id, name, storage_location, quantity, unit, expiration_date, expiration_date_type) values
  ('10000000-0000-0000-0000-000000000001', ' Chicken  Breast ', 'refrigerator', 300, 'g', '2030-01-02', 'manufacturer_label'),
  ('10000000-0000-0000-0000-000000000002', 'Rice', 'pantry', null, null, null, null),
  ('10000000-0000-0000-0000-000000000003', 'Spinach', 'refrigerator', 1, 'bag', '2029-12-30', 'user_entered');
insert into public.recipes (id, title, difficulty, servings, instructions) values
  ('20000000-0000-0000-0000-000000000001', 'Chicken bowl', 'easy', 2, '[]'),
  ('20000000-0000-0000-0000-000000000002', 'Big chicken bowl', 'easy', 6, '[]'),
  ('20000000-0000-0000-0000-000000000003', 'Rice by weight', 'easy', 2, '[]'),
  ('20000000-0000-0000-0000-000000000004', 'No ingredients listed', 'easy', 2, '[]');
insert into public.recipe_ingredients (recipe_id, ingredient_name, quantity, unit, is_essential) values
  ('20000000-0000-0000-0000-000000000001', 'chicken breast', 200, 'g', true),
  ('20000000-0000-0000-0000-000000000001', 'rice', null, null, true),
  ('20000000-0000-0000-0000-000000000001', 'parsley', 1, 'sprig', false),
  ('20000000-0000-0000-0000-000000000002', 'chicken breast', 900, 'g', true),
  ('20000000-0000-0000-0000-000000000003', 'rice', 150, 'g', true);
insert into public.meal_plans (id, name, start_date, end_date)
  values ('30000000-0000-0000-0000-000000000001', 'Week', '2030-01-01', '2030-01-07');
insert into public.planned_meals (meal_plan_id, recipe_id, scheduled_date, meal_type, servings) values
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '2030-01-01', 'dinner', 2),
  ('30000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', '2030-01-08', 'dinner', 2);

select is((select normalized_name from public.ingredients where id = '10000000-0000-0000-0000-000000000001'),
  'chicken breast', 'names are normalized for matching');

-- Overview numbers
select is((select tracked_ingredients from public.get_kitchen_overview('2030-01-01', 5)), 3::bigint, 'counts tracked ingredients');
select is((select needs_attention from public.get_kitchen_overview('2030-01-01', 5)), 2::bigint, 'counts past and approaching dates');
select is((select ready_recipes from public.get_kitchen_overview('2030-01-01', 5)), 1::bigint,
  'a recipe is ready only when every essential amount is covered');
select is((select upcoming_meals from public.get_kitchen_overview('2030-01-01', 5)), 1::bigint, 'counts meals in the next 7 days');

update public.ingredients set consumed_at = now() where name = 'Rice';
select is((select tracked_ingredients from public.get_kitchen_overview('2030-01-01', 5)), 2::bigint, 'consumed ingredients are not tracked');
select is((select ready_recipes from public.get_kitchen_overview('2030-01-01', 5)), 0::bigint, 'consumed ingredients do not make a recipe ready');

-- Constraints
select throws_ok($$insert into public.ingredients (name, storage_location, quantity) values ('Milk', 'refrigerator', 0)$$,
  '23514', null, 'quantity must be positive');
select throws_ok($$insert into public.ingredients (name, storage_location, expiration_date) values ('Milk', 'refrigerator', '2030-01-01')$$,
  '23514', null, 'a date must say where it came from');
select throws_ok($$insert into public.meal_plans (name, start_date, end_date) values ('Bad', '2030-01-02', '2030-01-01')$$,
  '23514', null, 'a plan cannot end before it starts');
select throws_ok($$insert into public.profiles (id) values (gen_random_uuid())$$,
  '42501', null, 'clients cannot create profiles');

-- User B is isolated from user A
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';

select is((select count(*) from public.ingredients), 0::bigint, 'B cannot read A''s ingredients');
select is((select count(*) from public.recipes), 0::bigint, 'B cannot read A''s recipes');
select is((select count(*) from public.planned_meals), 0::bigint, 'B cannot read A''s planned meals');
select is((select count(*) from public.profiles), 1::bigint, 'B sees only their own profile');
select is((select tracked_ingredients from public.get_kitchen_overview('2030-01-01', 5)), 0::bigint, 'B''s overview excludes A''s data');

update public.ingredients set name = 'Hijacked';
delete from public.ingredients;

select throws_ok(
  $$insert into public.ingredients (user_id, name, storage_location)
    values ('00000000-0000-0000-0000-00000000000a', 'Planted', 'pantry')$$,
  '42501', null, 'B cannot insert as A');
select throws_ok(
  $$insert into public.recipe_ingredients (recipe_id, ingredient_name)
    values ('20000000-0000-0000-0000-000000000001', 'Planted')$$,
  '23503', null, 'B cannot attach rows to A''s recipe');
select throws_ok(
  $$insert into storage.objects (bucket_id, name)
    values ('ingredient-photos', '00000000-0000-0000-0000-00000000000a/x.jpg')$$,
  '42501', null, 'B cannot upload into A''s folder');

reset role;
select is((select count(*) from public.ingredients
  where user_id = '00000000-0000-0000-0000-00000000000a' and name <> 'Hijacked'), 3::bigint, 'B''s update and delete touched nothing');

-- Signed-out visitors
set local role anon;
set local request.jwt.claims = '{"role": "anon"}';
select throws_ok('select * from public.ingredients', '42501', null, 'anon cannot read ingredients');
select throws_ok($$select * from public.get_kitchen_overview('2030-01-01', 5)$$, '42501', null, 'anon cannot call the overview');

-- Account deletion removes everything
reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select is(
  (select count(*) from public.profiles where id = '00000000-0000-0000-0000-00000000000a')
  + (select count(*) from public.ingredients where user_id = '00000000-0000-0000-0000-00000000000a')
  + (select count(*) from public.recipes where user_id = '00000000-0000-0000-0000-00000000000a')
  + (select count(*) from public.recipe_ingredients where user_id = '00000000-0000-0000-0000-00000000000a')
  + (select count(*) from public.planned_meals where user_id = '00000000-0000-0000-0000-00000000000a'),
  0::bigint, 'deleting an account removes all of its data');

select * from finish();
rollback;
