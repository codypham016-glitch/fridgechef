import { toPluralUnit, toSingularUnit } from '@/features/inventory/quantity';

const GRAMS: Readonly<Record<string, number>> = {
  g: 1,
  gram: 1,
  kg: 1000,
  kilogram: 1000,
  oz: 28.35,
  ounce: 28.35,
  lb: 453.6,
  lbs: 453.6,
  pound: 453.6,
};

const MILLILITERS: Readonly<Record<string, number>> = {
  ml: 1,
  milliliter: 1,
  l: 1000,
  liter: 1000,
  litre: 1000,
  tsp: 5,
  teaspoon: 5,
  tbsp: 15,
  tablespoon: 15,
  'fl oz': 29.6,
  cup: 240,
  pt: 473,
  pint: 473,
  qt: 946,
  quart: 946,
  gal: 3785,
  gallon: 3785,
};

/** An amount in a unit that others of its kind can be compared with: grams, milliliters or cans. */
export function toBase(quantity: number, unit: string | null): { kind: string; amount: number } {
  const plain = unit === null ? '' : toSingularUnit(unit).replace(/\.$/, '');
  const word = plain.length > 3 ? plain.replace(/s$/, '') : plain;
  if (Object.hasOwn(GRAMS, word)) return { kind: 'weight', amount: quantity * GRAMS[word]! };
  if (Object.hasOwn(MILLILITERS, word)) {
    return { kind: 'volume', amount: quantity * MILLILITERS[word]! };
  }
  // "2 pieces" and "2" are the same thing said twice.
  return { kind: `count:${word === 'piece' ? '' : word}`, amount: quantity };
}

/** The other way round, for the rest of an amount that is only partly at home. */
export function fromBase(amount: number, unit: string | null): number {
  return amount / toBase(1, unit).amount;
}

const isMetric = (unit: string | null) =>
  ['g', 'ml', 'gram', 'milliliter'].includes(unit?.toLowerCase() ?? '');

/** Kitchen scales and jugs read these in decimals, never in thirds. */
const isLargeMetric = (unit: string | null) =>
  ['kg', 'l', 'kilogram', 'liter', 'litre'].includes(toSingularUnit(unit ?? '').toLowerCase());

/** An amount a cook can measure: whole grams, and halves, thirds and quarters of anything else. */
export function roundAmount(quantity: number, unit: string | null): number {
  if (isMetric(unit)) return quantity < 10 ? Math.round(quantity * 2) / 2 : Math.round(quantity);
  if (isLargeMetric(unit)) return Math.round(quantity * 100) / 100 || 0.01;
  if (quantity >= 10) return Math.round(quantity);
  const whole = Math.floor(quantity);
  const rest = quantity - whole;
  const steps = [0, 0.25, 0.333, 0.5, 0.667, 0.75, 1];
  const nearest = steps.reduce((best, step) =>
    Math.abs(step - rest) < Math.abs(best - rest) ? step : best,
  );
  // Never rounds something away.
  return whole + nearest || 0.25;
}

const FRACTIONS: Readonly<Record<string, string>> = {
  '0.25': '1/4',
  '0.333': '1/3',
  '0.5': '1/2',
  '0.667': '2/3',
  '0.75': '3/4',
};

/** "1 1/2 cups", "200 g", "3". Null for things added to taste. */
export function formatAmount(quantity: number | null, unit: string | null): string | null {
  if (quantity === null) return null;
  const rounded = roundAmount(quantity, unit);
  const whole = Math.floor(rounded);
  const fraction = FRACTIONS[(rounded - whole).toFixed(3).replace(/0+$/, '')];
  const number =
    fraction && !isMetric(unit) && !isLargeMetric(unit)
      ? [whole || null, fraction].filter(Boolean).join(' ')
      : `${rounded}`;
  if (!unit) return number;
  return `${number} ${rounded > 1 ? toPluralUnit(unit) : unit}`;
}
