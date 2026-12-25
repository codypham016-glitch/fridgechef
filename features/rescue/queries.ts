import { useQuery } from '@tanstack/react-query';

import { kitchenKey } from '@/features/inventory/queries';
import { fetchDatedFood } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { rescueStreak } from './streak';

/** Worked out from the kitchen each time, never stored, so "Undo" takes a rescue back too. */
export function useRescueStreak(today: DateKey) {
  return useQuery({
    queryKey: [...kitchenKey, 'rescues', today],
    queryFn: () => fetchDatedFood(today),
    select: (foods) => rescueStreak(foods, today),
  });
}
