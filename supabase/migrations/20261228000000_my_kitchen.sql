-- What makes one kitchen different from another, in people's own words. All of it is optional, and
-- empty means "not told", never "has nothing".
alter table public.user_preferences
  -- Appliances. Recipes that need another one say so.
  add column kitchen_equipment text[] not null default '{}' check (cardinality(kitchen_equipment) <= 20),
  -- Food that never runs out, so nobody has to keep count of it.
  add column always_home text[] not null default '{}' check (cardinality(always_home) <= 60),
  -- Their own names for places: a garage freezer, a spice rack.
  add column refrigerator_spots text[] not null default '{}' check (cardinality(refrigerator_spots) <= 12),
  add column freezer_spots text[] not null default '{}' check (cardinality(freezer_spots) <= 12),
  add column pantry_spots text[] not null default '{}' check (cardinality(pantry_spots) <= 12),
  -- Goes along with every request to the AI, so it stays short.
  add column kitchen_notes text not null default '' check (char_length(kitchen_notes) <= 600);

-- Which of those places a food is in. Kept as words, so removing a place never touches the food.
alter table public.ingredients
  add column spot text check (char_length(btrim(spot)) between 1 and 40);
