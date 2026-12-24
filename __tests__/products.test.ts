import { normalizeBarcode, toUpcE } from '@/features/inventory/barcode';
import { toScannedValues } from '@/features/inventory/product';
import { parseProduct } from '@/services/open-food-facts';

describe('barcodes', () => {
  it.each([
    ['EAN-13', '3017620422003', '3017620422003'],
    ['typed with spaces', '3 017620 422003', '3017620422003'],
    ['EAN-8', '96385074', '96385074'],
    ['UPC-A', '036000291452', '0036000291452'],
    ['UPC-A as iPhones report it', '0036000291452', '0036000291452'],
    ['UPC-E', '04252614', '0042100005264'],
  ])('reads %s', (_kind, typed, expected) => {
    expect(normalizeBarcode(typed)).toBe(expected);
  });

  it.each(['3017620422004', '96385075', '123', '', 'https://example.com', '30176204220031'])(
    'rejects %p',
    (typed) => expect(normalizeBarcode(typed)).toBeNull(),
  );
});

it.each(['04252614', '02502409', '04963406', '01234531', '01234543', '01234558'])(
  'finds the short form of %s again',
  (short) => {
    const full = normalizeBarcode(short);
    if (full) expect(toUpcE(full)).toBe(short);
    else throw new Error(`${short} is not a valid example`);
  },
);

it('has no short form for most barcodes', () => {
  expect(toUpcE('3017620422003')).toBeNull();
  expect(toUpcE('0036000291452')).toBeNull();
});

describe('Open Food Facts answers', () => {
  const answer = (product: object) => parseProduct({ status: 1, product });

  it('keeps what it knows', () => {
    expect(
      answer({
        product_name: ' Nutella  ',
        brands: 'Nutella,Ferrero',
        categories_tags: ['en:breakfasts', 'en:spreads', 'en:sweet-spreads'],
        product_quantity: '400',
        product_quantity_unit: 'g',
      }),
    ).toEqual({
      name: 'Nutella',
      brand: 'Nutella',
      category: 'condiments',
      canned: false,
      packageSize: { quantity: 400, unit: 'g' },
    });
  });

  it('leaves unknown details unknown', () => {
    expect(
      answer({ product_name: 'Mystery', categories_tags: ['fr:divers'], product_quantity: 'big' }),
    ).toEqual({ name: 'Mystery', brand: null, category: null, canned: false, packageSize: null });
  });

  it.each([
    ['frozen vegetables', ['en:vegetables', 'en:frozen-foods'], 'frozen_foods'],
    ['milk', ['en:beverages', 'en:dairies', 'en:milks'], 'dairy'],
    ['dry pasta', ['en:cereals-and-their-products', 'en:pastas'], 'pasta'],
  ])('puts %s in the right category', (_name, categories_tags, category) => {
    expect(answer({ product_name: 'x', categories_tags })?.category).toBe(category);
  });

  it('rounds converted package sizes and keeps cans in the pantry', () => {
    const product = answer({
      product_name: 'Albacore Tuna',
      categories_tags: ['en:seafood', 'en:canned-foods'],
      product_quantity: 141.747615625,
      product_quantity_unit: 'g',
    })!;
    expect(product.packageSize).toEqual({ quantity: 142, unit: 'g' });
    expect(toScannedValues('0829696000534', { source: 'open_food_facts', product })).toMatchObject({
      category: 'seafood',
      location: 'pantry',
    });
  });

  it('treats unknown and nameless products as not found', () => {
    expect(parseProduct({ status: 0 })).toBeNull();
    expect(answer({ product_name: '  ', brands: 'Acme' })).toBeNull();
  });

  it('rejects an answer it does not understand', () => {
    expect(() => parseProduct({ error: 'maintenance' })).toThrow();
  });
});

describe('starting the form from a scan', () => {
  it('never fills in an amount', () => {
    const values = toScannedValues('3017620422003', {
      source: 'open_food_facts',
      product: {
        name: 'Peas',
        brand: null,
        category: 'frozen_foods',
        canned: false,
        packageSize: { quantity: 500, unit: 'g' },
      },
    });
    expect(values).toMatchObject({
      name: 'Peas',
      location: 'freezer',
      quantity: '',
      unit: '',
      barcode: '3017620422003',
    });
  });

  it('keeps the barcode of an unknown product, so it can be remembered', () => {
    expect(toScannedValues('96385074', null)).toMatchObject({ name: '', barcode: '96385074' });
  });
});
