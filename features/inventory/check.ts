import type { StockItem } from '@/services/shopping';

/** What people buy again without thinking, so it is the first to go on the list. */
const EVERYDAY: ReadonlySet<StockItem['category']> = new Set([
  'dairy',
  'eggs',
  'bread',
  'fruits',
  'vegetables',
]);

const placeOrder = { refrigerator: 0, pantry: 1, freezer: 2 } as const;

/** The kitchen in the order you would look through it: what runs out fastest is on top. */
export function toCheck(stock: readonly StockItem[]): StockItem[] {
  return stock
    .filter((item) => item.consumed_at === null)
    .sort(
      (a, b) =>
        placeOrder[a.storage_location] - placeOrder[b.storage_location] ||
        Number(EVERYDAY.has(b.category)) - Number(EVERYDAY.has(a.category)) ||
        a.name.localeCompare(b.name),
    );
}
