import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  discardIngredient,
  fetchIngredient,
  fetchIngredients,
  fetchIngredientsDatedBy,
  INGREDIENT_PAGE_SIZE,
  removeIngredient,
  saveIngredient,
  setIngredientUsed,
  type Ingredient,
  type IngredientFilters,
  type WasteReason,
} from '@/services/inventory';
import { fetchPhotoUrl, PHOTO_URL_FRESH_MS } from '@/services/photos';
import type { DateKey } from '@/utils/dates';

import { shelfEnd } from './freshness';

/** Anything computed from inventory lives under this key, so one invalidation refreshes it all. */
export const kitchenKey = ['kitchen'] as const;

/**
 * A single ingredient is kept outside kitchenKey. Otherwise removing it would refetch it, and its
 * screen would flash "not found" while closing.
 */
const ingredientKey = (id: string) => ['ingredient', id] as const;

const SHELF_LIMIT = 60;

export function useIngredients(filters: IngredientFilters) {
  return useInfiniteQuery({
    queryKey: [...kitchenKey, 'list', filters],
    queryFn: ({ pageParam }) => fetchIngredients(filters, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === INGREDIENT_PAGE_SIZE ? pages.length : undefined,
    // Keeps the list steady while typing a search.
    placeholderData: keepPreviousData,
  });
}

export function useShelf(today: DateKey) {
  return useQuery({
    queryKey: [...kitchenKey, 'shelf', today],
    queryFn: () => fetchIngredientsDatedBy(shelfEnd(today), SHELF_LIMIT),
  });
}

export function useIngredient(id: string) {
  return useQuery({
    queryKey: ingredientKey(id),
    queryFn: () => fetchIngredient(id),
    // The edit form reads this once, so it must start from current data.
    gcTime: 0,
    refetchOnWindowFocus: false,
  });
}

export function usePhotoUrl(path: string | null) {
  return useQuery({
    queryKey: ['photo', path],
    queryFn: () => fetchPhotoUrl(path!),
    enabled: path !== null,
    staleTime: PHOTO_URL_FRESH_MS,
  });
}

/** Every change to the kitchen refreshes the lists, shelf and overview. */
function useKitchenMutation<Input>(mutationFn: (input: Input) => Promise<void>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: kitchenKey }),
  });
}

export const useSaveIngredient = () => useKitchenMutation(saveIngredient);

export const useRemoveIngredient = () => useKitchenMutation(removeIngredient);

export const useSetIngredientUsed = () =>
  useKitchenMutation((input: { id: string; used: boolean }) =>
    setIngredientUsed(input.id, input.used),
  );

export const useDiscardIngredient = () =>
  useKitchenMutation((input: { ingredient: Ingredient; reason: WasteReason }) =>
    discardIngredient(input.ingredient, input.reason),
  );
