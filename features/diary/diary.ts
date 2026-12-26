import { z } from 'zod';

import { recipeNutrition } from '@/features/nutrition/recipe';
import type { LogEntry, MealTime, NewLogEntry } from '@/services/food-log';
import type { Preferences } from '@/services/account';
import type { MyFood } from '@/services/my-foods';
import type { ProductNutrition } from '@/services/open-food-facts';
import type { Recipe, RecipeMeal } from '@/services/recipes';
import { addDays, type DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

export const mealTimes: readonly { value: MealTime; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snacks' },
];
export const isMealTime = (value: string | undefined): value is MealTime =>
  mealTimes.some((meal) => meal.value === value);

/** The meal someone is most likely to write down at this hour. */
export function mealAt(hour: number): MealTime {
  if (hour >= 4 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 15) return 'lunch';
  if (hour >= 17 && hour < 22) return 'dinner';
  return 'snack';
}

export const mealForRecipe = (meals: readonly RecipeMeal[], hour: number): MealTime => {
  const now = mealAt(hour);
  const only = meals.length === 1 ? meals[0] : undefined;
  return only === 'dessert' ? 'snack' : only && !meals.includes(now as RecipeMeal) ? only : now;
};

/** What was eaten, as far as it is known. */
export type Eaten = Pick<NewLogEntry, 'calories' | 'protein' | 'carbs' | 'fat' | 'is_partial'>;

export const nothingKnown: Eaten = {
  calories: null,
  protein: null,
  carbs: null,
  fat: null,
  is_partial: false,
};

/** The usual factors: 4 for a gram of protein or carbohydrates, 9 for a gram of fat. */
export const caloriesFrom = (protein: number, carbs: number, fat: number) =>
  protein * 4 + carbs * 4 + fat * 9;

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

function fromMacros(protein: number, carbs: number, fat: number, partial: boolean): Eaten {
  return {
    calories: Math.round(caloriesFrom(protein, carbs, fat)),
    protein: oneDecimal(protein),
    carbs: oneDecimal(carbs),
    fat: oneDecimal(fat),
    is_partial: partial,
  };
}

/** Servings of a recipe. Nothing known when too few of its ingredients could be counted. */
export function eatenOfRecipe(
  recipe: Pick<Recipe, 'servings' | 'ingredients'>,
  servings: number,
): Eaten {
  const { perServing } = recipeNutrition(recipe);
  if (!perServing) return nothingKnown;
  const { protein, carbs, fat } = perServing;
  return fromMacros(
    protein.amount * servings,
    carbs.amount * servings,
    fat.amount * servings,
    protein.atLeast || carbs.atLeast || fat.atLeast,
  );
}

/** What a label says for 100 g, for the amount that was eaten. Its own calories win over a sum. */
export function eatenOfProduct({ per100 }: ProductNutrition, grams: number): Eaten {
  const part = (value: number | null) =>
    value === null ? null : oneDecimal((value * grams) / 100);
  const calories = part(per100.calories);
  return {
    calories: calories === null ? null : Math.round(calories),
    protein: part(per100.protein),
    carbs: part(per100.carbs),
    fat: part(per100.fat),
    is_partial: false,
  };
}

/** "Half a serving", "1 serving", "1.5 servings". */
export const describeServings = (servings: number) =>
  servings === 0.5 ? 'Half a serving' : pluralize(servings, 'serving');

/** The same food, more or less of it. */
export function scaleEaten(eaten: Eaten, factor: number): Eaten {
  const part = (value: number | null) => (value === null ? null : oneDecimal(value * factor));
  return {
    calories: eaten.calories === null ? null : Math.round(eaten.calories * factor),
    protein: part(eaten.protein),
    carbs: part(eaten.carbs),
    fat: part(eaten.fat),
    is_partial: eaten.is_partial,
  };
}

export const eatenOfMine = ({ calories, protein, carbs, fat }: MyFood, servings: number): Eaten =>
  scaleEaten({ calories, protein, carbs, fat, is_partial: false }, servings);

/**
 * What someone is likely to have again: what they had often lately, and at this meal, first. The same food
 * in the same amount counts as one, with the numbers of the last time.
 */
export function oftenEaten(lately: readonly LogEntry[], meal: MealTime, limit = 6): LogEntry[] {
  const found = new Map<string, { entry: LogEntry; score: number }>();
  for (const entry of lately) {
    const key = `${entry.title.toLowerCase()}|${entry.portion ?? ''}`;
    const known = found.get(key) ?? { entry, score: 0 };
    known.score += entry.meal === meal ? 3 : 1;
    found.set(key, known);
  }
  // Sorting keeps the order of equals, and the list starts with the newest.
  return [...found.values()]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => entry);
}

export type DayTotal = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  /** Some of what was eaten isn't in the numbers, so the day had more. */
  atLeast: boolean;
  entries: number;
};

export function totalOf(entries: readonly LogEntry[]): DayTotal {
  const sum = (key: 'calories' | 'protein' | 'carbs' | 'fat') =>
    entries.reduce((total, entry) => total + (entry[key] ?? 0), 0);
  return {
    calories: Math.round(sum('calories')),
    protein: Math.round(sum('protein')),
    carbs: Math.round(sum('carbs')),
    fat: Math.round(sum('fat')),
    atLeast: entries.some((entry) => entry.calories === null || entry.is_partial),
    entries: entries.length,
  };
}

/** The seven days that end with this one. */
export const weekUpTo = (day: DateKey): DateKey[] =>
  Array.from({ length: 7 }, (_, index) => addDays(day, index - 6));

export const formatCalories = (calories: number) => Math.round(calories).toLocaleString('en-US');

/** "About 420 calories", "At least 420 calories", "Calories not known". */
export function describeCalories({ calories, is_partial: partial }: Eaten): string {
  if (calories === null) return 'Calories not known';
  return `${partial ? 'At least' : 'About'} ${formatCalories(calories)} calories`;
}

/** Against the number someone chose. Says what is, never whether that is good or bad. */
export function describeAgainst(total: DayTotal, daily: number): string {
  const left = daily - total.calories;
  if (left > 0) return `${formatCalories(left)} to go to your ${formatCalories(daily)}`;
  if (left === 0) return `Right at your ${formatCalories(daily)}`;
  return `${formatCalories(-left)} past your ${formatCalories(daily)}`;
}

const number = (label: string, max: number) =>
  z
    .string()
    .trim()
    .regex(/^(\d{1,5}([.,]\d{1,2})?)?$/, `Enter ${label} as a number, or leave it blank.`)
    .refine((value) => toNumber(value) === null || toNumber(value)! <= max, 'That is too much.');

export const toNumber = (value: string): number | null =>
  value.trim() === '' ? null : Number(value.replace(',', '.'));

export const ownEntrySchema = z.object({
  title: z.string().trim().min(1, 'Say what it was.').max(200),
  serving: z.string().trim().max(60, 'Use fewer words.'),
  calories: number('calories', 20_000),
  protein: number('protein', 5000),
  carbs: number('carbohydrates', 5000),
  fat: number('fat', 5000),
});
export type OwnEntry = z.infer<typeof ownEntrySchema>;

export const eatenOfOwn = (values: Omit<OwnEntry, 'title' | 'serving'>): Eaten => {
  const [protein, carbs, fat] = [values.protein, values.carbs, values.fat].map(toNumber);
  const typed = toNumber(values.calories);
  const all = protein != null && carbs != null && fat != null;
  return {
    calories: typed ?? (all ? Math.round(caloriesFrom(protein, carbs, fat)) : null),
    protein: protein ?? null,
    carbs: carbs ?? null,
    fat: fat ?? null,
    is_partial: false,
  };
};

/** What someone can choose a number for. The limits are those of the database. */
export const targets = [
  { key: 'daily_calories', label: 'Calories a day', min: 1000, max: 9000 },
  { key: 'daily_protein', label: 'Protein, g', min: 10, max: 500 },
  { key: 'daily_carbs', label: 'Carbs, g', min: 10, max: 1500 },
  { key: 'daily_fat', label: 'Fat, g', min: 10, max: 500 },
] as const;
type TargetKey = (typeof targets)[number]['key'];
export type Targets = Pick<Preferences, TargetKey>;

const target = ({ min, max }: { min: number; max: number }) =>
  z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' || (/^\d+$/.test(value) && Number(value) >= min && Number(value) <= max),
      `Enter a number from ${formatCalories(min)} to ${formatCalories(max)}, or leave it blank.`,
    );
export const targetsSchema = z.object({
  daily_calories: target(targets[0]),
  daily_protein: target(targets[1]),
  daily_carbs: target(targets[2]),
  daily_fat: target(targets[3]),
});

export const readTargets = (values: z.infer<typeof targetsSchema>): Targets => ({
  daily_calories: toNumber(values.daily_calories),
  daily_protein: toNumber(values.daily_protein),
  daily_carbs: toNumber(values.daily_carbs),
  daily_fat: toNumber(values.daily_fat),
});

/** Days with nothing written down say nothing about eating, so they stay out of the average. */
export function averageDay(
  entries: readonly LogEntry[],
): { days: number; calories: number } | null {
  const days = new Set(entries.map(({ eaten_on }) => eaten_on)).size;
  return days === 0 ? null : { days, calories: Math.round(totalOf(entries).calories / days) };
}

/** "6 days in a row". A single day is no row yet. It counts writing down, never how much was eaten. */
export const describeStreak = (days: number): string | null =>
  days < 2 ? null : `${days} days in a row written down`;

/** Another amount of something written down before, in the words it had. */
export const describeTimes = (portion: string | null, times: number): string | null =>
  portion === null || times === 1
    ? portion
    : `${times === 0.5 ? 'Half of' : times === 1.5 ? '1½ ×' : `${times} ×`} ${portion}`.slice(
        0,
        60,
      );
