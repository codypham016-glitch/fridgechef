import { classifyFood, foodKey } from '@/features/shopping/foods';
import type { IngredientFields } from '@/services/inventory';

import { emptyIngredient, toIngredientFields } from './ingredient-form';

/** What most kitchens have, to choose from with a tap. Each has a drawing. */
export const starters = [
  'Eggs',
  'Milk',
  'Lemons',
  'Cheddar',
  'Tomatoes',
  'Spinach',
  'Carrots',
  'Potatoes',
  'Chicken',
  'Pasta',
  'Onions',
  'Mushrooms',
] as const;
export type Starter = (typeof starters)[number];

export const categoryOf = (name: string) =>
  classifyFood(name)?.category ?? emptyIngredient.category;

/** Ready to save, where most people keep it. The amount and date can come later. */
export function starterFields(name: string): IngredientFields {
  return toIngredientFields({
    ...emptyIngredient,
    name,
    category: categoryOf(name),
    location: classifyFood(name)?.place ?? emptyIngredient.location,
  });
}

/** Everyday groceries that are neither at home nor on the list yet. */
export function staplesToBuy(here: readonly string[], limit: number): string[] {
  const known = new Set(here.map(foodKey));
  return [
    ...starters,
    'Butter',
    'Yogurt',
    'Bananas',
    'Garlic',
    'Rice',
    'Apples',
    'Broccoli',
    'Cucumber',
  ]
    .filter((name) => !known.has(foodKey(name)))
    .slice(0, limit);
}

/** Which of the starters are here. */
export function startersIn(foods: readonly { name: string }[]): Starter[] {
  const here = foods.map(({ name }) => foodKey(name));
  return starters.filter((starter) => here.includes(foodKey(starter)));
}
