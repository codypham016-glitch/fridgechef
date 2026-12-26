import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  addIngredients,
  discardIngredient,
  fetchIngredient,
  fetchIngredients,
  fetchIngredientsDatedBy,
  fetchKitchenOverview,
  fetchPreviousIngredient,
  moveIngredient,
  setIngredientsUsed,
  type Whereabouts,
  INGREDIENT_PAGE_SIZE,
  removeIngredient,
  saveIngredient,
  setIngredientUsed,
  type Ingredient,
  type IngredientQuery,
  type WasteReason,
} from '@/services/inventory';
import { fetchProduct } from '@/services/open-food-facts';
import { fetchPhotoUrl, PHOTO_URL_FRESH_MS } from '@/services/photos';
import type { DateKey } from '@/utils/dates';

import { toUpcE } from './barcode';
import { ATTENTION_DAYS, shelfEnd } from './freshness';
import type { ProductMatch } from './product';

/** Anything computed from inventory lives under this key, so one invalidation refreshes it all. */
export const kitchenKey = ['kitchen'] as const;

/**
 * A single ingredient is kept outside kitchenKey. Otherwise removing it would refetch it, and its
 * screen would flash "not found" while closing.
 */
const ingredientKey = (id: string) => ['ingredient', id] as const;

const SHELF_LIMIT = 60;

export function useIngredients(filters: IngredientQuery) {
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

export function useKitchenOverview(today: DateKey) {
  return useQuery({
    queryKey: [...kitchenKey, 'overview', today],
    queryFn: () => fetchKitchenOverview(today, ATTENTION_DAYS),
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

/** Looks a barcode up in this person's own history first, then in Open Food Facts. */
export function useProduct(barcode: string) {
  return useQuery({
    queryKey: ['product', barcode],
    queryFn: async (): Promise<ProductMatch | null> => {
      const ingredient = await fetchPreviousIngredient(barcode);
      if (ingredient) return { source: 'history', ingredient };
      const shortCode = toUpcE(barcode);
      const product =
        (await fetchProduct(barcode)) ?? (shortCode ? await fetchProduct(shortCode) : null);
      return product && { source: 'open_food_facts', product };
    },
    // The form starts from this once, so never from an answer older than the last correction.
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

export const useAddIngredients = () => useKitchenMutation(addIngredients);

export const useRemoveIngredient = () => useKitchenMutation(removeIngredient);

export const useSetIngredientUsed = () =>
  useKitchenMutation((input: { id: string; used: boolean }) =>
    setIngredientUsed(input.id, input.used),
  );

export const useSetIngredientsUsed = () =>
  useKitchenMutation((input: { ids: readonly string[]; used: boolean }) =>
    setIngredientsUsed(input.ids, input.used),
  );

export const useMoveIngredient = () =>
  useKitchenMutation((input: { id: string; to: Whereabouts }) =>
    moveIngredient(input.id, input.to),
  );

export const useDiscardIngredient = () =>
  useKitchenMutation((input: { ingredient: Ingredient; reason: WasteReason }) =>
    discardIngredient(input.ingredient, input.reason),
  );
