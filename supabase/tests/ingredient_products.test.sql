begin;
create extension if not exists pgtap with schema extensions;
select plan(4);

insert into auth.users (id, email) values ('00000000-0000-0000-0000-00000000000a', 'a@example.test');
set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select lives_ok($$insert into public.ingredients (name, storage_location, brand, barcode)
  values ('Spread', 'pantry', 'Acme', '3017620422003')$$, 'a scanned product can be saved');
select lives_ok($$insert into public.ingredients (name, storage_location) values ('Rice', 'pantry')$$,
  'brand and barcode are optional');
select throws_ok($$insert into public.ingredients (name, storage_location, barcode)
  values ('Bad', 'pantry', '036000291452')$$, '23514', null, 'UPC-A must be stored as EAN-13');
select throws_ok($$insert into public.ingredients (name, storage_location, brand)
  values ('Bad', 'pantry', '  ')$$, '23514', null, 'a blank brand is rejected');

select * from finish();
rollback;
