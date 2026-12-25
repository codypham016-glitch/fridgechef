begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select lives_ok($$insert into public.price_notes (item_name, store, price, quantity, noted_on)
  values ('Eggs', 'ALDI', 2.49, 12, '2026-12-20')$$, 'a price is noted');
select throws_ok($$insert into public.price_notes (item_name, store, price, noted_on)
  values ('Eggs', 'ALDI', 0, '2026-12-20')$$, '23514', null, 'a price of nothing is refused');
select throws_ok($$insert into public.price_notes (item_name, store, price, noted_on)
  values ('Eggs', ' ', 2, '2026-12-20')$$, '23514', null, 'a price needs a store');
select throws_ok($$insert into public.price_notes (item_name, store, price, unit, noted_on)
  values ('Milk', 'ALDI', 2, 'gal', '2026-12-20')$$, '23514', null, 'a unit needs an amount');

set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select is((select count(*) from public.price_notes), 0::bigint, 'B sees none of A''s prices');
select throws_ok($$insert into public.price_notes (user_id, item_name, store, price, noted_on)
  values ('00000000-0000-0000-0000-00000000000a', 'Eggs', 'ALDI', 9, '2026-12-21')$$,
  '42501', null, 'B cannot note a price for A');

set local role anon;
select throws_ok('select * from public.price_notes', '42501', null, 'visitors have no access');

reset role;
select is((select count(*) from public.price_notes), 1::bigint, 'one price was kept');
delete from auth.users where id = '00000000-0000-0000-0000-00000000000a';
select is((select count(*) from public.price_notes), 0::bigint, 'deleting the account deletes its prices');

select * from finish();
rollback;
