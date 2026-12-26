import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { kitchenKey } from '@/features/inventory/queries';
import { recipesKey, useKeepRecipe } from '@/features/recipes/queries';
import {
  applySavedWeek,
  deleteSavedWeek,
  fetchPlan,
  fetchPlannedMeal,
  fetchSavedWeeks,
  planMeal,
  removePlannedMeals,
  saveWeek,
  suggestPlan,
  updatePlannedMeal,
  type MealPlace,
  type PlannedMeal,
} from '@/services/planner';
import { addDays, type DateKey } from '@/utils/dates';

import { WEEK_DAYS } from './week';

export const planKey = ['plan'] as const;
const mealsKey = [...planKey, 'meals'] as const;
const savedKey = [...planKey, 'saved'] as const;

/** The seven days from `start`. */
export const usePlan = (start: DateKey) =>
  useQuery({
    queryKey: [...mealsKey, start],
    queryFn: () => fetchPlan(start, addDays(start, WEEK_DAYS - 1)),
  });

/** For reminders, which look further ahead than a week. */
export const useMealsBetween = (from: DateKey, to: DateKey) =>
  useQuery({ queryKey: [...mealsKey, from, to], queryFn: () => fetchPlan(from, to) });

export function usePlannedMeal(id: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: [...planKey, 'one', id],
    queryFn: () => fetchPlannedMeal(id),
    // Opens at once from the week, then checks for changes.
    initialData: () =>
      client
        .getQueriesData<PlannedMeal[]>({ queryKey: mealsKey })
        .flatMap(([, meals]) => meals ?? [])
        .find((meal) => meal.id === id),
    initialDataUpdatedAt: 0,
  });
}

export const useSavedWeeks = () => useQuery({ queryKey: savedKey, queryFn: fetchSavedWeeks });

/** The kitchen's overview counts coming meals, so it changes with the plan. */
function usePlanMutation<Input, Result>(mutationFn: (input: Input) => Promise<Result>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: mealsKey }),
        client.invalidateQueries({ queryKey: [...kitchenKey, 'overview'] }),
      ]),
  });
}

export function usePlanMeal() {
  const keep = useKeepRecipe();
  return usePlanMutation(async (place: MealPlace) => {
    await keep(place.recipe_id);
    await planMeal(place);
  });
}

export const useRemoveMeals = () => usePlanMutation(removePlannedMeals);

export const useApplySavedWeek = () =>
  usePlanMutation((input: { id: string; start: DateKey; today: DateKey }) =>
    applySavedWeek(input.id, input.start, input.today),
  );

export function useUpdateMeal() {
  const keep = useKeepRecipe();
  return usePlanMutation(async (input: { id: string; changes: Partial<MealPlace> }) => {
    if (input.changes.recipe_id) await keep(input.changes.recipe_id);
    await updatePlannedMeal(input.id, input.changes);
  });
}

/** Moves a meal at once, and puts it back when that fails. */
export function useMoveMeal() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; place: Pick<PlannedMeal, 'scheduled_date' | 'meal_type'> }) =>
      updatePlannedMeal(input.id, input.place),
    onMutate: async ({ id, place }) => {
      await client.cancelQueries({ queryKey: mealsKey });
      const before = client.getQueriesData<PlannedMeal[]>({ queryKey: mealsKey });
      client.setQueriesData<PlannedMeal[]>({ queryKey: mealsKey }, (meals) =>
        meals?.map((meal) => (meal.id === id ? { ...meal, ...place } : meal)),
      );
      return before;
    },
    onError: (_error, _input, before) =>
      before?.forEach(([key, meals]) => client.setQueryData(key, meals)),
    onSettled: () => client.invalidateQueries({ queryKey: mealsKey }),
  });
}

export function useSuggestPlan() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: suggestPlan,
    // Also after an error: when only the reply was lost, the meals are there.
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: mealsKey }),
        client.invalidateQueries({ queryKey: recipesKey }),
        client.invalidateQueries({ queryKey: [...kitchenKey, 'overview'] }),
      ]),
  });
}

function useSavedMutation<Input, Result>(mutationFn: (input: Input) => Promise<Result>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => client.invalidateQueries({ queryKey: savedKey }),
  });
}

export const useSaveWeek = () => useSavedMutation(saveWeek);

export const useDeleteSavedWeek = () => useSavedMutation(deleteSavedWeek);
