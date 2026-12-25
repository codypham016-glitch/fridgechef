import { storeChains, type StoreChain } from '@/constants/store-chains';
import type { StoreRecord, StoreSearch } from '@/services/stores';

export type NearbyStore = {
  id: number;
  name: string;
  /** "3663 Washington Ave, Houston" */
  address: string;
  miles: number;
  /** This week's offers: the chain's own page, or a web search for it. Null when it has none. */
  offers: { label: string; url: string } | null;
};

const plain = (name: string) =>
  name
    .replace(/['’.]/g, '')
    .replace(/[^A-Za-z0-9&]+/g, ' ')
    .trim()
    .toLowerCase();

function findChain(name: string): StoreChain | null {
  const text = `${plain(name)} `;
  return (
    storeChains.find(({ starts }) => starts.some((start) => text.startsWith(`${start} `))) ?? null
  );
}

/** "RANCHO MARKET #12" is Rancho Market. The numbers are the owner's, and say nothing to shoppers. */
export function cleanStoreName(name: string): string {
  const short =
    name
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/(\s+(#|no\.?\s?)?[a-z]{0,2}-?\d+(-\d+)*)+$/i, '')
      .trim() || name.trim();
  return short === short.toUpperCase() ? toTitle(short) : short;
}

const toTitle = (text: string) =>
  text
    .toLowerCase()
    .replace(/(^|[\s/(-])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());

/** Straight-line miles. */
function milesBetween(
  a: { latitude: number; longitude: number },
  b: { latitude: number; longitude: number },
): number {
  const rad = Math.PI / 180;
  const half = (one: number, other: number) => Math.sin(((other - one) * rad) / 2) ** 2;
  const h =
    half(a.latitude, b.latitude) +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * half(a.longitude, b.longitude);
  return 2 * 3959 * Math.asin(Math.sqrt(h));
}

/** The nearest branch of each store, closest first. */
export function nearbyStores({ center, stores }: StoreSearch): NearbyStore[] {
  const seen = new Set<string>();
  return stores
    .map((store) => ({ store, miles: milesBetween(center, store) }))
    .sort((a, b) => a.miles - b.miles)
    .flatMap(({ store, miles }) => {
      const chain = findChain(store.name);
      const name = chain?.name ?? cleanStoreName(store.name);
      if (seen.has(name.toLowerCase())) return [];
      seen.add(name.toLowerCase());
      return [
        {
          id: store.id,
          name,
          address: addressOf(store),
          miles,
          offers: offersOf(chain, name, store),
        },
      ];
    });
}

function addressOf({ address, city }: StoreRecord): string {
  const tidy = (text: string) => (text === text.toUpperCase() ? toTitle(text) : text).trim();
  return [tidy(address), tidy(city)].filter(Boolean).join(', ');
}

function offersOf(
  chain: StoreChain | null,
  name: string,
  store: StoreRecord,
): NearbyStore['offers'] {
  if (!chain) {
    const query = encodeURIComponent([name, store.city, store.state, 'weekly ad'].join(' '));
    return { label: 'Search for its ad', url: `https://www.google.com/search?q=${query}` };
  }
  if (chain.offers === null) return null;
  return { label: chain.offersLabel ?? 'Weekly ad', url: chain.offers };
}

/** "about 1.4 miles". Measured from the middle of the ZIP code, so never exact. */
export const describeMiles = (miles: number): string =>
  miles < 0.95
    ? 'under a mile'
    : `about ${miles < 9.95 ? miles.toFixed(1).replace(/\.0$/, '') : Math.round(miles)} ${miles < 1.05 ? 'mile' : 'miles'}`;
