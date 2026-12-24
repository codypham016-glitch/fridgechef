import type { Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';

import { getSupabase } from './supabase/client';

type Public = Database['public'];
export type Ingredient = Public['Tables']['ingredients']['Row'];
export type NewIngredient = Omit<Public['Tables']['ingredients']['Insert'], 'user_id' | 'id'>;
export type StorageLocation = Public['Enums']['storage_location'];
export type IngredientCategory = Public['Enums']['ingredient_category'];

export const INGREDIENT_PAGE_SIZE = 50;

/** One page of what is in the kitchen, ordered by location, then name. */
export async function fetchIngredients(options: {
  location: StorageLocation | null;
  page: number;
}): Promise<Ingredient[]> {
  const from = options.page * INGREDIENT_PAGE_SIZE;
  let query = getSupabase().from('ingredients').select('*').is('consumed_at', null);
  if (options.location) query = query.eq('storage_location', options.location);
  const { data, error } = await query
    .order('storage_location')
    .order('normalized_name')
    .order('id')
    .range(from, from + INGREDIENT_PAGE_SIZE - 1);
  if (error) throw error;
  return data;
}

/** Ingredients dated on or before `until`, soonest first. */
export async function fetchIngredientsDatedBy(
  until: DateKey,
  limit: number,
): Promise<Ingredient[]> {
  const { data, error } = await getSupabase()
    .from('ingredients')
    .select('*')
    .is('consumed_at', null)
    .lte('expiration_date', until)
    .order('expiration_date')
    .order('normalized_name')
    .limit(limit);
  if (error) throw error;
  return data;
}

export async function createIngredient(ingredient: NewIngredient): Promise<void> {
  const { error } = await getSupabase().from('ingredients').insert(ingredient);
  if (error) throw error;
}
