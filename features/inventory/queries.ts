import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  createIngredient,
  fetchIngredients,
  fetchIngredientsDatedBy,
  INGREDIENT_PAGE_SIZE,
  type StorageLocation,
} from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { shelfEnd } from './freshness';

/** Anything computed from inventory lives under this key, so one invalidation refreshes it all. */
export const kitchenKey = ['kitchen'] as const;

const SHELF_LIMIT = 60;

export function useIngredients(location: StorageLocation | null) {
  return useInfiniteQuery({
    queryKey: [...kitchenKey, 'list', location],
    queryFn: ({ pageParam }) => fetchIngredients({ location, page: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.length === INGREDIENT_PAGE_SIZE ? pages.length : undefined,
  });
}

export function useShelf(today: DateKey) {
  return useQuery({
    queryKey: [...kitchenKey, 'shelf', today],
    queryFn: () => fetchIngredientsDatedBy(shelfEnd(today), SHELF_LIMIT),
  });
}

export function useCreateIngredient() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: createIngredient,
    onSuccess: () => client.invalidateQueries({ queryKey: kitchenKey }),
  });
}
