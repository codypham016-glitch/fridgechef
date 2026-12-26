import { foodDrawings, type FoodDrawing } from '@/constants/food-drawings';
import { readArt, type ArtColor, type FoodArt } from '@/constants/food-art';
import { drawingTints, type FoodTint } from '@/constants/food-tints';
import { isLeftovers } from '@/features/cooking/leftovers';
import { foodKey, groceries, shelves } from '@/features/groceries/catalog';

/** Everyday names for foods that are drawn under another name. */
const alsoCalled: Record<string, string> = {
  pea: 'snap pea',
  'green onion': 'scallion',
  shallot: 'onion',
  squash: 'butternut squash',
  melon: 'cantaloupe',
  salad: 'caesar salad',
  'chicken breast': 'chicken',
  'chicken thigh': 'chicken',
  'chicken wing': 'buffalo wing',
  steak: 'steak beef',
  'pork chop': 'pork',
  'ground turkey': 'turkey',
  pepperoni: 'salami',
  'deli meat': 'ham',
  fish: 'whitefish',
  cheese: 'cheddar',
  'half and half': 'cream',
  'frozen berry': 'berry',
  spaghetti: 'pasta',
  penne: 'pasta',
  macaroni: 'pasta',
  noodle: 'ramen noodle',
  ramen: 'ramen noodle',
  vinegar: 'white wine vinegar',
  'barbecue sauce': 'bbq sauce',
  pepper: 'black pepper',
  cumin: 'cumin seed',
  'bay leave': 'bay leaf',
  vanilla: 'vanilla extract',
  soda: 'coca cola',
  juice: 'fruit punch',
  coffee: 'black coffee',
  tea: 'black tea',
  water: 'still water',
  nut: 'almond',
  bean: 'kidney bean',
  soup: 'minestrone',
  'vegetable broth': 'vegetable stock',
  broth: 'chicken broth',
  stock: 'chicken broth',
  yeast: 'active dry yeast',
  'curry leave': 'curry leaf',
  bun: 'burger bun',
  roll: 'dinner roll',
  'sushi roll': 'sushi',
  tortilla: 'flour tortilla',
  muffin: 'blueberry muffin',
  oatmeal: 'instant oatmeal',
  jam: 'strawberry jam',
  popcorn: 'butter popcorn',
  detergent: 'laundry detergent',
  foil: 'aluminum foil',
  'whole carrot': 'carrot',
  'beefsteak tomato': 'tomato',
  'yellow onion': 'onion',
  'garlic bulb': 'garlic',
  'red bell pepper': 'bell pepper',
  'thai chily': 'chili pepper',
  'iceberg lettuce': 'lettuce',
  'green cabbage': 'cabbage',
  'cremini mushroom': 'mushroom',
  'celery root': 'celeriac',
  'corn on the cob': 'corn',
  'new york strip steak': 'steak beef',
  'fingerling potato': 'potato',
};

const art = new Map(groceries.flatMap(({ key, art }) => (art ? [[key, art] as const] : [])));
/** Foods without a drawing under their own name borrow one of their types': "Bread" shows a slice. */
const stands = new Map(
  shelves.flatMap(({ foods }) =>
    foods.map(({ name, picture, types }) => [
      foodKey(name),
      foodKey(picture === name ? types[0]!.name : picture),
    ]),
  ),
);

const leftoverBox = readArt('dish sky orange');

/** One of the drawings from the collection, by name, or one of our own. */
export type FoodLook = FoodDrawing | FoodArt;

function lookOf(key: string): FoodLook | null {
  const own = art.get(key);
  if (own) return own;
  if (Object.hasOwn(foodDrawings, key)) return key as FoodDrawing;
  return Object.hasOwn(alsoCalled, key) ? lookOf(alsoCalled[key]!) : null;
}

/**
 * The picture of a food, or null when there is no true match. English names end with what the
 * thing is, so "organic baby spinach" is spinach, but "chicken casserole" gets no chicken.
 */
export function findDrawing(name: string): FoodLook | null {
  if (isLeftovers(name)) return leftoverBox;
  const words = foodKey(name).split(' ');
  for (let start = 0; start < words.length; start++) {
    const key = words.slice(start).join(' ');
    const found = lookOf(key) ?? lookOf(stands.get(key) ?? '');
    if (found) return found;
  }
  return null;
}

/** Tiles for the colors of our own drawings. White and gray say nothing. */
const artTints: Partial<Record<ArtColor, FoodTint>> = {
  red: 'rose',
  rose: 'rose',
  pink: 'rose',
  blush: 'rose',
  plum: 'rose',
  lilac: 'rose',
  orange: 'peach',
  apricot: 'peach',
  sand: 'peach',
  brown: 'peach',
  cocoa: 'peach',
  yellow: 'butter',
  butter: 'butter',
  green: 'green',
  forest: 'green',
  lime: 'green',
  mint: 'green',
  teal: 'green',
  sky: 'blue',
  blue: 'blue',
  navy: 'blue',
};

/** The tile that suits a food's picture, or null when its category should decide. */
export function tintOf(name: string): FoodTint | null {
  const look = findDrawing(name);
  if (look === null) return null;
  if (typeof look === 'string') return drawingTints.get(look) ?? null;
  return artTints[look.a] ?? artTints[look.b] ?? null;
}
