/** The spellings Instacart knows, by ours. Any other unit fails its matching. */
const MEASURES: Readonly<Record<string, string>> = {
  g: 'gram',
  gram: 'gram',
  kg: 'kilogram',
  kilogram: 'kilogram',
  oz: 'ounce',
  ounce: 'ounce',
  lb: 'pound',
  pound: 'pound',
  ml: 'milliliter',
  milliliter: 'milliliter',
  l: 'liter',
  liter: 'liter',
  litre: 'liter',
  tsp: 'teaspoon',
  teaspoon: 'teaspoon',
  tbsp: 'tablespoon',
  tablespoon: 'tablespoon',
  cup: 'cup',
  pt: 'pint',
  pint: 'pint',
  qt: 'quart',
  quart: 'quart',
  gal: 'gallon',
  gallon: 'gallon',
  bunch: 'bunch',
  can: 'can',
  tin: 'can',
  head: 'head',
  package: 'package',
  pack: 'package',
};

/** Bought one by one, though Instacart has no word for them. */
const COUNTED = ['bag', 'bottle', 'box', 'carton', 'jar', 'loaf', 'piece', 'tub'];

const IRREGULAR: Readonly<Record<string, string>> = {
  boxes: 'box',
  bunches: 'bunch',
  loaves: 'loaf',
};

export type ListItem = { name: string; quantity: number | null; unit: string | null };

/** One line for Instacart. An amount it can't read, such as "2 pinches", is left out: it then takes one. */
export function toLineItem({ name, quantity, unit }: ListItem) {
  if (quantity === null || quantity <= 0) return { name };
  if (!unit?.trim()) return { name, line_item_measurements: [{ quantity, unit: 'each' }] };
  const word = unit.trim().toLowerCase().replace(/\.$/, '');
  const one = IRREGULAR[word] ?? (word.length > 2 ? word.replace(/s$/, '') : word);
  const known = Object.hasOwn(MEASURES, one)
    ? MEASURES[one]
    : COUNTED.includes(one)
      ? 'each'
      : undefined;
  return known ? { name, line_item_measurements: [{ quantity, unit: known }] } : { name };
}

/** The page's address from Instacart's answer. Null for anything that is not a page of theirs. */
export function readListUrl(answer: unknown): string | null {
  const url = (answer as { products_link_url?: unknown } | null)?.products_link_url;
  if (typeof url !== 'string' || !URL.canParse(url)) return null;
  const { protocol, hostname } = new URL(url);
  const theirs = /(^|\.)instacart\.(com|tools)$/.test(hostname);
  return protocol === 'https:' && theirs ? url : null;
}
