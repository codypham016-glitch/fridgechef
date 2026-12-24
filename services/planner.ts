import { z } from 'zod';

import type { Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';

import { callAi } from './ai';
import { RECIPE_COLUMNS, toRecipe, type Recipe } from './recipes';
import { getSupabase } from './supabase/client';

/** Breakfast, lunch and dinner. The database also knows snacks, which the planner leaves out. */
export type MealType = Exclude<Database['public']['Enums']['meal_type'], 'snack'>;

export type PlannedMeal = {
  id: string;
  scheduled_date: DateKey;
  meal_type: MealType;
  servings: number;
  cooked_at: string | null;
  recipe: Recipe;
};

export type MealPlace = Pick<PlannedMeal, 'scheduled_date' | 'meal_type' | 'servings'> & {
  recipe_id: string;
};

/** Postgres: this dish is already planned for that meal. */
const DUPLICATE = '23505';
/** Text that cannot be read as an id. */
const INVALID_ID = '22P02';
/** Raised by save_meal_plan. */
const NO_MEALS = 'P0002';

export class AlreadyPlannedError extends Error {}

const MEAL_COLUMNS =
  `id, scheduled_date, meal_type, servings, cooked_at, recipe:recipes!inner(${RECIPE_COLUMNS})` as const;

const toMeal = <T extends { meal_type: string; recipe: Parameters<typeof toRecipe>[0] }>(
  row: T,
) => ({
  ...row,
  meal_type: row.meal_type as MealType,
  recipe: toRecipe(row.recipe) as Recipe,
});

/** Everything planned between two dates, both included. */
export async function fetchPlan(from: DateKey, to: DateKey): Promise<PlannedMeal[]> {
  const { data, error } = await getSupabase()
    .from('planned_meals')
    .select(MEAL_COLUMNS)
    .gte('scheduled_date', from)
    .lte('scheduled_date', to)
    .neq('meal_type', 'snack')
    .order('scheduled_date')
    .order('meal_type')
    .order('created_at')
    .order('position', { referencedTable: 'recipes.recipe_ingredients' });
  if (error) throw error;
  return data.map(toMeal);
}

/** Null when it was removed or belongs to someone else. */
export async function fetchPlannedMeal(id: string): Promise<PlannedMeal | null> {
  const { data, error } = await getSupabase()
    .from('planned_meals')
    .select(MEAL_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error?.code === INVALID_ID) return null;
  if (error) throw error;
  return data && toMeal(data);
}

export async function planMeal(place: MealPlace): Promise<void> {
  const { error } = await getSupabase().from('planned_meals').insert(place);
  // Asking twice for the same thing is not a problem: it is planned.
  if (error && error.code !== DUPLICATE) throw error;
}

export async function updatePlannedMeal(id: string, changes: Partial<MealPlace>): Promise<void> {
  const { error } = await getSupabase()
    .from('planned_meals')
    .update(changes)
    .eq('id', id)
    .select('id')
    .single();
  if (error?.code === DUPLICATE) throw new AlreadyPlannedError();
  if (error) throw error;
}

export async function removePlannedMeals(ids: readonly string[]): Promise<void> {
  const { error } = await getSupabase()
    .from('planned_meals')
    .delete()
    .in('id', [...ids]);
  if (error) throw error;
}

export type PlanWishes = {
  today: DateKey;
  slots: { date: DateKey; meal: MealType }[];
  servings: number;
  max_minutes: number | null;
  easy_only: boolean;
  shopping: 'little' | 'any';
};

const answerSchema = z.object({ ids: z.array(z.uuid()) });

/** Asks for a plan, which goes straight onto the calendar. Returns the meals it added. */
export async function suggestPlan(wishes: PlanWishes): Promise<string[]> {
  return answerSchema.parse(await callAi('suggest-plan', wishes)).ids;
}

export type SavedWeek = { id: string; name: string; titles: string[] };

export async function fetchSavedWeeks(): Promise<SavedWeek[]> {
  const { data, error } = await getSupabase()
    .from('meal_plans')
    .select('id, name, meals:meal_plan_meals(day, meal_type, recipe:recipes!inner(title))')
    .order('created_at', { ascending: false })
    .order('day', { referencedTable: 'meal_plan_meals' })
    .order('meal_type', { referencedTable: 'meal_plan_meals' });
  if (error) throw error;
  return data.map(({ meals, ...week }) => ({
    ...week,
    titles: [...new Set(meals.map((meal) => meal.recipe.title))],
  }));
}

/** False when there was nothing planned to save. */
export async function saveWeek(week: {
  id: string;
  name: string;
  start: DateKey;
}): Promise<boolean> {
  const { error } = await getSupabase().rpc('save_meal_plan', {
    p_id: week.id,
    p_name: week.name,
    p_start: week.start,
  });
  if (error?.code === NO_MEALS) return false;
  if (error) throw error;
  return true;
}

/** Returns the meals it added. */
export async function applySavedWeek(
  id: string,
  start: DateKey,
  today: DateKey,
): Promise<string[]> {
  const { data, error } = await getSupabase().rpc('use_meal_plan', {
    p_plan_id: id,
    p_start: start,
    p_today: today,
  });
  if (error) throw error;
  return data;
}

export async function deleteSavedWeek(id: string): Promise<void> {
  const { error } = await getSupabase().from('meal_plans').delete().eq('id', id);
  if (error) throw error;
}
