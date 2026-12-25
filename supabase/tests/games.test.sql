begin;
select plan(35);

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-0000000000a1', 'games-a@example.test', '{"full_name": "Real Name"}'),
  ('00000000-0000-0000-0000-0000000000a2', 'games-b@example.test', '{}');

create function pg_temp.act_as(p_last text) returns void language sql as $$
  select set_config('request.jwt.claims',
    '{"sub": "00000000-0000-0000-0000-0000000000' || p_last || '", "role": "authenticated"}', true);
$$;
create function pg_temp.home(p_zone text default 'America/New_York') returns jsonb language sql as $$
  select public.get_game_home('fridge_catch', p_zone);
$$;
-- A round that started long enough ago, as the table's owner.
create function pg_temp.age(p_id uuid) returns void language sql security definer as $$
  update public.game_plays set started_at = now() - interval '35 seconds' where id = p_id;
$$;

set local role authenticated;
select pg_temp.act_as('a1');

select throws_ok($$select * from public.game_scores$$, '42501', null, 'scores cannot be read directly');
select throws_ok($$insert into public.game_scores values
  ('00000000-0000-0000-0000-0000000000a1', 'fridge_catch', '2026-12-21', 999)$$, '42501', null,
  'scores cannot be written directly');
select throws_ok($$select nickname from public.game_profiles$$, '42501', null, 'profiles stay closed');
select throws_ok($$select public.set_game_nickname('00000000-0000-0000-0000-0000000000a2')$$, '42501', null,
  'nobody renames someone else');

select ok(length(pg_temp.home() ->> 'nickname') > 5, 'the first visit makes a name');
select ok(pg_temp.home() ->> 'nickname' not like '%Real%', 'the name has nothing to do with the real one');
select is(pg_temp.home() ->> 'nickname', pg_temp.home() ->> 'nickname', 'the name stays');
select is(pg_temp.home() -> 'board', '[]'::jsonb, 'nobody is on the board without a score');
select is(pg_temp.home('Mars/Olympus') ->> 'daily_gift', 'lights', 'an unknown time zone still works');

-- Scores
select public.start_game('00000000-0000-0000-0000-00000000aa01', 'fridge_catch');
select lives_ok($$select public.start_game('00000000-0000-0000-0000-00000000aa01', 'fridge_catch')$$,
  'starting twice is one round');
select throws_ok($$select public.finish_game('00000000-0000-0000-0000-00000000aa01', 300)$$, '22023', null,
  'a round cannot end right after it started');
select pg_temp.age('00000000-0000-0000-0000-00000000aa01');
select throws_ok($$select public.finish_game('00000000-0000-0000-0000-00000000aa01', 2010)$$, '22023', null,
  'an impossible score is refused');
select throws_ok($$select public.finish_game('00000000-0000-0000-0000-00000000aa01', 305)$$, '22023', null,
  'so is one that no catch can make');
select lives_ok($$select public.finish_game('00000000-0000-0000-0000-00000000aa01', 300)$$, 'a real one counts');
select lives_ok($$select public.finish_game('00000000-0000-0000-0000-00000000aa01', 900)$$,
  'sending it again is fine');
select is((pg_temp.home() ->> 'best_this_week')::int, 300, 'but changes nothing');

select is(pg_temp.home() -> 'board', '[]'::jsonb, 'nobody is on the board without saying yes');
select public.show_on_game_board(true);

select public.start_game('00000000-0000-0000-0000-00000000aa02', 'fridge_catch');
select pg_temp.age('00000000-0000-0000-0000-00000000aa02');
select public.finish_game('00000000-0000-0000-0000-00000000aa02', 200);
select is((pg_temp.home() ->> 'best_this_week')::int, 300, 'a lower score does not replace the best');

select pg_temp.act_as('a2');
select throws_ok($$select public.finish_game('00000000-0000-0000-0000-00000000aa02', 200)$$, 'P0002', null,
  'nobody finishes the round of someone else');
select pg_temp.home();
select public.show_on_game_board(true);
select public.start_game('00000000-0000-0000-0000-00000000bb01', 'fridge_catch');
select pg_temp.age('00000000-0000-0000-0000-00000000bb01');
select public.finish_game('00000000-0000-0000-0000-00000000bb01', 400);
select is(pg_temp.home() -> 'board' -> 0 ->> 'you', 'true', 'the best score comes first');
select is((pg_temp.home() -> 'board' -> 1 ->> 'score')::int, 300, 'then the next');
select is(
  (select array_agg(key order by key) from jsonb_object_keys(pg_temp.home() -> 'board' -> 1) as key),
  array['nickname', 'outfit', 'rank', 'score', 'you'], 'the board tells nothing else about people');
select public.show_on_game_board(false);
select pg_temp.act_as('a1');
select is(jsonb_array_length(pg_temp.home() -> 'board'), 1, 'someone who leaves the board is gone from it');

-- Gifts
select is(pg_temp.home() ->> 'daily_gift', 'lights', 'a gift waits');
select public.open_game_gift('lights', 'America/New_York');
select is(pg_temp.home() ->> 'daily_gift', null, 'one a day');
select throws_ok($$select public.open_game_gift('earmuffs', 'America/New_York')$$, 'P0001', null,
  'not a second one');
select lives_ok($$select public.open_game_gift('lights', 'America/New_York')$$, 'opening twice is fine');
select throws_ok($$select public.open_game_gift('penguin', 'America/New_York')$$, 'P0001', null,
  'an earned gift has to be earned');
select throws_ok($$select public.open_game_gift('crown', 'America/New_York')$$, 'P0002', null, 'unknown gifts');

insert into public.ingredients (name, category, storage_location, expiration_date, expiration_date_type, consumed_at)
select 'Food ' || days, 'other', 'refrigerator', (now() at time zone 'America/New_York')::date + days,
  'user_entered', now()
from unnest(array[-1, 0, 1, 2, 20]) as days;
insert into public.cooking_history (recipe_title, servings) values ('Soup', 2);
select is((select (gift ->> 'done')::int from jsonb_array_elements(pg_temp.home() -> 'gifts') gift
  where gift ->> 'id' = 'penguin'), 4,
  'cooking and food used in time count, food past its date or far from it does not');
insert into public.cooking_history (recipe_title, servings) values ('Stew', 2);
select lives_ok($$select public.open_game_gift('penguin', 'America/New_York')$$, 'earned, and not a daily gift');

-- Outfits
select throws_ok($$select public.wear_game_outfit('earmuffs')$$, 'P0002', null, 'only what the chef has');
select throws_ok($$select public.wear_game_outfit('penguin')$$, 'P0002', null, 'a decoration is no outfit');
select public.wear_game_outfit('chef');
select is(pg_temp.home() ->> 'outfit', 'chef', 'the everyday hat is always there');

set local role anon;
select throws_ok($$select public.get_game_home('fridge_catch', 'UTC')$$, '42501', null, 'visitors get nothing');

select * from finish();
rollback;
