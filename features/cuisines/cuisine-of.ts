import { cookbook } from '@/constants/cookbook';
import { cuisines, type Cuisine, type CuisineId } from '@/constants/cuisines';
import type { Preferences } from '@/services/account';

export type KnownCuisine = Cuisine & { id: CuisineId };
export const allCuisines: readonly KnownCuisine[] = cuisines;

const byTitle = new Map(
  cookbook.map(({ title, cuisines: ids }) => [title.toLowerCase(), ids] as const),
);

/** The cuisines of a dish. Only our own dishes say so: for others there is nothing to go by. */
export const cuisinesOf = ({ title }: { title: string }): readonly CuisineId[] =>
  byTitle.get(title.trim().toLowerCase()) ?? [];

/** The cuisines someone chose, in the order of the list. They are stored by name. */
export const chosenCuisines = (
  preferences: Pick<Preferences, 'favorite_cuisines'>,
): KnownCuisine[] =>
  allCuisines.filter(({ label }) => preferences.favorite_cuisines.includes(label));

/** The chosen cuisine that a dish belongs to, or null. */
export const favoriteOf = (
  recipe: { title: string },
  favorites: readonly KnownCuisine[],
): KnownCuisine | null => {
  const ids = cuisinesOf(recipe);
  return favorites.find(({ id }) => ids.includes(id)) ?? null;
};
