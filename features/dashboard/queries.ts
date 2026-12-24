import { useQuery } from '@tanstack/react-query';

import { ATTENTION_DAYS } from '@/features/inventory/freshness';
import { kitchenKey } from '@/features/inventory/queries';
import {
  fetchKitchenOverview,
  fetchShoppingPreview,
  fetchUpcomingMeals,
} from '@/services/dashboard';
import type { DateKey } from '@/utils/dates';

export function useKitchenOverview(today: DateKey) {
  return useQuery({
    queryKey: [...kitchenKey, 'overview', today],
    queryFn: () => fetchKitchenOverview(today, ATTENTION_DAYS),
  });
}

export function useUpcomingMeals(today: DateKey) {
  return useQuery({
    queryKey: ['meals', 'upcoming', today],
    queryFn: () => fetchUpcomingMeals(today),
  });
}

export function useShoppingPreview() {
  return useQuery({
    queryKey: ['shopping', 'preview'],
    queryFn: () => fetchShoppingPreview(5),
  });
}
