import {
  describePicks,
  ownPicks,
  pickOwn,
  setBrand,
  toggle,
  toKitchenFields,
} from '@/features/groceries/basket';
import { matchKey, matchKeys } from '@/features/recipes/match';
import { artSignature, readArt } from '@/constants/food-art';
import { groceryShelves } from '@/constants/groceries';
import {
  brandsFor,
  findGrocery,
  groceries,
  searchGroceries,
  shelves,
  splitBrand,
  withBrand,
} from '@/features/groceries/catalog';
import { allFoods } from '@/features/shopping/foods';
import { findDrawing } from '@/features/inventory/food-picture';

const lines = groceryShelves.flatMap(({ foods }) =>
  foods.flatMap(({ sets }) => sets.flatMap(({ items }) => items.split('\n'))),
);

describe('the grocery list', () => {
  it('names every type once', () => {
    const seen = new Map<string, number>();
    for (const { key } of groceries) seen.set(key, (seen.get(key) ?? 0) + 1);
    expect([...seen].filter(([, times]) => times > 1)).toEqual([]);
  });

  it('has no misspelled drawing', () => {
    const wrong = lines.filter((line) => line.includes('|') && !readArt(line.split('|')[1]!));
    expect(wrong).toEqual([]);
  });

  it('has a picture for every type and every food', () => {
    const names = [
      ...groceries.map(({ name }) => name),
      ...allFoods,
      ...shelves.flatMap(({ foods }) => foods.map(({ picture }) => picture)),
    ];
    expect(names.filter((name) => !findDrawing(name))).toEqual([]);
  });

  it('never shows the same picture for two types', () => {
    const byPicture = new Map<string, string[]>();
    for (const { name } of groceries) {
      const found = findDrawing(name)!;
      const look = typeof found === 'string' ? found : artSignature(found);
      byPicture.set(look, [...(byPicture.get(look) ?? []), name]);
    }
    expect([...byPicture].filter(([, names]) => names.length > 1)).toEqual([]);
  });
});

describe('brands', () => {
  it('knows them for a type, and for the food as a whole', () => {
    expect(brandsFor('Oat milk')).toContain('Oatly');
    expect(brandsFor('organic oat milk')).toContain('Oatly');
    expect(brandsFor('Milk')).toContain('Hood');
    expect(brandsFor('Leftover stew')).toEqual([]);
  });

  it('reads one off the front of a line, however it is written', () => {
    expect(splitBrand('Oatly oat milk')).toEqual({ name: 'Oat milk', brand: 'Oatly' });
    expect(splitBrand('horizon organic whole milk')).toEqual({
      name: 'Whole milk',
      brand: 'Horizon Organic',
    });
  });

  it.each(['Oatly', 'Oat milk', 'Oatly tomatoes', 'Something else'])('leaves %s as it is', (name) =>
    expect(splitBrand(name)).toEqual({ name, brand: null }),
  );

  it('comes back out of every line it was put into', () => {
    const lost = groceries.flatMap(({ name, brands }) =>
      brands.filter((brand) => splitBrand(withBrand(name, brand)).brand !== brand),
    );
    expect(lost).toEqual([]);
  });
});

describe('searching', () => {
  const names = (typed: string, onlyFood = true) =>
    searchGroceries(typed, { onlyFood }).map(({ grocery }) => grocery.name);

  it('finds a type, a food and a brand', () => {
    expect(names('whole milk')[0]).toBe('Whole milk');
    expect(names('strawberries')[0]).toBe('Strawberries');
    expect(searchGroceries('oatly', { onlyFood: true })[0]).toMatchObject({
      grocery: { name: 'Oat milk' },
      brand: 'Oatly',
    });
  });

  it('leaves out what is not food for the kitchen', () => {
    expect(names('dish soap')).toEqual([]);
    expect(names('dish soap', false)[0]).toBe('Dish soap');
  });

  it('finds nothing for nothing', () => expect(names('  ')).toEqual([]));
});

describe('picking', () => {
  let count = 0;
  const newId = () => `id-${++count}`;
  const milk = { grocery: findGrocery('Whole milk')!, brand: null };

  it('picks, gives a brand, and puts back', () => {
    const picked = setBrand(toggle([], milk, newId), 'whole milk', 'Hood');
    expect(describePicks(picked)).toBe('Whole milk by Hood');
    expect(toKitchenFields(picked[0]!)).toMatchObject({
      name: 'Whole milk',
      brand: 'Hood',
      category: 'dairy',
      storage_location: 'refrigerator',
      quantity: null,
      expiration_date: null,
    });
    expect(toggle(picked, milk, newId)).toEqual([]);
  });

  it('takes words that are not in the list, once', () => {
    const jam = { name: 'Grandma’s jam', brand: null };
    const once = pickOwn([], jam, newId);
    const picked = pickOwn(once, { name: 'grandma’s jam ', brand: 'Home' }, newId);
    expect(picked).toHaveLength(1);
    expect(picked[0]).toMatchObject({ name: 'Grandma’s jam', brand: 'Home' });
    expect(ownPicks([...picked, ...toggle([], milk, newId)])).toEqual(picked);
  });
});

describe('a type at home', () => {
  const has = (owned: string, asked: string) => matchKeys(owned).includes(matchKey(asked));

  it.each([
    ['Whole milk', 'milk'],
    ['Horizon Organic whole milk', 'milk'],
    ['Cremini mushrooms', 'mushrooms'],
    ['Creamy peanut butter', 'peanut butter'],
  ])('%s will do for %s', (owned, asked) => expect(has(owned, asked)).toBe(true));

  it.each([
    ['Oat milk', 'milk'],
    ['Milk', 'whole milk'],
    ['Vegan butter', 'butter'],
    ['Apple butter', 'butter'],
    ['Gluten-free pasta', 'pasta'],
  ])('%s will not do for %s', (owned, asked) => expect(has(owned, asked)).toBe(false));
});
