import type { Database } from '@/types/database';
import { addDays, type DateKey } from '@/utils/dates';

import { getSupabase } from './supabase/client';

type Public = Database['public'];
export type KitchenOverview = Public['Functions']['get_kitchen_overview']['Returns'][number];
export type MealType = Public['Enums']['meal_type'];

export type UpcomingMeal = {
  id: string;
  scheduledDate: DateKey;
  mealType: MealType;
  title: string;
};

export type ShoppingPreview = {
  items: { id: string; name: string; quantity: number | null; unit: string | null }[];
  total: number;
};

export async function fetchKitchenOverview(
  today: DateKey,
  attentionDays: number,
): Promise<KitchenOverview> {
  const { data, error } = await getSupabase()
    .rpc('get_kitchen_overview', { p_today: today, p_attention_days: attentionDays })
    .single();
  if (error) throw error;
  return data;
}

/** Meals planned from today through the next six days. */
export async function fetchUpcomingMeals(today: DateKey): Promise<UpcomingMeal[]> {
  const { data, error } = await getSupabase()
    .from('planned_meals')
    .select('id, scheduled_date, meal_type, recipes (title)')
    .gte('scheduled_date', today)
    .lte('scheduled_date', addDays(today, 6))
    .order('scheduled_date')
    .order('meal_type');
  if (error) throw error;
  return data.map((meal) => ({
    id: meal.id,
    scheduledDate: meal.scheduled_date,
    mealType: meal.meal_type,
    title: meal.recipes.title,
  }));
}

/** The newest items still to buy, across all lists, with the full count. */
export async function fetchShoppingPreview(limit: number): Promise<ShoppingPreview> {
  const { data, count, error } = await getSupabase()
    .from('shopping_items')
    .select('id, ingredient_name, quantity, unit', { count: 'exact' })
    .eq('is_purchased', false)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return {
    items: data.map((item) => ({
      id: item.id,
      name: item.ingredient_name,
      quantity: item.quantity,
      unit: item.unit,
    })),
    total: count ?? data.length,
  };
}
