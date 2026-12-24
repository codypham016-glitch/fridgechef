-- Remembers which product an ingredient was, so scanning it again fills in what the user
-- entered or corrected last time.

alter table public.ingredients
  add column brand text check (char_length(btrim(brand)) between 1 and 120),
  -- EAN-8, or EAN-13 with shorter UPC codes expanded to it by the app.
  add column barcode text check (barcode ~ '^([0-9]{8}|[0-9]{13})$');

create index ingredients_barcode_idx
  on public.ingredients (user_id, barcode, created_at desc) where barcode is not null;
