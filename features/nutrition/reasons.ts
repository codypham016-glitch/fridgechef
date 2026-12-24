import { describeMatch, formatMinutes, totalMinutes } from '@/features/recipes/browse';
import type { RecipeMatch } from '@/features/recipes/match';
import type { Preferences } from '@/services/account';
import type { Recipe } from '@/services/recipes';

import { fitsGoal, goalLabel } from './goals';
import { recipeNutrition } from './recipe';

/** Why this recipe suits someone. Every line is worked out from their kitchen and the recipe. */
export function reasonsFor(
  recipe: Recipe,
  match: RecipeMatch,
  preferences: Pick<Preferences, 'food_goals' | 'preferred_cooking_minutes'>,
): string[] {
  const limit = preferences.preferred_cooking_minutes;
  const minutes = totalMinutes(recipe);
  const nutrition = recipeNutrition(recipe);
  return [
    match.have > 0 && `${describeMatch(match)}.`,
    match.usesSoon.length > 0 && `Uses food that's due soon: ${match.usesSoon.join(', ')}.`,
    limit !== null &&
      minutes > 0 &&
      minutes <= limit &&
      `Takes ${formatMinutes(minutes)}, within the time you usually have.`,
    ...preferences.food_goals.map((goal) => {
      const why = fitsGoal(goal, recipe, nutrition);
      return why && `${goalLabel(goal)}: ${why}.`;
    }),
  ].filter((line): line is string => Boolean(line));
}
