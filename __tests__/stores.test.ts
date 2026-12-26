import { storeChains } from '@/constants/store-chains';
import { cleanStoreName, describeMiles, nearbyStores } from '@/features/shopping/stores';
import { fetchStoresNear, type StoreRecord } from '@/services/stores';

const center = { latitude: 29.72, longitude: -95.43 };
const store = (id: number, name: string, latitude: number): StoreRecord => ({
  id,
  name,
  address: '111 YALE ST',
  city: 'HOUSTON',
  state: 'TX',
  latitude,
  longitude: -95.43,
});

describe('store names', () => {
  // As they are in the USDA's list.
  it.each([
    ['POP SUPER MARKET 01', 'Pop Super Market'],
    ['MARINA FOOD #2', 'Marina Food'],
    ['Gordon Food Service Store MP223', 'Gordon Food Service Store'],
    ["D'Agostino Supermarkets Inc 6-80", "D'Agostino Supermarkets Inc"],
    ['Phoenicia Specialty Foods', 'Phoenicia Specialty Foods'],
    ['99 Ranch Market 79', '99 Ranch Market'],
    ['365', '365'],
  ])('%s', (given, clean) => expect(cleanStoreName(given)).toBe(clean));

  it.each([
    ['KROGER  314', 'Kroger'],
    ['HEB Food Store 744', 'H-E-B'],
    ['TARGET STORE T 2093', 'Target'],
    ["Trader Joe's 426", "Trader Joe's"],
    ['Walmart SC 2084', 'Walmart'],
    ['Smiths Food & Drug Center 170', "Smith's"],
    ['Dillon Store 7', 'Dillons'],
    ["Sam's Club 8208", "Sam's Club"],
    ['Hebron Market', 'Hebron Market'],
  ])('%s is %s', (given, name) =>
    expect(nearbyStores({ center, stores: [store(1, given, 29.73)] })[0]!.name).toBe(name),
  );
});

describe('stores nearby', () => {
  it('shows the nearest branch of each, closest first, with its offers', () => {
    const found = nearbyStores({
      center,
      stores: [
        store(1, 'ALDI 2', 29.8),
        store(2, 'Pop & Son 1', 29.75),
        store(3, 'ALDI 1', 29.73),
        store(4, "Trader Joe's 9", 29.9),
      ],
    });
    expect(found.map(({ id }) => id)).toEqual([3, 2, 4]);
    expect(found[0]).toMatchObject({ address: '111 Yale St, Houston' });
    expect(found[0]!.miles).toBeCloseTo(0.69, 1);
    expect(found[0]!.offers?.label).toBe('Weekly ad');
    expect(found[1]!.offers?.url).toContain('q=Pop%20%26%20Son');
    expect(found[2]!.offers).toBeNull();
  });

  it('gives distances in words', () => {
    expect([0.2, 1, 1.44, 3, 12.6].map(describeMiles)).toEqual([
      'under a mile',
      'about 1 mile',
      'about 1.4 miles',
      'about 3 miles',
      'about 13 miles',
    ]);
  });

  it('links only to safe addresses', () => {
    for (const { offers } of storeChains) if (offers) expect(offers).toMatch(/^https:\/\//);
  });
});

describe('asking the list', () => {
  const answers = (...bodies: unknown[]) => {
    const calls: URL[] = [];
    globalThis.fetch = jest.fn(async (url: string) => {
      calls.push(new URL(url));
      return { ok: true, status: 200, json: async () => bodies.shift() } as Response;
    }) as unknown as typeof fetch;
    return calls;
  };
  const middle = { features: [{ attributes: { lat: 29.72, lon: -95.43 } }] };
  const original = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = original;
  });

  it('looks further out, step by step, until there are a few supermarkets', async () => {
    const found = (type: string, count: number) => ({
      features: Array.from({ length: count }, (_, id) => ({
        attributes: {
          ObjectId: id,
          Store_Name: 'Dillons 7',
          Store_Type: type,
          Store_Street_Address: null,
          City: null,
          State: null,
          Latitude: 38.4,
          Longitude: -100.9,
        },
      })),
    });
    const small = found('Grocery Store', 9);
    const calls = answers(middle, { features: [] }, small, found('Supermarket', 5));
    expect((await fetchStoresNear('67869'))?.stores).toHaveLength(5);
    expect(calls.map((url) => url.searchParams.get('distance'))).toEqual([null, '5', '25', '50']);
  });

  it('knows nothing about a ZIP code without stores', async () => {
    answers({ features: [{ attributes: { lat: null, lon: null } }] });
    expect(await fetchStoresNear('00000')).toBeNull();
  });

  it('never sends anything but a ZIP code, and fails on a refusal', async () => {
    const calls = answers({ error: { code: 400 } });
    await expect(fetchStoresNear("1' OR 1=1")).rejects.toThrow();
    expect(calls).toHaveLength(0);
    await expect(fetchStoresNear('77005')).rejects.toThrow();
  });
});
