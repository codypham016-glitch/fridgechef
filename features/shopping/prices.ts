import { z } from 'zod';

import { foodKey, splitBrand } from '@/features/groceries/catalog';
import { ingredientSchema } from '@/features/inventory/ingredient-form';
import { formatQuantity, toSingularUnit } from '@/features/inventory/quantity';
import { toBase } from '@/features/recipes/units';
import type { NewPriceNote, PriceNote } from '@/services/prices';
import type { ShoppingItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';

/** Offered before someone has written down stores of their own. Names only, never logos. */
const COMMON_STORES = ['Walmart', 'ALDI', 'Target', 'Costco', 'Kroger', "Trader Joe's"];
const STORE_LIMIT = 8;

export const storeKey = (store: string) => store.trim().replace(/\s+/g, ' ').toLowerCase();

/** What two names must share to be the same thing. A brand counts only when both have one. */
function isSameThing(wanted: string, noted: string): boolean {
  const one = splitBrand(wanted);
  const other = splitBrand(noted);
  return (
    foodKey(one.name) === foodKey(other.name) && (one.brand === null || one.brand === other.brand)
  );
}

/** The last price from each store for a thing on the list. `notes` has the newest first. */
export function pricesFor(name: string, notes: readonly PriceNote[]): PriceNote[] {
  const seen = new Set<string>();
  return notes.filter((note) => {
    const key = storeKey(note.store);
    if (seen.has(key) || !isSameThing(name, note.item_name)) return false;
    seen.add(key);
    return true;
  });
}

const sizeOf = (note: PriceNote) =>
  note.quantity === null ? null : toBase(note.quantity, note.unit);

export type Ranking = {
  /** The cheapest first, or the newest first when they can't be compared. */
  prices: PriceNote[];
  /** False when a size is missing or of another kind, so "cheapest" would be a guess. */
  comparable: boolean;
};

/**
 * Puts prices in order. A big carton can cost more and still be cheaper, so sizes decide when they are
 * known. When only some are, nothing is called the cheapest.
 */
export function rankPrices(prices: readonly PriceNote[]): Ranking {
  const sizes = prices.map(sizeOf);
  const kinds = new Set(sizes.map((size) => size?.kind ?? null));
  if (kinds.size > 1) return { prices: [...prices], comparable: false };
  const cost = (note: PriceNote) => note.price / (sizeOf(note)?.amount ?? 1);
  return { prices: [...prices].sort((a, b) => cost(a) - cost(b)), comparable: true };
}

export type PricedItem = { item: ShoppingItem; best: PriceNote; others: PriceNote[] };

/** The list, split by the store where each thing was cheapest. The store with most to buy comes first. */
export function planStores(list: readonly ShoppingItem[], notes: readonly PriceNote[]) {
  const stores = new Map<string, { store: string; items: PricedItem[] }>();
  const unclear: ShoppingItem[] = [];
  const unpriced: ShoppingItem[] = [];
  for (const item of list) {
    const { prices, comparable } = rankPrices(pricesFor(item.ingredient_name, notes));
    const [best, ...others] = prices;
    if (!best) {
      unpriced.push(item);
    } else if (!comparable) {
      unclear.push(item);
    } else {
      const key = storeKey(best.store);
      const group = stores.get(key) ?? { store: best.store, items: [] };
      group.items.push({ item, best, others });
      stores.set(key, group);
    }
  }
  return {
    stores: [...stores.values()].sort((a, b) => b.items.length - a.items.length),
    unclear,
    unpriced,
  };
}

/** Things with a price that are not on the list, each once. */
export function otherPriced(list: readonly ShoppingItem[], notes: readonly PriceNote[]): string[] {
  const seen = new Set<string>();
  return notes
    .filter(({ item_name: name }) => {
      const key = foodKey(name);
      if (seen.has(key)) return false;
      seen.add(key);
      return !list.some((item) => isSameThing(item.ingredient_name, name));
    })
    .map((note) => note.item_name);
}

/** Stores to pick from: the ones used last, then well-known ones. */
export function storeChoices(notes: readonly PriceNote[]): string[] {
  const seen = new Set<string>();
  return [...notes.map((note) => note.store), ...COMMON_STORES]
    .filter((store) => {
      const key = storeKey(store);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, STORE_LIMIT);
}

/** "2.49 for 12", or "2.49" when the size is unknown. */
export function describePrice(note: PriceNote): string {
  const size = formatQuantity(note);
  return size ? `${note.price.toFixed(2)} for ${size}` : note.price.toFixed(2);
}

/** "0.21 each" or "3.98 per lb", in the unit of `like`. Null when the size is unknown. */
export function describeUnitPrice(note: PriceNote, like: PriceNote): string | null {
  const size = sizeOf(note);
  if (!size || sizeOf(like)?.kind !== size.kind) return null;
  const unit = like.unit === null ? null : toSingularUnit(like.unit);
  // The price of one gram says nothing.
  const step = unit === 'g' || unit === 'ml' ? 100 : 1;
  const cost = ((note.price * toBase(1, like.unit).amount) / size.amount) * step;
  if (unit === null || unit === 'piece') return `${cost.toFixed(2)} each`;
  return `${cost.toFixed(2)} per ${step === 1 ? '' : `${step} `}${unit}`;
}

/** Opens in Google Maps, which finds the way itself. */
export const mapLink = (place: string): string =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

const { quantity, unit } = ingredientSchema.shape;

export const priceSchema = z
  .object({
    store: z
      .string()
      .trim()
      .min(1, 'Choose or enter a store.')
      .max(60, 'Use 60 characters or fewer.'),
    price: z
      .string()
      .trim()
      .regex(/^\d{1,6}(\.\d{1,2})?$/, 'Enter a price like 4 or 4.50.')
      .refine((value) => Number(value) > 0, 'Enter a price like 4 or 4.50.'),
    quantity,
    unit,
  })
  .refine((values) => values.unit === '' || values.quantity !== '', {
    path: ['quantity'],
    message: 'Add an amount to go with the unit.',
  });

export type PriceValues = z.infer<typeof priceSchema>;

export function toPriceNote(
  values: PriceValues,
  about: { id: string; name: string; today: DateKey },
): NewPriceNote {
  return {
    id: about.id,
    item_name: about.name.trim(),
    store: values.store.replace(/\s+/g, ' '),
    price: Number(values.price),
    quantity: values.quantity === '' ? null : Number(values.quantity),
    unit: values.unit === '' ? null : toSingularUnit(values.unit),
    noted_on: about.today,
  };
}
