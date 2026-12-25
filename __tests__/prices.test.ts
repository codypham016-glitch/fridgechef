import {
  describePrice,
  describeUnitPrice,
  mapLink,
  otherPriced,
  planStores,
  pricesFor,
  priceSchema,
  rankPrices,
  storeChoices,
  toPriceNote,
} from '@/features/shopping/prices';
import type { PriceNote } from '@/services/prices';
import type { ShoppingItem } from '@/services/shopping';

let count = 0;
const note = (store: string, price: number, changes: Partial<PriceNote> = {}): PriceNote => ({
  id: String(count++),
  item_name: 'Eggs',
  store,
  price,
  quantity: null,
  unit: null,
  noted_on: '2026-12-20',
  created_at: '2026-12-20T00:00:00Z',
  ...changes,
});
const item = (name: string): ShoppingItem => ({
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
});

describe('prices for a thing', () => {
  it('takes the last one from each store, however the store is written', () => {
    const prices = pricesFor('egg', [note('ALDI', 2.49), note('Aldi ', 1.99), note('Target', 3)]);
    expect(prices.map(({ price }) => price)).toEqual([2.49, 3]);
  });

  it('counts any brand, unless the list names one', () => {
    const notes = [note('Target', 4, { item_name: 'Oatly oat milk' })];
    expect(pricesFor('Oat milk', notes)).toHaveLength(1);
    expect(pricesFor('Oatly oat milk', notes)).toHaveLength(1);
    expect(pricesFor('Chobani oat milk', notes)).toHaveLength(0);
    expect(pricesFor('Milk', notes)).toHaveLength(0);
  });
});

describe('which is cheapest', () => {
  it('compares by size when the sizes are known', () => {
    const small = note('Target', 2.5, { quantity: 0.5, unit: 'gal' });
    const large = note('Costco', 4, { quantity: 128, unit: 'fl oz' });
    const { prices, comparable } = rankPrices([small, large]);
    expect(comparable).toBe(true);
    expect(prices[0]!.store).toBe('Costco');
  });

  it('says nothing when only some sizes are known, or they are of different kinds', () => {
    expect(rankPrices([note('ALDI', 1), note('Target', 2, { quantity: 12 })]).comparable).toBe(
      false,
    );
    const byWeight = note('ALDI', 1, { quantity: 1, unit: 'lb' });
    expect(rankPrices([byWeight, note('Target', 2, { quantity: 3 })]).comparable).toBe(false);
  });

  it('splits the list by store, and keeps apart what it cannot tell', () => {
    const notes = [
      note('ALDI', 2),
      note('Target', 3),
      note('Target', 1, { item_name: 'Rice' }),
      note('ALDI', 1, { item_name: 'Butter' }),
      note('ALDI', 1, { item_name: 'Milk' }),
      note('Target', 1, { item_name: 'Milk', quantity: 1, unit: 'gal' }),
    ];
    const plan = planStores(['Eggs', 'Rice', 'Butter', 'Milk', 'Salt'].map(item), notes);
    expect(plan.stores.map(({ store, items }) => [store, items.map((one) => one.item.id)])).toEqual(
      [
        ['ALDI', ['Eggs', 'Butter']],
        ['Target', ['Rice']],
      ],
    );
    expect(plan.unclear.map(({ id }) => id)).toEqual(['Milk']);
    expect(plan.unpriced.map(({ id }) => id)).toEqual(['Salt']);
    expect(otherPriced([item('Eggs')], notes)).toEqual(['Rice', 'Butter', 'Milk']);
  });
});

describe('in words', () => {
  it('names the size and the price of one', () => {
    const dozen = note('ALDI', 2.52, { quantity: 12 });
    expect(describePrice(dozen)).toBe('2.52 for 12');
    expect(describePrice(note('ALDI', 2))).toBe('2.00');
    expect(describeUnitPrice(dozen, dozen)).toBe('0.21 each');
    const grams = note('ALDI', 5, { quantity: 500, unit: 'g' });
    expect(describeUnitPrice(grams, grams)).toBe('1.00 per 100 g');
    expect(describeUnitPrice(grams, dozen)).toBeNull();
  });

  it('offers stores used before first', () => {
    const choices = storeChoices([note('Corner Shop', 1), note('aldi', 1)]);
    expect(choices.slice(0, 3)).toEqual(['Corner Shop', 'aldi', 'Walmart']);
    expect(choices).not.toContain('ALDI');
  });

  it('makes a safe link to the map', () => {
    expect(mapLink('A&B, 1 Main St')).toContain('query=A%26B%2C%201%20Main%20St');
  });
});

describe('writing one down', () => {
  const values = { store: 'ALDI', price: '2.49', quantity: '', unit: '' };

  it('needs a price above nothing, a store, and an amount with a unit', () => {
    expect(priceSchema.safeParse(values).success).toBe(true);
    expect(priceSchema.safeParse({ ...values, price: '0' }).success).toBe(false);
    expect(priceSchema.safeParse({ ...values, price: '-1' }).success).toBe(false);
    expect(priceSchema.safeParse({ ...values, store: ' ' }).success).toBe(false);
    expect(priceSchema.safeParse({ ...values, unit: 'gal' }).success).toBe(false);
  });

  it('keeps an unknown size unknown', () => {
    const saved = toPriceNote(values, { id: '1', name: 'Eggs', today: '2026-12-25' });
    expect(saved).toMatchObject({ price: 2.49, quantity: null, unit: null });
  });
});
