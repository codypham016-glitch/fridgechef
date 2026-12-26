import { brand } from '@/constants/brand';
import { Platform } from 'react-native';
import { z } from 'zod';

import type { IngredientCategory } from './inventory';

/**
 * Open Food Facts is a public database that volunteers maintain. Its answers are suggestions for
 * the user to check. Allergen data is deliberately not requested: it can be missing or outdated,
 * and nobody should rely on it.
 */
const API = 'https://world.openfoodfacts.org/api/v2/product';
const FIELDS =
  'product_name,product_name_en,brands,categories_tags,product_quantity,product_quantity_unit';
const TIMEOUT_MS = 10_000;

export type ProductDetails = {
  name: string;
  brand: string | null;
  category: IngredientCategory | null;
  /** Canned food keeps outside the refrigerator, whatever its category. */
  canned: boolean;
  /** What the package holds when full, which may not be what is left of it. */
  packageSize: { quantity: number; unit: string } | null;
};

const text = z.string().nullish().catch(null);
const responseSchema = z.object({
  status: z.union([z.literal(0), z.literal(1)]),
  product: z
    .object({
      product_name: text,
      product_name_en: text,
      brands: text,
      categories_tags: z.array(z.string()).nullish().catch(null),
      product_quantity: z.coerce.number().nullish().catch(null),
      product_quantity_unit: text,
    })
    .nullish(),
});

async function request(barcode: string, fields: string): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API}/${barcode}?fields=${fields}`, {
      signal: controller.signal,
      // Browsers send their own.
      headers: Platform.OS === 'web' ? undefined : { 'User-Agent': `${brand.name}/1.0` },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`Product lookup failed with ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

/** Null when the database does not know the product, or knows nothing useful about it. */
export async function fetchProduct(barcode: string): Promise<ProductDetails | null> {
  const body = await request(barcode, FIELDS);
  return body === null ? null : parseProduct(body);
}

export type ProductNutrition = {
  name: string;
  /** What the label says for 100 g or 100 ml. */
  per100: Record<'calories' | 'protein' | 'carbs' | 'fat', number | null>;
  /** One serving in grams or milliliters, when the label names one. */
  serving: number | null;
};

const amount = z.coerce.number().min(0).max(1000).nullish().catch(null);
const nutritionSchema = z.object({
  product: z
    .object({
      product_name: text,
      product_name_en: text,
      serving_quantity: amount,
      nutriments: z
        .object({
          'energy-kcal_100g': amount,
          proteins_100g: amount,
          carbohydrates_100g: amount,
          fat_100g: amount,
        })
        .nullish()
        .catch(null),
    })
    .nullish(),
});

/** What the label says is in a product. Null when nobody has copied it into the database. */
export async function fetchNutrition(barcode: string): Promise<ProductNutrition | null> {
  const fields = 'product_name,product_name_en,serving_quantity,nutriments';
  const body = await request(barcode, fields);
  return body === null ? null : parseNutrition(body);
}

export function parseNutrition(body: unknown): ProductNutrition | null {
  const { product } = nutritionSchema.parse(body);
  const name = clean(product?.product_name_en) ?? clean(product?.product_name);
  const values = product?.nutriments;
  const calories = values?.['energy-kcal_100g'] ?? null;
  if (!name || !values || calories === null) return null;
  return {
    name,
    per100: {
      calories,
      protein: values.proteins_100g ?? null,
      carbs: values.carbohydrates_100g ?? null,
      fat: values.fat_100g ?? null,
    },
    serving: product?.serving_quantity || null,
  };
}

export function parseProduct(body: unknown): ProductDetails | null {
  const { product } = responseSchema.parse(body);
  const name = clean(product?.product_name_en) ?? clean(product?.product_name);
  if (!product || !name) return null;
  const quantity = product.product_quantity ?? 0;
  const unit = clean(product.product_quantity_unit)?.toLowerCase();
  return {
    name,
    // Several brands can be listed, main one first.
    brand: clean(product.brands?.split(',')[0]),
    category: toCategory(product.categories_tags ?? []),
    canned: product.categories_tags?.includes('en:canned-foods') ?? false,
    packageSize:
      quantity >= 1 && quantity < 1_000_000 && (unit === 'g' || unit === 'ml')
        ? // Sizes printed in ounces arrive converted, such as 141.747615625 g.
          { quantity: Math.round(quantity), unit }
        : null,
  };
}

const MAX_NAME = 120;

function clean(value: string | null | undefined): string | null {
  return value?.trim().replace(/\s+/g, ' ').slice(0, MAX_NAME).trim() || null;
}

/** First match wins, so the more telling groups come first: frozen peas are frozen food. */
const categoryRules: readonly [IngredientCategory, readonly string[]][] = [
  ['frozen_foods', ['frozen-foods', 'frozen-desserts']],
  ['eggs', ['eggs', 'chicken-eggs']],
  ['seafood', ['seafood', 'fishes']],
  ['meat', ['meats', 'prepared-meats', 'meats-and-their-products']],
  ['dairy', ['dairies', 'milks', 'cheeses', 'yogurts', 'butters', 'creams']],
  ['pasta', ['pastas', 'noodles']],
  ['bread', ['breads']],
  ['spices', ['spices', 'dried-herbs', 'salts']],
  ['condiments', ['condiments', 'sauces', 'spreads', 'fats', 'vinegars', 'honeys', 'sweeteners']],
  ['snacks', ['snacks', 'confectioneries']],
  ['beverages', ['beverages']],
  ['grains', ['cereals-and-their-products', 'breakfast-cereals', 'rices', 'flours', 'legumes']],
  ['fruits', ['fruits', 'fruits-based-foods']],
  ['vegetables', ['vegetables', 'vegetables-based-foods']],
];

function toCategory(tags: readonly string[]): IngredientCategory | null {
  const match = categoryRules.find(([, names]) =>
    names.some((name) => tags.includes(`en:${name}`)),
  );
  return match ? match[0] : null;
}
