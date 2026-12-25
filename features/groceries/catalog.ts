import { readArt, type FoodArt } from '@/constants/food-art';
import { groceryShelves, type GroceryFood } from '@/constants/groceries';
import type { IngredientCategory, StorageLocation } from '@/services/inventory';
import type { Aisle } from '@/services/shopping';
import { singularWord } from '@/supabase/functions/_shared/food-rules';

/** The same for "Jalapeños", "jalapeno" and " JALAPEÑO ", so lists, history and kitchen can be compared. */
export function foodKey(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map(singularWord)
    .join(' ');
}

/** One type of a food: "Whole milk". */
export type Grocery = {
  name: string;
  key: string;
  /** The food it is a type of: "Milk". */
  food: string;
  aisle: Aisle;
  category: IngredientCategory;
  /** Null for what isn't food. */
  place: StorageLocation | null;
  /** The food it can stand in for in a recipe, as `foodKey` gives it. */
  standsFor: string | null;
  brands: readonly string[];
  art: FoodArt | null;
};

export type FoodGroup = {
  name: string;
  /** The type whose picture stands for the food. */
  picture: string;
  category: IngredientCategory;
  isFood: boolean;
  types: readonly Grocery[];
};

export type Shelf = { id: string; label: string; foods: readonly FoodGroup[] };

function readFood({ name, picture, sets, ...food }: GroceryFood): FoodGroup {
  const types = sets.flatMap(({ brands = '', same, place, items }) =>
    items.split('\n').map((line): Grocery => {
      const [type = '', art] = line.split('|').map((part) => part.trim());
      return {
        name: type,
        key: foodKey(type),
        food: name,
        aisle: food.aisle,
        category: food.category,
        place: place ?? food.place,
        standsFor: same ? foodKey(same === true ? name : same) : null,
        brands: brands ? brands.split(', ') : [],
        art: art ? readArt(art) : null,
      };
    }),
  );
  return {
    name,
    picture: picture ?? name,
    category: food.category,
    isFood: food.place !== null,
    types,
  };
}

export const shelves: readonly Shelf[] = groceryShelves.map(({ foods, ...shelf }) => ({
  ...shelf,
  foods: foods.map(readFood),
}));

export const groceries: readonly Grocery[] = shelves.flatMap(({ foods }) =>
  foods.flatMap(({ types }) => types),
);

const byKey = new Map(groceries.map((grocery) => [grocery.key, grocery]));

/** The type with exactly this name, however it is written. */
export const findGrocery = (name: string): Grocery | null => byKey.get(foodKey(name)) ?? null;

const foodsByKey = new Map(
  shelves.flatMap(({ foods }) => foods.map((food) => [foodKey(food.name), food] as const)),
);

/**
 * Brands for what someone is adding, so "organic whole milk" gets the brands of whole milk and "milk"
 * those of every milk. English names end with what the thing is.
 */
export function brandsFor(name: string, limit = 8): string[] {
  const words = foodKey(name).split(' ');
  for (let start = 0; start < words.length; start++) {
    const key = words.slice(start).join(' ');
    const type = byKey.get(key);
    if (type) return type.brands.slice(0, limit);
    const food = foodsByKey.get(key);
    if (food) return [...new Set(food.types.flatMap(({ brands }) => brands))].slice(0, limit);
  }
  return [];
}

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[’']/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9%&]+/g, ' ')
    .trim();

/** By first word, and the longest first, so "Organic Valley" isn't cut short. */
const brandsByWord = new Map<string, { brand: string; words: string }[]>();
for (const brand of new Set(groceries.flatMap(({ brands }) => brands))) {
  const words = plain(brand);
  const first = words.split(' ')[0]!;
  brandsByWord.set(
    first,
    [...(brandsByWord.get(first) ?? []), { brand, words }].sort(
      (a, b) => b.words.length - a.words.length,
    ),
  );
}

/**
 * Takes a brand off the front: "Oatly oat milk" is oat milk by Oatly. Only when that brand is known
 * to make that food, so "Kind words" or "Dove" chocolate are never guessed at.
 */
export function splitBrand(name: string): { name: string; brand: string | null } {
  const text = plain(name);
  for (const { brand, words } of brandsByWord.get(text.split(' ')[0]!) ?? []) {
    if (!text.startsWith(`${words} `)) continue;
    const rest = dropWords(name, words);
    if (rest && brandsFor(rest, Infinity).includes(brand)) {
      return { name: rest.charAt(0).toUpperCase() + rest.slice(1), brand };
    }
  }
  return { name, brand: null };
}

/** The end of `name` that is left once its beginning reads as `words`. */
function dropWords(name: string, words: string): string | null {
  const parts = name.trim().split(/\s+/);
  for (let count = 1; count < parts.length; count++) {
    if (plain(parts.slice(0, count).join(' ')) === words) return parts.slice(count).join(' ');
  }
  return null;
}

/** The same for a food whoever makes it: "Oatly oat milk" and "Oat milk" are one thing to have. */
export const foodKeyOf = (name: string): string => foodKey(splitBrand(name).name);

/** Words that keep their capital in the middle of a line. */
const PROPER =
  /^(american|anjou|asian|bartlett|black forest|bosc|brazil|brussels|caesar|cajun|canadian|cara|carolina|colby|dijon|english|french|fuji|gala|genoa|german|golden delicious|granny|great northern|greek|havarti|hass|hawaiian|irish|italian|japanese|kalamata|key lime|louisiana|manuka|medjool|mexican|meyer|monterey|neapolitan|new york|persian|pink lady|red delicious|roma|spanish|swiss|texas|thai|thousand island|yukon|IPA)\b/i;

/** For the middle of a sentence: "whole milk", but "Greek yogurt". */
export const lowerFirst = (name: string): string =>
  PROPER.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);

/** A brand and a food as one line on a list: "Chobani Greek yogurt", "Oatly oat milk". */
export function withBrand(name: string, brand: string | null): string {
  return brand ? `${brand} ${lowerFirst(name)}` : name;
}

export type Found = { grocery: Grocery; brand: string | null };

/** By type, food or brand: "oat", "cheese" and "Oatly" all find something. Best matches first. */
export function searchGroceries(
  typed: string,
  options: { onlyFood: boolean },
  limit = 48,
): Found[] {
  const text = plain(typed);
  if (text === '') return [];
  const words = text.split(' ');
  const singular = foodKey(text);
  const found: { found: Found; rank: number }[] = [];
  for (const grocery of groceries) {
    if (options.onlyFood && grocery.place === null) continue;
    const name = plain(grocery.name);
    const named = ` ${name} ${plain(grocery.food)} ${grocery.key}`;
    const starts = (word: string) =>
      named.includes(` ${word}`) || named.includes(` ${singularWord(word)}`);
    if (words.every(starts)) {
      const rank =
        grocery.key === singular ? 0 : name.startsWith(text) ? 1 : name.includes(text) ? 2 : 3;
      found.push({ found: { grocery, brand: null }, rank });
      continue;
    }
    // Words that aren't part of the name have to begin its brand: "oatly", "chobani vanilla".
    const rest = words.filter((word) => !starts(word)).join(' ');
    const brand =
      rest.length > 1 && grocery.brands.find((one) => ` ${plain(one)}`.includes(` ${rest}`));
    if (brand) found.push({ found: { grocery, brand }, rank: 4 });
  }
  return found
    .sort((a, b) => a.rank - b.rank)
    .slice(0, limit)
    .map((item) => item.found);
}
