import { cookbook, type CookbookRecipe } from '@/constants/cookbook';
import { mealPhotos } from '@/constants/meal-photos';
import type { Starter } from '@/features/inventory/starters';
import { matchKey } from '@/features/recipes/match';

/** What the front page takes for granted, and says so. The app itself counts all of it. */
const BASICS = new Set(
  [
    'Flour',
    'Sugar',
    'Olive oil',
    'Vegetable oil',
    'Soy sauce',
    'Honey',
    'Mayonnaise',
    'Cornstarch',
    'Baking powder',
    'Baking soda',
    'Chicken broth',
    'Vegetable broth',
    'Chili powder',
    'Cumin',
    'Paprika',
  ].map(matchKey),
);

/** The names on the food tiles, for foods a recipe calls something else. */
const SAME: Readonly<Record<string, Starter>> = { spaghetti: 'Pasta', 'whole chicken': 'Chicken' };

const needsOf = (recipe: CookbookRecipe): string[] =>
  recipe.ingredients
    .filter(([, , name, optional]) => !optional && !BASICS.has(matchKey(name)))
    .map(([, , name]) => SAME[matchKey(name)] ?? name);

const dishes = cookbook
  .map((recipe) => ({ slug: recipe.slug, title: recipe.title, needs: needsOf(recipe) }))
  .sort((a, b) => Number(b.slug in mealPhotos) - Number(a.slug in mealPhotos));

export type DishIdea = { slug: string; title: string; needs: string[]; missing: string[] };

/** The dishes closest to done with these foods. Nothing that would mean buying most of it. */
export function dishesFrom(foods: readonly Starter[], limit = 3): DishIdea[] {
  const here = new Set(foods.map(matchKey));
  return dishes
    .map((dish) => ({ ...dish, missing: dish.needs.filter((need) => !here.has(matchKey(need))) }))
    .filter(({ needs, missing }) => missing.length < needs.length)
    .sort(
      (a, b) =>
        a.missing.length - b.missing.length ||
        // Of two that need as much, the one that uses more of what is there.
        b.needs.length - b.missing.length - (a.needs.length - a.missing.length),
    )
    .slice(0, limit);
}
