begin;
create extension if not exists pgtap with schema extensions;
select plan(16);

-- Other people's requests would count towards the total.
delete from public.ai_requests;
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

create function pg_temp.start(p_user text, p_day integer, p_total integer, p_minute integer)
returns text language sql as $$
  select coalesce(blocked_by, 'ok') from public.start_ai_request(
    ('00000000-0000-0000-0000-00000000000' || p_user)::uuid, 'ingredients_from_text', 'test-model',
    p_day, p_total, p_minute)
$$;

set local role service_role;
select is(pg_temp.start('a', 2, 9, 9), 'ok', 'a first request may start');
select is(pg_temp.start('a', 2, 9, 9), 'ok', 'so may a second');
select is(pg_temp.start('a', 2, 9, 9), 'user_day', 'the third is over the daily limit');
select is((select count(*) from public.ai_requests), 2::bigint, 'a blocked request is not recorded');
select is(pg_temp.start('b', 2, 9, 9), 'ok', 'one person''s limit does not affect another');
select is(pg_temp.start('b', 9, 3, 9), 'total_day', 'everyone together has a limit');
select is(pg_temp.start('a', 9, 9, 2), 'user_minute', 'too many at once are blocked');

update public.ai_requests set status = 'failed', finished_at = now()
where user_id = '00000000-0000-0000-0000-00000000000a';
select is(pg_temp.start('a', 1, 9, 9), 'ok', 'requests that got no answer do not use up the day');
select is(pg_temp.start('a', 9, 9, 3), 'user_minute', 'but they do count towards too many at once');

update public.ai_requests set created_at = now() - interval '25 hours';
select is(pg_temp.start('a', 1, 1, 1), 'ok', 'limits start again after a day');
select is(pg_temp.start('a', 0, 9, 9), 'user_day', 'a limit of zero turns AI off');

select throws_ok($$update public.ai_requests set status = 'succeeded', finished_at = null$$,
  '23514', null, 'a finished request has a time');
select throws_ok($$update public.ai_requests set input_tokens = -1$$,
  '23514', null, 'token counts cannot be negative');

set local role authenticated;
set local request.jwt.claims = '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';
select throws_ok('select * from public.ai_requests', '42501', null, 'people cannot read the log');
select throws_ok($$insert into public.ai_requests (user_id, feature, model)
  values ('00000000-0000-0000-0000-00000000000a', 'ingredients_from_text', 'x')$$,
  '42501', null, 'or write to it');
select throws_ok($$select public.start_ai_request('00000000-0000-0000-0000-00000000000a',
  'ingredients_from_text', 'x', 99, 99, 99)$$, '42501', null, 'or start requests with their own limits');

select * from finish();
rollback;
