import { z } from 'zod';

import { parseEntry } from '@/features/shopping/entry';
import type { Recipe, RecipeMeal, RecipePage } from '@/services/recipes';

/** A recipe while someone checks it. The two lists are plain text, one thing on each line. */
export const recipeDraftSchema = z
  .object({
    title: z.string().trim().min(1, 'Give the recipe a name.').max(200, 'Use a shorter name.'),
    ingredients: z.string().trim().min(1, 'Write at least one ingredient.').max(10_000),
    steps: z.string().trim().min(1, 'Write at least one step.').max(20_000),
    servings: z.number().int().min(1).max(20),
    minutes: z
      .string()
      .trim()
      .regex(/^\d{0,4}$/, 'Enter whole minutes, such as 30.'),
    meals: z.array(z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'dessert'])),
    link: z.string().nullable(),
    description: z.string().max(2000),
  })
  .refine(({ minutes }) => Number(minutes || 0) <= 2880, {
    path: ['minutes'],
    message: 'That is more than two days.',
  });
export type RecipeDraft = z.infer<typeof recipeDraftSchema>;

export const emptyDraft: RecipeDraft = {
  title: '',
  ingredients: '',
  steps: '',
  servings: 4,
  minutes: '',
  meals: ['dinner'],
  link: null,
  description: '',
};

const VULGAR: Readonly<Record<string, string>> = {
  '½': '1/2',
  '⅓': '1/3',
  '⅔': '2/3',
  '¼': '1/4',
  '¾': '3/4',
  '⅕': '1/5',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
};
const SHORT_UNITS: readonly [RegExp, string][] = [
  [/^((?:[\d/.]+\s+)+)tablespoons?\b\.?/i, '$1tbsp'],
  [/^((?:[\d/.]+\s+)+)teaspoons?\b\.?/i, '$1tsp'],
  [/^((?:[\d/.]+\s+)+)grams?\b/i, '$1g'],
  [/^((?:[\d/.]+\s+)+)fluid ounces?\b/i, '$1fl oz'],
];

const NUMBER_WORDS = 'one two three four five six seven eight nine ten eleven twelve'.split(' ');
const NUMBER_WORD = new RegExp(`^(${NUMBER_WORDS.join('|')})(?=\\s)`, 'i');

const BULLET = /^[\s\-–—•*·▢□☐✓◦‣➤>]+/;
const EMOJI = /[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu;

const MAX_NAME = 120;

export type DraftIngredient = Pick<
  Recipe['ingredients'][number],
  'ingredient_name' | 'quantity' | 'unit' | 'is_essential'
>;

/**
 * "2 (14 oz) cans tomatoes, drained" is 2 cans of tomatoes. How something is cut belongs in the steps,
 * and would keep the name from matching what is in the kitchen.
 */
export function parseIngredient(line: string): DraftIngredient | null {
  const optional = /\b(optional|for (serving|garnish|topping))\b/i.test(line);
  let text = line
    .replace(EMOJI, '')
    .replace(BULLET, '')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/(\d)?\s*([½⅓⅔¼¾⅕⅛⅜⅝⅞])/g, (_, whole: string | undefined, sign: string) =>
      [whole, VULGAR[sign]].filter(Boolean).join(' '),
    )
    .replace(NUMBER_WORD, (word) => String(NUMBER_WORDS.indexOf(word.toLowerCase()) + 1))
    // "3 8 oz packages" are 3 packages.
    .replace(
      /^(\d+)\s+\d+(?:\.\d+)?[\s-]*(?:oz|ounces?|g|grams?|ml|lbs?|pounds?)\b\.?\s+(?=(?:cans?|packages?|packs?|jars?|bottles?|boxes|box|bags?|blocks?|sticks?|tins?|cartons?)\b)/i,
      '$1 ',
    )
    .replace(/(\d)\s*⁄\s*(\d)/g, '$1/$2')
    // "2-3 cloves" and "2 to 3 cloves": the first is enough to cook with.
    .replace(/^([\d/. ]+?)\s*(?:-|–|to)\s*[\d/.]+(?=\s)/i, '$1')
    .replace(/^(about|approx\.?|around|roughly)\s+/i, '')
    .replace(/,?\s*\b(to taste|optional|as needed|for (serving|garnish|topping)|or more)\b.*$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
  for (const [unit, short] of SHORT_UNITS) text = text.replace(unit, short);
  const comma = text.search(/,\s|\s[-–]\s|;/);
  if (comma > 0) text = text.slice(0, comma);
  text = text.replace(/[.,:;]+$/, '').trim();
  if (!/\p{L}/u.test(text)) return null;
  const { name, quantity, unit } = parseEntry(text);
  return {
    ingredient_name: name.slice(0, MAX_NAME).trim(),
    quantity,
    unit: unit?.slice(0, 24) ?? null,
    is_essential: !optional,
  };
}

const linesOf = (text: string) =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** "Bake for 25 minutes" brings a timer for 25 minutes. A range counts from its shorter end. */
export function timerIn(step: string): number | null {
  const match =
    /(\d+)(?:\s*(?:-|–|to)\s*\d+)?\s*(seconds?|secs?|minutes?|mins?|hours?|hrs?)\b/i.exec(step);
  if (!match) return null;
  const [, number = '0', unit = ''] = match;
  const seconds = Number(number) * (/^s/i.test(unit) ? 1 : /^m/i.test(unit) ? 60 : 3600);
  return seconds >= 30 && seconds <= 86_400 ? seconds : null;
}

const INGREDIENTS =
  /^\W*(?:the\s+)?(?:ingredients?|what you(?:'|’)?(?:ll)? need|you(?:'|’)ll need)\b/i;
const STEPS =
  /^\W*(?:instructions?|directions?|method|steps?(?!\s*\d)|preparation|how to make(?: it)?|to make)\b/i;
const NOTES = /^\W*(?:notes?|tips?|nutrition|storage|equipment|video|reviews?)\b\W*$/i;
const AMOUNT = /^(?:\d|[½⅓⅔¼¾⅛]|an?\s|half\s|pinch|handful|salt\b|pepper\b)/i;
const NUMBERED = /^(?:step\s*)?\d+\s*[.):]\s*/i;

const clean = (line: string) =>
  line
    .replace(EMOJI, '')
    .replace(/(^|\s)#[\p{L}\p{N}_]+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

/** What a heading's own line goes on to say: "Ingredients: 2 eggs, 1 cup flour". */
const afterHeading = (line: string) => /^[^:]{0,40}:\s*(.+)$/.exec(line)?.[1] ?? '';

/**
 * Makes a draft of a copied recipe or a video's caption. It goes by headings and by what a line looks
 * like. What it can't place is left out of the lists, and the person checks everything before saving.
 */
export function parseRecipeText(text: string): RecipeDraft {
  // Captions often run on. Give each heading a line of its own.
  const lines = linesOf(
    text.replace(
      /([^\n])\s*\b(Ingredients|INGREDIENTS|Instructions|INSTRUCTIONS|Directions|DIRECTIONS|Method|METHOD)\s*:/g,
      '$1\n$2:',
    ),
  )
    .map(clean)
    .filter(Boolean);

  const ingredients: string[] = [];
  const steps: string[] = [];
  const before: string[] = [];
  let part: 'before' | 'ingredients' | 'steps' | 'notes' = 'before';

  for (const line of lines) {
    if (NOTES.test(line)) {
      part = 'notes';
      continue;
    }
    const heading = INGREDIENTS.test(line) ? 'ingredients' : STEPS.test(line) ? 'steps' : null;
    if (heading && (line.length < 40 || /^[^:]{0,40}:/.test(line))) {
      part = heading;
      const rest = afterHeading(line);
      if (rest && heading === 'ingredients') ingredients.push(...rest.split(/[,;•]\s*/));
      if (rest && heading === 'steps') steps.push(...sentences(rest));
      continue;
    }
    if (part === 'notes') continue;
    const bare = line.replace(BULLET, '');
    if (part === 'ingredients') ingredients.push(bare);
    else if (part === 'steps') steps.push(bare.replace(NUMBERED, ''));
    else if (NUMBERED.test(bare)) steps.push(bare.replace(NUMBERED, ''));
    else if (AMOUNT.test(bare) && bare.length < 80) ingredients.push(bare);
    else if (ingredients.length > 0) steps.push(bare);
    else before.push(bare);
  }

  const title = (before[0] ?? '').split(/(?<=[!?])\s|\s[-–|]\s|\.\s/)[0]!.slice(0, 120);
  return {
    ...emptyDraft,
    title: title.trim(),
    ingredients: ingredients.filter((line) => /\p{L}/u.test(line)).join('\n'),
    steps: steps.filter((line) => /\p{L}/u.test(line)).join('\n'),
    servings: servingsIn(text) ?? emptyDraft.servings,
    minutes: minutesIn(text),
  };
}

const sentences = (text: string) => text.split(/(?<=[.!])\s+(?=\p{Lu}|\d)/u);

function servingsIn(text: string): number | null {
  const match = /\b(?:serves|servings?|makes|yields?)\W{0,3}(\d{1,2})\b/i.exec(text);
  const number = Number(match?.[1] ?? /\b(\d{1,2})\s+servings\b/i.exec(text)?.[1] ?? 0);
  return number >= 1 && number <= 20 ? number : null;
}

function minutesIn(text: string): string {
  const match = /\b(?:total time|ready in|takes)\W{0,3}(\d{1,3})\s*(?:min|minutes)\b/i.exec(text);
  return match?.[1] ?? '';
}

/** What the server read on a page, as a draft. */
export function draftFromPage({ recipe, url }: RecipePage): RecipeDraft {
  const fromText = recipe.text ? parseRecipeText(recipe.text) : emptyDraft;
  const minutes = (recipe.prep_minutes ?? 0) + (recipe.cook_minutes ?? 0);
  return {
    ...fromText,
    title: (recipe.title || fromText.title).slice(0, 200),
    description: '',
    ingredients: recipe.ingredients.join('\n') || fromText.ingredients,
    steps: recipe.steps.join('\n') || fromText.steps,
    servings: Math.min(recipe.servings ?? fromText.servings, 20),
    minutes: minutes > 0 ? String(minutes) : fromText.minutes,
    link: url,
  };
}

/** Whether a draft has anything to check, or only a name. */
export const hasRecipe = (draft: RecipeDraft) => draft.ingredients !== '' || draft.steps !== '';

/** The address in what was pasted, when that is all there is, as sharing from an app gives it. */
export function linkIn(text: string): string | null {
  const found = /https?:\/\/[^\s<>"]+/i.exec(text)?.[0];
  if (!found) return null;
  const rest = text.replace(found, '').trim();
  return rest.length < 200 && !rest.includes('\n') ? found.replace(/[.,)]+$/, '') : null;
}

export function toOwnRecipe(draft: RecipeDraft, newId: () => string): Recipe {
  const steps = linesOf(draft.steps).map((text) => ({ text, timer_seconds: timerIn(text) }));
  return {
    id: newId(),
    title: draft.title.trim(),
    description: draft.description,
    meals: draft.meals as RecipeMeal[],
    prep_minutes: 0,
    cook_minutes: Number(draft.minutes || 0),
    difficulty: steps.length > 10 ? 'medium' : 'easy',
    servings: draft.servings,
    equipment: [],
    source: 'manual',
    is_favorite: true,
    source_url: draft.link,
    created_at: new Date().toISOString(),
    steps,
    ingredients: linesOf(draft.ingredients).flatMap((line) => {
      const item = parseIngredient(line);
      return item ? [{ ...item, id: newId(), swap: null }] : [];
    }),
  };
}

/** Which website a recipe is from: "budgetbytes.com". */
export function siteOf(link: string): string {
  return /^https:\/\/(?:www\.)?([^/?#]+)/i.exec(link)?.[1] ?? 'the website';
}
