// What Kroger's public API answers, read down to the items on sale. Kroger's rules: show names and prices
// exactly as they come, never beside another retailer's prices, and keep nothing.
// https://developer.kroger.com/documentation/public/getting-started/acceptable-use

type Json = Record<string, unknown>;
const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null;
const list = (value: unknown): Json[] => (Array.isArray(value) ? value.filter(isObject) : []);
const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null;
const amount = (value: unknown): number | null =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;

export type KrogerStore = {
  id: string;
  name: string;
  address: string;
  /** Where it is, so the app can say how far. */
  place: { latitude: number; longitude: number } | null;
};
export type SaleItem = {
  id: string;
  name: string;
  size: string | null;
  regular: number;
  promo: number;
  url: string | null;
};

const PER_FOOD = 4;
/** Its fuel stations, jewelers and clinics are in the same list. */
const NOT_GROCERIES = /shell|fuel|jewel|clinic|vitacost/i;

/** The grocery stores in an answer, nearest first as they come. */
export function readStores(answer: unknown): KrogerStore[] {
  return list(isObject(answer) ? answer.data : null).flatMap((store) => {
    const id = text(store.locationId);
    const name = text(store.name);
    if (!id || !name || NOT_GROCERIES.test(`${store.chain} ${name}`)) return [];
    const { addressLine1, city } = isObject(store.address) ? store.address : ({} as Json);
    const { latitude, longitude } = isObject(store.geolocation) ? store.geolocation : ({} as Json);
    const place =
      typeof latitude === 'number' && typeof longitude === 'number'
        ? { latitude, longitude }
        : null;
    const address = [text(addressLine1), text(city)].filter(Boolean).join(', ');
    return [{ id, name, address, place }];
  });
}

/** Only what costs less than usual right now. A promo price of 0 means there is none. */
export function readSales(answer: unknown): SaleItem[] {
  return list(isObject(answer) ? answer.data : null)
    .flatMap((product) => {
      const id = text(product.productId);
      const name = text(product.description);
      const page = text(product.productPageURI);
      const item = list(product.items)[0];
      const price = item && isObject(item.price) ? item.price : {};
      const regular = amount(price.regular);
      const promo = amount(price.promo);
      if (!id || !name || !regular || !promo || promo >= regular) return [];
      const url = page?.startsWith('/p/') ? `https://www.kroger.com${page}` : null;
      return [{ id, name, size: text(item?.size), regular, promo, url }];
    })
    .slice(0, PER_FOOD);
}

/** Kroger takes three letters or more and up to eight words. Null when nothing is left to search for. */
export function toSearchTerm(name: string): string | null {
  const words = name
    .replace(/[^\p{L}\p{N}%' ]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .slice(0, 8)
    .join(' ');
  return words.length >= 3 ? words : null;
}
