import type { Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';

import { getSupabase } from './supabase/client';

type Tables = Database['public']['Tables'];
/** One day of water, weight and waist. A measurement that is null wasn't taken. */
export type BodyDay = Omit<Tables['body_log']['Row'], 'user_id'>;
export type Exercise = Omit<Tables['exercise_log']['Row'], 'user_id' | 'created_at'>;

/** Both days included, oldest first. */
export async function fetchBodyDays(from: DateKey, to: DateKey): Promise<BodyDay[]> {
  const { data, error } = await getSupabase()
    .from('body_log')
    .select('day, water_ml, weight_kg, waist_cm')
    .gte('day', from)
    .lte('day', to)
    .order('day');
  if (error) throw error;
  return data;
}

/** Adds a glass, or takes one back with a negative amount. Returns what the day comes to. */
export async function addWater(day: DateKey, ml: number): Promise<number> {
  const { data, error } = await getSupabase().rpc('add_water', { p_day: day, p_ml: ml });
  if (error) throw error;
  return data;
}

/** Leaves the day's water alone. */
export async function saveMeasurements(
  day: DateKey,
  values: Pick<BodyDay, 'weight_kg' | 'waist_cm'>,
): Promise<void> {
  const { error } = await getSupabase()
    .from('body_log')
    .upsert({ day, ...values }, { onConflict: 'user_id,day' });
  if (error) throw error;
}

export async function fetchExercise(day: DateKey): Promise<Exercise[]> {
  const { data, error } = await getSupabase()
    .from('exercise_log')
    .select('id, done_on, title, minutes, calories')
    .eq('done_on', day)
    .order('created_at');
  if (error) throw error;
  return data;
}

export async function saveExercise(exercise: Exercise): Promise<void> {
  const { error } = await getSupabase().from('exercise_log').upsert(exercise);
  if (error) throw error;
}

export async function deleteExercise(id: string): Promise<void> {
  const { error } = await getSupabase().from('exercise_log').delete().eq('id', id);
  if (error) throw error;
}
