import { z } from 'zod';

import { callAi } from './ai';

const mealSchema = z.object({
  foods: z.array(
    z.object({
      name: z.string().min(1),
      usda_names: z.array(z.string()),
      amount: z.string(),
      grams: z.number().positive(),
      certain: z.boolean(),
    }),
  ),
});
/** A food the AI saw or read about: what it is and how much, never its calories. */
export type SeenFood = z.infer<typeof mealSchema>['foods'][number];

const value = z.number().min(0).nullable();
const labelSchema = z.object({
  label: z.object({
    name: z.string().nullable(),
    serving: z.string().nullable(),
    calories: value,
    protein: value,
    carbs: value,
    fat: value,
  }),
});
export type LabelValues = z.infer<typeof labelSchema>['label'];

export type FoodToChange = { name: string; amount: string; grams: number | null };

/** Photos are JPEGs in base64. The answer is a suggestion for the person to check. */
export async function readMeal(
  input: { photo: string } | { text: string } | { change: string; foods: FoodToChange[] },
): Promise<SeenFood[]> {
  return mealSchema.parse(await callAi('read-meal', input)).foods;
}

export const readLabel = async (photo: string): Promise<LabelValues> =>
  labelSchema.parse(await callAi('read-meal', { label: photo })).label;
