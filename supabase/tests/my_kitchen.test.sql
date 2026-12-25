begin;
select plan(8);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000b1', 'kitchen-a@example.test', '{}'),
  ('00000000-0000-0000-0000-0000000000b2', 'kitchen-b@example.test', '{}');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b1", "role": "authenticated"}';

select results_eq(
  'select kitchen_equipment, always_home, kitchen_notes from public.user_preferences',
  $$values ('{}'::text[], '{}'::text[], ''::text)$$, 'nothing is assumed about a new kitchen');
select lives_ok($$update public.user_preferences set kitchen_equipment = '{Oven}', always_home = '{Olive oil}',
  freezer_spots = '{Garage freezer}', kitchen_notes = 'Our oven runs hot.'$$, 'people describe their kitchen');
select throws_ok($$update public.user_preferences set kitchen_notes = repeat('a', 601)$$, '23514', null,
  'notes stay short');
select throws_ok($$update public.user_preferences set always_home = array_fill('Rice'::text, array[61])$$, '23514', null,
  'the list of food stays short');
select lives_ok($$insert into public.ingredients (name, storage_location, spot) values ('Peas', 'freezer', 'Garage freezer')$$,
  'food can be in a named place');
select throws_ok($$insert into public.ingredients (name, storage_location, spot) values ('Peas', 'freezer', ' ')$$,
  '23514', null, 'a place has a name');
select lives_ok($$update public.user_preferences set freezer_spots = '{}'$$, 'a place can go while food is in it');

set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-0000000000b2", "role": "authenticated"}';
select is((select count(*) from public.user_preferences where kitchen_notes <> ''), 0::bigint, 'others cannot read the notes');

select * from finish();
rollback;
