begin;
create extension if not exists pgtap with schema extensions;
select plan(15);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select lives_ok($$insert into public.food_log (eaten_on, meal, title, calories, source)
  values ('2026-12-26', 'lunch', 'Soup', 310, 'recipe')$$, 'a meal is written down');
select lives_ok($$insert into public.food_log (eaten_on, meal, title, source)
  values ('2026-12-26', 'snack', 'Something', 'own')$$, 'calories may be unknown');
select throws_ok($$insert into public.food_log (eaten_on, meal, title, calories, source)
  values ('2026-12-26', 'lunch', 'Soup', -1, 'own')$$, '23514', null, 'calories are never negative');
select throws_ok($$insert into public.food_log (eaten_on, meal, title, source)
  values ('2026-12-26', 'brunch', 'Soup', 'own')$$, '23514', null, 'only known meals');
select lives_ok($$insert into public.lessons_done (lesson, done_on)
  values ('hold-a-knife', '2026-12-26')$$, 'a lesson is finished');
select throws_ok($$insert into public.lessons_done (lesson, done_on)
  values ('hold-a-knife', '2026-12-27')$$, '23505', null, 'and only once');
select throws_ok($$update public.user_preferences set daily_calories = 300$$,
  '23514', null, 'a number that is far too low is refused');
select lives_ok($$update public.user_preferences set daily_calories = 2100$$, 'a daily number is kept');
select throws_ok($$insert into public.recipes (title, difficulty, servings, instructions, source_url)
  values ('Soup', 'easy', 2, '[]', 'javascript:alert(1)')$$, '23514', null, 'only links to the web');

set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select is((select count(*) from public.food_log), 0::bigint, 'B sees none of what A ate');
select is((select count(*) from public.lessons_done), 0::bigint, 'or learned');
select throws_ok($$insert into public.food_log (user_id, eaten_on, meal, title, source)
  values ('00000000-0000-0000-0000-00000000000a', '2026-12-26', 'lunch', 'Soup', 'own')$$,
  '42501', null, 'B cannot write for A');

set local role anon;
select throws_ok('select * from public.food_log', '42501', null, 'visitors have no access');
select throws_ok('select * from public.lessons_done', '42501', null, 'to either');

reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select is((select count(*) from public.food_log) + (select count(*) from public.lessons_done), 0::bigint,
  'deleting the account deletes both');

select * from finish();
rollback;
