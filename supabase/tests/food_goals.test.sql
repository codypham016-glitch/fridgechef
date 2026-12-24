begin;
select plan(6);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000f1', 'goals-a@example.test', '{}'),
  ('00000000-0000-0000-0000-0000000000f2', 'goals-b@example.test', '{}');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000f1", "role": "authenticated"}';

select is((select food_goals::text from public.user_preferences), '{}', 'nobody has a goal until they choose one');
select lives_ok($$update public.user_preferences set food_goals = '{more_fiber,active}'$$, 'people choose their goals');
select throws_ok($$update public.user_preferences set food_goals = '{diabetes}'$$, '22P02', null,
  'a medical condition cannot be stored');
select throws_ok($$update public.user_preferences set food_goals = array_fill('active'::public.food_goal, array[6])$$,
  '23514', null, 'the list stays short');
select lives_ok($$update public.user_preferences set food_goals = '{}'$$, 'people clear their goals');

update public.user_preferences set food_goals = '{active}';
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000f2", "role": "authenticated"}';
select is((select count(*) from public.user_preferences where 'active' = any (food_goals)), 0::bigint,
  'others cannot see them');

select * from finish();
rollback;
