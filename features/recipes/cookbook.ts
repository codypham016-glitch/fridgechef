import { cookbook, type CookbookRecipe } from '@/constants/cookbook';
import type { Recipe } from '@/services/recipes';

/** Four 32-bit numbers from a text, always the same for the same text (cyrb128). Not for secrets. */
function hash(text: string): [number, number, number, number] {
  let [a, b, c, d] = [1779033703, 3144134277, 1013904242, 2773480762];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = b ^ Math.imul(a ^ code, 597399067);
    b = c ^ Math.imul(b ^ code, 2869860233);
    c = d ^ Math.imul(c ^ code, 951274213);
    d = a ^ Math.imul(d ^ code, 2716044179);
  }
  a = Math.imul(c ^ (a >>> 18), 597399067);
  b = Math.imul(d ^ (b >>> 22), 2869860233);
  c = Math.imul(a ^ (c >>> 17), 951274213);
  d = Math.imul(b ^ (d >>> 19), 2716044179);
  const all = a ^ b ^ c ^ d;
  return [all >>> 0, (b ^ all) >>> 0, (c ^ all) >>> 0, (d ^ all) >>> 0];
}

/**
 * An id for one person's copy of a cookbook recipe. The recipe is only stored once they save, plan or
 * cook it, and it must have the same id before and after.
 */
export function cookbookId(userId: string, part: string): string {
  const hex = hash(`${userId}/${part}`)
    .map((number) => number.toString(16).padStart(8, '0'))
    .join('');
  // Version 8 is the one for ids made by an app's own rules.
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20)}`;
}

function toRecipe(entry: CookbookRecipe, userId: string): Recipe {
  return {
    id: cookbookId(userId, entry.slug),
    title: entry.title,
    description: entry.description,
    meals: [...entry.meals],
    prep_minutes: entry.prep,
    cook_minutes: entry.cook,
    difficulty: entry.difficulty,
    servings: entry.servings,
    equipment: [...entry.tools],
    source: 'manual',
    is_favorite: false,
    source_url: null,
    created_at: '2026-12-26T00:00:00Z',
    steps: entry.steps.map(([text, seconds]) => ({ text, timer_seconds: seconds ?? null })),
    ingredients: entry.ingredients.map(([quantity, unit, name, optional], index) => ({
      id: cookbookId(userId, `${entry.slug}/${index}`),
      ingredient_name: name,
      quantity,
      unit,
      is_essential: !optional,
      swap: null,
    })),
  };
}

const books = new Map<string, readonly Recipe[]>();

/** The house cookbook as this person's recipes. */
export function cookbookFor(userId: string): readonly Recipe[] {
  const known = books.get(userId);
  if (known) return known;
  const book = cookbook.map((entry) => toRecipe(entry, userId));
  books.set(userId, book);
  return book;
}

/**
 * Stored recipes and the cookbook together. A stored copy knows whether it is saved, so it wins, and so
 * does somebody's own recipe for the same dish.
 */
export function withCookbook(stored: readonly Recipe[], userId: string): Recipe[] {
  const ids = new Set(stored.map(({ id }) => id));
  const titles = new Set(stored.map(({ title }) => title.toLowerCase()));
  return [
    ...stored,
    ...cookbookFor(userId).filter(
      ({ id, title }) => !ids.has(id) && !titles.has(title.toLowerCase()),
    ),
  ];
}

export const findInCookbook = (id: string, userId: string): Recipe | null =>
  cookbookFor(userId).find((recipe) => recipe.id === id) ?? null;
