import { parseEntry } from '@/features/shopping/entry';
import { classifyFood } from '@/features/shopping/foods';
import { AiError, type IngredientSuggestion } from '@/services/ai';
import type { IngredientFields } from '@/services/inventory';
import { requestErrorMessage } from '@/utils/errors';

import {
  emptyIngredient,
  ingredientSchema,
  toIngredientFields,
  type IngredientValues,
} from './ingredient-form';
import { toSingularUnit } from './quantity';

/** One suggested ingredient, waiting for the person to confirm it. */
export type Draft = {
  id: string;
  /** Ticked, so it will be added. */
  keep: boolean;
  certain: boolean;
  values: IngredientValues;
};

export type DraftErrors = Partial<Record<keyof IngredientValues, string>>;

export const MAX_ENTRY = 1000;
const MAX_DRAFTS = 60;

/** Anything uncertain starts unticked, so it is never added by default. */
export function toDrafts(items: readonly IngredientSuggestion[], newId: () => string): Draft[] {
  return items.map((item) => ({
    id: newId(),
    keep: item.certain,
    certain: item.certain,
    values: {
      ...emptyIngredient,
      name: item.name,
      category: item.category,
      location: item.storage_location,
      quantity: item.quantity?.toString() ?? '',
      unit: item.unit ? toSingularUnit(item.unit) : '',
    },
  }));
}

const OPENING =
  /^(?:(?:i|we)(?:'ve|’ve| have)?\s+)?(?:just\s+)?(?:bought|got|have|picked up)\s+(?:some\s+)?/i;

/** Makes a list from the punctuation alone, for when the AI service can't. */
export function splitAsWritten(text: string): IngredientSuggestion[] {
  return text
    .trim()
    .replace(OPENING, '')
    .split(/[;\n]|,(?!\d)|\.(?:\s|$)|\s+and\s+/i)
    .map((part) => part.trim().replace(/^and\s+/i, ''))
    .filter(Boolean)
    .slice(0, MAX_DRAFTS)
    .map((part) => {
      const { name, quantity, unit } = parseEntry(part);
      const food = classifyFood(name, unit);
      return {
        name,
        quantity,
        unit,
        category: food?.category ?? emptyIngredient.category,
        storage_location: food?.place ?? emptyIngredient.location,
        certain: true,
      };
    });
}

/** The ticked drafts, ready to save, or the first one that needs a correction. */
export function confirmDrafts(
  drafts: readonly Draft[],
):
  | { items: (IngredientFields & { id: string })[] }
  | { invalid: { id: string; errors: DraftErrors } } {
  const items: (IngredientFields & { id: string })[] = [];
  for (const { id, keep, values } of drafts) {
    if (!keep) continue;
    const result = ingredientSchema.safeParse(values);
    if (!result.success) {
      const errors: DraftErrors = {};
      for (const issue of result.error.issues) {
        errors[issue.path[0] as keyof IngredientValues] ??= issue.message;
      }
      return { invalid: { id, errors } };
    }
    items.push({ id, ...toIngredientFields(result.data) });
  }
  return { items };
}

/** What went wrong and what to do about it. */
export function suggestionErrorMessage(error: unknown, source: 'text' | 'photo'): string {
  switch (error instanceof AiError ? error.code : null) {
    case 'ai_not_allowed':
      return 'AI features are off. You can turn them on in Profile.';
    case 'ai_daily_limit':
      return "You've reached today's limit for automatic lists. Try again tomorrow.";
    case 'ai_too_fast':
      return 'Too many tries at once. Wait a minute and try again.';
    case 'ai_no_answer':
      return source === 'photo'
        ? "We couldn't read that photo. Try a clearer one."
        : "We couldn't read that. Try different words.";
    case 'ai_unavailable':
      return "Automatic lists aren't working right now. Try again later.";
    default:
      return requestErrorMessage('make your list')();
  }
}
