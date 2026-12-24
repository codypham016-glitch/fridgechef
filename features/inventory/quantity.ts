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
  head: 'heads',
  jar: 'jars',
  loaf: 'loaves',
  pack: 'packs',
  package: 'packages',
  piece: 'pieces',
  slice: 'slices',
  stick: 'sticks',
  tin: 'tins',
  tub: 'tubs',
};
const singulars = Object.fromEntries(Object.entries(plurals).map(([one, many]) => [many, one]));

/** As a person would say it: "400 g", "2 cups", "half a bag". Null when the amount is unknown. */
export function formatQuantity(item: { quantity: number | null; unit: string | null }) {
  const { quantity, unit } = item;
  if (quantity === null) return null;
  if (!unit) return String(quantity);
  const word = unit.toLowerCase();
  const singular = singulars[word] ?? (word in plurals ? word : null);
  if (singular === null) return `${quantity} ${unit}`;
  if (quantity === 0.5) return `half a ${singular}`;
  return `${quantity} ${quantity > 1 ? plurals[singular] : singular}`;
}
