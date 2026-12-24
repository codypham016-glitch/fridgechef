import { nutritionFoods, type FoodRow } from '@/constants/nutrition-foods';
import { matchKey } from '@/features/recipes/match';
import { toBase } from '@/features/recipes/units';
import { foodKey } from '@/features/shopping/foods';

export const nutrients = ['protein', 'carbs', 'fat', 'saturatedFat', 'fiber', 'sodium'] as const;
export type Nutrient = (typeof nutrients)[number];
/** Grams, and milligrams for sodium. Null where the USDA has no value. */
export type Amounts = Record<Nutrient, number | null>;

export type NutritionFood = {
  per100: Amounts;
  perMl: number | null;
  weights: Readonly<Record<string, number>>;
};

const toFood = ([, , per100, perMl, weights]: FoodRow): NutritionFood => ({
  per100: Object.fromEntries(
    nutrients.map((name, index) => [name, per100[index] ?? null]),
  ) as Amounts,
  perMl,
  weights,
});

const byName = new Map(
  nutritionFoods.flatMap((row) => {
    const food = toFood(row);
    return row[1].split(', ').map((name) => [foodKey(name), food] as const);
  }),
);

/** The table holds raw food. These words change what 100 g contains, so only an exact name will do. */
const CHANGED =
  /\b(cooked|leftover|boiled|roasted|fried|smoked|dried|dry|canned|tinned|pickled|frozen|light|lite|reduced|low|free|fat|sweetened|flavou?red|vanilla|salted|unsalted)\b/i;
const CANS = ['can', 'tin'];

/** The food a name stands for, or null. Never a similar one: a wrong number is worse than none. */
export function findFood(name: string, unit: string | null = null): NutritionFood | null {
  const full = name.replace(/\bfree[- ]range\b/gi, '');
  const plain = foodKey(full.replace(/\([^)]*\)|,.*$/g, ' '));
  if (unit && CANS.includes(foodKey(unit)))
    return byName.get(`canned ${plain}`) ?? byName.get(plain) ?? null;
  const exact = byName.get(foodKey(full)) ?? (CHANGED.test(full) ? undefined : byName.get(plain));
  if (exact) return exact;
  return CHANGED.test(full) ? null : (byName.get(matchKey(full)) ?? null);
}

/** What an amount weighs, or null when nobody measured it: "2 handfuls", "1 package". */
export function gramsOf(quantity: number, unit: string | null, food: NutritionFood): number | null {
  const { kind, amount } = toBase(quantity, unit);
  if (kind === 'weight') return amount;
  if (kind === 'volume') return food.perMl === null ? null : amount * food.perMl;
  const each = food.weights[foodKey(kind.slice('count:'.length))];
  return each === undefined ? null : amount * each;
}
