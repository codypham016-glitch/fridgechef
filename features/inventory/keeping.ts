import { foodKey } from '@/features/shopping/foods';
import type { IngredientCategory, StorageLocation } from '@/services/inventory';
import { addDays, type DateKey } from '@/utils/dates';

/**
 * Typical keeping times, in days, for offering a use-by date when the package has none. They are
 * rough, cautious guides in the spirit of the USDA's FoodKeeper, never a judgment of safety. The
 * person always chooses: a suggestion becomes their own estimate only when they tap it.
 */
type Keeping = Partial<Record<StorageLocation, number>>;

/** By category, for food the table below doesn't name. No entry means too varied to guess. */
const byCategory: Partial<Record<IngredientCategory, Keeping>> = {
  fruits: { refrigerator: 7, freezer: 240, pantry: 5 },
  vegetables: { refrigerator: 7, freezer: 240, pantry: 7 },
  meat: { refrigerator: 2, freezer: 120 },
  seafood: { refrigerator: 2, freezer: 90 },
  dairy: { refrigerator: 7, freezer: 90 },
  eggs: { refrigerator: 21 },
  bread: { refrigerator: 7, freezer: 90, pantry: 4 },
  frozen_foods: { freezer: 90 },
  grains: { refrigerator: 4, freezer: 180, pantry: 365 },
  pasta: { refrigerator: 4, freezer: 60, pantry: 365 },
  condiments: { refrigerator: 60, pantry: 180 },
  spices: { pantry: 365 },
};

/**
 * By food, as foodKey spells it. Matched from the end of the name, like the food drawings, so
 * "whole milk" is milk but "milk chocolate" is not.
 */
const byFood: Record<string, Keeping> = {
  milk: { refrigerator: 7, freezer: 90 },
  'oat milk': { refrigerator: 7 },
  'almond milk': { refrigerator: 7 },
  cream: { refrigerator: 7 },
  'sour cream': { refrigerator: 14 },
  'cream cheese': { refrigerator: 14 },
  yogurt: { refrigerator: 14, freezer: 60 },
  butter: { refrigerator: 60, freezer: 270 },
  cheese: { refrigerator: 21, freezer: 180 },
  cheddar: { refrigerator: 28, freezer: 180 },
  parmesan: { refrigerator: 60 },
  mozzarella: { refrigerator: 7 },
  egg: { refrigerator: 21 },
  chicken: { refrigerator: 2, freezer: 270 },
  'ground beef': { refrigerator: 2, freezer: 120 },
  'ground turkey': { refrigerator: 2, freezer: 120 },
  'ground pork': { refrigerator: 2, freezer: 120 },
  steak: { refrigerator: 4, freezer: 270 },
  bacon: { refrigerator: 7, freezer: 30 },
  ham: { refrigerator: 5, freezer: 60 },
  sausage: { refrigerator: 2, freezer: 60 },
  tofu: { refrigerator: 5, freezer: 150 },
  salmon: { refrigerator: 2, freezer: 90 },
  shrimp: { refrigerator: 2, freezer: 180 },
  berry: { refrigerator: 3, freezer: 240 },
  strawberry: { refrigerator: 3, freezer: 240 },
  raspberry: { refrigerator: 2, freezer: 240 },
  blueberry: { refrigerator: 7, freezer: 240 },
  grape: { refrigerator: 7 },
  apple: { refrigerator: 30, pantry: 7 },
  banana: { pantry: 5, freezer: 90 },
  avocado: { refrigerator: 4, pantry: 4 },
  lemon: { refrigerator: 21, pantry: 7 },
  lime: { refrigerator: 21, pantry: 7 },
  orange: { refrigerator: 21, pantry: 7 },
  lettuce: { refrigerator: 5 },
  spinach: { refrigerator: 5, freezer: 240 },
  salad: { refrigerator: 3 },
  herb: { refrigerator: 7 },
  cilantro: { refrigerator: 7 },
  basil: { refrigerator: 5 },
  mushroom: { refrigerator: 5 },
  broccoli: { refrigerator: 5, freezer: 240 },
  carrot: { refrigerator: 21, freezer: 240 },
  celery: { refrigerator: 14 },
  cucumber: { refrigerator: 7 },
  'bell pepper': { refrigerator: 10 },
  tomato: { refrigerator: 7, pantry: 5 },
  potato: { pantry: 30 },
  'sweet potato': { pantry: 21 },
  onion: { refrigerator: 14, pantry: 30 },
  garlic: { pantry: 90 },
  tortilla: { refrigerator: 21, freezer: 180, pantry: 7 },
  bread: { refrigerator: 7, freezer: 90, pantry: 4 },
  rice: { pantry: 365 },
  'cooked rice': { refrigerator: 4, freezer: 180 },
  leftover: { refrigerator: 3, freezer: 90 },
  hummus: { refrigerator: 7 },
  salsa: { refrigerator: 14 },
  ketchup: { refrigerator: 180 },
  mustard: { refrigerator: 365 },
  mayonnaise: { refrigerator: 60 },
};

export type TypicalKeeping = {
  days: number;
  /** Whether the time is for this very food, or only for its category. */
  basis: 'food' | 'category';
};

function findFood(name: string): Keeping | null {
  const words = foodKey(name).split(' ').filter(Boolean);
  for (let start = 0; start < words.length; start++) {
    const key = words.slice(start).join(' ');
    if (Object.hasOwn(byFood, key)) return byFood[key]!;
  }
  return null;
}

/** How long food like this usually keeps in that place, or null when there is no fair guess. */
export function typicalKeeping(
  name: string,
  category: IngredientCategory,
  location: StorageLocation,
): TypicalKeeping | null {
  const food = findFood(name);
  if (food) {
    // A food we know, kept somewhere the table doesn't cover, gets no guess from its category:
    // potatoes in the freezer are not "vegetables in the freezer".
    const days = food[location];
    return days === undefined ? null : { days, basis: 'food' };
  }
  const days = byCategory[category]?.[location];
  return days === undefined ? null : { days, basis: 'category' };
}

export type SuggestedDate = TypicalKeeping & { date: DateKey; from: 'bought' | 'today' };

/** A use-by date to offer, counted from the day it was bought, or from today. */
export function suggestUseBy(
  input: {
    name: string;
    category: IngredientCategory;
    location: StorageLocation;
    purchaseDate: DateKey | '';
  },
  today: DateKey,
): SuggestedDate | null {
  if (input.name.trim() === '') return null;
  const keeping = typicalKeeping(input.name, input.category, input.location);
  if (!keeping) return null;
  // A purchase date in the future is a typo, so it doesn't count.
  const bought = input.purchaseDate !== '' && input.purchaseDate <= today;
  const start = bought ? input.purchaseDate : today;
  return { ...keeping, date: addDays(start, keeping.days), from: bought ? 'bought' : 'today' };
}

/** "about 2 days", "about a week", "about 3 months". */
export function describeKeeping(days: number): string {
  if (days === 1) return 'about a day';
  if (days < 7) return `about ${days} days`;
  if (days < 14) return 'about a week';
  if (days < 30) return `about ${Math.round(days / 7)} weeks`;
  if (days < 60) return 'about a month';
  if (days < 365) return `about ${Math.round(days / 30)} months`;
  return 'about a year';
}
