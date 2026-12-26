import { averagePrices } from '@/constants/price-averages';
import { describeWorth, worthOf } from '@/features/inventory/worth';
import { averageFor, compareStores, costAt, packagesFor } from '@/features/shopping/meal-cost';
import type { PriceNote } from '@/services/prices';

let count = 0;
const note = (
  item_name: string,
  store: string,
  price: number,
  quantity: number | null,
  unit: string | null,
): PriceNote => ({
  id: String(count++),
  item_name,
  store,
  price,
  quantity,
  unit,
  noted_on: '2026-12-20',
  created_at: '2026-12-20T00:00:00Z',
});
const need = (name: string, quantity: number | null, unit: string | null = null) => ({
  name,
  quantity,
  unit,
});

it('knows how much of a package is needed, across units', () => {
  expect(packagesFor(need('Eggs', 6), { price: 1, quantity: 12, unit: null })).toBe(0.5);
  expect(packagesFor(need('Milk', 1, 'l'), { price: 1, quantity: 500, unit: 'ml' })).toBe(2);
  expect(packagesFor(need('Milk', null), { price: 1, quantity: 1, unit: 'l' })).toBeNull();
});

describe('what things cost in a store', () => {
  it('counts whole packages at the price someone wrote down', () => {
    const cost = costAt('Aldi', [need('Eggs', 14)], [note('Eggs', 'Aldi', 3, 12, null)]);
    expect(cost).toMatchObject({ total: 6, yours: 1, averages: 0 });
  });

  it('falls back to the US average for just the amount, and says so', () => {
    const cost = costAt('Aldi', [need('Eggs', 6)], []);
    expect(cost.lines[0]!.kind).toBe('average');
    expect(cost.total).toBeCloseTo(averageFor('Eggs')!.price / 2);
  });

  it('names what has no price instead of guessing', () => {
    const cost = costAt('Aldi', [need('Moon dust', 1)], []);
    expect(cost).toMatchObject({ total: 0, unknown: [{ name: 'Moon dust' }] });
  });

  it('does not use the price of one store in another', () => {
    const cost = costAt('Kroger', [need('Eggs', 12)], [note('Eggs', 'Aldi', 1, 12, null)]);
    expect(cost.yours).toBe(0);
  });
});

describe('comparing stores', () => {
  it('goes by the same amount, not by the smaller package', () => {
    const notes = [note('Eggs', 'Small', 2, 6, null), note('Eggs', 'Big', 3, 12, null)];
    expect(compareStores([need('Eggs', 6)], notes).cheapest?.store).toBe('Big');
  });

  it('does not let a store win by having fewer prices', () => {
    const notes = [
      note('Eggs', 'Full', 3, 12, null),
      note('Milk', 'Full', 4, 1, 'l'),
      note('Eggs', 'Partly', 3.5, 12, null),
    ];
    const { cheapest } = compareStores([need('Eggs', 12), need('Milk', 1, 'l')], notes);
    expect(cheapest).toMatchObject({ store: 'Full', things: ['Eggs'] });
  });

  it('has no winner for one store, or for a tie', () => {
    expect(
      compareStores([need('Eggs', 12)], [note('Eggs', 'One', 3, 12, null)]).cheapest,
    ).toBeNull();
    const tie = [note('Eggs', 'One', 3, 12, null), note('Eggs', 'Two', 3, 12, null)];
    expect(compareStores([need('Eggs', 12)], tie).cheapest).toBeNull();
  });
});

describe('what food at home is worth', () => {
  it('uses the share of a package, by own prices before averages', () => {
    const worth = worthOf([need('Eggs', 6)], [note('Eggs', 'Aldi', 5, 12, null)]);
    expect(worth).toEqual({ total: 2.5, counted: 1, foods: 1 });
  });

  it('says how much it could count', () => {
    const worth = worthOf([need('Eggs', 12), need('Moon dust', 1), need('Milk', null)], []);
    expect(worth).toMatchObject({ counted: 1, foods: 3 });
    expect(describeWorth(worth)).toMatch(/^At least \$\d+\.\d\d of food, counting 1 of 3\./);
    expect(describeWorth(worthOf([need('Moon dust', 1)], []))).toBeNull();
  });
});

it('has averages above zero with a size', () => {
  for (const { price, quantity, names } of averagePrices) {
    expect(price).toBeGreaterThan(0);
    expect(quantity).toBeGreaterThan(0);
    expect(names.length).toBeGreaterThan(0);
  }
});
