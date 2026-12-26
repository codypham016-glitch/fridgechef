import { averageFor, money, packagesFor } from '@/features/shopping/meal-cost';
import { pricesFor } from '@/features/shopping/prices';
import type { PriceNote } from '@/services/prices';

type Food = { name: string; quantity: number | null; unit: string | null };

export type Worth = {
  /** In dollars, for the foods that have a price. */
  total: number;
  counted: number;
  foods: number;
};

/**
 * Roughly what some food at home is worth: by the last price this person wrote down for it, or else the
 * US average. Food without an amount or a price is left out and counted as such.
 */
export function worthOf(foods: readonly Food[], notes: readonly PriceNote[]): Worth {
  const costs = foods.flatMap((food) => {
    for (const price of [pricesFor(food.name, notes)[0], averageFor(food.name)]) {
      const share = price ? packagesFor(food, price) : null;
      if (price && share !== null) return [price.price * share];
    }
    return [];
  });
  return {
    total: costs.reduce((sum, cost) => sum + cost, 0),
    counted: costs.length,
    foods: foods.length,
  };
}

/** "About $12.40 of food, going by prices for 4 of 6." Null when nothing has a price. */
export function describeWorth({ total, counted, foods }: Worth): string | null {
  if (counted === 0 || total < 0.5) return null;
  const all = counted === foods;
  return `${all ? 'About' : 'At least'} ${money(total)} of food${
    all ? '' : `, counting ${counted} of ${foods}`
  }. Estimated from your prices and US averages.`;
}
