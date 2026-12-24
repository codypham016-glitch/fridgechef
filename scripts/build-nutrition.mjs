// Writes constants/nutrition-foods.ts from the USDA's SR Legacy tables, which are in the public domain.
// Download "SR Legacy" as CSV from https://fdc.nal.usda.gov/download-datasets, unzip it, then:
//   node scripts/build-nutrition.mjs <folder with food.csv>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const folder = process.argv[2];
if (!folder) throw new Error('Give the folder that holds food.csv');

/** USDA nutrient numbers, in the order of the table. */
const NUTRIENTS = [1003, 1005, 1004, 1258, 1079, 1093];
const ML_PER_CUP = 240;
const measures = [
  [/^cup/, ML_PER_CUP],
  [/^(tbsp|tablespoon)/, 15],
  [/^(tsp|teaspoon)/, 5],
];

function* rows(name) {
  const text = readFileSync(join(folder, name), 'utf8');
  const lines = text.split('\n');
  const cells = (line) =>
    [...line.matchAll(/"((?:[^"]|"")*)"/g)].map((match) => match[1].replaceAll('""', '"'));
  const head = cells(lines[0]);
  for (const line of lines.slice(1)) {
    if (!line.trim()) continue;
    const values = cells(line);
    yield Object.fromEntries(head.map((key, index) => [key, values[index]]));
  }
}

const list = readFileSync(new URL('./data/nutrition-foods.txt', import.meta.url), 'utf8')
  .split('\n')
  .filter((line) => line && !line.startsWith('#'))
  .map((line) => {
    const at = line.lastIndexOf(' = ');
    const [names, weights = ''] = line.slice(at + 3).split(' | ');
    return {
      usda: line.slice(0, at),
      names: names.split(', ').map((name) => name.trim()),
      weights: weights
        .split(',')
        .filter(Boolean)
        .map((part) => part.split('='))
        .map(([unit, grams]) => [unit.trim(), Number(grams)]),
    };
  });

const wanted = new Set(list.map((food) => food.usda));
const ids = new Map();
for (const row of rows('food.csv')) {
  if (wanted.has(row.description)) ids.set(row.fdc_id, row.description);
}
const byName = new Map([...ids].map(([id, name]) => [name, { id, nutrients: {}, portions: [] }]));
for (const row of rows('food_nutrient.csv')) {
  const food = byName.get(ids.get(row.fdc_id));
  if (food && NUTRIENTS.includes(Number(row.nutrient_id))) {
    food.nutrients[row.nutrient_id] = Number(row.amount);
  }
}
for (const row of rows('food_portion.csv')) {
  const food = byName.get(ids.get(row.fdc_id));
  food?.portions.push({
    name: (row.modifier || row.portion_description).toLowerCase(),
    grams: Number(row.gram_weight) / Number(row.amount),
  });
}

const round = (value, digits = 2) => Number(value.toFixed(digits));
const taken = new Set();
const lines = list.map(({ usda, names, weights }) => {
  const food = byName.get(usda);
  if (!food) throw new Error(`Not in the USDA table: ${usda}`);
  for (const name of names) {
    if (taken.has(name)) throw new Error(`Listed twice: ${name}`);
    taken.add(name);
  }
  for (const [unit, grams] of weights) {
    if (!food.portions.some((portion) => Math.abs(portion.grams - grams) < 0.06)) {
      throw new Error(`${names[0]}: USDA has no portion of ${grams} g for "${unit}"`);
    }
  }
  let perMl = null;
  for (const [pattern, ml] of measures) {
    const portion = food.portions.find(
      ({ name }) => pattern.test(name) && !/yields|whipped/.test(name),
    );
    if (portion) {
      perMl = round(portion.grams / ml, 3);
      break;
    }
  }
  const per100 = NUTRIENTS.map((id) => food.nutrients[id] ?? null);
  return `  [${food.id}, ${JSON.stringify(names.join(', '))}, ${JSON.stringify(per100)}, ${perMl}, ${JSON.stringify(Object.fromEntries(weights))}],`;
});

writeFileSync(
  new URL('../constants/nutrition-foods.ts', import.meta.url),
  `// Written by scripts/build-nutrition.mjs from USDA FoodData Central, SR Legacy (April 2018), public domain.
// Don't edit: change scripts/data/nutrition-foods.txt and run the script again.

/** USDA id, names, [protein, carbs, fat, saturated fat, fiber in g, sodium in mg] in 100 g, grams in 1 ml, grams in one. */
export type FoodRow = readonly [
  id: number,
  names: string,
  per100: readonly (number | null)[],
  perMl: number | null,
  weights: Readonly<Record<string, number>>,
];

export const nutritionFoods: readonly FoodRow[] = [
${lines.join('\n')}
];
`,
);
console.log(
  `${lines.length} foods, ${lines.filter((line) => /null[,\]]/.test(line)).length} with a gap`,
);
