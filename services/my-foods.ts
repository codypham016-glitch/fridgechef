import type { Database } from '@/types/database';

import { getSupabase } from './supabase/client';

/** A food that someone described once. The numbers are for one serving, and null isn't known. */
export type MyFood = Omit<
  Database['public']['Tables']['my_foods']['Row'],
  'user_id' | 'created_at'
>;

const COLUMNS = 'id, name, serving, calories, protein, carbs, fat';
const LIMIT = 300;

export async function fetchMyFoods(): Promise<MyFood[]> {
  const { data, error } = await getSupabase()
    .from('my_foods')
    .select(COLUMNS)
    .order('created_at', { ascending: false })
    .limit(LIMIT);
  if (error) throw error;
  return data;
}

/** The app picks the id, so sending a food again after a lost reply doesn't make a second one. */
export async function saveMyFood(food: MyFood): Promise<void> {
  const { error } = await getSupabase().from('my_foods').upsert(food);
  if (error) throw error;
}

export async function deleteMyFood(id: string): Promise<void> {
  const { error } = await getSupabase().from('my_foods').delete().eq('id', id);
  if (error) throw error;
}
