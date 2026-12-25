import { findGrocery, foodKeyOf } from '@/features/groceries/catalog';
import { classifyFood, foodKey } from '@/features/shopping/foods';
import type { IngredientFields } from '@/services/inventory';

import { emptyIngredient, toIngredientFields } from './ingredient-form';

/** What most kitchens have, to choose from with a tap. Each has a drawing. */
export const starters = [
  'Eggs',
  'Milk',
  'Tomatoes',
  'Cheddar',
  'Spinach',
  'Carrots',
  'Apples',
  'Lemons',
  'Chicken',
  'Pasta',
  'Broccoli',
  'Potatoes',
  'Bread',
  'Yogurt',
  'Onions',
  'Bananas',
  'Butter',
  'Garlic',
  'Ground beef',
  'Rice',
  'Mushrooms',
  'Bell peppers',
  'Salmon',
  'Bacon',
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

/** What a food at home covers: "Horizon Organic whole milk" is whole milk, and milk. */
function namesFor(name: string): string[] {
  const key = foodKeyOf(name);
  const standsFor = findGrocery(key)?.standsFor;
  return standsFor ? [key, standsFor] : [key];
}

/** Everyday groceries that are neither at home nor on the list yet. */
export function staplesToBuy(here: readonly string[], limit: number): string[] {
  const known = new Set(here.flatMap(namesFor));
  return [
    ...starters,
    'Cucumber',
    'Orange juice',
    'Tortillas',
    'Coffee',
    'Cereal',
    'Strawberries',
    'Olive oil',
    'Avocados',
  ]
    .filter((name) => !known.has(foodKey(name)))
    .slice(0, limit);
}

/** Which of the starters are here. */
export function startersIn(foods: readonly { name: string }[]): Starter[] {
  const here = foods.flatMap(({ name }) => namesFor(name));
  return starters.filter((starter) => here.includes(foodKey(starter)));
}
