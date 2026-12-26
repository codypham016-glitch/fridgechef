import { brand } from '@/constants/brand';
import { Platform } from 'react-native';
import { z } from 'zod';

/**
 * Grocery stores near a ZIP code, from the public list the US Department of Agriculture keeps of every
 * store that takes SNAP. That is nearly every grocery store of any brand, and it needs no account. It has
 * addresses, not prices. https://usda-snap-retailers-usda-fns.hub.arcgis.com
 */
const API =
  'https://services1.arcgis.com/RLQu0rK7h4kbsBq5/arcgis/rest/services/snap_retailer_location_data/FeatureServer/0/query';
const TIMEOUT_MS = 15_000;
const NEAR_MILES = 5;
const FAR_MILES = 25;
/** Fewer than this close by, and the search goes further out. */
const ENOUGH = 5;
const LARGE = `'Supermarket','Super Store'`;
/** Corner shops too, where there is little else. */
const ANY = `${LARGE},'Grocery Store'`;

export type StoreRecord = {
  id: number;
  name: string;
  address: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
};
type Point = { latitude: number; longitude: number };
/** Where a ZIP code is, as the middle of the stores in it, and the stores around that. */
export type StoreSearch = { center: Point; stores: StoreRecord[] };

const answer = <T extends z.ZodType>(attributes: T) =>
  z.object({ features: z.array(z.object({ attributes })) });

const centerSchema = answer(z.object({ lat: z.number().nullable(), lon: z.number().nullable() }));
const storesSchema = answer(
  z.object({
    ObjectId: z.number(),
    Store_Name: z.string(),
    Store_Street_Address: z.string().nullable(),
    City: z.string().nullable(),
    State: z.string().nullable(),
    Latitude: z.number(),
    Longitude: z.number(),
  }),
);

async function ask<T extends z.ZodType>(
  schema: T,
  query: Record<string, string>,
): Promise<z.infer<T>> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API}?${new URLSearchParams({ ...query, f: 'json' })}`, {
      signal: controller.signal,
      // Browsers send their own.
      headers: Platform.OS === 'web' ? undefined : { 'User-Agent': `${brand.name}/1.0` },
    });
    if (!response.ok) throw new Error(`Store lookup failed with ${response.status}`);
    // A refused query also answers 200, without `features`.
    return schema.parse(await response.json());
  } finally {
    clearTimeout(timer);
  }
}

/** Null when no store in the list has this ZIP code, so nobody knows where it is. */
export async function fetchStoresNear(zip: string): Promise<StoreSearch | null> {
  if (!/^\d{5}$/.test(zip)) throw new Error('Not a ZIP code');
  const average = (field: string, name: string) => ({
    statisticType: 'avg',
    onStatisticField: field,
    outStatisticFieldName: name,
  });
  const found = await ask(centerSchema, {
    where: `Zip_Code='${zip}'`,
    outStatistics: JSON.stringify([average('Latitude', 'lat'), average('Longitude', 'lon')]),
  });
  const { lat, lon } = found.features[0]?.attributes ?? {};
  if (lat == null || lon == null) return null;
  const center = { latitude: lat, longitude: lon };
  const near = await around(center, NEAR_MILES, LARGE);
  return { center, stores: near.length >= ENOUGH ? near : await around(center, FAR_MILES, ANY) };
}

async function around(center: Point, miles: number, types: string): Promise<StoreRecord[]> {
  const { features } = await ask(storesSchema, {
    where: `Store_Type IN (${types})`,
    geometry: `${center.longitude},${center.latitude}`,
    geometryType: 'esriGeometryPoint',
    inSR: '4326',
    distance: String(miles),
    units: 'esriSRUnit_StatuteMile',
    outFields: 'ObjectId,Store_Name,Store_Street_Address,City,State,Latitude,Longitude',
    returnGeometry: 'false',
  });
  return features.map(({ attributes: store }) => ({
    id: store.ObjectId,
    name: store.Store_Name,
    address: store.Store_Street_Address ?? '',
    city: store.City ?? '',
    state: store.State ?? '',
    latitude: store.Latitude,
    longitude: store.Longitude,
  }));
}
