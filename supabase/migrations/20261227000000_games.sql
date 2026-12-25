-- Fridge Catch and the games after it: a weekly leaderboard under made-up names, and gifts for the chef.
--
-- Nobody writes to these tables directly. People meet each other only on the leaderboard, which shows a
-- name put together here, a score and an outfit. Never a real name, an email or an id.

create type public.game as enum ('fridge_catch');

create table public.game_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Made from the word lists below. People can ask for another one, but never type one.
  nickname text not null unique check (char_length(nickname) <= 40),
  -- Others see a name and score only after someone says yes.
  on_board boolean not null default false,
  -- NULL is the outfit of the season.
  outfit text check (char_length(outfit) <= 40),
  -- The day of the last daily gift, where the person is.
  last_gift_on date,
  created_at timestamptz not null default now()
);

-- What the chef can get. A new season is a new set of rows; the drawings are in the app.
create table public.game_gifts (
  id text primary key check (char_length(id) <= 40),
  kind text not null check (kind in ('outfit', 'decoration')),
  season text not null,
  position smallint not null,
  starts_on date not null,
  -- How many meals cooked and foods rescued since `starts_on` it takes. NULL is a daily gift.
  deeds smallint check (deeds > 0),
  unique (season, position)
);

create table public.game_items (
  user_id uuid not null references auth.users (id) on delete cascade,
  gift_id text not null references public.game_gifts (id),
  got_at timestamptz not null default now(),
  primary key (user_id, gift_id)
);

-- Rounds being played, so a score needs a round that really took its time.
create table public.game_plays (
  id uuid primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  game public.game not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index game_plays_user_idx on public.game_plays (user_id, started_at);

-- The best score of each person in each week. Weeks start on Monday, UTC.
create table public.game_scores (
  user_id uuid not null references auth.users (id) on delete cascade,
  game public.game not null,
  week date not null,
  score integer not null check (score > 0),
  reached_at timestamptz not null default now(),
  primary key (user_id, game, week)
);
create index game_scores_board_idx
  on public.game_scores (game, week, score desc, reached_at, user_id);

alter table public.game_profiles enable row level security;
alter table public.game_gifts enable row level security;
alter table public.game_items enable row level security;
alter table public.game_plays enable row level security;
alter table public.game_scores enable row level security;
revoke all on public.game_profiles, public.game_gifts, public.game_items, public.game_plays,
  public.game_scores from anon, authenticated;
grant all on public.game_profiles, public.game_gifts, public.game_items, public.game_plays,
  public.game_scores to service_role;

insert into public.game_gifts (id, kind, season, position, starts_on, deeds) values
  ('lights', 'decoration', 'winter', 1, '2026-12-01', null),
  ('earmuffs', 'outfit', 'winter', 2, '2026-12-01', null),
  ('gingerbread_house', 'decoration', 'winter', 3, '2026-12-01', null),
  ('reindeer', 'outfit', 'winter', 4, '2026-12-01', null),
  ('tree', 'decoration', 'winter', 5, '2026-12-01', null),
  ('snowman', 'outfit', 'winter', 6, '2026-12-01', null),
  ('penguin', 'decoration', 'winter', 7, '2026-12-01', 5),
  ('golden_hat', 'outfit', 'winter', 8, '2026-12-01', 15);

create function public.game_week()
returns date
language sql
stable
set search_path = ''
as $$
  select date_trunc('week', now() at time zone 'utc')::date;
$$;

create function public.new_game_nickname()
returns text
language sql
volatile
set search_path = ''
as $$
  select (array['Toasty', 'Cozy', 'Snowy', 'Merry', 'Sunny', 'Zesty', 'Bubbly', 'Crispy', 'Fluffy',
      'Jolly', 'Peppy', 'Breezy', 'Cheery', 'Dapper', 'Giggly', 'Golden', 'Happy', 'Lucky', 'Mellow',
      'Minty', 'Nimble', 'Peachy', 'Plucky', 'Sparkly', 'Speedy', 'Sprightly', 'Swift', 'Twinkly',
      'Whimsical', 'Wobbly'])[1 + floor(random() * 30)::int]
    || ' ' ||
    (array['Dumpling', 'Pancake', 'Waffle', 'Noodle', 'Pickle', 'Muffin', 'Biscuit', 'Radish',
      'Turnip', 'Carrot', 'Crumpet', 'Pretzel', 'Ravioli', 'Taco', 'Bagel', 'Clementine', 'Walnut',
      'Parsnip', 'Pumpkin', 'Scone', 'Sprout', 'Strudel', 'Tomato', 'Truffle', 'Croissant',
      'Blueberry', 'Chestnut', 'Marshmallow', 'Meatball', 'Pierogi'])[1 + floor(random() * 30)::int];
$$;

-- Gives this person a name nobody else has. After a few tries it adds a number.
create function public.set_game_nickname(p_user uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_name text;
begin
  for attempt in 1..60 loop
    v_name := public.new_game_nickname();
    if attempt > 6 then
      v_name := v_name || ' ' || (2 + floor(random() * 998)::int);
    end if;
    begin
      insert into public.game_profiles (user_id, nickname) values (p_user, v_name)
      on conflict (user_id) do update set nickname = excluded.nickname;
      return;
    exception when unique_violation then
      null;
    end;
  end loop;
  raise exception 'No name is free' using errcode = 'P0001';
end;
$$;

-- Meals cooked, and food used up by its date in the days when the app says to use it first. Food used
-- after its date never counts: a gift must not be a reason to eat it.
create function public.count_game_deeds(p_user uuid, p_since date, p_zone text)
returns integer
language sql
stable
set search_path = ''
as $$
  select (
    (select count(*) from public.ingredients
     where user_id = p_user and consumed_at is not null
       and (consumed_at at time zone p_zone)::date
         between greatest(expiration_date - 6, p_since) and expiration_date)
    + (select count(*) from public.cooking_history
       where user_id = p_user and (cooked_at at time zone p_zone)::date >= p_since)
  )::integer;
$$;

-- The person's own time zone decides when their day starts. One we don't know counts as UTC.
create function public.known_time_zone(p_zone text)
returns text
language plpgsql
stable
set search_path = ''
as $$
begin
  perform now() at time zone p_zone;
  return coalesce(p_zone, 'UTC');
exception when invalid_parameter_value then
  return 'UTC';
end;
$$;

-- Everything the games page shows, in one answer. Makes the person's game profile on the first visit.
create function public.get_game_home(p_game public.game, p_zone text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_zone text := public.known_time_zone(p_zone);
  v_today date := (now() at time zone v_zone)::date;
  v_week date := public.game_week();
  v_me public.game_profiles;
begin
  if v_user is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  select * into v_me from public.game_profiles where user_id = v_user;
  if v_me.user_id is null then
    perform public.set_game_nickname(v_user);
    select * into v_me from public.game_profiles where user_id = v_user;
  end if;

  return jsonb_build_object(
    'nickname', v_me.nickname,
    'on_board', v_me.on_board,
    'outfit', v_me.outfit,
    'day', v_today,
    'week_ends_at', (v_week + 7)::timestamp at time zone 'utc',
    'best', (select max(score) from public.game_scores where user_id = v_user and game = p_game),
    'best_this_week', (select score from public.game_scores
      where user_id = v_user and game = p_game and week = v_week),
    -- The next daily gift, unless today's has been opened or there are none left.
    'daily_gift', (
      select gift.id from public.game_gifts gift
      where gift.deeds is null and gift.starts_on <= v_today
        and (v_me.last_gift_on is null or v_me.last_gift_on < v_today)
        and not exists (select 1 from public.game_items
          where user_id = v_user and gift_id = gift.id)
      order by gift.starts_on desc, gift.position
      limit 1
    ),
    'gifts', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', gift.id, 'kind', gift.kind, 'season', gift.season, 'deeds', gift.deeds,
        'done', case when gift.deeds is not null then
          least(public.count_game_deeds(v_user, gift.starts_on, v_zone), gift.deeds) end,
        'owned', item.gift_id is not null
      ) order by gift.starts_on desc, gift.position), '[]')
      from public.game_gifts gift
      left join public.game_items item on item.gift_id = gift.id and item.user_id = v_user
      where gift.starts_on <= v_today
    ),
    'board', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'rank', place.rank, 'nickname', place.nickname, 'outfit', place.outfit,
        'score', place.score, 'you', place.user_id = v_user
      ) order by place.rank), '[]')
      from (
        select row_number() over (order by score.score desc, score.reached_at, score.user_id) as rank,
          profile.nickname, profile.outfit, score.score, score.user_id
        from public.game_scores score
        join public.game_profiles profile on profile.user_id = score.user_id and profile.on_board
        where score.game = p_game and score.week = v_week
      ) place
      where place.rank <= 10 or place.user_id = v_user
    )
  );
end;
$$;

-- p_id is made on the device, so asking twice starts one round.
create function public.start_game(p_id uuid, p_game public.game)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
begin
  if v_user is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  delete from public.game_plays
  where user_id = v_user and started_at < now() - interval '1 day';
  if (select count(*) from public.game_plays where user_id = v_user) >= 500 then
    raise exception 'Too many rounds today' using errcode = 'P0001';
  end if;
  insert into public.game_plays (id, user_id, game) values (p_id, v_user, p_game)
  on conflict (id) do nothing;
end;
$$;

-- Keeps a score when it is the best of the week. The device counts the points, so this can't prove a
-- score is real. It refuses one that is impossible, or from a round that was too short.
create function public.finish_game(p_id uuid, p_score integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_play public.game_plays;
begin
  if v_user is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  select * into v_play from public.game_plays where id = p_id and user_id = v_user for update;
  if v_play.id is null then
    raise exception 'Round not found' using errcode = 'P0002';
  end if;
  if v_play.finished_at is not null then
    return;
  end if;
  if p_score is null or p_score < 0 or p_score > 2000 or p_score % 10 <> 0
    or now() - v_play.started_at < interval '29 seconds' then
    raise exception 'This score cannot be right' using errcode = '22023';
  end if;
  update public.game_plays set finished_at = now() where id = p_id;
  if p_score = 0 then
    return;
  end if;
  insert into public.game_scores as best (user_id, game, week, score)
  values (v_user, v_play.game, public.game_week(), p_score)
  on conflict (user_id, game, week) do update
    set score = excluded.score, reached_at = now()
    where best.score < excluded.score;
end;
$$;

-- Opens the next daily gift, or one that was earned by cooking and rescuing food. Playing isn't needed.
create function public.open_game_gift(p_gift text, p_zone text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_zone text := public.known_time_zone(p_zone);
  v_today date := (now() at time zone v_zone)::date;
  v_last date;
  v_gift public.game_gifts;
begin
  if v_user is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  -- The lock makes two quick presses take turns.
  select last_gift_on into v_last from public.game_profiles where user_id = v_user for update;
  if not found then
    raise exception 'Gift not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.game_items where user_id = v_user and gift_id = p_gift) then
    return;
  end if;
  select * into v_gift from public.game_gifts where id = p_gift and starts_on <= v_today;
  if v_gift.id is null then
    raise exception 'Gift not found' using errcode = 'P0002';
  end if;

  if v_gift.deeds is not null then
    if public.count_game_deeds(v_user, v_gift.starts_on, v_zone) < v_gift.deeds then
      raise exception 'This gift is not ready yet' using errcode = 'P0001';
    end if;
  else
    if v_last >= v_today then
      raise exception 'The next gift is for tomorrow' using errcode = 'P0001';
    end if;
    update public.game_profiles set last_gift_on = v_today where user_id = v_user;
  end if;
  insert into public.game_items (user_id, gift_id) values (v_user, p_gift);
end;
$$;

-- NULL puts on the outfit of the season. `chef` is the everyday hat, which everyone has.
create function public.wear_game_outfit(p_outfit text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
begin
  if v_user is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  if p_outfit is not null and p_outfit <> 'chef' and not exists (
    select 1 from public.game_items item
    join public.game_gifts gift on gift.id = item.gift_id
    where item.user_id = v_user and gift.id = p_outfit and gift.kind = 'outfit'
  ) then
    raise exception 'Outfit not found' using errcode = 'P0002';
  end if;
  update public.game_profiles set outfit = p_outfit where user_id = v_user;
end;
$$;

create function public.show_on_game_board(p_shown boolean)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.game_profiles set on_board = p_shown where user_id = (select auth.uid());
$$;

create function public.change_game_nickname()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is null then
    raise exception 'Sign in to continue' using errcode = '42501';
  end if;
  perform public.set_game_nickname((select auth.uid()));
end;
$$;

revoke execute on function
  public.game_week(), public.new_game_nickname(), public.set_game_nickname(uuid),
  public.count_game_deeds(uuid, date, text), public.known_time_zone(text)
from public, anon, authenticated;
revoke execute on function
  public.get_game_home(public.game, text), public.start_game(uuid, public.game),
  public.finish_game(uuid, integer), public.open_game_gift(text, text),
  public.wear_game_outfit(text), public.show_on_game_board(boolean), public.change_game_nickname()
from public, anon;
grant execute on function
  public.get_game_home(public.game, text), public.start_game(uuid, public.game),
  public.finish_game(uuid, integer), public.open_game_gift(text, text),
  public.wear_game_outfit(text), public.show_on_game_board(boolean), public.change_game_nickname()
to authenticated;
