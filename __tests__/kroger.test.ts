import { readSales, readStores, toSearchTerm } from '../supabase/functions/_shared/kroger';

const product = (price: unknown, more = {}) => ({
  productId: '0001111041700',
  productPageURI: '/p/kroger-2-reduced-fat-milk/0001111041700?cid=dis.api.tpi_products-api',
  description: 'Kroger 2% Reduced Fat Milk',
  items: [{ price, size: '1 gal' }],
  ...more,
});

test('only what costs less than usual is on sale, exactly as Kroger names it', () => {
  const data = [
    product({ regular: 1.99, promo: 1.59 }),
    product({ regular: 1.99, promo: 0 }),
    product({ regular: 1.99, promo: 1.99 }),
    product({ regular: 1.99 }),
    product(undefined),
    product({ regular: 1.99, promo: 1.59 }, { items: [] }),
  ];
  expect(readSales({ data })).toEqual([
    {
      id: '0001111041700',
      name: 'Kroger 2% Reduced Fat Milk',
      size: '1 gal',
      regular: 1.99,
      promo: 1.59,
      url: 'https://www.kroger.com/p/kroger-2-reduced-fat-milk/0001111041700?cid=dis.api.tpi_products-api',
    },
  ]);
});

test('an odd answer has no sales and no stores', () => {
  for (const answer of [null, {}, { data: null }, { data: [null, 'x', {}] }]) {
    expect(readSales(answer)).toEqual([]);
    expect(readStores(answer)).toEqual([]);
  }
});

test('fuel stations and jewelers are not grocery stores', () => {
  const at = (locationId: string, chain: string, name: string) => ({
    locationId,
    chain,
    name,
    address: { addressLine1: '1 Main St', city: 'Houston' },
    geolocation: { latitude: 29.7, longitude: -95.4, latLng: '29.7,-95.4' },
  });
  const data = [
    at('1', 'SHELL COMPANY', 'Shell Company'),
    at('2', 'JEWELRY', 'Fred Meyer Jewelers'),
    at('3', 'KROGER', 'Kroger - Buffalo'),
  ];
  expect(readStores({ data })).toEqual([
    {
      id: '3',
      name: 'Kroger - Buffalo',
      address: '1 Main St, Houston',
      place: { latitude: 29.7, longitude: -95.4 },
    },
  ]);
});

test('a food becomes words Kroger can search for', () => {
  expect(toSearchTerm('Milk, whole (organic)')).toBe('Milk whole organic');
  expect(toSearchTerm('one two three four five six seven eight nine')).toBe(
    'one two three four five six seven eight',
  );
  expect(toSearchTerm('!!')).toBeNull();
});
