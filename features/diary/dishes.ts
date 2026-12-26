import type { Eaten } from './diary';

/** One row of assets/data/dishes.json: USDA id, name, [calories, protein, carbs, fat] in 100 g, the usual grams, named amounts. */
type DishRow = [
  id: number,
  name: string,
  per100: [number, number, number, number],
  usual: number | null,
  portions: [string, number][],
];

export type Dish = {
  id: number;
  name: string;
  per100: Record<'calories' | 'protein' | 'carbs' | 'fat', number>;
  /** What people eat of it when they don't say how much, in grams. */
  usual: number | null;
  /** "1 slice" and what it weighs. */
  portions: readonly { label: string; grams: number }[];
};
type Indexed = { dish: Dish; head: string[]; all: string[] };
/** Thousands of foods and dishes, ready to search. */
export type DishTable = readonly Indexed[];

const LITTLE = new Set('with and or of the a an in on some from as to my'.split(' '));

/** Two words are the same when only their plural differs. */
const stem = (word: string) =>
  word.length > 3
    ? word
        .replace(/(..)ies?$/, '$1y')
        .replace(/([^su])s$/, '$1')
        .replace(/(sh|ch|x|o)e$/, '$1')
    : word;

const wordsOf = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f'’]/g, '')
    .split(/[^a-z0-9%&]+/)
    .filter((word) => word && !LITTLE.has(word))
    .map(stem);

export const readDishes = (rows: readonly DishRow[]): DishTable =>
  rows.map(([id, name, [calories, protein, carbs, fat], usual, portions]) => ({
    dish: {
      id,
      name,
      per100: { calories, protein, carbs, fat },
      usual,
      portions: portions.map(([label, grams]) => ({ label, grams })),
    },
    head: wordsOf(name.split(',')[0]!),
    all: wordsOf(name),
  }));

/** Everyday words, and what the USDA calls the same thing. */
const everydayWords: Readonly<Record<string, string>> = {
  coke: 'soft drink cola',
  cola: 'soft drink cola',
  'coca cola': 'soft drink cola',
  pepsi: 'soft drink cola',
  'diet coke': 'soft drink cola diet',
  soda: 'soft drink',
  fries: 'potato french fries',
  chips: 'potato chips',
  toast: 'bread toasted',
  egg: 'egg whole cooked',
  'boiled egg': 'egg whole boiled',
  'hard boiled egg': 'egg whole boiled',
  'poached egg': 'egg whole boiled',
  'scrambled egg': 'egg omelet scrambled',
  omelette: 'egg omelet',
  burger: 'hamburger',
  donut: 'doughnut',
  'spring roll': 'egg roll pork beef',
  'egg roll': 'egg roll pork beef',
  spaghetti: 'pasta cooked',
  'mac cheese': 'macaroni noodles cheese',
  salmon: 'fish salmon',
  tuna: 'fish tuna',
  cod: 'fish cod',
  tilapia: 'fish tilapia',
  tofu: 'soybean curd',
  yoghurt: 'yogurt',
  chocolate: 'chocolate candy',
  salad: 'lettuce salad',
  latte: 'coffee latte',
  'coffee milk': 'coffee pre-lightened',
  'coffee cream': 'coffee pre-lightened',
  'coffee sugar': 'coffee pre-sweetened sugar',
  'coffee milk sugar': 'coffee pre-lightened pre-sweetened sugar',
  'coffee cream sugar': 'coffee pre-lightened pre-sweetened sugar',
  cappuccino: 'coffee cappuccino',
  espresso: 'coffee espresso',
  'hash brown': 'potato hash brown',
  'protein shake': 'nutritional drink shake high protein',
  pizza: 'pizza cheese restaurant medium crust',
  oreo: 'cookie chocolate sandwich',
  pbj: 'peanut butter jelly sandwich',
  porridge: 'oatmeal',
  tea: 'tea hot leaf black',
  prawn: 'shrimp',
  courgette: 'zucchini',
  aubergine: 'eggplant',
};
const alsoCalled = new Map(
  Object.entries(everydayWords).map(([said, usda]) => [wordsOf(said).join(' '), wordsOf(usda)]),
);

/** Ways of preparing that people name when they mean them. Without the word, the plain food comes first. */
const SPECIAL = new Set(
  wordsOf(
    'dried canned candied fried baked creamed deviled benedict pickled frozen dry nonfat reduced low light free sodium sugar decaffeinated imitation meatless nonalcoholic stuffed sandwich vegetables evaporated malted stewed margarine butter oil sauce cheese dip dressing lard',
  ),
);
const PLAIN = new Set(['raw', 'plain', 'cooked']);

function rank(query: readonly string[], { head, all }: Indexed): { cover: number; score: number } {
  let hits = 0;
  let exact = 0;
  for (const word of query) {
    if (all.includes(word)) exact += 1;
    else if (word.length < 3 || !all.some((other) => other.startsWith(word))) continue;
    hits += 1;
  }
  const extra = all.filter((word) => !query.includes(word));
  return {
    cover: hits / query.length,
    score:
      (hits * 10 + exact * 2) / query.length +
      (head.filter((word) => query.includes(word)).length / Math.max(head.length, 1)) * 4 +
      (query.includes(head[0]!) ? 1 : 0) -
      extra.length * 0.35 +
      extra.filter((word) => PLAIN.has(word)).length * 0.3 -
      extra.filter((word) => SPECIAL.has(word)).length * 0.5,
  };
}

function search(table: DishTable, text: string, leastCover: number) {
  const words = wordsOf(text);
  if (words.join('').length < 2) return [];
  const matches = (query: readonly string[]) =>
    table
      .map((entry) => ({ dish: entry.dish, ...rank(query, entry) }))
      .filter(({ cover }) => cover >= leastCover)
      .sort((a, b) => b.score - a.score);
  const other = alsoCalled.get(words.join(' '));
  if (!other) return matches(words);
  // What the word usually means comes first, and everything else with that word after it.
  return [
    ...new Map([...matches(other), ...matches(words)].map((one) => [one.dish.id, one])).values(),
  ];
}

/** Foods and dishes with all of these words, best match first. */
export const searchDishes = (table: DishTable, text: string, limit = 12): Dish[] =>
  search(table, text, 1)
    .slice(0, limit)
    .map(({ dish }) => dish);

/** The food that all of these words name, or null. A wrong number is worse than none. */
export const findDish = (table: DishTable, name: string): Dish | null =>
  search(table, name, 1)[0]?.dish ?? null;

/**
 * For names the AI gives, best first. It describes food more exactly than the table does, so the last
 * resort is a name with a word too many, as long as every word that names the food itself is there.
 */
export function findDescribed(table: DishTable, names: readonly string[]): Dish | null {
  for (const name of names) {
    const dish = findDish(table, name);
    if (dish) return dish;
  }
  for (const name of names) {
    const words = wordsOf(name);
    const close = words.length >= 3 ? search(table, name, 0.66)[0]?.dish : undefined;
    if (close && wordsOf(close.name.split(',')[0]!).every((word) => words.includes(word)))
      return close;
  }
  return null;
}

/** "Toast with butter" is two foods unless the table, or everyday speech, has them as one. */
export function isOneFood(name: string, dish: Dish): boolean {
  const words = wordsOf(name);
  return (
    alsoCalled.has(words.join(' ')) ||
    (/\b(and|with)\b/.test(dish.name) &&
      wordsOf(dish.name.split(/,|\b(?:and|with)\b/)[0]!).every((word) => words.includes(word)) &&
      wordsOf(dish.name).length <= words.length + 1)
  );
}

const WHOLE = /\b(whole|item|sandwich|medium|regular|any size)\b|^1 (piece|nut)\b/;
const MEASURED = /slice|cup|spoon|\boz\b|package|bag|\bthin\b/;

/** What "3" of it means when no unit is said: three eggs, three strawberries. Null for rice. */
export function wholeOne(dish: Dish): Portion | null {
  const [food = ''] = wordsOf(dish.name.split(',')[0]!).slice(-1);
  const usual = dish.usual ?? 100;
  const named = dish.portions
    .filter(({ label }) => !MEASURED.test(label))
    .sort((a, b) => Math.abs(a.grams - usual) - Math.abs(b.grams - usual));
  return (
    named.find(({ label }) => wordsOf(label).includes(food)) ??
    named.find(({ label }) => WHOLE.test(label)) ??
    null
  );
}

const OUNCE = 28.35;
export type Portion = { label: string; grams: number };

/** The amounts to choose from. Weights are always there, because everything can be weighed. */
export const portionsOf = (dish: Dish): Portion[] => [
  ...dish.portions,
  { label: 'grams', grams: 1 },
  { label: 'ounces', grams: OUNCE },
];

/** Two slices, but never forty chips. */
const COUNTS = [0.5, 1, 1.5, 2, 3, 4];

/** A named amount close to what people usually eat, or the usual weight itself. */
export function usualPortion(dish: Dish): { portion: Portion; count: number } {
  const usual = dish.usual ?? dish.portions[0]?.grams ?? 100;
  const best = dish.portions
    .filter(({ label }) => !/calorie|school|\bthin\b/i.test(label))
    .flatMap((portion) =>
      COUNTS.map((count) => ({
        portion,
        count,
        // Close to the usual weight, few of them, and in few words: "2 pieces", not "1½ personal size pizzas".
        cost:
          Math.abs(Math.log((count * portion.grams) / usual)) +
          (count < 1 ? 0.3 : (count - 1) * 0.15) +
          portion.label.length * 0.01,
      })),
    )
    .sort((a, b) => a.cost - b.cost)[0];
  if (best && best.cost < 0.6) return { portion: best.portion, count: best.count };
  return { portion: { label: 'grams', grams: 1 }, count: Math.round(usual) };
}

const countWords = (count: number) => (count === 0.5 ? 'Half' : String(count).replace('.5', '½'));

/** "2 × 1 slice" reads badly, so: "1 slice", "2 slices", "150 g". */
export function describeAmount(count: number, { label }: Portion): string {
  if (label === 'grams') return `${count} g`;
  if (label === 'ounces') return `${count} oz`;
  if (count === 1) return label;
  const name = label.replace(/^1 /, '');
  if (count < 1) return `${countWords(count).replace(/^0½$/, 'Half')} ${name}`;
  const plural =
    /^(cup|slice|piece|egg|nut|doughnut|bottle|can|pouch|bowl|bar|cookie|tablespoon|teaspoon)$/;
  if (name === 'whole') return `${countWords(count)} whole`;
  return plural.test(name)
    ? `${countWords(count)} ${name}s`
    : `${countWords(count)} \u00d7 ${name}`;
}

const oneDecimal = (value: number) => Math.round(value * 10) / 10;

export function eatenOfDish({ per100 }: Dish, grams: number): Eaten {
  const part = (value: number) => oneDecimal((value * grams) / 100);
  return {
    calories: Math.round((per100.calories * grams) / 100),
    protein: part(per100.protein),
    carbs: part(per100.carbs),
    fat: part(per100.fat),
    is_partial: false,
  };
}
