import type { IngredientFields } from '@/services/inventory';
import { addDays, type DateKey } from '@/utils/dates';

/** The start of a leftover's name. `findDrawing` shows the box it is kept in, and recipes don't count it. */
export const LEFTOVERS = 'Leftovers: ';
const LONGEST_NAME = 120;

/** A cooked meal, which is for eating and not for cooking with. */
export const isLeftovers = (name: string) => name.startsWith(LEFTOVERS);

/**
 * FoodSafety.gov's cold storage chart gives cooked leftovers 3 to 4 days in the refrigerator. The date is
 * the earlier one, and the person can change it.
 */
export const LEFTOVER_DAYS = 3;

/** What is left of a meal, as food in the refrigerator to eat first. */
export const leftoverFields = (
  title: string,
  servings: number,
  today: DateKey,
): IngredientFields => ({
  name: `${LEFTOVERS}${title}`.slice(0, LONGEST_NAME),
  brand: null,
  barcode: null,
  category: 'other',
  storage_location: 'refrigerator',
  spot: null,
  quantity: servings,
  unit: servings === 1 ? 'serving' : 'servings',
  notes: null,
  purchase_date: null,
  expiration_date: addDays(today, LEFTOVER_DAYS),
  expiration_date_type: 'user_entered',
});
