import { AuthApiError, AuthRetryableFetchError } from '@supabase/supabase-js';

import { authErrorMessage } from '@/features/auth/errors';
import { signUpSchema } from '@/features/auth/schemas';
import {
  preferencesSchema,
  toAccountChanges,
  type PreferencesValues,
} from '@/features/preferences/preferences-form';
import { parseEmailLink } from '@/services/auth';
import { createChunkedStorage, type KeyValueStore } from '@/services/supabase/chunked-storage';

describe('email links', () => {
  it('reads token links', () => {
    expect(parseEmailLink({ token_hash: 'abc', type: 'recovery' })).toEqual({
      kind: 'token',
      tokenHash: 'abc',
      type: 'recovery',
    });
  });

  it('reads code links and errors', () => {
    expect(parseEmailLink({ code: 'xyz' })).toEqual({ kind: 'code', code: 'xyz' });
    expect(parseEmailLink({ error: 'access_denied', error_code: 'otp_expired' })).toEqual({
      kind: 'error',
      code: 'otp_expired',
    });
  });

  it('rejects links it does not understand', () => {
    expect(parseEmailLink({})).toBeNull();
    expect(parseEmailLink({ token_hash: 'abc', type: 'invite' })).toBeNull();
  });
});

describe('auth errors', () => {
  it('explains known errors and never shows raw server text', () => {
    expect(authErrorMessage(new AuthApiError('Invalid login', 400, 'invalid_credentials'))).toMatch(
      /don't match/,
    );
    expect(authErrorMessage(new AuthRetryableFetchError('fetch failed', 0))).toMatch(/connection/);
    expect(authErrorMessage(new Error('duplicate key value violates...'))).toBe(
      'Something went wrong. Please try again.',
    );
  });
});

it('checks new passwords against the server rules', () => {
  const valid = (password: string) =>
    signUpSchema.safeParse({ fullName: 'Avery', email: ' a@example.test ', password }).success;
  expect(valid('kitchen42')).toBe(true);
  expect(valid('short1')).toBe(false);
  expect(valid('onlyletters')).toBe(false);
  expect(valid('1234567890')).toBe(false);
});

it('lets someone sign up without giving a name', () => {
  const account = { email: 'a@example.test', password: 'kitchen42' };
  expect(signUpSchema.safeParse({ ...account, fullName: ' ' }).success).toBe(true);
  expect(signUpSchema.safeParse({ ...account, fullName: 'a'.repeat(121) }).success).toBe(false);
});

it('stores preferences without inventing a budget or cooking time', () => {
  const values: PreferencesValues = {
    fullName: 'Avery',
    householdSize: 2,
    experience: 'beginner',
    foods: [],
    goals: ['more_fiber'],
    cuisines: [],
    dislikes: ['Olives', ' olives '],
    diets: [],
    allergies: ['Peanuts'],
    equipment: ['Oven'],
    alwaysHome: [' Olive oil', 'olive oil'],
    refrigeratorSpots: [],
    freezerSpots: ['Garage freezer'],
    pantrySpots: [],
    notes: ' Our oven runs hot. ',
    cookingMinutes: null,
    weeklyBudget: '',
  };
  const changes = toAccountChanges(preferencesSchema.parse(values));
  expect(changes.profile.weekly_budget).toBeNull();
  expect(changes.preferences).toMatchObject({
    disliked_ingredients: ['Olives'],
    always_home: ['Olive oil'],
    freezer_spots: ['Garage freezer'],
    kitchen_notes: 'Our oven runs hot.',
    allergies: ['Peanuts'],
    preferred_cooking_minutes: null,
  });
});

describe('chunked session storage', () => {
  function createStore() {
    const data = new Map<string, string>();
    let writesLeft = Infinity;
    const store: KeyValueStore = {
      getItemAsync: async (key) => data.get(key) ?? null,
      setItemAsync: async (key, value) => {
        if (writesLeft-- <= 0) throw new Error('interrupted');
        if (value.length > 2048) throw new Error('too large');
        data.set(key, value);
      },
      deleteItemAsync: async (key) => void data.delete(key),
    };
    return {
      data,
      storage: createChunkedStorage(store),
      failAfter: (n: number) => (writesLeft = n),
    };
  }

  it('round-trips values over the limit, including non-ASCII names', async () => {
    const { storage } = createStore();
    const value = JSON.stringify({ token: 'x'.repeat(5000), name: 'Zoë 🍋' });
    await storage.setItem('session', value);
    expect(await storage.getItem('session')).toBe(value);
  });

  it('leaves nothing behind after replacing or removing a value', async () => {
    const { storage, data } = createStore();
    await storage.setItem('session', 'x'.repeat(5000));
    await storage.setItem('session', 'short');
    expect(data.size).toBe(2);
    await storage.removeItem('session');
    expect(data.size).toBe(0);
  });

  it('keeps the previous session when a write is interrupted', async () => {
    const { storage, failAfter } = createStore();
    await storage.setItem('session', 'previous');
    failAfter(1);
    await expect(storage.setItem('session', 'y'.repeat(5000))).rejects.toThrow('interrupted');
    expect(await storage.getItem('session')).toBe('previous');
  });
});
