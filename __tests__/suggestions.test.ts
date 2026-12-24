import {
  confirmDrafts,
  splitAsWritten,
  suggestionErrorMessage,
  toDrafts,
} from '@/features/inventory/suggestions';
import { AiError, type IngredientSuggestion } from '@/services/ai';
import { Constants } from '@/types/database';

import {
  cleanSuggestions,
  isStatedAmount,
  MAX_SUGGESTIONS,
  type Suggestion,
} from '../supabase/functions/suggest-ingredients/clean';

const milk: IngredientSuggestion = {
  name: 'Milk',
  category: 'dairy',
  storage_location: 'refrigerator',
  quantity: 2,
  unit: 'cartons',
  certain: true,
};

function ids() {
  let next = 0;
  return () => `id-${next++}`;
}

describe('amounts from the AI service', () => {
  const text = 'I just bought two cartons of  milk, 500g rice, half a loaf of bread and some eggs';

  it.each(['two cartons', 'Two Cartons of milk', '500g', 'half a loaf'])('keeps "%s"', (words) => {
    expect(isStatedAmount(words, text)).toBe(true);
  });

  it.each([null, '', '12 eggs', 'eggs', 'some eggs'])(
    'drops %p, which is missing, invented or vague',
    (words) => {
      expect(isStatedAmount(words, text)).toBe(false);
    },
  );

  it('treats "a few" as no amount', () => {
    expect(isStatedAmount('a few apples', 'a few apples')).toBe(false);
  });
});

describe('cleaning suggestions', () => {
  const item: Suggestion = { ...milk };

  it('tidies names and drops blanks and repeats', () => {
    const cleaned = cleanSuggestions([
      { ...item, name: '  Whole   milk ' },
      { ...item, name: 'whole milk' },
      { ...item, name: '   ' },
    ]);
    expect(cleaned.map(({ name }) => name)).toEqual(['Whole milk']);
  });

  it('keeps the same food in two amounts', () => {
    expect(cleanSuggestions([item, { ...item, quantity: 1 }])).toHaveLength(2);
  });

  it.each([0, -1, 1e7, 0.0001])('drops the amount %p and its unit', (quantity) => {
    expect(cleanSuggestions([{ ...item, quantity }])[0]).toMatchObject({
      quantity: null,
      unit: null,
    });
  });

  it('fits the limits of the ingredients table', () => {
    const many = Array.from({ length: 80 }, (_, index) => ({
      ...item,
      name: `${index} ${'x'.repeat(200)}`,
      unit: 'y'.repeat(50),
    }));
    const cleaned = cleanSuggestions(many);
    expect(cleaned).toHaveLength(MAX_SUGGESTIONS);
    expect(cleaned[0]!.name).toHaveLength(120);
    expect(cleaned[0]!.unit).toHaveLength(24);
  });
});

describe('drafts', () => {
  it('leaves uncertain food unticked', () => {
    const drafts = toDrafts([milk, { ...milk, certain: false }], ids());
    expect(drafts.map(({ keep }) => keep)).toEqual([true, false]);
  });

  it('never fills in a date', () => {
    expect(toDrafts([milk], ids())[0]!.values.expirationDate).toBe('');
  });

  it('saves only what is ticked, with unknown amounts left unknown', () => {
    const drafts = toDrafts(
      [milk, { ...milk, name: 'Kale', quantity: null, unit: null }, { ...milk, certain: false }],
      ids(),
    );
    const result = confirmDrafts(drafts);
    expect('items' in result && result.items).toMatchObject([
      { id: 'id-0', name: 'Milk', quantity: 2, unit: 'carton', expiration_date: null },
      { id: 'id-1', name: 'Kale', quantity: null, unit: null },
    ]);
  });

  it('points to the first item that needs a correction, and ignores unticked ones', () => {
    const drafts = toDrafts([{ ...milk, certain: false }, milk], ids()).map((draft) => ({
      ...draft,
      values: { ...draft.values, name: ' ' },
    }));
    expect(confirmDrafts(drafts)).toEqual({
      invalid: { id: 'id-1', errors: { name: 'Enter a name.' } },
    });
  });
});

describe('splitting without the AI service', () => {
  it('reads the example from the product requirements', () => {
    const items = splitAsWritten(
      'I just bought eggs, milk, chicken breast, strawberries, and spinach.',
    );
    expect(items.map(({ name }) => name)).toEqual([
      'Eggs',
      'Milk',
      'Chicken breast',
      'Strawberries',
      'Spinach',
    ]);
    expect(items.every(({ quantity }) => quantity === null)).toBe(true);
    expect(items[2]).toMatchObject({ category: 'meat', storage_location: 'refrigerator' });
  });

  it('keeps amounts that were written, including decimals', () => {
    expect(splitAsWritten('2 cartons of milk\n1.5 kg potatoes; 6 eggs')).toMatchObject([
      { name: 'Milk', quantity: 2, unit: 'carton' },
      { name: 'Potatoes', quantity: 1.5, unit: 'kg' },
      { name: 'Eggs', quantity: 6, unit: null },
    ]);
  });

  it('returns nothing for punctuation alone', () => {
    expect(splitAsWritten(' , ; ')).toEqual([]);
  });
});

describe('error messages', () => {
  it('says what to do for each kind of failure', () => {
    expect(suggestionErrorMessage(new AiError('ai_daily_limit'), 'text')).toMatch(/tomorrow/);
    expect(suggestionErrorMessage(new AiError('ai_too_fast'), 'text')).toMatch(/a minute/);
    expect(suggestionErrorMessage(new AiError('ai_no_answer'), 'photo')).toMatch(/clearer/);
    expect(suggestionErrorMessage(new Error('offline'), 'text')).toMatch(/connection/);
  });
});

it('the server function offers the same categories and places as the database', () => {
  const source = jest
    .requireActual<{ readFileSync: (path: string, encoding: 'utf8') => string }>('fs')
    .readFileSync('supabase/functions/suggest-ingredients/index.ts', 'utf8');
  const lists = [...source.matchAll(/z\.enum\(\[([^\]]+)\]\)/g)].map(([, list = '']) =>
    [...list.matchAll(/'(\w+)'/g)].map(([, value]) => value),
  );
  expect(lists).toEqual([
    [...Constants.public.Enums.ingredient_category],
    [...Constants.public.Enums.storage_location],
  ]);
});
