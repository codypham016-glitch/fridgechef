import type { CookedMeal } from '@/services/cooking';

import type { RecipeCard } from './browse';

export type Usual = { card: RecipeCard; times: number };

/**
 * The dishes someone comes back to: most cooked first, then the most recent. One that got "Not again" the
 * last time is left out.
 */
export function usualsFrom(
  cards: readonly RecipeCard[],
  cooked: readonly CookedMeal[],
  limit: number,
): Usual[] {
  const newestFirst = [...cooked].sort((a, b) => b.cooked_at.localeCompare(a.cooked_at));
  const byRecipe = new Map<string, { times: number; liked: boolean }>();
  for (const { recipe_id: id, feedback } of newestFirst) {
    if (!id) continue;
    const known = byRecipe.get(id);
    if (known) known.times += 1;
    else byRecipe.set(id, { times: 1, liked: feedback !== 'disliked' });
  }
  return [...byRecipe]
    .filter(([, { liked }]) => liked)
    .sort(([, a], [, b]) => b.times - a.times)
    .flatMap(([id, { times }]) => {
      const card = cards.find(({ recipe }) => recipe.id === id);
      return card ? [{ card, times }] : [];
    })
    .slice(0, limit);
}
