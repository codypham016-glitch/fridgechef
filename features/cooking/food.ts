import { matchKey, matchKeys, STAPLES, type MatchedIngredient } from '@/features/recipes/match';
import { fromBase, roundAmount, toBase } from '@/features/recipes/units';
import { foodKey } from '@/features/shopping/foods';
import type { StockItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';

/** Too common to tell which ingredient a step means. */
const VAGUE = new Set([
  'sauce',
  'powder',
  'paste',
  'juice',
  'seed',
  'leaf',
  'stock',
  'cream',
  'vinegar',
  'flour',
  'red',
  'green',
  'white',
  'black',
  'hot',
  'dry',
  'dried',
  'whole',
]);

export type StepIngredient = MatchedIngredient & {
  /** Other steps name it too, so the amount is for the whole recipe. */
  shared: boolean;
};

/** Ingredients that each step names, by their full name or by a word no other ingredient has. */
export function ingredientsByStep(
  steps: readonly { text: string }[],
  ingredients: readonly MatchedIngredient[],
): StepIngredient[][] {
  const keys = ingredients.map((item) => matchKey(item.ingredient_name).split(' '));
  const texts = steps.map((step) => ` ${foodKey(step.text.replace(/[^\p{L}\s]/gu, ' '))} `);
  const named = texts.map((text) =>
    ingredients.filter((_, index) => {
      const words = keys[index]!;
      if (text.includes(` ${words.join(' ')} `)) return true;
      return words.some(
        (word) =>
          !VAGUE.has(word) &&
          text.includes(` ${word} `) &&
          keys.every((other, at) => at === index || !other.includes(word)),
      );
    }),
  );
  return named.map((items) =>
    items.map((item) => ({
      ...item,
      shared: named.filter((other) => other.includes(item)).length > 1,
    })),
  );
}

export type UsedFood = {
  id: string;
  name: string;
  quantity: number | null;
  unit: string | null;
  /** What should be left: an amount, null for nothing, or undefined when nobody can say. */
  left: number | null | undefined;
};

/**
 * What the kitchen should have after cooking, for the person to check. Uses the food closest to its
 * date first. Optional ingredients and amounts that can't be compared are left for them to say.
 */
export function usedFood(
  ingredients: readonly MatchedIngredient[],
  stock: readonly StockItem[],
  today: DateKey,
): UsedFood[] {
  const used = new Map<string, UsedFood>();
  for (const item of ingredients) {
    const key = matchKey(item.ingredient_name);
    if (STAPLES.has(key)) continue;
    const lots = stock
      .filter(
        (food) =>
          food.consumed_at === null &&
          !used.has(food.id) &&
          matchKeys(food.name).includes(key) &&
          (!food.expiration_date || food.expiration_date >= today),
      )
      .sort((a, b) => (a.expiration_date ?? '9').localeCompare(b.expiration_date ?? '9'));
    const want = item.needed === null ? null : toBase(item.needed, item.unit);
    let rest = want?.amount ?? 0;
    for (const { id, name, quantity, unit } of lots) {
      const have = quantity === null ? null : toBase(quantity, unit);
      const known = want && item.is_essential && have?.kind === want.kind;
      if (known && rest <= 0) break;
      if (!known) {
        used.set(id, { id, name, quantity, unit, left: undefined });
        continue;
      }
      const taken = Math.min(have.amount, rest);
      rest -= taken;
      const left = have.amount - taken;
      used.set(id, {
        id,
        name,
        quantity,
        unit,
        left: left <= have.amount * 0.02 ? null : roundAmount(fromBase(left, unit), unit),
      });
    }
  }
  return [...used.values()];
}
