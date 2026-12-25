import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAccount } from '@/features/auth/use-account';
import { shoppingKey, useStock } from '@/features/shopping/queries';
import {
  addMissingToList,
  fetchRecipe,
  fetchRecipes,
  setRecipeSaved,
  suggestRecipes,
  type Recipe,
} from '@/services/recipes';
import type { DateKey } from '@/utils/dates';

import { toCards } from './browse';

export const recipesKey = ['recipes'] as const;
const listKey = [...recipesKey, 'list'] as const;
const recipeKey = (id: string) => [...recipesKey, 'one', id] as const;

/** Every recipe that may be shown, compared with what is in the kitchen now. */
export function useRecipeCards(today: DateKey) {
  const { preferences } = useAccount();
  const recipes = useQuery({ queryKey: listKey, queryFn: fetchRecipes });
  const stock = useStock();
  const failed = [recipes, stock].filter((query) => query.isError && !query.data);
  return {
    cards:
      recipes.data &&
      stock.data &&
      toCards(recipes.data, stock.data, preferences, today, preferences),
    stock: stock.data,
    isError: failed.length > 0,
    isFetching: recipes.isFetching || stock.isFetching,
    retry: () => failed.forEach((query) => query.refetch()),
  };
}

export function useRecipe(id: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: recipeKey(id),
    queryFn: () => fetchRecipe(id),
    // Opens at once from the list, then checks for changes.
    initialData: () => client.getQueryData<Recipe[]>(listKey)?.find((recipe) => recipe.id === id),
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

export function useSaveRecipe() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, saved }: { id: string; saved: boolean }) => setRecipeSaved(id, saved),
    onSuccess: () => client.invalidateQueries({ queryKey: recipesKey }),
  });
}

export function useAddMissing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: addMissingToList,
    onSuccess: () => client.invalidateQueries({ queryKey: shoppingKey }),
  });
}
