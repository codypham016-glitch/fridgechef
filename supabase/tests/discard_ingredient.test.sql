begin;
create extension if not exists pgtap with schema extensions;
select plan(8);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
insert into public.ingredients (id, name, storage_location, quantity, unit, consumed_at) values
  ('10000000-0000-0000-0000-000000000001', 'Spinach', 'refrigerator', 1, 'bag', null),
  ('10000000-0000-0000-0000-000000000002', 'Rice', 'pantry', null, null, now());

-- Someone else cannot discard it
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select throws_ok($$select public.discard_ingredient('10000000-0000-0000-0000-000000000001', 'spoiled')$$,
  'P0002', null, 'B cannot discard A''s ingredient');
select is((select count(*) from public.food_waste_logs), 0::bigint, 'a failed discard logs nothing');

-- The owner can, once
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select lives_ok($$select public.discard_ingredient('10000000-0000-0000-0000-000000000001', 'spoiled')$$,
  'A discards their own ingredient');
select is((select count(*) from public.ingredients where name = 'Spinach'), 0::bigint, 'it leaves the kitchen');
select results_eq(
  'select ingredient_name, quantity, unit, reason::text from public.food_waste_logs',
  $$values ('Spinach', 1::numeric, 'bag', 'spoiled')$$, 'the waste log keeps what was thrown away');
select public.discard_ingredient('10000000-0000-0000-0000-000000000001', 'spoiled');
select is((select count(*) from public.food_waste_logs), 1::bigint, 'it is not logged twice');
select throws_ok($$select public.discard_ingredient('10000000-0000-0000-0000-000000000002', 'spoiled')$$,
  'P0002', null, 'food already used cannot be logged as waste');

set local role anon;
select throws_ok($$select public.discard_ingredient('10000000-0000-0000-0000-000000000001', 'spoiled')$$,
  '42501', null, 'signed-out visitors cannot call it');

select * from finish();
rollback;
