// Writes assets/data/dishes.json from the USDA's "Survey Foods" (FNDDS), which are in the public domain:
// what Americans eat, cooked and mixed, with the amounts people name. Download "FNDDS" as CSV from
// https://fdc.nal.usda.gov/download-datasets, unzip it, then:
//   node scripts/build-dishes.mjs <folder with food.csv>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder) throw new Error('Give the folder that holds food.csv');

/** USDA nutrient numbers: calories, protein, carbohydrates, fat. */
const NUTRIENTS = ['208', '203', '205', '204'];
const MAX_PORTIONS = 10;
/** Baby food and formula, and amounts that say nothing to the person eating. */
const SKIP_FOOD = /\b(baby|infant|toddler|human|not reconstituted)\b/i;
const SKIP_PORTION = /^(guideline|quantity not)|cubic inch|surface inch|yields|^1 oz\b/i;

function rows(name) {
  const lines = readFileSync(join(folder, name), 'utf8').split('\n');
  const cells = (line) =>
    [...line.matchAll(/"((?:[^"]|"")*)"/g)].map((match) => match[1].replaceAll('""', '"'));
  const head = cells(lines[0]);
  return lines
    .slice(1)
    .filter((line) => line.trim())
    .map((line) => {
      const values = cells(line);
      return Object.fromEntries(head.map((key, index) => [key, values[index]]));
    });
}

/** "NFS" and "NS as to" are the USDA's words for "nobody asked further". */
const plainName = (name) =>
  name
    .replace(/,? NFS\b/g, '')
    .replace(/,? NS as to [^,]*/g, '')
    .trim();
const plainPortion = (name) =>
  name
    .replace(/,? NFS\b|\s*\(NFS\)|, NS as to [^,)]*/g, '')
    .replace(/^1 fruit$/, '1 whole')
    .trim();

const foods = new Map();
for (const { fdc_id, description } of rows('food.csv')) {
  if (!SKIP_FOOD.test(description))
    foods.set(fdc_id, { name: plainName(description), values: [], usual: null, portions: [] });
}
for (const { fdc_id, nutrient_id, amount } of rows('food_nutrient.csv')) {
  const at = NUTRIENTS.indexOf(nutrient_id);
  if (at >= 0 && foods.has(fdc_id)) foods.get(fdc_id).values[at] = Number(amount);
}
for (const row of rows('food_portion.csv')) {
  const food = foods.get(row.fdc_id);
  const grams = Number(row.gram_weight);
  if (!food || !grams) continue;
  if (row.portion_description === 'Quantity not specified') food.usual = grams;
  else if (!SKIP_PORTION.test(row.portion_description)) {
    const name = plainPortion(row.portion_description);
    if (!food.portions.some((portion) => portion[0] === name)) food.portions.push([name, grams]);
  }
}

const seen = new Set();
const table = [];
for (const [id, { name, values, usual, portions }] of foods) {
  // The first entry of a name is the general one.
  const key = name.toLowerCase();
  if (seen.has(key) || NUTRIENTS.some((_, index) => !Number.isFinite(values[index]))) continue;
  seen.add(key);
  table.push([Number(id), name, values, usual, portions.slice(0, MAX_PORTIONS)]);
}
const file = new URL('../assets/data/dishes.json', import.meta.url);
writeFileSync(file, `[\n${table.map((row) => JSON.stringify(row)).join(',\n')}\n]\n`);
console.log(`${table.length} foods and dishes`);
