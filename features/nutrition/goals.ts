import type { Preferences } from '@/services/account';
import type { Recipe } from '@/services/recipes';
import { findConflicts } from '@/supabase/functions/_shared/food-rules';

import { formatTotal, groupsOf, recipeNutrition, type RecipeNutrition } from './recipe';

export type FoodGoal = Preferences['food_goals'][number];

/** General preferences. Never a condition, and never a promise about health. */
export const goalOptions: readonly { value: FoodGoal; label: string; about: string }[] = [
  {
    value: 'balanced',
    label: 'Balanced meals',
    about: 'Dishes with vegetables or fruit, a grain, and something with protein.',
  },
  {
    value: 'plant_forward',
    label: 'Plant-forward',
    about: 'Dishes without meat or fish. To leave them out for good, choose a diet instead.',
  },
  {
    value: 'heart_conscious',
    label: 'Heart-conscious',
    about:
      'Dishes with at most 690 mg of sodium and 4 g of saturated fat a serving. Dietary guidelines suggest limiting both.',
  },
  {
    value: 'more_fiber',
    label: 'More fiber',
    about:
      'Dishes with at least 5.6 g of fiber a serving, a fifth of the daily value on US labels. Beans, whole grains, vegetables and fruit have the most.',
  },
  {
    value: 'active',
    label: 'Fuel for active days',
    about: 'Dishes with at least 20 g of protein and 30 g of carbohydrates a serving.',
  },
];
export const goalLabel = (goal: FoodGoal) =>
  goalOptions.find((option) => option.value === goal)!.label;

// Parts of the daily values on US food labels: 28 g fiber, 2,300 mg sodium, 20 g saturated fat.
const FIBER = 5.6;
const SODIUM = 690;
const SATURATED = 4;
const PROTEIN = 20;
const CARBS = 30;

/** Why a recipe fits a goal, in facts from its own ingredients. Null when it doesn't, or nobody knows. */
export function fitsGoal(
  goal: FoodGoal,
  recipe: Recipe,
  nutrition: RecipeNutrition = recipeNutrition(recipe),
): string | null {
  const groups = groupsOf(recipe);
  const { perServing } = nutrition;
  switch (goal) {
    case 'balanced': {
      const protein = (['beans', 'fish', 'meat', 'dairy'] as const).some((one) => groups.has(one));
      return protein && groups.has('plants') && groups.has('grains')
        ? 'vegetables or fruit, a grain and protein in one dish'
        : null;
    }
    case 'plant_forward': {
      const dish = {
        title: recipe.title,
        ingredients: recipe.ingredients.map((item) => ({
          name: item.ingredient_name,
          swap: null,
        })),
        steps: recipe.steps.map((step) => step.text),
      };
      return groups.has('plants') && findConflicts(dish, ['Vegetarian']).length === 0
        ? 'no meat or fish'
        : null;
    }
    case 'heart_conscious': {
      if (!perServing) return null;
      const { sodium, saturatedFat } = perServing;
      // A lower bound can't show that something is low.
      if (sodium.atLeast || saturatedFat.atLeast) return null;
      return sodium.amount <= SODIUM && saturatedFat.amount <= SATURATED
        ? `${formatTotal('sodium', sodium)} of sodium and ${formatTotal('saturatedFat', saturatedFat)} of saturated fat a serving, before salt you add`
        : null;
    }
    case 'more_fiber':
      return perServing && perServing.fiber.amount >= FIBER
        ? `${formatTotal('fiber', perServing.fiber)} of fiber a serving`
        : null;
    case 'active':
      return perServing && perServing.protein.amount >= PROTEIN && perServing.carbs.amount >= CARBS
        ? `${formatTotal('protein', perServing.protein)} of protein and ${formatTotal('carbs', perServing.carbs)} of carbohydrates a serving`
        : null;
  }
}
