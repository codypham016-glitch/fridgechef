import type { StockItem } from '@/services/shopping';
import { findConflicts } from '@/supabase/functions/_shared/food-rules';
import type { DateKey } from '@/utils/dates';

import { matchKey, matchKeys } from './match';

type Swap = {
  /** The food to use, as the grocery list calls it. */
  use: string;
  /** How much, compared with what the recipe asks for. */
  how: string;
  /** What changes about the dish. */
  effect: string;
};

/**
 * What can stand in for an ingredient, and what it does to the dish. Common kitchen knowledge. A swap that only works in some dishes says so.
 */
const swaps: Readonly<Record<string, readonly Swap[]>> = {
  butter: [
    {
      use: 'Olive oil',
      how: 'Use three quarters as much',
      effect: 'Fine for frying. Bakes softer and tastes of olive.',
    },
    { use: 'Margarine', how: 'Use the same amount', effect: 'Works the same, a little less rich.' },
  ],
  milk: [
    {
      use: 'Oat milk',
      how: 'Use the same amount',
      effect: 'Slightly sweeter. Fine for sauces and baking.',
    },
    {
      use: 'Yogurt',
      how: 'Thin it with the same amount of water',
      effect: 'Tangier. Good in batters, can split in hot sauces.',
    },
  ],
  egg: [
    {
      use: 'Applesauce',
      how: '1/4 cup for each egg',
      effect: 'Only for baking. Denser, and it won’t set like an egg.',
    },
  ],
  cheddar: [
    {
      use: 'Mozzarella',
      how: 'Use the same amount',
      effect: 'Stretchier and milder. Add a pinch of salt.',
    },
    { use: 'Monterey Jack', how: 'Use the same amount', effect: 'Melts just as well, milder.' },
  ],
  parmesan: [
    { use: 'Pecorino', how: 'Use a little less', effect: 'Saltier and sharper.' },
    { use: 'Cheddar', how: 'Use the same amount', effect: 'Melts more and tastes milder.' },
  ],
  feta: [{ use: 'Goat cheese', how: 'Use the same amount', effect: 'Creamier and less salty.' }],
  cream: [
    {
      use: 'Milk',
      how: 'Use the same amount',
      effect: 'Thinner and less rich. Don’t let it boil.',
    },
  ],
  'sour cream': [
    { use: 'Greek yogurt', how: 'Use the same amount', effect: 'Tangier and lighter.' },
    { use: 'Yogurt', how: 'Use the same amount', effect: 'Thinner and tangier.' },
  ],
  yogurt: [{ use: 'Sour cream', how: 'Use a little less', effect: 'Richer and less sharp.' }],
  spinach: [
    { use: 'Kale', how: 'Use the same amount', effect: 'Chewier. Cook it a few minutes longer.' },
    { use: 'Swiss chard', how: 'Use the same amount', effect: 'Earthier. Cook the stems first.' },
  ],
  lettuce: [{ use: 'Spinach', how: 'Use the same amount', effect: 'Softer, with less crunch.' }],
  onion: [
    { use: 'Shallots', how: 'About three for one onion', effect: 'Sweeter and milder.' },
    { use: 'Leeks', how: 'One leek for one onion', effect: 'Milder. Wash the sand out first.' },
    {
      use: 'Green onions',
      how: 'About five for one onion',
      effect: 'Fresher and quicker to cook.',
    },
  ],
  'red onion': [
    { use: 'Onions', how: 'Use the same amount', effect: 'Sharper when raw. Rinse the slices.' },
  ],
  scallion: [{ use: 'Chives', how: 'Use half as much', effect: 'Milder. Add them at the end.' }],
  garlic: [
    {
      use: 'Garlic powder',
      how: '1/8 teaspoon for each clove',
      effect: 'Flatter, but it does the job.',
    },
  ],
  celery: [{ use: 'Carrots', how: 'Use the same amount', effect: 'Sweeter, with less bite.' }],
  carrot: [
    { use: 'Sweet potatoes', how: 'Use the same amount', effect: 'Softer and sweeter.' },
    { use: 'Parsnips', how: 'Use the same amount', effect: 'Nuttier and sweeter.' },
  ],
  broccoli: [
    {
      use: 'Cauliflower',
      how: 'Use the same amount',
      effect: 'Milder. Cooks in about the same time.',
    },
    { use: 'Green beans', how: 'Use the same amount', effect: 'Snappier. Trim the ends.' },
  ],
  'bell pepper': [
    {
      use: 'Zucchini',
      how: 'Use the same amount',
      effect: 'Softer and less sweet. Not for stuffing whole.',
    },
  ],
  zucchini: [
    { use: 'Yellow squash', how: 'Use the same amount', effect: 'Hardly any difference.' },
  ],
  tomato: [
    {
      use: 'Canned tomatoes',
      how: '1/2 cup for each tomato',
      effect: 'Good in anything cooked, not in salads.',
    },
  ],
  'crushed tomato': [
    {
      use: 'Tomatoes',
      how: 'About six for one can',
      effect: 'Fresher and thinner. Simmer it longer.',
    },
    {
      use: 'Tomato sauce',
      how: 'Use the same amount',
      effect: 'Smoother, and often salted already.',
    },
  ],
  'tomato sauce': [
    { use: 'Crushed tomatoes', how: 'Use the same amount', effect: 'Chunkier. Add salt.' },
  ],
  potato: [
    {
      use: 'Sweet potatoes',
      how: 'Use the same amount',
      effect: 'Sweeter, and a little quicker to cook.',
    },
  ],
  mushroom: [
    { use: 'Zucchini', how: 'Use the same amount', effect: 'Milder. Cook the water off first.' },
  ],
  pea: [{ use: 'Corn', how: 'Use the same amount', effect: 'Sweeter and crunchier.' }],
  chicken: [
    { use: 'Turkey', how: 'Use the same amount', effect: 'Leaner. Cook it to 165°F (74°C) too.' },
    { use: 'Firm tofu', how: 'Use the same amount', effect: 'Milder. Press and brown it first.' },
  ],
  'ground beef': [
    {
      use: 'Ground turkey',
      how: 'Use the same amount',
      effect: 'Leaner. Cook it to 165°F (74°C).',
    },
    {
      use: 'Lentils',
      how: 'Half the weight, before cooking',
      effect: 'Softer, without meat. Cook them first.',
    },
  ],
  'sirloin steak': [
    { use: 'Chicken', how: 'Use the same amount', effect: 'Milder. Cook it to 165°F (74°C).' },
  ],
  salmon: [
    { use: 'Trout', how: 'Use the same amount', effect: 'Thinner, so start checking earlier.' },
  ],
  bacon: [{ use: 'Ham', how: 'Use the same amount', effect: 'Less crisp and less smoky.' }],
  bread: [{ use: 'Bagels', how: 'One for two slices', effect: 'Chewier.' }],
  tortilla: [
    {
      use: 'Pita',
      how: 'One for each tortilla',
      effect: 'Thicker, and it folds less easily.',
    },
  ],
  spaghetti: [
    {
      use: 'Pasta',
      how: 'Use the same weight',
      effect: 'Any shape works. Check the time on the bag.',
    },
  ],
  pasta: [
    { use: 'Rice', how: 'Use the same weight', effect: 'Good in soups. Not in a baked pasta.' },
  ],
  rice: [
    { use: 'Quinoa', how: 'Use the same amount', effect: 'Nuttier, and ready a little sooner.' },
    { use: 'Couscous', how: 'Use the same amount', effect: 'Ready in five minutes. Softer.' },
  ],
  'arborio rice': [
    { use: 'Rice', how: 'Use the same amount', effect: 'Less creamy, but still good.' },
  ],
  oat: [
    {
      use: 'Granola',
      how: 'Use the same amount',
      effect: 'Only for toppings. It is sweet already.',
    },
  ],
  'chicken broth': [
    { use: 'Vegetable broth', how: 'Use the same amount', effect: 'Lighter, without meat.' },
    {
      use: 'Bouillon cubes',
      how: 'One cube and a cup of water',
      effect: 'Saltier. Hold back the salt.',
    },
  ],
  'vegetable broth': [
    { use: 'Chicken broth', how: 'Use the same amount', effect: 'Richer.' },
    {
      use: 'Bouillon cubes',
      how: 'One cube and a cup of water',
      effect: 'Saltier. Hold back the salt.',
    },
  ],
  'soy sauce': [{ use: 'Tamari', how: 'Use the same amount', effect: 'Tastes nearly the same.' }],
  'olive oil': [
    {
      use: 'Vegetable oil',
      how: 'Use the same amount',
      effect: 'More neutral. Good for high heat.',
    },
  ],
  'vegetable oil': [
    {
      use: 'Olive oil',
      how: 'Use the same amount',
      effect: 'Adds some flavor. Keep the heat a little lower.',
    },
  ],
  lemon: [
    { use: 'Limes', how: 'One and a half for each lemon', effect: 'Sharper, with its own flavor.' },
    {
      use: 'White vinegar',
      how: '1 tablespoon for the juice of half a lemon',
      effect: 'Sour, without the fruit.',
    },
  ],
  lime: [{ use: 'Lemons', how: 'Use the same amount', effect: 'Softer and a bit sweeter.' }],
  honey: [
    { use: 'Maple syrup', how: 'Use the same amount', effect: 'Thinner, with a caramel taste.' },
    { use: 'Sugar', how: 'Use the same amount', effect: 'Sweeter, without the honey taste.' },
  ],
  sugar: [
    {
      use: 'Honey',
      how: 'Use three quarters as much',
      effect: 'Moister. Browns faster in the oven.',
    },
  ],
  mayonnaise: [{ use: 'Greek yogurt', how: 'Use the same amount', effect: 'Tangier and lighter.' }],
  'black bean': [
    { use: 'Kidney beans', how: 'Use the same amount', effect: 'Firmer, otherwise much the same.' },
  ],
  'kidney bean': [
    { use: 'Black beans', how: 'Use the same amount', effect: 'Softer, otherwise much the same.' },
  ],
  'cannellini bean': [
    { use: 'Chickpeas', how: 'Use the same amount', effect: 'Firmer and nuttier.' },
  ],
  strawberry: [
    {
      use: 'Blueberries',
      how: 'Use the same amount',
      effect: 'Works anywhere the berries go on top.',
    },
    { use: 'Bananas', how: 'Use the same amount', effect: 'Sweeter and creamier.' },
  ],
  apple: [{ use: 'Pears', how: 'Use the same amount', effect: 'Softer and juicier.' }],
  ginger: [
    {
      use: 'Ginger powder',
      how: '1/4 teaspoon for each tablespoon',
      effect: 'Warmer and less fresh.',
    },
  ],
};

export type OfferedSwap = Swap & { atHome: boolean };

/** Swaps for an ingredient, what is at home first. Never one that goes against an allergy or diet. */
export function swapsFor(
  ingredient: string,
  stock: readonly StockItem[],
  limits: { allergies: readonly string[]; dietary_preferences: readonly string[] },
  today: DateKey,
): OfferedSwap[] {
  const key = matchKey(ingredient);
  const here = new Set(
    stock
      .filter(
        (item) =>
          item.consumed_at === null && (!item.expiration_date || item.expiration_date >= today),
      )
      .flatMap((item) => matchKeys(item.name)),
  );
  return (Object.hasOwn(swaps, key) ? swaps[key]! : [])
    .filter(
      ({ use }) =>
        findConflicts({ title: '', ingredients: [{ name: use, swap: null }], steps: [] }, [
          ...limits.allergies,
          ...limits.dietary_preferences,
        ]).length === 0,
    )
    .map((swap) => ({ ...swap, atHome: here.has(matchKey(swap.use)) }))
    .sort((a, b) => Number(b.atHome) - Number(a.atHome));
}

/** Everything the table mentions, so a test can check the names against the grocery list. */
export const swapNames = Object.entries(swaps).flatMap(([key, options]) =>
  options.map(({ use }) => ({ key, use })),
);
