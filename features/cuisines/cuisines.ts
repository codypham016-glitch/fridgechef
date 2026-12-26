import type { Cuisine, CuisineId } from '@/constants/cuisines';
import { mealPhotos, type MealPhoto } from '@/constants/meal-photos';
import { totalMinutes, type RecipeCard } from '@/features/recipes/browse';
import type { Preferences } from '@/services/account';
import type { CookedMeal } from '@/services/cooking';
import type { Difficulty } from '@/services/recipes';
import { findConflicts, findDisliked } from '@/supabase/functions/_shared/food-rules';

import { pluralize } from '@/utils/text';

import { allCuisines, cuisinesOf, type KnownCuisine } from './cuisine-of';

export const findCuisine = (id: string): KnownCuisine | null =>
  allCuisines.find((cuisine) => cuisine.id === id) ?? null;

export const coverOf = ({ cover }: Cuisine): MealPhoto => mealPhotos[cover]!;

/** The stored names with one more, or one less. Names this version doesn't know stay. */
export const toggleCuisine = (stored: readonly string[], label: string): string[] =>
  stored.includes(label) ? stored.filter((one) => one !== label) : [...stored, label];

const STEPS: Record<Difficulty, number> = { easy: 0, medium: 1, hard: 2 };

/** A cuisine's dishes as a way to learn it: easy and quick ones first. */
export const dishesOf = (cards: readonly RecipeCard[], id: CuisineId): RecipeCard[] =>
  cards
    .filter(({ recipe }) => cuisinesOf(recipe).includes(id))
    .sort(
      (a, b) =>
        STEPS[a.recipe.difficulty] - STEPS[b.recipe.difficulty] ||
        totalMinutes(a.recipe) - totalMinutes(b.recipe),
    );

export type Progress = {
  cooked: ReadonlySet<string>;
  done: number;
  /** The first dish on the way that wasn't cooked yet. Null when all were. */
  next: RecipeCard | null;
};

export function progressIn(
  dishes: readonly RecipeCard[],
  history: readonly CookedMeal[],
): Progress {
  const ever = new Set(history.map(({ recipe_id: id }) => id));
  const cooked = new Set(dishes.map(({ recipe }) => recipe.id).filter((id) => ever.has(id)));
  return {
    cooked,
    done: cooked.size,
    next: dishes.find(({ recipe }) => !cooked.has(recipe.id)) ?? null,
  };
}

type Limits = Pick<Preferences, 'allergies' | 'dietary_preferences' | 'disliked_ingredients'>;

/** The basics as a recipe without amounts, so they are compared with the kitchen like any other. */
export function basicsFor(cuisine: Cuisine, limits: Limits) {
  const rules = [...limits.allergies, ...limits.dietary_preferences];
  const fits = (name: string) => {
    const food = { title: '', steps: [], ingredients: [{ name, swap: null }] };
    return (
      findConflicts(food, rules).length === 0 &&
      findDisliked(food, limits.disliked_ingredients).length === 0
    );
  };
  return {
    servings: 1,
    ingredients: cuisine.basics.filter(fits).map((name) => ({
      id: name,
      ingredient_name: name,
      quantity: null,
      unit: null,
      is_essential: true,
      swap: null,
    })),
  };
}

/** "7 dishes", "2 of 7 cooked", "All 7 cooked". */
export function describeProgress(done: number, total: number): string {
  if (done === 0) return pluralize(total, 'dish', 'dishes');
  return done === total ? `All ${total} cooked` : `${done} of ${total} cooked`;
}
