import { fitsGoal, type FoodGoal } from '@/features/nutrition/goals';
import type { Preferences } from '@/services/account';
import type { Difficulty, Recipe, RecipeMeal } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';
import {
  findConflicts,
  findDisliked,
  type CheckedRecipe,
} from '@/supabase/functions/_shared/food-rules';
import type { DateKey } from '@/utils/dates';

import { availabilityOf, matchKey, matchRecipe, type RecipeMatch } from './match';

export const mealOptions: readonly { value: RecipeMeal; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
  { value: 'dessert', label: 'Dessert' },
];

export const difficultyLabels: Record<Difficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Takes practice',
};

/** Diets that ingredient names can be checked against. */
export const checkedDiets = ['Vegetarian', 'Vegan', 'Gluten-free', 'Dairy-free'] as const;
export type CheckedDiet = (typeof checkedDiets)[number];

export const views = [
  { value: 'all', label: 'All' },
  { value: 'ready', label: 'Make now' },
  { value: 'almost', label: 'Almost there' },
  { value: 'soon', label: 'Use it up' },
  { value: 'saved', label: 'Saved' },
] as const;
export type View = (typeof views)[number]['value'];

export type Filters = {
  meal: RecipeMeal | null;
  maxMinutes: number | null;
  easyOnly: boolean;
  diets: readonly CheckedDiet[];
  goals: readonly FoodGoal[];
};
export const noFilters: Filters = {
  meal: null,
  maxMinutes: null,
  easyOnly: false,
  diets: [],
  goals: [],
};

export const totalMinutes = (recipe: Pick<Recipe, 'prep_minutes' | 'cook_minutes'>) =>
  recipe.prep_minutes + recipe.cook_minutes;

/** "25 min", "1 hr 10 min". */
export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 && `${hours} hr`, (rest > 0 || hours === 0) && `${rest} min`]
    .filter(Boolean)
    .join(' ');
}

export const toChecked = (
  recipe: Pick<Recipe, 'title' | 'ingredients' | 'steps'>,
): CheckedRecipe => ({
  title: recipe.title,
  ingredients: recipe.ingredients.map((item) => ({ name: item.ingredient_name, swap: item.swap })),
  steps: recipe.steps.map((step) => step.text),
});

type Limits = Pick<Preferences, 'allergies' | 'dietary_preferences' | 'disliked_ingredients'>;

/** What in a recipe goes against someone's allergies and diet, as they are now. */
export const conflictsWith = (recipe: Recipe, limits: Limits) =>
  findConflicts(toChecked(recipe), [...limits.allergies, ...limits.dietary_preferences]);

export const fitsDiet = (recipe: Recipe, diet: CheckedDiet) =>
  findConflicts(toChecked(recipe), [diet]).length === 0;

export type RecipeCard = { recipe: Recipe; match: RecipeMatch };

/**
 * The recipes someone can be shown, compared with the kitchen. A suggestion that no longer fits
 * their allergies, diet or dislikes is gone. One they saved stays, and its page says what is wrong.
 */
export function toCards(
  recipes: readonly Recipe[],
  stock: readonly StockItem[],
  limits: Limits,
  today: DateKey,
): RecipeCard[] {
  return recipes
    .filter(
      (recipe) =>
        recipe.is_favorite ||
        (conflictsWith(recipe, limits).length === 0 &&
          findDisliked(toChecked(recipe), limits.disliked_ingredients).length === 0),
    )
    .map((recipe) => ({ recipe, match: matchRecipe(recipe, stock, today) }));
}

export function filterCards(cards: readonly RecipeCard[], view: View, filters: Filters) {
  return cards.filter(({ recipe, match }) => {
    if (view === 'saved' && !recipe.is_favorite) return false;
    if (view === 'soon' && match.usesSoon.length === 0) return false;
    if ((view === 'ready' || view === 'almost') && availabilityOf(match) !== view) return false;
    return (
      (filters.meal === null || recipe.meals.includes(filters.meal)) &&
      (filters.maxMinutes === null || totalMinutes(recipe) <= filters.maxMinutes) &&
      (!filters.easyOnly || recipe.difficulty === 'easy') &&
      filters.diets.every((diet) => fitsDiet(recipe, diet)) &&
      filters.goals.every((goal) => fitsGoal(goal, recipe) !== null)
    );
  });
}

/** The best few for today: least to buy, then most food to use up. Never one that breaks a limit. */
export function pickForToday(cards: readonly RecipeCard[], limits: Limits, count: number) {
  return cards
    .filter(({ recipe, match }) => match.have > 0 && conflictsWith(recipe, limits).length === 0)
    .sort(
      (a, b) =>
        a.match.missing.length - b.match.missing.length ||
        b.match.usesSoon.length - a.match.usesSoon.length ||
        totalMinutes(a.recipe) - totalMinutes(b.recipe),
    )
    .slice(0, count);
}

/** Everything that can be planned: what suits the meal first, then the least to buy. */
export function cardsForMeal(
  cards: readonly RecipeCard[],
  limits: Limits,
  meal: RecipeMeal | null,
): RecipeCard[] {
  const suits = ({ recipe }: RecipeCard) => (meal && recipe.meals.includes(meal) ? 0 : 1);
  return cards
    .filter(({ recipe }) => conflictsWith(recipe, limits).length === 0)
    .sort(
      (a, b) =>
        suits(a) - suits(b) ||
        a.match.missing.length - b.match.missing.length ||
        b.match.usesSoon.length - a.match.usesSoon.length,
    );
}

/** "You have all 4 ingredients", "You have 3 of 5". */
export function describeMatch({ have, total }: Pick<RecipeMatch, 'have' | 'total'>): string {
  if (total === 0) return 'Only needs the basics';
  if (have < total) return `You have ${have} of ${total}`;
  return total === 1 ? 'You have the ingredient' : `You have all ${total} ingredients`;
}

/** "To buy: Parmesan, Basil", "4 things to buy". */
export function describeMissing(missing: readonly { ingredient_name: string }[]): string | null {
  if (missing.length === 0) return null;
  if (missing.length > 2) return `${missing.length} things to buy`;
  return `To buy: ${missing.map((item) => item.ingredient_name).join(', ')}`;
}

export type Unlocker = {
  /** As the recipes write it. */
  name: string;
  /** Recipes it would make ready to cook with no shopping. */
  unlocks: number;
  /** Recipes that call for it and can't be made without it. */
  wanted: number;
};

/**
 * "Do you have?": the few missing foods that would let the most recipes be made now. Only food
 * that isn't in the kitchen at all counts, because food that is short or past its date is
 * already shown on the recipe. Recipes that break a limit never count.
 */
export function findUnlockers(cards: readonly RecipeCard[], limits: Limits, count = 4): Unlocker[] {
  const found = new Map<string, Unlocker>();
  for (const { recipe, match } of cards) {
    if (conflictsWith(recipe, limits).length > 0) continue;
    const absent = match.missing.filter((item) => item.status === 'missing');
    // Anything short or past its date still stands between this recipe and the stove.
    const alone = absent.length === 1 && match.missing.length === 1;
    for (const item of absent) {
      const key = matchKey(item.ingredient_name);
      const entry = found.get(key) ?? { name: item.ingredient_name, unlocks: 0, wanted: 0 };
      entry.wanted += 1;
      if (alone) entry.unlocks += 1;
      found.set(key, entry);
    }
  }
  return [...found.values()]
    .filter((entry) => entry.unlocks > 0)
    .sort((a, b) => b.unlocks - a.unlocks || b.wanted - a.wanted || a.name.localeCompare(b.name))
    .slice(0, count);
}
