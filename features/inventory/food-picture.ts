import { foodDrawings, type FoodDrawing } from '@/constants/food-drawings';
import { foodKey } from '@/features/shopping/foods';

/** Everyday names for foods that are drawn under another name. */
const alsoCalled: Record<string, FoodDrawing> = {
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
};

/**
 * The drawing for a food, or null when there is no true match. English names end with what the
 * thing is, so "organic baby spinach" is spinach, but "chicken nuggets" gets no chicken.
 */
export function findDrawing(name: string): FoodDrawing | null {
  const words = foodKey(name).split(' ');
  for (let start = 0; start < words.length; start++) {
    const key = words.slice(start).join(' ');
    if (Object.hasOwn(foodDrawings, key)) return key as FoodDrawing;
    if (Object.hasOwn(alsoCalled, key)) return alsoCalled[key]!;
  }
  return null;
}
