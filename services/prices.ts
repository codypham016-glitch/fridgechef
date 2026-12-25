import type { Database } from '@/types/database';

import { getSupabase } from './supabase/client';

type PriceRow = Database['public']['Tables']['price_notes']['Row'];
/** What someone paid for a thing in a store. */
export type PriceNote = Omit<PriceRow, 'user_id'>;
export type NewPriceNote = Omit<PriceNote, 'created_at'>;

const COLUMNS = 'id, item_name, store, price, quantity, unit, noted_on, created_at';
const LIMIT = 1000;

/** The newest first. */
export async function fetchPriceNotes(): Promise<PriceNote[]> {
  const { data, error } = await getSupabase()
    .from('price_notes')
    .select(COLUMNS)
    .order('noted_on', { ascending: false })
    .order('created_at', { ascending: false })
    .order('id')
    .limit(LIMIT);
  if (error) throw error;
  return data;
}

/** The app picks the id, so sending a note again after a lost reply doesn't make a second one. */
export async function savePriceNote(note: NewPriceNote | PriceNote): Promise<void> {
  const { error } = await getSupabase().from('price_notes').upsert(note);
  if (error) throw error;
}

export async function deletePriceNote(id: string): Promise<void> {
  const { error } = await getSupabase()
    .from('price_notes')
    .delete()
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}
