import { formatQuantity, toSingularUnit } from '@/features/inventory/quantity';
import { foodKeyOf, searchGroceries, withBrand } from '@/features/groceries/catalog';
import type { IngredientCategory, StorageLocation } from '@/services/inventory';
import type { Aisle, PastItem, ShoppingItem, StockItem } from '@/services/shopping';

import { allFoods, classifyFood, foodKey, kindForAisle, type FoodKind } from './foods';
import { aisles } from './options';

const SUGGESTION_LIMIT = 5;
const BUY_AGAIN_LIMIT = 6;

const aisleForCategory: Record<IngredientCategory, Aisle> = {
  fruits: 'produce',
  vegetables: 'produce',
  meat: 'meat_seafood',
  seafood: 'meat_seafood',
  dairy: 'dairy',
  eggs: 'dairy',
  grains: 'pantry',
  pasta: 'pantry',
  bread: 'bakery',
  frozen_foods: 'frozen',
  condiments: 'pantry',
  spices: 'pantry',
  beverages: 'pantry',
  snacks: 'pantry',
  other: 'other',
};

/** The list split by aisle, in walking order, without empty aisles. */
export function groupByAisle(items: readonly ShoppingItem[]) {
  return aisles
    .map((aisle) => ({ ...aisle, items: items.filter((item) => item.category === aisle.value) }))
    .filter((aisle) => aisle.items.length > 0);
}

/** Where someone put it last time, then what kind of food it is, then Other. */
export function chooseAisle(
  name: string,
  unit: string | null,
  known: { purchases: readonly PastItem[]; stock: readonly StockItem[] },
): Aisle {
  const key = foodKey(name);
  const past = known.purchases.find((item) => foodKey(item.name) === key)?.aisle;
  if (past) return past;
  const kind = classifyFood(name, unit);
  if (kind) return kind.aisle;
  const owned = known.stock.find((item) => foodKey(item.name) === key);
  return owned ? aisleForCategory[owned.category] : 'other';
}

/** Names that start with what is being typed, then names with a later word that does. */
export function suggestItems(
  typed: string,
  known: {
    list: readonly ShoppingItem[];
    purchases: readonly PastItem[];
    stock: readonly StockItem[];
  },
): string[] {
  const start = typed.trim().toLowerCase();
  if (start === '') return [];
  const branded = searchGroceries(typed, { onlyFood: false }).flatMap(({ grocery, brand }) =>
    brand ? [withBrand(grocery.name, brand)] : [],
  );
  const needed = known.list.filter((item) => !item.is_purchased);
  const names = without(needed, [
    ...known.purchases.map((item) => item.name),
    ...known.stock.map((item) => item.name),
    ...allFoods,
    // Only what has a brand in it: "oat" already found the rest.
    ...branded,
  ]).filter((name) => name.toLowerCase() !== start);
  const first = names.filter((name) => name.toLowerCase().startsWith(start));
  const later = names.filter(
    (name) =>
      !first.includes(name) && (name.toLowerCase().includes(` ${start}`) || branded.includes(name)),
  );
  return [...first, ...later].slice(0, SUGGESTION_LIMIT);
}

/** Bought or used up before, and in neither the kitchen nor the list now. */
export function buyAgain(known: {
  list: readonly ShoppingItem[];
  purchases: readonly PastItem[];
  stock: readonly StockItem[];
}): string[] {
  const here = new Set(
    known.stock.filter((item) => item.consumed_at === null).map((item) => foodKey(item.name)),
  );
  const usedUp = known.stock.filter((item) => item.consumed_at !== null).map((item) => item.name);
  return without(known.list, [...usedUp, ...known.purchases.map((item) => item.name)])
    .filter((name) => !here.has(foodKey(name)))
    .slice(0, BUY_AGAIN_LIMIT);
}

/** Each food once, leaving out what is on `list`. */
function without(list: readonly ShoppingItem[], names: readonly string[]): string[] {
  const seen = new Set(list.map((item) => foodKey(item.ingredient_name)));
  return names.filter((name) => {
    const key = foodKey(name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** What the kitchen already holds of something on the list, in words. Null when none. */
export function describeStock(name: string, stock: readonly StockItem[]): string | null {
  const key = foodKeyOf(name);
  const here = stock.filter((item) => item.consumed_at === null && foodKeyOf(item.name) === key);
  if (here.length === 0) return null;

  const totals = new Map<string, { quantity: number; unit: string | null }>();
  for (const { quantity, unit } of here) {
    // One unknown amount makes the total unknown.
    if (quantity === null) return 'In your kitchen';
    const same = unit === null ? '' : toSingularUnit(unit);
    const total = (totals.get(same)?.quantity ?? 0) + quantity;
    totals.set(same, { quantity: Math.round(total * 1000) / 1000, unit });
  }
  return `In your kitchen: ${[...totals.values()].map(formatQuantity).join(', ')}`;
}

/** What kind of thing an item is. Someone who moved it to another aisle knows better than the guess. */
export function kindOf(
  item: Pick<ShoppingItem, 'ingredient_name' | 'unit' | 'category'>,
): FoodKind {
  const guess = classifyFood(item.ingredient_name, item.unit);
  return guess?.aisle === item.category ? guess : kindForAisle(item.category);
}

/** Where something bought will probably be kept: where it was last time, or where most people do. */
export function suggestPlace(
  item: Pick<ShoppingItem, 'ingredient_name' | 'unit' | 'category'>,
  stock: readonly StockItem[],
): { place: StorageLocation | null; category: IngredientCategory } {
  const key = foodKeyOf(item.ingredient_name);
  const before = stock.find((owned) => foodKeyOf(owned.name) === key);
  if (before) return { place: before.storage_location, category: before.category };
  return kindOf(item);
}

/** Adds up the estimates people entered. Null when there are none, because prices are never invented. */
export function estimateCost(items: readonly ShoppingItem[], budget: number | null) {
  const priced = items.filter((item) => item.estimated_price !== null);
  if (priced.length === 0) return null;
  const cents = priced.reduce((sum, item) => sum + Math.round(item.estimated_price! * 100), 0);
  return {
    total: cents / 100,
    left: budget === null ? null : (Math.round(budget * 100) - cents) / 100,
    missing: items.length - priced.length,
  };
}
