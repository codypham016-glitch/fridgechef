import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  deleteLogEntry,
  fetchDiaryStreak,
  fetchFoodLog,
  fetchLately,
  fetchLogEntry,
  saveLogEntries,
  saveLogEntry,
  type LogEntry,
  type NewLogEntry,
} from '@/services/food-log';
import { fetchNutrition } from '@/services/open-food-facts';
import {
  addWater,
  deleteExercise,
  fetchBodyDays,
  fetchExercise,
  saveExercise,
  saveMeasurements,
  type BodyDay,
} from '@/services/body-log';
import { deleteMyFood, fetchMyFoods, saveMyFood } from '@/services/my-foods';
import { addDays, type DateKey } from '@/utils/dates';

import { weekUpTo } from './diary';
import { readDishes, type DishTable } from './dishes';

const diaryKey = ['diary'] as const;

/** The seven days that end with this one. */
export function useDiaryWeek(last: DateKey) {
  const from = weekUpTo(last)[0]!;
  return useQuery({
    queryKey: [...diaryKey, 'week', last],
    queryFn: () => fetchFoodLog(from, last),
  });
}

export const useProductNutrition = (barcode: string | null) =>
  useQuery({
    queryKey: ['label', barcode],
    queryFn: () => fetchNutrition(barcode!),
    enabled: barcode !== null,
    staleTime: Infinity,
  });

/** Far enough back to know what someone eats often. */
const LATELY_DAYS = 28;
export const useLately = (today: DateKey) =>
  useQuery({
    queryKey: [...diaryKey, 'lately', today],
    queryFn: () => fetchLately(addDays(today, -LATELY_DAYS)),
  });

export const useDiaryStreak = (today: DateKey) =>
  useQuery({
    queryKey: [...diaryKey, 'streak', today],
    queryFn: () => fetchDiaryStreak(today),
  });

export const useLogEntry = (id: string) =>
  useQuery({ queryKey: [...diaryKey, 'entry', id], queryFn: () => fetchLogEntry(id) });

/** Every change to the diary touches the day, the week and what is offered again. */
function useDiaryChange<Input>(change: (input: Input) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: () => client.invalidateQueries({ queryKey: diaryKey }),
  });
}

export const useSaveEntry = () =>
  useDiaryChange((entry: NewLogEntry | LogEntry) => saveLogEntry(entry));
export const useDeleteEntry = () => useDiaryChange(deleteLogEntry);
export const useSaveEntries = () => useDiaryChange(saveLogEntries);

export const useMyFoods = () =>
  useQuery({ queryKey: [...diaryKey, 'mine'], queryFn: fetchMyFoods });
export const useSaveMyFood = () => useDiaryChange(saveMyFood);
export const useDeleteMyFood = () => useDiaryChange(deleteMyFood);

const bodyKey = [...diaryKey, 'body'] as const;
/** Long enough to see where a weight is going. */
const BODY_DAYS = 90;
export const useBodyDays = (last: DateKey) =>
  useQuery({
    queryKey: [...bodyKey, last],
    queryFn: () => fetchBodyDays(addDays(last, -BODY_DAYS), last),
  });

/** Shows the glass at once. The server adds it up, so quick taps all count. */
export function useAddWater(last: DateKey) {
  const client = useQueryClient();
  const queryKey = [...bodyKey, last];
  return useMutation({
    mutationFn: ({ day, ml }: { day: DateKey; ml: number }) => addWater(day, ml),
    onMutate: async ({ day, ml }) => {
      await client.cancelQueries({ queryKey });
      client.setQueryData<BodyDay[]>(queryKey, (days) => {
        if (!days) return days;
        const known = days.find((one) => one.day === day);
        const next = { ...(known ?? { day, water_ml: 0, weight_kg: null, waist_cm: null }) };
        next.water_ml = Math.max(next.water_ml + ml, 0);
        return [...days.filter((one) => one !== known), next].sort((a, b) =>
          a.day.localeCompare(b.day),
        );
      });
    },
    onSettled: () => {
      // The last of several taps brings the server's number.
      if (client.isMutating({ mutationKey: ['water'] }) <= 1)
        return client.invalidateQueries({ queryKey: bodyKey });
    },
    mutationKey: ['water'],
  });
}

export const useSaveMeasurements = () =>
  useDiaryChange((input: { day: DateKey } & Pick<BodyDay, 'weight_kg' | 'waist_cm'>) => {
    const { day, ...values } = input;
    return saveMeasurements(day, values);
  });

export const useExercise = (day: DateKey) =>
  useQuery({ queryKey: [...diaryKey, 'exercise', day], queryFn: () => fetchExercise(day) });
export const useSaveExercise = () => useDiaryChange(saveExercise);
export const useDeleteExercise = () => useDiaryChange(deleteExercise);

/** The table is large, so it only loads where food is searched. */
export const useDishes = () =>
  useQuery({
    queryKey: ['dishes'],
    queryFn: async (): Promise<DishTable> => {
      const { default: rows } = await import('@/assets/data/dishes.json');
      return readDishes(rows as unknown as Parameters<typeof readDishes>[0]);
    },
    staleTime: Infinity,
    gcTime: Infinity,
    networkMode: 'always',
  });
