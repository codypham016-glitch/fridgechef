import { parseEntry } from '@/features/shopping/entry';
import { classifyFood, foodKey } from '@/features/shopping/foods';
import { itemSchema, toItemFields } from '@/features/shopping/item-form';
import {
  buyAgain,
  chooseAisle,
  describeStock,
  estimateCost,
  groupByAisle,
  suggestItems,
  suggestPlace,
} from '@/features/shopping/list';
import type { ShoppingItem, StockItem } from '@/services/shopping';

const item = (name: string, changes: Partial<ShoppingItem> = {}): ShoppingItem => ({
  id: name,
  shopping_list_id: 'list',
  user_id: 'user',
  ingredient_name: name,
  quantity: null,
  unit: null,
  category: 'other',
  estimated_price: null,
  is_purchased: false,
  created_at: '2026-12-24T00:00:00Z',
  ...changes,
});
const owned = (name: string, changes: Partial<StockItem> = {}): StockItem => ({
  id: name,
  name,
  quantity: null,
  unit: null,
  category: 'other',
  storage_location: 'pantry',
  expiration_date: null,
  consumed_at: null,
  ...changes,
});

describe('reading a line', () => {
  it.each([
    ['milk', 'Milk', null, null],
    ['2 cups milk', 'Milk', 2, 'cup'],
    ['500g rice', 'Rice', 500, 'g'],
    ['1.5 kg of potatoes', 'Potatoes', 1.5, 'kg'],
    ['1,5 l juice', 'Juice', 1.5, 'l'],
    ['1/2 lb Ground Beef', 'Ground Beef', 0.5, 'lb'],
    ['1 1/2 cups oats', 'Oats', 1.5, 'cup'],
    ['1½ cups oats', 'Oats', 1.5, 'cup'],
    ['6 eggs', 'Eggs', 6, null],
    ['12 large eggs', 'Large eggs', 12, null],
    ['eggs x12', 'Eggs', 12, null],
    ['milk, 2 cartons', 'Milk', 2, 'carton'],
    ['a bag of rice', 'Rice', 1, 'bag'],
    ['half a loaf of bread', 'Bread', 0.5, 'loaf'],
  ])('%s', (text, name, quantity, unit) => {
    expect(parseEntry(text)).toEqual({ name, quantity, unit });
  });

  it.each([
    '2% milk',
    '7up',
    'Vitamin B 12',
    '100% orange juice',
    '0 eggs',
    '1/0 eggs',
    '2 cups',
    'a treat for Sam',
  ])('leaves "%s" whole', (text) => {
    const { name, quantity, unit } = parseEntry(text);
    expect([name.toLowerCase(), quantity, unit]).toEqual([text.toLowerCase(), null, null]);
  });
});

describe('knowing food', () => {
  it.each([
    ['Tomatoes', 'tomato'],
    ['Strawberries', 'strawberry'],
    ['Cookies', 'cookie'],
    ['Peaches', 'peach'],
    ['Radishes', 'radish'],
    ['Hummus', 'hummus'],
    ['Swiss', 'swiss'],
    ['Olives', 'olive'],
    [' Green   Beans', 'green bean'],
  ])('%s is %s', (name, key) => expect(foodKey(name)).toBe(key));

  it.each([
    ['organic baby spinach', null, 'produce', 'refrigerator'],
    ['chicken broth', null, 'pantry', 'pantry'],
    ['chicken breasts', null, 'meat_seafood', 'refrigerator'],
    ['peanut butter', null, 'pantry', 'pantry'],
    ['frozen peas', null, 'frozen', 'freezer'],
    ['tomatoes', 'can', 'pantry', 'pantry'],
    ['tomatoes', null, 'produce', 'pantry'],
    ['potato chips', null, 'pantry', 'pantry'],
    ['ice cream', null, 'frozen', 'freezer'],
    ['dish soap', null, 'other', null],
  ])('%s (%s)', (name, unit, aisle, place) => {
    expect(classifyFood(name, unit)).toMatchObject({ aisle, place });
  });

  it('does not guess what it has never heard of', () => {
    expect(classifyFood('gochujang')).toBeNull();
  });
});

describe('the list', () => {
  const none = { purchases: [], stock: [] };

  it('puts items in walking order and leaves out empty aisles', () => {
    const list = [
      item('Milk', { category: 'dairy' }),
      item('Soap'),
      item('Kale', { category: 'produce' }),
    ];
    expect(groupByAisle(list).map((aisle) => aisle.label)).toEqual(['Produce', 'Dairy', 'Other']);
  });

  it('trusts the person before its own guess', () => {
    expect(chooseAisle('Tofu', null, none)).toBe('produce');
    expect(
      chooseAisle('tofu', null, { ...none, purchases: [{ name: 'Tofu', aisle: 'dairy' }] }),
    ).toBe('dairy');
    const stock = [owned('Gochujang', { category: 'condiments' })];
    expect(chooseAisle('Gochujang', null, { ...none, stock })).toBe('pantry');
    expect(chooseAisle('Gochujang', null, none)).toBe('other');
  });

  it('suggests past items first, and nothing already needed', () => {
    const known = {
      list: [item('Milk'), item('Mint', { is_purchased: true })],
      purchases: [{ name: 'Miso paste', aisle: null }],
      stock: [],
    };
    const found = suggestItems('mi', known);
    expect(found.slice(0, 2)).toEqual(['Miso paste', 'Mint']);
    expect(found).not.toContain('Milk');
    expect(suggestItems(' ', known)).toEqual([]);
  });

  it('offers to buy again only what has run out', () => {
    const stock = [owned('Rice'), owned('Eggs', { consumed_at: '2026-12-20T00:00:00Z' })];
    const purchases = ['Rice', 'egg', 'Coffee', 'Tea'].map((name) => ({ name, aisle: null }));
    expect(buyAgain({ list: [item('Teas', { is_purchased: true })], purchases, stock })).toEqual([
      'Eggs',
      'Coffee',
    ]);
  });

  it('says what the kitchen holds, adding up only the same unit', () => {
    const stock = [
      owned('Rice', { quantity: 1, unit: 'cup' }),
      owned('rice', { quantity: 2, unit: 'Cups' }),
      owned('Rice', { quantity: 400, unit: 'g' }),
      owned('Milk', { quantity: 1, consumed_at: '2026-12-20T00:00:00Z' }),
      owned('Egg'),
    ];
    expect(describeStock('Rice', stock)).toBe('In your kitchen: 3 cups, 400 g');
    expect(describeStock('Eggs', stock)).toBe('In your kitchen');
    expect(describeStock('Milk', stock)).toBeNull();
  });

  it('suggests where to keep something', () => {
    const stock = [owned('Tomatoes', { storage_location: 'refrigerator', category: 'vegetables' })];
    expect(suggestPlace(item('Tomato', { category: 'produce' }), stock).place).toBe('refrigerator');
    expect(suggestPlace(item('Tomato', { category: 'produce' }), []).place).toBe('pantry');
    expect(suggestPlace(item('Peas', { category: 'frozen' }), []).place).toBe('freezer');
    expect(suggestPlace(item('Dish soap'), []).place).toBeNull();
  });

  it('adds up only the estimates it was given', () => {
    expect(estimateCost([item('Milk')], 50)).toBeNull();
    const list = [
      item('A', { estimated_price: 0.1 }),
      item('B', { estimated_price: 0.2 }),
      item('C'),
    ];
    expect(estimateCost(list, 0.25)).toEqual({ total: 0.3, left: -0.05, missing: 1 });
    expect(estimateCost(list, null)?.left).toBeNull();
  });
});

describe('editing an item', () => {
  const values = {
    name: 'Milk',
    quantity: '2',
    unit: 'Cartons',
    aisle: 'dairy',
    cost: '4.50',
  } as const;

  it('stores blanks as unknown', () => {
    expect(toItemFields(values)).toMatchObject({
      quantity: 2,
      unit: 'carton',
      estimated_price: 4.5,
    });
    expect(toItemFields({ ...values, quantity: '', unit: '', cost: '' })).toMatchObject({
      quantity: null,
      unit: null,
      estimated_price: null,
    });
  });

  it.each([{ cost: '4.505' }, { cost: '-1' }, { quantity: '' }, { name: ' ' }])(
    'refuses %o',
    (change) => {
      expect(itemSchema.safeParse({ ...values, ...change }).success).toBe(false);
    },
  );
});
