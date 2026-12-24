-- One row per request to the AI provider, for limits and cost tracking. It records that a request
-- happened, never what was in it.

create type public.ai_feature as enum ('ingredients_from_text', 'ingredients_from_photo');

create type public.ai_request_status as enum (
  'started',
  'succeeded',
  -- The provider declined to answer.
  'refused',
  -- An answer came back, but not one that can be used.
  'unusable',
  -- No answer: the provider was unreachable, overloaded or rejected the request.
  'failed'
);

create table public.ai_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  feature public.ai_feature not null,
  status public.ai_request_status not null default 'started',
  model text not null,
  input_tokens integer check (input_tokens >= 0),
  output_tokens integer check (output_tokens >= 0),
  created_at timestamptz not null default now(),
  finished_at timestamptz,
  constraint ai_requests_finished_has_time check ((status = 'started') = (finished_at is null))
);

create index ai_requests_user_idx on public.ai_requests (user_id, created_at desc);
create index ai_requests_created_idx on public.ai_requests (created_at desc);

-- Only Edge Functions use this table, so people have no access and there are no policies.
alter table public.ai_requests enable row level security;
revoke all on public.ai_requests from anon, authenticated;
grant all on public.ai_requests to service_role;

-- Checks every limit and records the request in one step, so requests sent together cannot slip
-- past a limit. Daily limits cover the last 24 hours and leave out requests that got no answer.
create function public.start_ai_request(
  p_user_id uuid,
  p_feature public.ai_feature,
  p_model text,
  p_user_daily_limit integer,
  p_total_daily_limit integer,
  p_user_minute_limit integer,
  out request_id uuid,
  out blocked_by text
)
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('public.ai_requests'));

  if (select count(*) from public.ai_requests
      where user_id = p_user_id and created_at > now() - interval '1 minute') >= p_user_minute_limit then
    blocked_by := 'user_minute';
  elsif (select count(*) from public.ai_requests
      where user_id = p_user_id and status <> 'failed'
        and created_at > now() - interval '1 day') >= p_user_daily_limit then
    blocked_by := 'user_day';
  elsif (select count(*) from public.ai_requests
      where status <> 'failed' and created_at > now() - interval '1 day') >= p_total_daily_limit then
    blocked_by := 'total_day';
  else
    insert into public.ai_requests (user_id, feature, model)
    values (p_user_id, p_feature, p_model)
    returning id into request_id;
  end if;
end;
$$;

revoke execute on function
  public.start_ai_request(uuid, public.ai_feature, text, integer, integer, integer)
from public, anon, authenticated;
grant execute on function
  public.start_ai_request(uuid, public.ai_feature, text, integer, integer, integer)
to service_role;
