import { z } from 'zod';

import { nutritionFoods } from '@/constants/nutrition-foods';
import { findFood, gramsOf } from '@/features/nutrition/foods';
import { recipeNutrition } from '@/features/nutrition/recipe';
import { formatAmount } from '@/features/recipes/units';
import type { LogEntry, MealTime, NewLogEntry } from '@/services/food-log';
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

const inWords = (names: string) => names.split(', ')[0]!.replace(/^\p{L}/u, (c) => c.toUpperCase());
const foodNames = nutritionFoods.map(([, names]) => ({
  name: inWords(names),
  find: names.toLowerCase(),
}));

/** Foods with known values whose name has these words, best match first. */
export function searchFoods(text: string, limit = 8): string[] {
  const words = text.toLowerCase().trim();
  if (words.length < 2) return [];
  const singular = words.replace(/(?<=\p{L}{3})s$/u, '');
  return foodNames
    .filter(({ find }) => find.includes(singular))
    .sort(
      (a, b) =>
        Number(b.find.startsWith(singular)) - Number(a.find.startsWith(singular)) ||
        a.name.length - b.name.length,
    )
    .slice(0, limit)
    .map(({ name }) => name);
}

const unitLabels = { '': 'pieces', g: 'grams', oz: 'ounces', cup: 'cups', tbsp: 'tablespoons' };
export type FoodUnit = keyof typeof unitLabels;

/** The amounts that somebody measured for this food. "Pieces" only for food that comes in them. */
export function unitsFor(name: string): { value: FoodUnit; label: string }[] {
  const food = findFood(name);
  if (!food) return [];
  return (Object.keys(unitLabels) as FoodUnit[])
    .filter((unit) => gramsOf(1, unit || null, food) !== null)
    .map((value) => ({ value, label: unitLabels[value] }));
}

export function eatenOfFood(name: string, quantity: number, unit: FoodUnit): Eaten {
  const food = findFood(name);
  const grams = food && gramsOf(quantity, unit || null, food);
  if (!food || grams === null) return nothingKnown;
  const { protein, carbs, fat } = food.per100;
  const part = grams / 100;
  return fromMacros(
    (protein ?? 0) * part,
    (carbs ?? 0) * part,
    (fat ?? 0) * part,
    protein === null || carbs === null || fat === null,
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

export const describePortion = (quantity: number, unit: FoodUnit) =>
  unit === '' ? formatAmount(quantity, null)! : formatAmount(quantity, unit)!;
export const describeServings = (servings: number) => pluralize(servings, 'serving');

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
  calories: number('calories', 20_000),
  protein: number('protein', 5000),
  carbs: number('carbohydrates', 5000),
  fat: number('fat', 5000),
});
export type OwnEntry = z.infer<typeof ownEntrySchema>;

export const eatenOfOwn = (values: OwnEntry): Eaten => {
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

export const MIN_DAILY = 1000;
export const MAX_DAILY = 9000;
export const dailySchema = z.object({
  daily: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        (/^\d+$/.test(value) && Number(value) >= MIN_DAILY && Number(value) <= MAX_DAILY),
      `Enter a number from ${formatCalories(MIN_DAILY)} to ${formatCalories(MAX_DAILY)}, or leave it blank.`,
    ),
});
