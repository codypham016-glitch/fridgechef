begin;
create extension if not exists pgtap with schema extensions;
select plan(29);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

-- Adding
select lives_ok($$select public.add_shopping_item('Milk', 'dairy')$$, 'the first item needs no list');
select lives_ok($$select public.add_shopping_item('  milk ', 'dairy', 1, 'carton')$$, 'the same food again');
select lives_ok($$select public.add_shopping_item('Milk', 'dairy', 2, 'Carton')$$, 'and again, with an amount');
select is((select count(*) from public.shopping_lists), 1::bigint, 'there is one current list');
select results_eq('select ingredient_name, quantity from public.shopping_items',
  $$values ('Milk', 3::numeric)$$, 'the same food stays on one line and its amounts add up');
select lives_ok($$select public.add_shopping_item('Milk', 'dairy', 500, 'ml')$$, 'a different unit');
select is((select count(*) from public.shopping_items), 2::bigint, 'amounts in different units are not added up');
delete from public.shopping_items where unit = 'ml';
update public.shopping_items set is_purchased = true;
select is((select (i.is_purchased, trim_scale(i.quantity))::text from public.add_shopping_item('Milk', 'dairy', 1, 'carton') i),
  '(f,1)', 'adding something crossed off puts it back, with the new amount');
select throws_ok($$insert into public.shopping_lists (name, is_current) values ('Second', true)$$,
  '23505', null, 'a second current list is refused');
select throws_ok($$update public.shopping_items set cleared_at = now()$$,
  '23514', null, 'an item still needed cannot be cleared');

-- Putting away
reset role;
insert into public.shopping_items (id, shopping_list_id, user_id, ingredient_name, quantity, unit, is_purchased)
select v.id::uuid, l.id, l.user_id, v.name, v.quantity, v.unit, v.bought
from public.shopping_lists l, (values
  ('20000000-0000-0000-0000-000000000001', 'Spinach', 2, 'bag', true),
  ('20000000-0000-0000-0000-000000000002', 'Dish soap', null, null, true),
  ('20000000-0000-0000-0000-000000000003', 'Rice', null, null, false)) as v (id, name, quantity, unit, bought)
where l.user_id = '00000000-0000-0000-0000-00000000000a';
set local role authenticated;

set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select is((select count(*) from public.shopping_items), 0::bigint, 'B sees none of A''s items');
select throws_ok($$select public.put_away_shopping_items(
  '[{"id": "20000000-0000-0000-0000-000000000001", "storage_location": "pantry"}]', '2026-12-24')$$,
  'P0002', null, 'B cannot put away A''s shopping');

set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select throws_ok($$select public.put_away_shopping_items(
  '[{"id": "20000000-0000-0000-0000-000000000001", "storage_location": "refrigerator"},
    {"id": "20000000-0000-0000-0000-000000000003", "storage_location": "pantry"}]', '2026-12-24')$$,
  'P0002', null, 'something not crossed off stops the whole move');
select is((select count(*) from public.ingredients), 0::bigint, 'and nothing was moved');
select lives_ok($$select public.put_away_shopping_items(
  '[{"id": "20000000-0000-0000-0000-000000000001", "storage_location": "refrigerator",
     "category": "vegetables", "expiration_date": "2026-12-30"},
    {"id": "20000000-0000-0000-0000-000000000002"}]', '2026-12-24')$$, 'A puts shopping away');
select results_eq(
  'select name, quantity, unit, storage_location::text, category::text, purchase_date, expiration_date, expiration_date_type::text from public.ingredients',
  $$values ('Spinach', 2::numeric, 'bag', 'refrigerator', 'vegetables', '2026-12-24'::date, '2026-12-30'::date, 'manufacturer_label')$$,
  'food arrives with its amount and dates, and soap stays out');
select is((select count(*) from public.shopping_items where cleared_at is not null), 2::bigint, 'both leave the list');
select public.put_away_shopping_items(
  '[{"id": "20000000-0000-0000-0000-000000000001", "storage_location": "refrigerator"}]', '2026-12-24');
select is((select count(*) from public.ingredients where normalized_name = (
  select normalized_name from public.shopping_items where id = '20000000-0000-0000-0000-000000000001')),
  1::bigint, 'nothing is put away twice');

-- Saved lists. Milk and rice are still on the current list.
update public.shopping_items set estimated_price = 3.5 where ingredient_name = 'Milk';
select lives_ok($$select public.save_shopping_list(' Weekly ')$$, 'A saves the list');
select is((select count(*) from public.shopping_items i join public.shopping_lists l on l.id = i.shopping_list_id
  where l.name = 'Weekly' and not l.is_current), 2::bigint, 'the copy holds what was on the list, not what was cleared');
select is((select public.add_saved_list(id) from public.shopping_lists where name = 'Weekly'), 0,
  'adding it back skips what is still needed');
delete from public.shopping_items i using public.shopping_lists l
  where l.id = i.shopping_list_id and l.is_current and i.cleared_at is null;
select throws_ok($$select public.save_shopping_list('Empty')$$, 'P0002', null, 'an empty list is not saved');
select is((select public.add_saved_list(id) from public.shopping_lists where name = 'Weekly'), 2, 'otherwise all are added');
select results_eq($$select i.ingredient_name, i.quantity, i.estimated_price from public.shopping_items i
  join public.shopping_lists l on l.id = i.shopping_list_id
  where l.is_current and i.cleared_at is null order by 1$$,
  $$values ('Milk', 1::numeric, 3.5::numeric), ('Rice', null, null)$$, 'with their amounts and estimates');
select set_config('test.weekly', (select id::text from public.shopping_lists where name = 'Weekly'), true);
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000b", "role": "authenticated"}';
select is(public.add_saved_list(current_setting('test.weekly')::uuid), 0, 'B cannot use A''s saved list');

set local role anon;
select throws_ok($$select public.save_shopping_list('Mine')$$, '42501', null, 'signed-out visitors cannot save a list');
select throws_ok($$select public.add_saved_list(gen_random_uuid())$$, '42501', null, 'or add one');
select throws_ok($$select public.add_shopping_item('Milk', 'dairy')$$, '42501', null,
  'signed-out visitors cannot add');
select throws_ok($$select public.put_away_shopping_items('[]', '2026-12-24')$$, '42501', null,
  'or put anything away');

select * from finish();
rollback;
