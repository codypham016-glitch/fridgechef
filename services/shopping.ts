import type { Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';

import type { Ingredient, IngredientCategory, StorageLocation } from './inventory';
import { getSupabase } from './supabase/client';

type Public = Database['public'];
type ShoppingRow = Public['Tables']['shopping_items']['Row'];
export type ShoppingItem = Omit<ShoppingRow, 'normalized_name' | 'cleared_at' | 'last_request'>;
export type Aisle = Public['Enums']['grocery_category'];

export type NewShoppingItem = {
  name: string;
  quantity: number | null;
  unit: string | null;
  aisle: Aisle;
};

/** The columns a person edits. */
export type ShoppingItemFields = Pick<
  ShoppingItem,
  'ingredient_name' | 'quantity' | 'unit' | 'category' | 'estimated_price'
>;

/** A list kept to shop from again. */
export type SavedList = { id: string; name: string; items: string[] };

/** Something bought or used up before. */
export type PastItem = { name: string; aisle: Aisle | null };

/** What is in the kitchen, or recently was: enough to compare with a list. */
export type StockItem = Pick<
  Ingredient,
  | 'id'
  | 'name'
  | 'quantity'
  | 'unit'
  | 'category'
  | 'storage_location'
  | 'expiration_date'
  | 'consumed_at'
>;

export type PutAwayItem = {
  id: string;
  /** Null for things that are not kept in the kitchen, such as soap. */
  place: StorageLocation | null;
  category: IngredientCategory;
  /** Printed on the package. */
  date: DateKey | null;
};

const ITEM_COLUMNS =
  'id, shopping_list_id, user_id, ingredient_name, quantity, unit, category, estimated_price, is_purchased, created_at';
const LIST_LIMIT = 500;
const STOCK_LIMIT = 1000;
const HISTORY_LIMIT = 100;

/** Everything on the current list, crossed off or not, in the order it was written down. */
export async function fetchShoppingList(): Promise<ShoppingItem[]> {
  const { data, error } = await getSupabase()
    .from('shopping_items')
    .select(`${ITEM_COLUMNS}, shopping_lists!inner()`)
    .eq('shopping_lists.is_current', true)
    .is('cleared_at', null)
    .order('created_at')
    .order('id')
    .limit(LIST_LIMIT);
  if (error) throw error;
  return data;
}

/** Things bought before, most recent first. */
export async function fetchPurchases(): Promise<PastItem[]> {
  const { data, error } = await getSupabase()
    .from('shopping_items')
    .select('ingredient_name, category')
    .not('cleared_at', 'is', null)
    .order('cleared_at', { ascending: false })
    .limit(HISTORY_LIMIT);
  if (error) throw error;
  return data.map((item) => ({ name: item.ingredient_name, aisle: item.category }));
}

const STOCK_COLUMNS =
  'id, name, quantity, unit, category, storage_location, expiration_date, consumed_at';

/** Everything in the kitchen now, then what was used up most recently. */
export async function fetchStock(): Promise<StockItem[]> {
  const [here, used] = await Promise.all([
    getSupabase()
      .from('ingredients')
      .select(STOCK_COLUMNS)
      .is('consumed_at', null)
      .order('created_at', { ascending: false })
      .limit(STOCK_LIMIT),
    getSupabase()
      .from('ingredients')
      .select(STOCK_COLUMNS)
      .not('consumed_at', 'is', null)
      .order('consumed_at', { ascending: false })
      .limit(HISTORY_LIMIT),
  ]);
  if (here.error) throw here.error;
  if (used.error) throw used.error;
  return [...here.data, ...used.data];
}

/**
 * Adds to the list, or updates the line that is already there. Returns that line. `request` names
 * this one add, so sending it again after a lost reply doesn't add the amount twice.
 */
export async function addShoppingItem(
  item: NewShoppingItem & { request: string },
): Promise<ShoppingItem> {
  const { data, error } = await getSupabase().rpc('add_shopping_item', {
    p_name: item.name,
    p_category: item.aisle,
    p_request: item.request,
    ...(item.quantity !== null && { p_quantity: item.quantity }),
    ...(item.unit !== null && { p_unit: item.unit }),
  });
  if (error) throw error;
  return data;
}

export async function updateShoppingItem(
  id: string,
  changes: Partial<ShoppingItemFields & Pick<ShoppingItem, 'is_purchased'>>,
): Promise<void> {
  const { error } = await getSupabase()
    .from('shopping_items')
    .update(changes)
    .eq('id', id)
    .is('cleared_at', null)
    .select('id')
    .single();
  if (error) throw error;
}

export async function removeShoppingItem(id: string): Promise<void> {
  const { error } = await getSupabase()
    .from('shopping_items')
    .delete()
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

/** Puts back a line that was just removed. */
export async function restoreShoppingItem(item: ShoppingItem): Promise<void> {
  const { error } = await getSupabase().from('shopping_items').upsert(item);
  if (error) throw error;
}

/** Takes crossed-off items off the list, or puts them back on it. */
export async function setItemsCleared(ids: readonly string[], cleared: boolean): Promise<void> {
  const { error } = await getSupabase()
    .from('shopping_items')
    .update({ cleared_at: cleared ? new Date().toISOString() : null })
    .in('id', ids)
    .eq('is_purchased', true);
  if (error) throw error;
}

/** Moves crossed-off items into the kitchen and off the list, all or none. */
export async function putAwayShopping(items: readonly PutAwayItem[], boughtOn: DateKey) {
  const { error } = await getSupabase().rpc('put_away_shopping_items', {
    p_items: items.map(({ id, place, category, date }) => ({
      id,
      storage_location: place,
      category,
      expiration_date: date,
    })),
    p_bought_on: boughtOn,
  });
  if (error) throw error;
}

/** Lists kept for reuse, A to Z. */
export async function fetchSavedLists(): Promise<SavedList[]> {
  const { data, error } = await getSupabase()
    .from('shopping_lists')
    .select('id, name, shopping_items(ingredient_name)')
    .eq('is_current', false)
    .order('name')
    .order('ingredient_name', { referencedTable: 'shopping_items' })
    .limit(HISTORY_LIMIT);
  if (error) throw error;
  return data.map(({ id, name, shopping_items: items }) => ({
    id,
    name,
    items: items.map((item) => item.ingredient_name),
  }));
}

/** Copies what is on the current list. */
export async function saveShoppingList({ id, name }: { id: string; name: string }): Promise<void> {
  const { error } = await getSupabase().rpc('save_shopping_list', { p_name: name, p_id: id });
  if (error) throw error;
}

/** Returns how many items were added. Those already on the list are skipped. */
export async function addSavedList(id: string): Promise<number> {
  const { data, error } = await getSupabase().rpc('add_saved_list', { p_list_id: id });
  if (error) throw error;
  return data;
}

export async function deleteSavedList(id: string): Promise<void> {
  const { error } = await getSupabase()
    .from('shopping_lists')
    .delete()
    .eq('id', id)
    .eq('is_current', false)
    .select('id')
    .single();
  if (error) throw error;
}
