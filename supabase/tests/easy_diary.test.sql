begin;
create extension if not exists pgtap with schema extensions;
select plan(20);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select is(public.add_water('2026-12-26', 250), 250, 'the first glass');
select is(public.add_water('2026-12-26', 250), 500, 'and the next');
select is(public.add_water('2026-12-26', -900), 0, 'taking back never goes below nothing');
select is(public.add_water('2026-12-25', -250), 0, 'not even on an empty day');
select lives_ok($$insert into public.body_log (day, weight_kg) values ('2026-12-24', 70.25)$$, 'a weight is kept');
select throws_ok($$insert into public.body_log (day, weight_kg) values ('2026-12-23', 5)$$, '23514', null, 'an impossible one is not');
select lives_ok($$insert into public.my_foods (name, serving, calories) values ('Mom''s soup', '1 bowl', 240)$$, 'a food of their own');
select lives_ok($$insert into public.exercise_log (done_on, title, minutes) values ('2026-12-26', 'Walk', 30)$$, 'a walk without calories');
select throws_ok($$insert into public.exercise_log (done_on, title, minutes) values ('2026-12-26', 'Walk', 0)$$, '23514', null, 'but not without time');
select throws_ok($$update public.user_preferences set daily_protein = 5$$, '23514', null, 'a number that is far too low is refused');
select lives_ok($$update public.user_preferences set daily_protein = 90, daily_water_ml = 2000, measures = 'metric'$$, 'targets are kept');

select is(public.get_diary_streak('2026-12-26'), 0, 'no row of days yet');
insert into public.food_log (eaten_on, meal, title, source) values
  ('2026-12-22', 'lunch', 'Soup', 'own'), ('2026-12-24', 'lunch', 'Soup', 'own'),
  ('2026-12-25', 'lunch', 'Soup', 'own'), ('2026-12-25', 'dinner', 'Rice', 'own');
select is(public.get_diary_streak('2026-12-26'), 2, 'today has time left, a gap ends the row');
select is(public.get_diary_streak('2026-12-27'), 0, 'a missed day starts over');

set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select is((select count(*) from public.my_foods) + (select count(*) from public.body_log)
  + (select count(*) from public.exercise_log), 0::bigint, 'B sees none of it');
select is(public.get_diary_streak('2026-12-26'), 0, 'or the row of days');
select throws_ok($$insert into public.body_log (user_id, day) values ('00000000-0000-0000-0000-00000000000a', '2026-12-20')$$,
  '42501', null, 'B cannot write for A');

set local role anon;
select throws_ok('select * from public.body_log', '42501', null, 'visitors have no access');
select throws_ok($$select public.add_water('2026-12-26', 250)$$, '42501', null, 'to the functions either');

reset role;
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select is((select count(*) from public.my_foods) + (select count(*) from public.body_log)
  + (select count(*) from public.exercise_log), 0::bigint, 'deleting the account deletes all of it');

select * from finish();
rollback;
