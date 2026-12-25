import { z } from 'zod';

import {
  alwaysKeys,
  matchKey,
  matchKeys,
  matchRecipe,
  STAPLES,
  type MatchedIngredient,
} from '@/features/recipes/match';
import { fromBase, toBase } from '@/features/recipes/units';
import { classifyFood } from '@/features/shopping/foods';
import type { MealType, PlannedMeal } from '@/services/planner';
import type { StockItem } from '@/services/shopping';
import { addDays, formatDate, type DateKey } from '@/utils/dates';

export const WEEK_DAYS = 7;

export const mealTypes: readonly { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
];
export const mealLabel = (meal: MealType) =>
  mealTypes.find((option) => option.value === meal)!.label;

/** Seven days from `start`. The planner starts today, so no day is wasted on the past. */
export const weekFrom = (start: DateKey): DateKey[] =>
  Array.from({ length: WEEK_DAYS }, (_, index) => addDays(start, index));

/** "Today", "Tomorrow", "Sat, Dec 26". */
export function dayLabel(date: DateKey, today: DateKey): string {
  if (date === today) return 'Today';
  if (date === addDays(today, 1)) return 'Tomorrow';
  return formatDate(date, { weekday: 'short', month: 'short', day: 'numeric' });
}

/** "Dec 24 to 30", "Dec 28 to Jan 3". */
export function rangeLabel(start: DateKey): string {
  const end = addDays(start, WEEK_DAYS - 1);
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  return `${formatDate(start, { month: 'short', day: 'numeric' })} to ${formatDate(end, {
    ...(!sameMonth && { month: 'short' }),
    day: 'numeric',
  })}`;
}

const mealOrder: Record<MealType, number> = { breakfast: 0, lunch: 1, dinner: 2 };
const inOrder = (a: PlannedMeal, b: PlannedMeal) =>
  a.scheduled_date.localeCompare(b.scheduled_date) ||
  mealOrder[a.meal_type] - mealOrder[b.meal_type];

export type MealMatch = {
  /** Essential ingredients that are not staples, and how many the kitchen covers. */
  total: number;
  have: number;
  /** Uses food with a date in the coming days, before that date. */
  usesSoon: boolean;
};

export type WeekMatch = {
  meals: ReadonlyMap<string, MealMatch>;
  /** What the kitchen can't cover, added up over the week. */
  missing: MatchedIngredient[];
  /** Different ingredients the week needs, and how many of them are covered. */
  total: number;
  have: number;
  /** Fresh food that more than one dish uses. */
  shared: { name: string; meals: number }[];
};

type Lot = { keys: readonly string[]; expires: DateKey | null; kind: string | null; left: number };

/**
 * Shares the kitchen out over the coming meals, in the order they are cooked. Food used on Monday is
 * gone on Tuesday, and food whose date passes before a meal doesn't count for it. Meals that are
 * cooked or before `today` are over and take nothing.
 */
export function matchWeek(
  planned: readonly PlannedMeal[],
  stock: readonly StockItem[],
  today: DateKey,
  alwaysHome: readonly string[] = [],
): WeekMatch {
  const always = alwaysKeys(alwaysHome);
  const lots: Lot[] = stock
    .filter((item) => item.consumed_at === null)
    .map((item) => {
      const base = item.quantity === null ? null : toBase(item.quantity, item.unit);
      return {
        keys: matchKeys(item.name),
        expires: item.expiration_date,
        kind: base?.kind ?? null,
        left: base?.amount ?? 0,
      };
    })
    .sort((a, b) => (a.expires ?? '9').localeCompare(b.expires ?? '9'));

  const meals = new Map<string, MealMatch>();
  const missing = new Map<string, MatchedIngredient>();
  const needed = new Set<string>();
  const uses = new Map<string, { name: string; dishes: Set<string> }>();

  for (const meal of planned
    .filter((item) => item.scheduled_date >= today && !item.cooked_at)
    .sort(inOrder)) {
    const { recipe, scheduled_date: date } = meal;
    // Gives each ingredient its scaled amount and says which food is close to its date.
    const match = matchRecipe(recipe, stock, today, meal.servings, alwaysHome);
    let have = 0;
    for (const item of match.ingredients) {
      const key = matchKey(item.ingredient_name);
      if (!item.is_essential || STAPLES.has(key) || item.status === 'staple') continue;
      needed.add(key);
      const use = uses.get(key) ?? { name: item.ingredient_name, dishes: new Set() };
      uses.set(key, { ...use, dishes: use.dishes.add(recipe.id) });

      const lacking = takeFrom(lots, key, item, date);
      if (lacking === 0 || (always.has(key) && item.status !== 'past')) have += 1;
      else missing.set(key, addUp(missing.get(key), item, lacking));
    }
    meals.set(meal.id, {
      total: match.total,
      have,
      usesSoon: match.ingredients.some(
        (item) => item.daysLeft !== null && addDays(today, item.daysLeft) >= date,
      ),
    });
  }

  return {
    meals,
    missing: [...missing.values()],
    total: needed.size,
    have: needed.size - missing.size,
    shared: [...uses.entries()]
      .filter(([, use]) => use.dishes.size > 1 && isFresh(use.name))
      .map(([, use]) => ({ name: use.name, meals: use.dishes.size }))
      .sort((a, b) => b.meals - a.meals || a.name.localeCompare(b.name)),
  };
}

/**
 * Uses up food for one ingredient and returns what is lacking, in the recipe's unit. Null means some
 * is lacking but nobody can say how much.
 */
function takeFrom(lots: Lot[], key: string, item: MatchedIngredient, date: DateKey): number | null {
  const usable = lots.filter(
    (lot) => lot.keys.includes(key) && (!lot.expires || lot.expires >= date),
  );
  if (usable.length === 0) return item.needed;
  if (item.needed === null)
    return usable.some((lot) => lot.kind === null || lot.left > 0) ? 0 : null;

  const want = toBase(item.needed, item.unit);
  let rest = want.amount;
  for (const lot of usable) {
    if (lot.kind !== want.kind) continue;
    const taken = Math.min(lot.left, rest);
    lot.left -= taken;
    rest -= taken;
  }
  // Food without an amount, or in a unit that can't be compared, gets the benefit of the doubt.
  if (rest <= want.amount * 0.02 || usable.some((lot) => lot.kind !== want.kind)) return 0;
  return fromBase(rest, item.unit);
}

/** Adds another dish's need to what is already missing. Amounts that don't add up are left open. */
function addUp(
  before: MatchedIngredient | undefined,
  item: MatchedIngredient,
  lacking: number | null,
): MatchedIngredient {
  const next = { ...item, atHome: null, needed: lacking, status: 'missing' as const };
  if (!before) return next;
  if (before.needed === null || lacking === null) return { ...before, needed: null, unit: null };
  const first = toBase(before.needed, before.unit);
  const second = toBase(lacking, item.unit);
  if (first.kind !== second.kind) return { ...before, needed: null, unit: null };
  return { ...before, needed: fromBase(first.amount + second.amount, before.unit) };
}

const KEEPS = new Set(['condiments', 'spices', 'grains', 'pasta', 'other', 'beverages', 'snacks']);

/** Worth pointing out when it is shared: half a bag of spinach spoils, half a bag of rice doesn't. */
function isFresh(name: string): boolean {
  const category = classifyFood(name)?.category;
  return category !== undefined && !KEEPS.has(category);
}

/** "Chicken breast in 3 meals", "Baby spinach and Carrots". Null when nothing is shared. */
export function describeShared(shared: WeekMatch['shared']): string | null {
  if (shared.length === 0) return null;
  const names = shared.slice(0, 3).map((food) => food.name);
  const last = names.pop()!;
  const list = names.length > 0 ? `${names.join(', ')} and ${last}` : last;
  return `${list} ${shared.length === 1 ? 'goes' : 'go'} into more than one meal`;
}

export type Slot = { date: DateKey; meal: MealType };

/** The meals of a week that have nothing planned yet and are still to come. */
export function emptySlots(
  planned: readonly PlannedMeal[],
  days: readonly DateKey[],
  meals: readonly MealType[],
): Slot[] {
  const taken = new Set(planned.map((item) => `${item.scheduled_date} ${item.meal_type}`));
  return days.flatMap((date) =>
    mealTypes
      .filter(({ value }) => meals.includes(value) && !taken.has(`${date} ${value}`))
      .map(({ value }) => ({ date, meal: value })),
  );
}

export const savedWeekSchema = z.object({
  name: z.string().trim().min(1, 'Enter a name.').max(120, 'Use 120 characters or fewer.'),
});
