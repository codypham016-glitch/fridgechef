import { emptyIngredient, toIngredientFields } from '@/features/inventory/ingredient-form';
import { classifyFood } from '@/features/shopping/foods';
import type { IngredientFields } from '@/services/inventory';

import { findGrocery, foodKey, foodKeyOf, lowerFirst, splitBrand, type Found } from './catalog';

/** Something picked from the grocery list and not saved yet. */
export type Pick = {
  /** Also names the request, so trying again never adds it twice. */
  id: string;
  key: string;
  name: string;
  brand: string | null;
};

/** Picks it, or puts it back. */
export function toggle(
  picks: readonly Pick[],
  { grocery, brand }: Found,
  newId: () => string,
): Pick[] {
  return picks.some(({ key }) => key === grocery.key)
    ? picks.filter(({ key }) => key !== grocery.key)
    : [...picks, { id: newId(), key: grocery.key, name: grocery.name, brand }];
}

/** Something in someone's own words, with its brand apart or in front. Picked twice, it is there once. */
export function pickOwn(
  picks: readonly Pick[],
  words: { name: string; brand: string | null },
  newId: () => string,
): Pick[] {
  const { name, brand } = words.brand ? words : splitBrand(words.name.trim());
  const key = foodKey(name);
  return picks.some((pick) => pick.key === key)
    ? picks.map((pick) => (pick.key === key && brand ? { ...pick, brand } : pick))
    : [...picks, { id: newId(), key, name: name.trim(), brand }];
}

/** What was picked that the list doesn't have. */
export const ownPicks = (picks: readonly Pick[]): Pick[] =>
  picks.filter(({ key }) => !findGrocery(key));

export const setBrand = (picks: readonly Pick[], key: string, brand: string | null): Pick[] =>
  picks.map((pick) => (pick.key === key ? { ...pick, brand } : pick));

/** "Whole milk by Hood and bananas", for the line under the title. */
export function describePicks(picks: readonly Pick[]): string {
  const names = picks.map(({ name, brand }, index) => {
    const words = index === 0 ? name : lowerFirst(name);
    return brand?.trim() ? `${words} by ${brand.trim()}` : words;
  });
  return names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/** Ready for the kitchen, where most people keep it. The amount and date can come later. */
export function toKitchenFields({ name, brand }: Pick): IngredientFields {
  const kind = findGrocery(name) ?? classifyFood(name);
  return toIngredientFields({
    ...emptyIngredient,
    name,
    brand: brand?.trim() ?? '',
    category: kind?.category ?? emptyIngredient.category,
    location: kind?.place ?? emptyIngredient.location,
  });
}

/** Which foods are in a list of names, whoever makes them. */
export const keysIn = (names: readonly string[]): ReadonlySet<string> =>
  new Set(names.map(foodKeyOf));
