-- General food preferences, such as more fiber. Optional, and never a medical condition: FridgeChef
-- doesn't ask for those and can't advise on them.
create type public.food_goal as enum
  ('balanced', 'plant_forward', 'heart_conscious', 'more_fiber', 'active');

alter table public.user_preferences
  add column food_goals public.food_goal[] not null default '{}'
  check (cardinality(food_goals) <= 5);
