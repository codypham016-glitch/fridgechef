import type { CuisineId } from '@/constants/cuisines';
import { cuisinesOf, favoriteOf, type KnownCuisine } from '@/features/cuisines/cuisine-of';
import { lacksFor, type KitchenSetup } from '@/features/kitchen/setup';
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

import { availabilityOf, matchKey, matchKeys, matchRecipe, type RecipeMatch } from './match';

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
  cuisine: CuisineId | null;
  maxMinutes: number | null;
  easyOnly: boolean;
  diets: readonly CheckedDiet[];
  goals: readonly FoodGoal[];
};
export const noFilters: Filters = {
  meal: null,
  cuisine: null,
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

export type RecipeCard = {
  recipe: Recipe;
  match: RecipeMatch;
  /** Appliances it asks for that this kitchen doesn't have. */
  lacks: readonly string[];
};

type Home = Pick<KitchenSetup, 'always_home' | 'kitchen_equipment'>;
const unknownHome: Home = { always_home: [], kitchen_equipment: [] };

/**
 * The recipes someone can be shown, compared with the kitchen. A suggestion that no longer fits
 * their allergies, diet or dislikes is gone. One they saved stays, and its page says what is wrong.
 */
export function toCards(
  recipes: readonly Recipe[],
  stock: readonly StockItem[],
  limits: Limits,
  today: DateKey,
  home: Home = unknownHome,
): RecipeCard[] {
  return recipes
    .filter(
      (recipe) =>
        recipe.is_favorite ||
        (conflictsWith(recipe, limits).length === 0 &&
          findDisliked(toChecked(recipe), limits.disliked_ingredients).length === 0),
    )
    .map((recipe) => ({
      recipe,
      match: matchRecipe(recipe, stock, today, recipe.servings, home.always_home),
      lacks: lacksFor(recipe, home.kitchen_equipment),
    }));
}

export function filterCards(cards: readonly RecipeCard[], view: View, filters: Filters) {
  return cards.filter(({ recipe, match }) => {
    if (view === 'saved' && !recipe.is_favorite) return false;
    if (view === 'soon' && match.usesSoon.length === 0) return false;
    if ((view === 'ready' || view === 'almost') && availabilityOf(match) !== view) return false;
    return (
      (filters.meal === null || recipe.meals.includes(filters.meal)) &&
      (filters.cuisine === null || cuisinesOf(recipe).includes(filters.cuisine)) &&
      (filters.maxMinutes === null || totalMinutes(recipe) <= filters.maxMinutes) &&
      (!filters.easyOnly || recipe.difficulty === 'easy') &&
      filters.diets.every((diet) => fitsDiet(recipe, diet)) &&
      filters.goals.every((goal) => fitsGoal(goal, recipe) !== null)
    );
  });
}

/** The recipes that use the chosen food, and those that use the most of it first. */
export function cardsWith(
  cards: readonly RecipeCard[],
  chosen: readonly { name: string }[],
): RecipeCard[] {
  if (chosen.length === 0) return [...cards];
  const foods = chosen.map(({ name }) => new Set(matchKeys(name)));
  const used = ({ recipe }: RecipeCard) => {
    const needs = recipe.ingredients.map((item) => matchKey(item.ingredient_name));
    return foods.filter((keys) => needs.some((need) => keys.has(need))).length;
  };
  return cards
    .map((card) => ({ card, uses: used(card) }))
    .filter(({ uses }) => uses > 0)
    .sort((a, b) => b.uses - a.uses)
    .map(({ card }) => card);
}

/** At most two foods lower the count, so using food up never beats a whole thing less to buy. */
const USE_UP_WORTH = 0.4;
/** Someone who specializes in a cuisine buys one thing more for it, not two. */
const CUISINE_WORTH = 1.5;

/** Least to buy first. Of two that need as much: food to use up, then most of it at home, then time. */
export function rankCards(
  cards: readonly RecipeCard[],
  favorites: readonly KnownCuisine[] = [],
): RecipeCard[] {
  const effort = ({ recipe, match, lacks }: RecipeCard) =>
    // Nothing of it at home, or nothing to cook it with: that is not what this kitchen can make.
    (match.have === 0 && match.total > 0 ? 100 : 0) +
    lacks.length * 10 +
    match.missing.length -
    USE_UP_WORTH * Math.min(match.usesSoon.length, 2) -
    (favoriteOf(recipe, favorites) ? CUISINE_WORTH : 0);
  const share = ({ match }: RecipeCard) => match.have / Math.max(match.total, 1);
  return [...cards].sort(
    (a, b) =>
      effort(a) - effort(b) ||
      share(b) - share(a) ||
      totalMinutes(a.recipe) - totalMinutes(b.recipe),
  );
}

/** The best few for today. Never one that breaks a limit or can't be made here. */
export function pickForToday(
  cards: readonly RecipeCard[],
  limits: Limits,
  count: number,
  favorites: readonly KnownCuisine[] = [],
) {
  return rankCards(
    cards.filter(
      ({ recipe, match, lacks }) =>
        match.have > 0 && lacks.length === 0 && conflictsWith(recipe, limits).length === 0,
    ),
    favorites,
  ).slice(0, count);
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
        a.lacks.length - b.lacks.length ||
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

/** "Uses up spinach and milk". Null when nothing in it has to go soon. */
export function describeUseUp({ usesSoon }: Pick<RecipeMatch, 'usesSoon'>): string | null {
  if (usesSoon.length === 0) return null;
  const [first, second] = usesSoon.map((name) => name.toLowerCase());
  if (usesSoon.length > 2) return `Uses up ${usesSoon.length} foods due soon`;
  return `Uses up ${second ? `${first} and ${second}` : first}`;
}

/** "To buy: Parmesan, Basil", "4 things to buy". */
export function describeMissing(missing: readonly { ingredient_name: string }[]): string | null {
  if (missing.length === 0) return null;
  if (missing.length > 2) return `${missing.length} things to buy`;
  return `To buy: ${missing.map((item) => item.ingredient_name).join(', ')}`;
}
