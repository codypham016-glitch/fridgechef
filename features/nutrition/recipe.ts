import { STAPLES, matchKey } from '@/features/recipes/match';
import { classifyFood, foodKey } from '@/features/shopping/foods';
import type { Recipe } from '@/services/recipes';

import { findFood, gramsOf, nutrients, type Nutrient } from './foods';

export type Total = {
  amount: number;
  /** Something with this nutrient could not be counted, so the real value is higher. */
  atLeast: boolean;
};

export type RecipeNutrition = {
  /** For one serving. Null when too little is known to say anything useful. */
  perServing: Record<Nutrient, Total> | null;
  /** Ingredients that could not be counted, by name. */
  unknown: string[];
};

/** With more than this share of the ingredients unknown, a total would mislead. */
const MOST_UNKNOWN = 1 / 3;

/**
 * Adds up a recipe from its ingredients and the USDA's values for raw food. What can't be counted is
 * named, never guessed. Salt, pepper and water without an amount don't count as unknown: the app
 * says that added salt is left out.
 */
export function recipeNutrition(recipe: Pick<Recipe, 'servings' | 'ingredients'>): RecipeNutrition {
  const totals = Object.fromEntries(
    nutrients.map((name) => [name, { amount: 0, atLeast: false }]),
  ) as Record<Nutrient, Total>;
  const unknown: string[] = [];
  let expected = 0;

  for (const { ingredient_name: name, quantity, unit } of recipe.ingredients) {
    if (quantity === null && STAPLES.has(matchKey(name))) continue;
    expected += 1;
    const food = findFood(name, unit);
    const grams = food && quantity !== null ? gramsOf(quantity, unit, food) : null;
    if (!food || grams === null) {
      unknown.push(name);
      continue;
    }
    for (const nutrient of nutrients) {
      const per100 = food.per100[nutrient];
      if (per100 === null) totals[nutrient].atLeast = true;
      else totals[nutrient].amount += (per100 * grams) / 100 / recipe.servings;
    }
  }

  if (expected === 0 || unknown.length > expected * MOST_UNKNOWN) {
    return { perServing: null, unknown };
  }
  if (unknown.length > 0) for (const nutrient of nutrients) totals[nutrient].atLeast = true;
  return { perServing: totals, unknown };
}

/** "28 g", "at least 6 g", "410 mg". Whole numbers: more would look more exact than it is. */
export function formatTotal(nutrient: Nutrient, { amount, atLeast }: Total): string {
  const unit = nutrient === 'sodium' ? 'mg' : 'g';
  const rounded = nutrient === 'sodium' ? Math.round(amount / 10) * 10 : Math.round(amount);
  const text = rounded === 0 && amount > 0 ? `under 1 ${unit}` : `${rounded} ${unit}`;
  return atLeast ? `at least ${text.replace('under 1', '0')}` : text;
}

export const foodGroups = [
  { value: 'plants', label: 'Vegetables and fruit' },
  { value: 'grains', label: 'Grains' },
  { value: 'beans', label: 'Beans, nuts and seeds' },
  { value: 'fish', label: 'Fish and seafood' },
  { value: 'meat', label: 'Meat' },
  { value: 'dairy', label: 'Dairy and eggs' },
] as const;
export type FoodGroup = (typeof foodGroups)[number]['value'];

/** They flavor a dish. Counting garlic as vegetables would say too much. */
const FLAVORING =
  /\b(garlic|ginger|cilantro|parsley|basil|mint|thyme|rosemary|dill|lemon|lime|jalape[nñ]o|broth|stock|powder|sauce|oil|vinegar|butter)\b/;
const BEANS =
  /\b(bean|chickpea|lentil|tofu|tempeh|edamame|hummus|almond|cashew|walnut|pecan|peanut|nut|tahini|chia seed|sesame seed|flaxseed)s?$/;
const FRESH_BEANS = /\bgreen bean$|bean sprout$/;

export function groupOf(name: string): FoodGroup | null {
  const key = foodKey(name);
  if (/\b(vanilla|coffee|jelly) bean$/.test(key)) return null;
  if (/\b(peanut|almond) butter$/.test(key)) return 'beans';
  if (BEANS.test(key) && !FRESH_BEANS.test(key)) return 'beans';
  if (FLAVORING.test(key)) return null;
  switch (classifyFood(name)?.category) {
    case 'fruits':
    case 'vegetables':
      return 'plants';
    case 'grains':
    case 'pasta':
    case 'bread':
      return 'grains';
    case 'meat':
      return 'meat';
    case 'seafood':
      return 'fish';
    case 'dairy':
    case 'eggs':
      return 'dairy';
    default:
      return /\btuna$/.test(key) ? 'fish' : null;
  }
}

export const groupsOf = (recipe: Pick<Recipe, 'ingredients'>): Set<FoodGroup> =>
  new Set(recipe.ingredients.flatMap(({ ingredient_name: name }) => groupOf(name) ?? []));
