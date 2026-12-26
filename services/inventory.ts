import type { Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';
import { toSearchPattern } from '@/utils/text';

import { deletePhoto, uploadPhoto } from './photos';
import { getSupabase } from './supabase/client';

type Public = Database['public'];
type IngredientInsert = Public['Tables']['ingredients']['Insert'];
export type Ingredient = Public['Tables']['ingredients']['Row'];
export type StorageLocation = Public['Enums']['storage_location'];
export type IngredientCategory = Public['Enums']['ingredient_category'];
export type DateSource = NonNullable<Ingredient['expiration_date_type']>;
export type WasteReason = Public['Enums']['waste_reason'];

/** The columns a person edits. */
export type IngredientFields = Pick<
  IngredientInsert,
  | 'name'
  | 'brand'
  | 'barcode'
  | 'storage_location'
  | 'spot'
  | 'category'
  | 'quantity'
  | 'unit'
  | 'notes'
> &
  Pick<IngredientInsert, 'purchase_date' | 'expiration_date' | 'expiration_date_type'>;

/** What should happen to the photo when an ingredient is saved. */
export type PhotoChange =
  { kind: 'keep' } | { kind: 'remove' } | { kind: 'replace'; localUri: string };

export type IngredientSort = 'name' | 'date';

export type IngredientQuery = {
  location: StorageLocation | null;
  category: IngredientCategory | null;
  search: string;
  sort: IngredientSort;
};

export const INGREDIENT_PAGE_SIZE = 50;

/** Postgres: text that cannot be read as the column's type. */
const INVALID_ID = '22P02';

export type KitchenOverview = Public['Functions']['get_kitchen_overview']['Returns'][number];

/** Counts for the whole kitchen, however many pages its list has. */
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

/** One page of what is in the kitchen, grouped by location. Undated food comes last by date. */
export async function fetchIngredients(
  filters: IngredientQuery,
  page: number,
): Promise<Ingredient[]> {
  const from = page * INGREDIENT_PAGE_SIZE;
  let query = getSupabase().from('ingredients').select('*').is('consumed_at', null);
  if (filters.location) query = query.eq('storage_location', filters.location);
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.search) query = query.ilike('normalized_name', toSearchPattern(filters.search));
  query = query.order('storage_location');
  if (filters.sort === 'date') query = query.order('expiration_date', { nullsFirst: false });
  const { data, error } = await query
    .order('normalized_name')
    .order('id')
    .range(from, from + INGREDIENT_PAGE_SIZE - 1);
  if (error) throw error;
  return data;
}

/** Null when it does not exist, belongs to someone else, or is no longer in the kitchen. */
export async function fetchIngredient(id: string): Promise<Ingredient | null> {
  const { data, error } = await getSupabase()
    .from('ingredients')
    .select('*')
    .eq('id', id)
    .is('consumed_at', null)
    .maybeSingle();
  // A mistyped link can hold something that is not an id at all.
  if (error?.code === INVALID_ID) return null;
  if (error) throw error;
  return data;
}

export type PreviousIngredient = Pick<
  Ingredient,
  'name' | 'brand' | 'category' | 'storage_location'
>;

/** The most recent ingredient saved with this barcode, including food already used up. */
export async function fetchPreviousIngredient(barcode: string): Promise<PreviousIngredient | null> {
  const { data, error } = await getSupabase()
    .from('ingredients')
    .select('name, brand, category, storage_location')
    .eq('barcode', barcode)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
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

const DATED_FOOD_PAGE = 1000;

export type DatedFoodRow = Pick<
  Ingredient,
  'name' | 'expiration_date' | 'consumed_at' | 'created_at'
>;

/** Food with a date that was used up or whose date has passed, for the rescue streak. */
export async function fetchDatedFood(today: DateKey): Promise<DatedFoodRow[]> {
  const rows: DatedFoodRow[] = [];
  while (true) {
    const { data, error } = await getSupabase()
      .from('ingredients')
      .select('name, expiration_date, consumed_at, created_at')
      .not('expiration_date', 'is', null)
      .or(`consumed_at.not.is.null,expiration_date.lt.${today}`)
      .order('id')
      .range(rows.length, rows.length + DATED_FOOD_PAGE - 1);
    if (error) throw error;
    rows.push(...data);
    if (data.length < DATED_FOOD_PAGE) return rows;
  }
}

/**
 * Creates an ingredient, or updates `existing`. A new photo is uploaded before the row is
 * written and the old one deleted after, so a failure never leaves a row without its photo.
 */
export async function saveIngredient(input: {
  /** A new ingredient's id is made by the form, so saving again after a lost reply adds it once. */
  id: string;
  existing: Ingredient | null;
  fields: IngredientFields;
  photo: PhotoChange;
}): Promise<void> {
  const { id, existing, fields, photo } = input;
  const oldPhoto = existing?.image_url ?? null;
  const uploaded = photo.kind === 'replace' ? await uploadPhoto(photo.localUri) : null;
  const image_url = photo.kind === 'keep' ? oldPhoto : uploaded;

  const table = getSupabase().from('ingredients');
  const { error } = existing
    ? await table
        .update({ ...fields, image_url })
        .eq('id', existing.id)
        .select('id')
        .single()
    : await table.upsert({ ...fields, id, image_url });
  if (error) {
    if (uploaded) await deletePhoto(uploaded);
    throw error;
  }
  if (oldPhoto && oldPhoto !== image_url) await deletePhoto(oldPhoto);
}

/**
 * Adds several ingredients, all or none. Each brings its own id, so trying again after a lost
 * connection never adds the same food twice.
 */
export async function addIngredients(
  items: readonly (IngredientFields & { id: string })[],
): Promise<void> {
  const { error } = await getSupabase()
    .from('ingredients')
    .upsert([...items]);
  if (error) throw error;
}

/** Marks an ingredient as used, or puts it back in the kitchen. */
export async function setIngredientUsed(id: string, used: boolean): Promise<void> {
  const { error } = await getSupabase()
    .from('ingredients')
    .update({ consumed_at: used ? new Date().toISOString() : null })
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

/** Takes several foods out of the kitchen as used up, or puts them back, all or none. */
export async function setIngredientsUsed(ids: readonly string[], used: boolean): Promise<void> {
  const { error } = await getSupabase()
    .from('ingredients')
    .update({ consumed_at: used ? new Date().toISOString() : null })
    .in('id', [...ids]);
  if (error) throw error;
}

/** Where a food is and until when, which change together when it moves to the freezer. */
export type Whereabouts = Pick<
  Ingredient,
  'storage_location' | 'spot' | 'expiration_date' | 'expiration_date_type'
>;

export async function moveIngredient(id: string, to: Whereabouts): Promise<void> {
  const { error } = await getSupabase()
    .from('ingredients')
    .update(to)
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

/** Records food as thrown away and takes it out of the kitchen. */
export async function discardIngredient(ingredient: Ingredient, reason: WasteReason) {
  const { error } = await getSupabase().rpc('discard_ingredient', {
    p_ingredient_id: ingredient.id,
    p_reason: reason,
  });
  if (error) throw error;
  if (ingredient.image_url) await deletePhoto(ingredient.image_url);
}

/** Removes an ingredient without recording it as used or wasted, e.g. one added by mistake. */
export async function removeIngredient(ingredient: Ingredient): Promise<void> {
  const { error } = await getSupabase().from('ingredients').delete().eq('id', ingredient.id);
  if (error) throw error;
  if (ingredient.image_url) await deletePhoto(ingredient.image_url);
}
