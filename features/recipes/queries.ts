import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAccount, useUserId } from '@/features/auth/use-account';
import { shoppingKey, useStock } from '@/features/shopping/queries';
import {
  addMissingToList,
  deleteRecipe,
  fetchRecipe,
  fetchRecipes,
  keepRecipe,
  readRecipeLink,
  setRecipeSaved,
  suggestRecipes,
  type Recipe,
} from '@/services/recipes';
import type { DateKey } from '@/utils/dates';

import { toCards } from './browse';
import { findInCookbook, withCookbook } from './cookbook';

export const recipesKey = ['recipes'] as const;
const listKey = [...recipesKey, 'list'] as const;
const recipeKey = (id: string) => [...recipesKey, 'one', id] as const;

/** Every recipe that may be shown, compared with what is in the kitchen now. */
export function useRecipeCards(today: DateKey) {
  const { preferences } = useAccount();
  const userId = useUserId()!;
  const recipes = useQuery({ queryKey: listKey, queryFn: fetchRecipes });
  const stock = useStock();
  const failed = [recipes, stock].filter((query) => query.isError && !query.data);
  return {
    cards:
      recipes.data &&
      stock.data &&
      toCards(withCookbook(recipes.data, userId), stock.data, preferences, today, preferences),
    stock: stock.data,
    isError: failed.length > 0,
    isFetching: recipes.isFetching || stock.isFetching,
    retry: () => failed.forEach((query) => query.refetch()),
  };
}

export function useRecipe(id: string) {
  const client = useQueryClient();
  const userId = useUserId()!;
  return useQuery({
    queryKey: recipeKey(id),
    queryFn: async () => (await fetchRecipe(id)) ?? findInCookbook(id, userId),
    // Opens at once from the list or the cookbook, then checks for changes.
    initialData: () =>
      client.getQueryData<Recipe[]>(listKey)?.find((recipe) => recipe.id === id) ??
      findInCookbook(id, userId) ??
      undefined,
    initialDataUpdatedAt: () => client.getQueryState(listKey)?.dataUpdatedAt,
  });
}

export function useSuggestRecipes() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: suggestRecipes,
    // Also after an error: when only the reply was lost, the recipes are there.
    onSettled: () => client.invalidateQueries({ queryKey: recipesKey }),
  });
}

/**
 * Makes sure a recipe is stored before something points at it. Recipes from the cookbook only are
 * once they are saved, planned or cooked.
 */
export function useKeepRecipe() {
  const userId = useUserId()!;
  return async (id: string) => {
    const recipe = findInCookbook(id, userId);
    if (recipe) await keepRecipe(recipe);
  };
}

export function useSaveRecipe() {
  const client = useQueryClient();
  const keep = useKeepRecipe();
  return useMutation({
    mutationFn: async ({ id, saved }: { id: string; saved: boolean }) => {
      await keep(id);
      await setRecipeSaved(id, saved);
    },
    onSuccess: () => client.invalidateQueries({ queryKey: recipesKey }),
  });
}

/** Reads the recipe on a web page. Nothing is stored until the person saves it. */
export const useReadLink = () => useMutation({ mutationFn: readRecipeLink });

export function useAddOwnRecipe() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: keepRecipe,
    onSuccess: () => client.invalidateQueries({ queryKey: recipesKey }),
  });
}

export function useDeleteRecipe() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteRecipe,
    onSuccess: () => client.invalidateQueries(),
  });
}

export function useAddMissing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: addMissingToList,
    onSuccess: () => client.invalidateQueries({ queryKey: shoppingKey }),
  });
}
