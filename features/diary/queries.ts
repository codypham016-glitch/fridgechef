import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteLogEntry,
  fetchFoodLog,
  saveLogEntry,
  type LogEntry,
  type NewLogEntry,
} from '@/services/food-log';
import { fetchNutrition } from '@/services/open-food-facts';
import type { DateKey } from '@/utils/dates';

import { weekUpTo } from './diary';

const diaryKey = ['diary'] as const;

/** The seven days that end with this one. */
export function useDiaryWeek(last: DateKey) {
  const from = weekUpTo(last)[0]!;
  return useQuery({
    queryKey: [...diaryKey, 'week', last],
    queryFn: () => fetchFoodLog(from, last),
  });
}

export function useSaveEntry() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (entry: NewLogEntry | LogEntry) => saveLogEntry(entry),
    onSuccess: () => client.invalidateQueries({ queryKey: diaryKey }),
  });
}

export function useDeleteEntry() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: deleteLogEntry,
    onSuccess: () => client.invalidateQueries({ queryKey: diaryKey }),
  });
}

export const useProductNutrition = (barcode: string | null) =>
  useQuery({
    queryKey: ['label', barcode],
    queryFn: () => fetchNutrition(barcode!),
    enabled: barcode !== null,
    staleTime: Infinity,
  });
