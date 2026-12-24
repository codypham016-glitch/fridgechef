import { countedUnits, toSingularUnit } from '@/features/inventory/quantity';

export type Entry = { name: string; quantity: number | null; unit: string | null };

const measures = [
  'g',
  'kg',
  'mg',
  'ml',
  'cl',
  'l',
  'liter',
  'liters',
  'litre',
  'litres',
  'oz',
  'lb',
  'lbs',
  'pound',
  'pounds',
  'ounce',
  'ounces',
  'tbsp',
  'tsp',
  'pint',
  'pints',
  'quart',
  'quarts',
  'gallon',
  'gallons',
  'dozen',
];
const isUnit = (word: string) => {
  const unit = toSingularUnit(word);
  return measures.includes(unit) || countedUnits.includes(unit);
};

const fractions: Readonly<Record<string, number>> = { '½': 0.5, '¼': 0.25, '¾': 0.75 };
const NUMBER = String.raw`\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?[½¼¾]?|[½¼¾]`;
/** "2 cups milk", "500g rice", "6 eggs". A number must stand alone or touch a unit. */
const AMOUNT_FIRST = new RegExp(
  String.raw`^(${NUMBER})(\s*)([a-z]+)\.?(?:\s+(?:of\s+)?(.+))?$`,
  'i',
);
/** "milk 2 cartons", "eggs x12". */
const AMOUNT_LAST = new RegExp(String.raw`^(.+?),?\s+(x\s*)?(${NUMBER})\s*([a-z]+)?$`, 'i');
/** "a bag of rice", "half a loaf of bread". */
const IN_WORDS = /^(an?|half an?)\s+([a-z]+)\s+(?:of\s+)?(.+)$/i;

/**
 * Reads one line of a shopping list. Only an amount that was clearly written is taken as one.
 * Anything else, such as "2% milk" or "7up", stays part of the name.
 */
export function parseEntry(text: string): Entry {
  const line = text.trim().replace(/\s+/g, ' ');

  const [, article = '', container = '', contents = ''] = IN_WORDS.exec(line) ?? [];
  if (isUnit(container)) {
    return entry(contents, article.toLowerCase().startsWith('half') ? 0.5 : 1, container);
  }

  const first = AMOUNT_FIRST.exec(line);
  if (first) {
    const [, number = '', gap, word = '', rest] = first;
    if (isUnit(word) && rest) return entry(rest, toNumber(number), word, line);
    if (gap && !isUnit(word))
      return entry(rest ? `${word} ${rest}` : word, toNumber(number), null, line);
  }

  const last = AMOUNT_LAST.exec(line);
  if (last) {
    const [, name = '', times, number = '', word] = last;
    if (word ? isUnit(word) : times) return entry(name, toNumber(number), word ?? null, line);
  }
  return entry(line, null, null);
}

function entry(name: string, quantity: number | null, unit: string | null, line = name): Entry {
  // Zero, or more than the list can hold, is not an amount to buy.
  if (quantity !== null && !(quantity > 0 && quantity < 1e7)) return entry(line, null, null);
  return {
    name: name === name.toLowerCase() ? name.charAt(0).toUpperCase() + name.slice(1) : name,
    quantity,
    unit: unit && toSingularUnit(unit),
  };
}

function toNumber(text: string): number {
  const total = text
    .replace(',', '.')
    .replace(/[½¼¾]/, (sign) => ` ${fractions[sign] ?? ''}`)
    .trim()
    .split(/\s+/)
    .reduce((sum, part) => {
      const [top = '0', bottom = '1'] = part.split('/');
      return sum + Number(top) / Number(bottom);
    }, 0);
  return Math.round(total * 1000) / 1000;
}
