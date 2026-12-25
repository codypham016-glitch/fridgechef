import type { Preferences } from '@/services/account';
import type { PlannedMeal } from '@/services/planner';
import type { StockItem } from '@/services/shopping';
import { matchKey, matchKeys, STAPLES } from '@/features/recipes/match';
import { findConflicts, findDisliked } from '@/supabase/functions/_shared/food-rules';

import { nutrients, type Nutrient } from './foods';
import { fitsGoal, type FoodGoal } from './goals';
import { foodGroups, groupsOf, recipeNutrition, type FoodGroup, type Total } from './recipe';

type Limits = Pick<
  Preferences,
  'allergies' | 'dietary_preferences' | 'disliked_ingredients' | 'food_goals'
>;

export type Idea = {
  /** A food group that few or none of the planned meals have. */
  group: FoodGroup;
  meals: number;
  /** One food from it that this person can eat. */
  food: string;
  atHome: boolean;
};

export type WeekNutrition = {
  meals: number;
  /** Meals with enough known to count. */
  counted: number;
  /** One serving of an average meal. Null when no meal could be counted. */
  average: Record<Nutrient, Total> | null;
  groups: { value: FoodGroup; label: string; meals: number }[];
  /** Different foods across the week, without salt, pepper and water. */
  variety: number;
  goals: { goal: FoodGoal; meals: number }[];
  ideas: Idea[];
};

/** Below this, a week says too little to suggest anything about it. */
const ENOUGH_MEALS = 3;
const MAX_IDEAS = 2;
const ideaFoods: Partial<Record<FoodGroup, readonly string[]>> = {
  plants: ['Carrots', 'Broccoli', 'Spinach', 'Apples'],
  beans: ['Lentils', 'Chickpeas', 'Black beans', 'Tofu'],
  grains: ['Oats', 'Brown rice', 'Quinoa'],
  fish: ['Salmon', 'Canned tuna', 'Shrimp'],
};

/** Different foods in the planned meals, without salt, pepper and water. */
export const countFoods = (planned: readonly PlannedMeal[]): number =>
  new Set(
    planned
      .flatMap(({ recipe }) => recipe.ingredients.map((item) => matchKey(item.ingredient_name)))
      .filter((key) => !STAPLES.has(key)),
  ).size;

export function weekNutrition(
  planned: readonly PlannedMeal[],
  stock: readonly StockItem[],
  limits: Limits,
): WeekNutrition {
  const known = planned.flatMap(({ recipe }) => recipeNutrition(recipe).perServing ?? []);
  const average =
    known.length === 0
      ? null
      : (Object.fromEntries(
          nutrients.map((name) => [
            name,
            {
              amount: known.reduce((sum, meal) => sum + meal[name].amount, 0) / known.length,
              atLeast: known.some((meal) => meal[name].atLeast),
            },
          ]),
        ) as Record<Nutrient, Total>);

  const perMeal = planned.map(({ recipe }) => groupsOf(recipe));
  const groups = foodGroups.map(({ value, label }) => ({
    value,
    label,
    meals: perMeal.filter((set) => set.has(value)).length,
  }));
  return {
    meals: planned.length,
    counted: known.length,
    average,
    groups,
    variety: countFoods(planned),
    goals: limits.food_goals.map((goal) => ({
      goal,
      meals: planned.filter(({ recipe }) => fitsGoal(goal, recipe) !== null).length,
    })),
    ideas: planned.length < ENOUGH_MEALS ? [] : ideasFor(groups, planned.length, stock, limits),
  };
}

/** Never suggests something that goes against an allergy, a diet or a dislike. */
function ideasFor(
  groups: WeekNutrition['groups'],
  meals: number,
  stock: readonly StockItem[],
  limits: Limits,
): Idea[] {
  const restricted = [...limits.allergies, ...limits.dietary_preferences];
  const allowed = (food: string) => {
    const dish = { title: food, ingredients: [{ name: food, swap: null }], steps: [] };
    return (
      findConflicts(dish, restricted).length === 0 &&
      findDisliked(dish, limits.disliked_ingredients).length === 0
    );
  };
  const home = new Set(
    stock.filter((item) => item.consumed_at === null).flatMap((item) => matchKeys(item.name)),
  );
  return groups
    .filter(({ value }) => value !== 'fish' || !limits.food_goals.includes('plant_forward'))
    .filter(({ value, meals: count }) => (value === 'plants' ? count < meals / 2 : count === 0))
    .flatMap(({ value, meals: count }) => {
      const choices = (ideaFoods[value] ?? []).filter(allowed);
      const owned = choices.find((food) => home.has(matchKey(food)));
      const food = owned ?? choices[0];
      return food ? [{ group: value, meals: count, food, atHome: owned !== undefined }] : [];
    })
    .slice(0, MAX_IDEAS);
}
