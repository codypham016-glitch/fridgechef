/** Units that take a plural. Anything else someone types, "g" or their own word, is left alone. */
const plurals: Readonly<Record<string, string>> = {
  bag: 'bags',
  block: 'blocks',
  bottle: 'bottles',
  box: 'boxes',
  bunch: 'bunches',
  can: 'cans',
  carton: 'cartons',
  clove: 'cloves',
  cup: 'cups',
  fillet: 'fillets',
  handful: 'handfuls',
  head: 'heads',
  jar: 'jars',
  loaf: 'loaves',
  pack: 'packs',
  package: 'packages',
  piece: 'pieces',
  pinch: 'pinches',
  slice: 'slices',
  sprig: 'sprigs',
  stalk: 'stalks',
  stick: 'sticks',
  tin: 'tins',
  tub: 'tubs',
};
const singulars = Object.fromEntries(Object.entries(plurals).map(([one, many]) => [many, one]));

/** "cups" and "Cup" are both "cup", so amounts can be compared and added up. */
export function toSingularUnit(unit: string): string {
  const word = unit.trim().toLowerCase();
  return singulars[word] ?? word;
}

/** "cups" for "cup". A unit without a plural, such as "g", stays as it is. */
export function toPluralUnit(unit: string): string {
  return plurals[toSingularUnit(unit)] ?? unit;
}

/** Counted units, such as "can". They read naturally after "a". */
export const countedUnits: readonly string[] = Object.keys(plurals);

/** As a person would say it: "400 g", "2 cups", "half a bag". Null when the amount is unknown. */
export function formatQuantity(item: { quantity: number | null; unit: string | null }) {
  const { quantity, unit } = item;
  if (quantity === null) return null;
  if (!unit) return String(quantity);
  const singular = toSingularUnit(unit);
  if (!(singular in plurals)) return `${quantity} ${unit}`;
  if (quantity === 0.5) return `half a ${singular}`;
  return `${quantity} ${quantity > 1 ? plurals[singular] : singular}`;
}
