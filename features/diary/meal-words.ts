import {
  findDish,
  isOneFood,
  portionsOf,
  usualPortion,
  wholeOne,
  type Dish,
  type DishTable,
  type Portion,
} from './dishes';

/** How much of a dish: a named amount and how many of it. */
export type Amount = { portion: Portion; count: number };
export type SaidFood = {
  /** The food as they wrote it, without the amount. */
  name: string;
  dish: Dish | null;
  amount: Amount | null;
  /** False when they didn't say how much, so the usual amount stands in. */
  said: boolean;
};

const MAX_FOODS = 25;
const OPENING =
  /^(?:(?:for|at)\s+(?:breakfast|lunch|dinner|snack)[,:]?\s+)?(?:(?:i|we)(?:'ve|’ve| have)?\s+)?(?:just\s+)?(?:had|ate|eaten|drank|have)\s+/i;
const CLOSING =
  /\s+(?:for|at)\s+(?:breakfast|lunch|dinner|a snack|snack)\b.*$|\s+(?:today|this morning|tonight)$/i;
const numbers: Readonly<Record<string, string>> = {
  a: '1',
  an: '1',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  dozen: '12',
  half: '0.5',
  '½': '0.5',
  '¼': '0.25',
  '¾': '0.75',
};
/** What a unit is called in the USDA's amounts. */
const units: readonly [said: RegExp, label: RegExp][] = [
  [/^(grams?|g)$/, /^grams$/],
  [/^(ounces?|oz)$/, /^ounces$/],
  [/^cups?$/, /^1 cup/],
  [/^bowls?$/, /^1 (cup|bowl)/],
  [/^slices?$/, /slice|^1 piece/],
  [/^pieces?$/, /piece|slice/],
  [/^(tablespoons?|tbsp)$/, /^1 tablespoon/],
  [/^(teaspoons?|tsp)$/, /^1 teaspoon/],
  [/^(glass|glasses)$/, /glass|^1 cup|small drink/],
  [/^cans?$/, /^1 can/],
  [/^bottles?$/, /bottle/],
  [/^(small|medium|large)$/, /$^/],
  [/^(plates?|servings?|handfuls?|bags?|bars?|scoops?)$/, /$^/],
];
const NUMBER = /^(\d+(?:[.,]\d+)?)(?:\s*(g|oz)\b|\s+|$)/i;

/** "two slices of toast" is 2, "slices" and "toast". Nothing is assumed that isn't there. */
export function splitAmount(text: string): {
  count: number | null;
  unit: string | null;
  name: string;
} {
  let rest = text
    .trim()
    .replace(/^(some|the|my|about|around|like)\s+/i, '')
    .replace(/^half (?:an?|of an?|of)\s+/i, '0.5 ')
    .replace(/^an? (?=(?:half|dozen)\b)/i, '')
    .replace(/^an? couple of\s+/i, '2 ')
    .replace(/^(\p{L}+|[½¼¾])\b\s*/u, (word, first: string) =>
      numbers[first.toLowerCase()] ? `${numbers[first.toLowerCase()]} ` : word,
    )
    .replace(/^([½¼¾])\s*/, (_, first: string) => `${numbers[first]} `);
  let count: number | null = null;
  let unit: string | null = null;
  const number = NUMBER.exec(rest);
  if (number) {
    count = Number(number[1]!.replace(',', '.'));
    unit = number[2]?.toLowerCase() ?? null;
    rest = rest.slice(number[0].length).trim();
  }
  if (!unit) {
    const first = /^(\p{L}+)\.?\s+(?:of\s+)?(.+)$/u.exec(rest);
    // "Large fries" names a size, but "slice" alone could be the food itself.
    if (first && units.some(([said]) => said.test(first[1]!.toLowerCase()))) {
      unit = first[1]!.toLowerCase();
      rest = first[2]!;
    }
  }
  return { count, unit, name: rest.replace(/^of\s+/i, '').trim() };
}

function amountFor(dish: Dish, count: number | null, unit: string | null) {
  const usual = usualPortion(dish);
  const usualWeight = usual.portion.grams * usual.count;
  const label = units.find(([said]) => unit !== null && said.test(unit))?.[1];
  const size = unit && /^(small|medium|large)$/.test(unit) ? new RegExp(`\\b${unit}\\b`) : null;
  const named = portionsOf(dish).filter((one) => label?.test(one.label) || size?.test(one.label));
  const portion =
    // "1 piece" is the general one, then a regular slice, and otherwise what is closest to usual.
    named.find((one) => /^(1 \w+|grams|ounces)$/.test(one.label)) ??
    named.find((one) => /\b(medium|regular)\b/.test(one.label)) ??
    named.sort(
      (a, b) =>
        Math.abs(a.grams - usualWeight) - Math.abs(b.grams - usualWeight) ||
        a.label.length - b.label.length,
    )[0];
  if (portion) return { amount: { portion, count: count ?? 1 }, said: true };
  const whole = count !== null && !unit ? wholeOne(dish) : null;
  if (whole) return { amount: { portion: whole, count: count! }, said: true };
  return { amount: usual, said: false };
}

/** Reads what someone wrote without any AI: food by food, with the amounts they gave. */
export function readWords(table: DishTable, text: string): SaidFood[] {
  const read = (part: string): SaidFood[] => {
    const { count, unit, name } = splitAmount(part);
    if (!name) return [];
    const dish = findDish(table, name);
    // "Mac and cheese" is one food, "eggs and toast" are two.
    const [, before, after] = /^(.+?)\s+(?:and|with|plus|&)\s+(.+)$/i.exec(part) ?? [];
    if (before && after && !(dish && isOneFood(name, dish))) {
      return [...read(before), ...read(after)];
    }
    if (dish) return [{ name, dish, ...amountFor(dish, count, unit) }];
    return [{ name, dish: null, amount: null, said: false }];
  };
  return text
    .trim()
    .replace(OPENING, '')
    .split(/[;\n]|,(?!\d)|\.(?:\s|$)/)
    .map((part) =>
      part
        .trim()
        .replace(/^and\s+/i, '')
        .replace(OPENING, '')
        .replace(CLOSING, ''),
    )
    .filter(Boolean)
    .flatMap(read)
    .slice(0, MAX_FOODS);
}
