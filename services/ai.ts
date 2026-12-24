import { FunctionsHttpError } from '@supabase/supabase-js';
import { z } from 'zod';

import { Constants } from '@/types/database';

import { getSupabase } from './supabase/client';

const { ingredient_category, storage_location } = Constants.public.Enums;

const suggestionsSchema = z.object({
  items: z.array(
    z.object({
      name: z.string().min(1),
      category: z.enum(ingredient_category),
      storage_location: z.enum(storage_location),
      quantity: z.number().positive().nullable(),
      unit: z.string().min(1).nullable(),
      /** False when a photo doesn't show clearly what something is. */
      certain: z.boolean(),
    }),
  ),
});

export type IngredientSuggestion = z.infer<typeof suggestionsSchema>['items'][number];

/** Why an AI feature gave no answer. The codes come from supabase/functions/_shared/ai.ts. */
export class AiError extends Error {
  constructor(readonly code: string) {
    super(`AI request failed: ${code}`);
  }
}

const errorSchema = z.object({ error: z.object({ code: z.string() }) });

/** Calls an AI function. Throws an AiError when it answers with a reason. */
export async function callAi(name: string, input: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await getSupabase().functions.invoke(name, { body: input });
  if (error instanceof FunctionsHttpError) {
    const body = errorSchema.safeParse(await error.context.json().catch(() => null));
    throw new AiError(body.success ? body.data.error.code : 'unknown');
  }
  if (error) throw error;
  return data;
}

/**
 * Suggests ingredients from words, or from a JPEG in base64. The answer is only a suggestion, for
 * the person to confirm.
 */
export async function suggestIngredients(
  input: { text: string } | { photo: string },
): Promise<IngredientSuggestion[]> {
  return suggestionsSchema.parse(await callAi('suggest-ingredients', input)).items;
}
