import { z } from 'zod';

import type { Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';

import { callAi } from './ai';
import { getSupabase } from './supabase/client';

export type CookingFeedback = Database['public']['Enums']['cooking_feedback'];

/** What is left of a food after cooking. Null means it is used up. */
export type FoodLeft = { id: string; left: number | null };

export type FinishedMeal = {
  /** Made when cooking started, so sending it twice records one meal. */
  id: string;
  recipeId: string;
  title: string;
  servings: number;
  feedback: CookingFeedback | null;
  food: FoodLeft[];
  /** The planned meal it was started from, if any. */
  mealId: string | null;
  today: DateKey;
};

export async function finishCooking(meal: FinishedMeal): Promise<void> {
  const { error } = await getSupabase().rpc('finish_cooking', {
    p_id: meal.id,
    p_recipe_id: meal.recipeId,
    p_title: meal.title,
    p_servings: meal.servings,
    // The generated types don't know that these two may be null.
    p_feedback: meal.feedback as CookingFeedback,
    p_food: meal.food,
    p_meal_id: meal.mealId as string,
    p_today: meal.today,
  });
  if (error) throw error;
}

export type CookedMeal = {
  recipe_id: string | null;
  feedback: CookingFeedback | null;
  cooked_at: string;
};

/** Enough to know what someone cooks again and again. */
const HISTORY = 200;

export async function fetchCookedMeals(): Promise<CookedMeal[]> {
  const { data, error } = await getSupabase()
    .from('cooking_history')
    .select('recipe_id, feedback, cooked_at')
    .order('cooked_at', { ascending: false })
    .limit(HISTORY);
  if (error) throw error;
  return data;
}

export type CookingQuestion = {
  today: DateKey;
  recipe_id: string;
  servings: number;
  step: number | null;
  question: string;
  earlier: { question: string; answer: string }[];
};

const helpSchema = z.object({
  answer: z.string(),
  swaps: z.array(
    z.object({
      instead_of: z.string(),
      use: z.string(),
      amount: z.string(),
      difference: z.string(),
      fit: z.enum(['good', 'changes_dish', 'not_recommended']),
    }),
  ),
  dropped: z.boolean(),
  mentions: z.array(z.object({ restriction: z.string(), found: z.string() })),
});
export type CookingHelp = z.infer<typeof helpSchema>;

export const askCookingHelp = async (question: CookingQuestion): Promise<CookingHelp> =>
  helpSchema.parse(await callAi('cooking-help', question));
