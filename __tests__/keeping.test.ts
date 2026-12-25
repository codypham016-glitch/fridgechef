import { describeKeeping, suggestUseBy, typicalKeeping } from '@/features/inventory/keeping';

const today = '2026-12-30';

describe('typical keeping times', () => {
  it('knows a food by the end of its name', () => {
    expect(typicalKeeping('Organic Whole Milk', 'dairy', 'refrigerator')).toEqual({
      days: 7,
      basis: 'food',
    });
    expect(typicalKeeping('Strawberries', 'fruits', 'refrigerator')?.days).toBe(3);
    expect(typicalKeeping('Eggs', 'eggs', 'refrigerator')?.days).toBe(21);
  });

  it('does not take a food for what comes before it in the name', () => {
    // Milk chocolate is not milk, so it falls back to its category, which has no guess.
    expect(typicalKeeping('milk chocolate', 'snacks', 'pantry')).toBeNull();
    expect(typicalKeeping('almond milk', 'beverages', 'refrigerator')?.days).toBe(7);
  });

  it('falls back to the category for food it does not name', () => {
    expect(typicalKeeping('kohlrabi', 'vegetables', 'refrigerator')).toEqual({
      days: 7,
      basis: 'category',
    });
  });

  it('makes no guess where the place is unusual for a known food', () => {
    expect(typicalKeeping('potatoes', 'vegetables', 'freezer')).toBeNull();
    expect(typicalKeeping('chicken thighs', 'meat', 'pantry')).toBeNull();
  });

  it('makes no guess for groups too varied to guess', () => {
    expect(typicalKeeping('mystery box', 'other', 'pantry')).toBeNull();
    expect(typicalKeeping('sparkling water', 'beverages', 'refrigerator')).toBeNull();
  });
});

describe('suggestUseBy', () => {
  const milk = {
    name: 'milk',
    category: 'dairy',
    location: 'refrigerator',
    purchaseDate: '',
  } as const;

  it('counts from today when the day bought is unknown', () => {
    expect(suggestUseBy(milk, today)).toMatchObject({ date: '2027-01-06', from: 'today' });
  });

  it('counts from the day bought', () => {
    expect(suggestUseBy({ ...milk, purchaseDate: '2026-12-28' }, today)).toMatchObject({
      date: '2027-01-04',
      from: 'bought',
    });
  });

  it('ignores a day bought in the future', () => {
    expect(suggestUseBy({ ...milk, purchaseDate: '2027-02-01' }, today)?.from).toBe('today');
  });

  it('waits for a name', () => {
    expect(suggestUseBy({ ...milk, name: '  ' }, today)).toBeNull();
  });
});

describe('describeKeeping', () => {
  it.each([
    [1, 'about a day'],
    [3, 'about 3 days'],
    [7, 'about a week'],
    [21, 'about 3 weeks'],
    [30, 'about a month'],
    [90, 'about 3 months'],
    [365, 'about a year'],
  ])('%i days reads %s', (days, words) => {
    expect(describeKeeping(days)).toBe(words);
  });
});
