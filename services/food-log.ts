import type { Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';

import { getSupabase } from './supabase/client';

type LogRow = Database['public']['Tables']['food_log']['Row'];
export type MealTime = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type LogSource = 'recipe' | 'food' | 'label' | 'own';
/** Something eaten. A number that is null isn't known. */
export type LogEntry = Omit<LogRow, 'user_id' | 'meal' | 'source'> & {
  meal: MealTime;
  source: LogSource;
};
export type NewLogEntry = Omit<LogEntry, 'created_at'>;

const COLUMNS =
  'id, eaten_on, meal, title, portion, calories, protein, carbs, fat, is_partial, source, created_at';
const LIMIT = 500;

/** Both days included, in the order things were written down. */
export async function fetchFoodLog(from: DateKey, to: DateKey): Promise<LogEntry[]> {
  const { data, error } = await getSupabase()
    .from('food_log')
    .select(COLUMNS)
    .gte('eaten_on', from)
    .lte('eaten_on', to)
    .order('created_at')
    .order('id')
    .limit(LIMIT);
  if (error) throw error;
  // The database checks both columns against the same words.
  return data as LogEntry[];
}

/** The app picks the id, so sending an entry again after a lost reply doesn't make a second one. */
export async function saveLogEntry(entry: NewLogEntry | LogEntry): Promise<void> {
  const { error } = await getSupabase().from('food_log').upsert(entry);
  if (error) throw error;
}

export async function deleteLogEntry(id: string): Promise<void> {
  const { error } = await getSupabase()
    .from('food_log')
    .delete()
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}
