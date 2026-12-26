import { cookbook } from '@/constants/cookbook';
import { mealPhotos, type MealPhoto } from '@/constants/meal-photos';

const byTitle = new Map(
  cookbook.flatMap(({ slug, title }) => {
    const photo = mealPhotos[slug];
    return photo ? [[title.toLowerCase(), photo] as const] : [];
  }),
);

/**
 * A photograph of the finished dish, or null when there is none that shows this one. Only the exact
 * name of a cookbook recipe counts: a near match would show food that isn't in the recipe.
 */
export const photoOf = (title: string): MealPhoto | null =>
  byTitle.get(title.trim().toLowerCase()) ?? null;

/** Who to thank, one line for each photo. */
export const photoCredits = cookbook.flatMap(({ slug, title }) => {
  const photo = mealPhotos[slug];
  return photo ? [{ dish: title, ...photo }] : [];
});
