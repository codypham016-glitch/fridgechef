import { favoriteOf, type KnownCuisine } from '@/features/cuisines/cuisine-of';
import {
  describeMatch,
  describeMissing,
  describeUseUp,
  formatMinutes,
  pickForToday,
  totalMinutes,
  type RecipeCard,
} from '@/features/recipes/browse';
import type { Preferences } from '@/services/account';
import type { IngredientCategory, StorageLocation } from '@/services/inventory';
import type { RecipeMeal } from '@/services/recipes';

/** The meal that comes next, by the clock. */
export function mealNow(hour: number): 'breakfast' | 'lunch' | 'dinner' {
  if (hour >= 4 && hour < 10) return 'breakfast';
  return hour >= 10 && hour < 15 ? 'lunch' : 'dinner';
}

type Limits = Pick<Preferences, 'allergies' | 'dietary_preferences' | 'disliked_ingredients'>;

/** More than this is a list to read, and Recipes already is one. */
const CHOICES = 6;

/**
 * What to offer for the next meal, best first: what is on the plan, then what suits the meal, then the
 * rest that this kitchen can make.
 */
export function choicesFor(
  cards: readonly RecipeCard[],
  limits: Limits,
  meal: RecipeMeal,
  plannedIds: readonly string[],
  favorites: readonly KnownCuisine[] = [],
): RecipeCard[] {
  const planned = plannedIds.flatMap((id) => cards.find(({ recipe }) => recipe.id === id) ?? []);
  const fitting = pickForToday(cards, limits, cards.length, favorites);
  const suits = ({ recipe }: RecipeCard) => recipe.meals.includes(meal);
  const ranked = [...planned, ...fitting.filter(suits), ...fitting.filter((card) => !suits(card))];
  return [...new Set(ranked)].slice(0, CHOICES);
}

/** Why this dish, in a few short lines. Only what is true, the most useful first. */
export function reasonsFor(
  { recipe, match }: RecipeCard,
  planned: boolean,
  favorites: readonly KnownCuisine[] = [],
): string[] {
  const cuisine = favoriteOf(recipe, favorites);
  return [
    planned && 'On your plan today',
    describeUseUp(match),
    cuisine && `${cuisine.label}, one of your cuisines`,
    describeMatch(match),
    describeMissing(match.missing),
    `Ready in ${formatMinutes(totalMinutes(recipe))}`,
  ].filter((line): line is string => !!line);
}

/** Foods that turn watery, tough or burst in a freezer. */
const NOT_FROZEN =
  /\b(eggs?|lettuce|salad|arugula|cucumbers?|radish(es)?|celery|sour cream|cream cheese|yogurt|mayonnaise|potato(es)?|watermelon)\b/i;
const FREEZES: ReadonlySet<IngredientCategory> = new Set([
  'meat',
  'seafood',
  'bread',
  'fruits',
  'vegetables',
  'dairy',
  'other',
]);

/** Whether to offer the freezer. About quality only, and quiet when in doubt. */
export const canFreeze = (food: {
  name: string;
  category: IngredientCategory;
  storage_location: StorageLocation;
}) =>
  food.storage_location !== 'freezer' && FREEZES.has(food.category) && !NOT_FROZEN.test(food.name);
