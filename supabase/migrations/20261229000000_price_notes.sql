-- What someone paid for a thing, where and when. The app compares these to say which store was
-- cheapest. Every price is one that a person saw and wrote down: never a guess, and never copied from
-- a store's website. Only that person sees it.
create table public.price_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_name text not null check (char_length(btrim(item_name)) between 1 and 120),
  store text not null check (char_length(btrim(store)) between 1 and 60),
  price numeric(8, 2) not null check (price > 0),
  -- The size of the package, such as 12 or 1 gal. NULL when it wasn't written down.
  quantity numeric(10, 3) check (quantity > 0),
  unit text check (char_length(btrim(unit)) between 1 and 24),
  noted_on date not null,
  created_at timestamptz not null default now(),
  constraint price_notes_unit_needs_quantity check (unit is null or quantity is not null)
);

create index price_notes_user_idx on public.price_notes (user_id, noted_on desc, created_at desc);

alter table public.price_notes enable row level security;
revoke all on public.price_notes from anon, authenticated;
grant select, insert, update, delete on public.price_notes to authenticated;
grant all on public.price_notes to service_role;

create policy "Users manage their own price notes" on public.price_notes
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
