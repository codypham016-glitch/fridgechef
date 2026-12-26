import { findGrocery, splitBrand } from '@/features/groceries/catalog';
import { classifyFood, foodKey } from '@/features/shopping/foods';
import { chooseAisle } from '@/features/shopping/list';
import type { MissingItem, Recipe, RecipeIngredient } from '@/services/recipes';
import type { PastItem, ShoppingItem, StockItem } from '@/services/shopping';
import { daysBetween, type DateKey } from '@/utils/dates';
import { ATTENTION_DAYS } from '@/features/inventory/freshness';

import { fromBase, roundAmount, toBase } from './units';

/** Always assumed to be at home. The recipe page says so. */
export const STAPLES: ReadonlySet<string> = new Set([
  'salt',
  'pepper',
  'black pepper',
  'salt and pepper',
  'water',
]);

/** Words that don't change what a food is: "baby spinach" will do for "spinach". */
const DESCRIBING = new Set(
  'baby fresh freshly organic large small medium ripe boneless skinless raw plain unsalted salted extra virgin jasmine basmati chopped diced sliced minced grated shredded cooked leftover'.split(
    ' ',
  ),
);

/** The same for names that mean the same food. Never looser: soy milk must not count as milk. */
export function matchKey(name: string): string {
  const words = foodKey(name.replace(/\([^)]*\)|,.*$/g, ' ')).split(' ');
  const essential = words.filter((word) => word && !DESCRIBING.has(word));
  return (essential.length > 0 ? essential : words).join(' ');
}

/**
 * Every name that food from the kitchen answers to in a recipe: "Horizon Organic whole milk" is whole
 * milk, and milk. Only this way round, so a recipe that asks for whole milk isn't given any milk.
 */
export function matchKeys(owned: string): readonly string[] {
  const { name, brand } = splitBrand(owned);
  const key = matchKey(name);
  const standsFor = (findGrocery(name) ?? findGrocery(key))?.standsFor;
  return [
    ...new Set([
      key,
      ...(brand ? [matchKey(owned)] : []),
      ...(standsFor ? [matchKey(standsFor)] : []),
    ]),
  ];
}

export type Status =
  | 'have'
  /** At home, but nobody recorded how much, or in a unit that can't be compared. */
  | 'check'
  /** At home, but not enough. */
  | 'short'
  /** At home, but past its date. Whether it is still good is for the person to decide. */
  | 'past'
  | 'missing'
  /** Salt, pepper, water, or something this person never runs out of. */
  | 'staple';

export type MatchedIngredient = RecipeIngredient & {
  status: Status;
  /** For the asked number of servings. */
  needed: number | null;
  /** What is at home when that is less than needed, in the recipe's unit. */
  atHome: number | null;
  /** Days left on the food that will be used, when it has a date this week. */
  daysLeft: number | null;
};

export type RecipeMatch = {
  ingredients: MatchedIngredient[];
  /** Essential ingredients that are not staples. */
  total: number;
  /** How many of those are at home. */
  have: number;
  /** Essential ingredients to buy. */
  missing: MatchedIngredient[];
  /** Names of food to use this week, soonest first. */
  usesSoon: string[];
};

const isHere = (status: Status) => status === 'have' || status === 'check';

/** What someone never runs out of, by the names a recipe may use for it. */
export const alwaysKeys = (alwaysHome: readonly string[]): ReadonlySet<string> =>
  new Set(alwaysHome.flatMap(matchKeys));

/** Compares a recipe with the kitchen. Says "have" only when nothing suggests otherwise. */
export function matchRecipe(
  recipe: Pick<Recipe, 'servings' | 'ingredients'>,
  stock: readonly StockItem[],
  today: DateKey,
  servings = recipe.servings,
  /** Food that is there even when the kitchen's list doesn't have it, or not enough of it. */
  alwaysHome: readonly string[] = [],
): RecipeMatch {
  const here = stock
    .filter((item) => item.consumed_at === null)
    .map((item) => ({ ...item, keys: matchKeys(item.name) }));
  const always = alwaysKeys(alwaysHome);
  const ingredients = recipe.ingredients.map((ingredient): MatchedIngredient => {
    const needed =
      ingredient.quantity === null ? null : (ingredient.quantity * servings) / recipe.servings;
    const key = matchKey(ingredient.ingredient_name);
    const base = { ...ingredient, needed, atHome: null, daysLeft: null };
    if (STAPLES.has(key)) return { ...base, status: 'staple' };

    const owned = here.filter((item) => item.keys.includes(key));
    const usable = owned.filter((item) => !item.expiration_date || item.expiration_date >= today);
    if (usable.length === 0) {
      if (owned.length > 0) return { ...base, status: 'past' };
      return { ...base, status: always.has(key) ? 'staple' : 'missing' };
    }

    const days = usable.flatMap((item) =>
      item.expiration_date ? [daysBetween(today, item.expiration_date)] : [],
    );
    const soonest = Math.min(...days);
    const daysLeft = soonest <= ATTENTION_DAYS ? soonest : null;
    if (needed === null) return { ...base, daysLeft, status: 'have' };

    const want = toBase(needed, ingredient.unit);
    const amounts = usable.map((item) =>
      item.quantity === null ? null : toBase(item.quantity, item.unit),
    );
    const total = amounts.reduce(
      (sum, amount) => sum + (amount?.kind === want.kind ? amount.amount : 0),
      0,
    );
    // A little rounding between ounces and grams shouldn't send anyone to the store.
    if (total >= want.amount * 0.98) return { ...base, daysLeft, status: 'have' };
    if (amounts.some((amount) => amount?.kind !== want.kind)) {
      return { ...base, daysLeft, status: 'check' };
    }
    if (always.has(key)) return { ...base, daysLeft, status: 'staple' };
    return { ...base, daysLeft, atHome: fromBase(total, ingredient.unit), status: 'short' };
  });

  const counted = ingredients.filter((item) => item.is_essential && item.status !== 'staple');
  return {
    ingredients,
    total: counted.length,
    have: counted.filter((item) => isHere(item.status)).length,
    missing: counted.filter((item) => !isHere(item.status)),
    usesSoon: ingredients
      .filter((item) => item.daysLeft !== null)
      .sort((a, b) => a.daysLeft! - b.daysLeft!)
      .map((item) => item.ingredient_name),
  };
}

/** The most servings the servings picker offers. */
export const MAX_SERVINGS = 20;

export type Enough = {
  /** How many servings the kitchen has food for. Stops counting at MAX_SERVINGS. */
  servings: number;
  /** What there is too little of for one serving more. */
  runsOut: string[];
  /** At home, but in an amount nobody recorded or that can't be compared. */
  unsure: string[];
};

/** How much of a recipe the kitchen can make as it is. */
export function enoughFor(
  recipe: Pick<Recipe, 'servings' | 'ingredients'>,
  stock: readonly StockItem[],
  today: DateKey,
  alwaysHome: readonly string[] = [],
): Enough {
  const names = (items: readonly MatchedIngredient[]) => items.map((item) => item.ingredient_name);
  let match = matchRecipe(recipe, stock, today, 1, alwaysHome);
  const unsure = names(
    match.ingredients.filter(({ is_essential, status }) => is_essential && status === 'check'),
  );
  let servings = 0;
  while (match.missing.length === 0 && servings < MAX_SERVINGS) {
    servings += 1;
    match = matchRecipe(recipe, stock, today, servings + 1, alwaysHome);
  }
  return { servings, runsOut: names(match.missing), unsure };
}

export type Availability = 'ready' | 'almost' | 'shopping';

export function availabilityOf({ missing }: Pick<RecipeMatch, 'missing'>): Availability {
  if (missing.length === 0) return 'ready';
  return missing.length <= 2 ? 'almost' : 'shopping';
}

/** Spoonfuls and pinches say how much to cook with, not how much to buy. */
const KITCHEN_MEASURES = new Set(['tsp', 'teaspoon', 'tbsp', 'tablespoon', 'cup']);
const COOKING_COUNTS = new Set(['clove', 'slice', 'pinch', 'handful', 'sprig', 'stalk', 'dash']);

function toBuy(item: MatchedIngredient): Pick<MissingItem, 'quantity' | 'unit'> {
  const unit = item.unit?.toLowerCase().replace(/s$/, '') ?? null;
  if (item.needed === null || (unit && (KITCHEN_MEASURES.has(unit) || COOKING_COUNTS.has(unit)))) {
    return { quantity: null, unit: null };
  }
  const quantity = roundAmount(item.needed - (item.atHome ?? 0), item.unit);
  // Nobody buys a third of an onion.
  return item.unit === null
    ? { quantity: Math.ceil(quantity), unit }
    : { quantity, unit: item.unit };
}

/** What to put on the shopping list, leaving out what is already on it. */
export function toShopping(
  missing: readonly MatchedIngredient[],
  known: {
    list: readonly ShoppingItem[];
    purchases: readonly PastItem[];
    stock: readonly StockItem[];
  },
): MissingItem[] {
  const listed = new Set(
    known.list
      .filter((item) => !item.is_purchased)
      .flatMap((item) => matchKeys(item.ingredient_name)),
  );
  const items = new Map<string, MissingItem>();
  for (const item of missing) {
    const key = matchKey(item.ingredient_name);
    if (listed.has(key) || items.has(key)) continue;
    items.set(key, {
      name: item.ingredient_name,
      category: chooseAisle(item.ingredient_name, item.unit, known),
      ...toBuy(item),
    });
  }
  return [...items.values()];
}

/** The kitchen's own category for a food, or the best guess from its name. */
export function categoryOf(name: string, stock: readonly StockItem[]) {
  const key = matchKey(name);
  return (
    stock.find((item) => matchKeys(item.name).includes(key))?.category ??
    classifyFood(name)?.category ??
    'other'
  );
}
