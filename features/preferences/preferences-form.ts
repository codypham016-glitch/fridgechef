import { z } from 'zod';

import { nameSchema } from '@/features/auth/schemas';
import { MAX_ALWAYS_HOME, MAX_NOTES, MAX_SPOT_NAME, MAX_SPOTS } from '@/features/kitchen/setup';
import type { Account } from '@/services/account';
import { Constants } from '@/types/database';
import { uniqueTags } from '@/utils/text';

const spots = z
  .array(z.string().max(MAX_SPOT_NAME, `Use ${MAX_SPOT_NAME} characters or fewer for each place.`))
  .max(MAX_SPOTS, `Name up to ${MAX_SPOTS} places.`);

export const preferencesSchema = z.object({
  fullName: nameSchema,
  householdSize: z.number().int().min(1).max(20),
  experience: z.enum(['beginner', 'intermediate', 'advanced']),
  foods: z.array(z.string()),
  cuisines: z.array(z.string()),
  dislikes: z.array(z.string()),
  diets: z.array(z.string()),
  allergies: z.array(z.string()),
  goals: z.array(z.enum(Constants.public.Enums.food_goal)),
  equipment: z.array(z.string()),
  alwaysHome: z.array(z.string()).max(MAX_ALWAYS_HOME, `Choose up to ${MAX_ALWAYS_HOME} foods.`),
  refrigeratorSpots: spots,
  freezerSpots: spots,
  pantrySpots: spots,
  notes: z.string().trim().max(MAX_NOTES, `Use ${MAX_NOTES} characters or fewer.`),
  cookingMinutes: z.string().nullable(),
  weeklyBudget: z
    .string()
    .trim()
    .regex(/^(\d{1,6}(\.\d{1,2})?)?$/, 'Enter an amount like 80 or 80.50, or leave it blank.'),
});

export type PreferencesValues = z.infer<typeof preferencesSchema>;

export function toPreferencesValues({ profile, preferences }: Account): PreferencesValues {
  return {
    fullName: profile.full_name,
    householdSize: profile.household_size,
    experience: profile.cooking_experience,
    foods: preferences.favorite_foods,
    cuisines: preferences.favorite_cuisines,
    dislikes: preferences.disliked_ingredients,
    diets: preferences.dietary_preferences,
    allergies: preferences.allergies,
    goals: preferences.food_goals,
    equipment: preferences.kitchen_equipment,
    alwaysHome: preferences.always_home,
    refrigeratorSpots: preferences.refrigerator_spots,
    freezerSpots: preferences.freezer_spots,
    pantrySpots: preferences.pantry_spots,
    notes: preferences.kitchen_notes,
    cookingMinutes: preferences.preferred_cooking_minutes?.toString() ?? null,
    weeklyBudget: profile.weekly_budget?.toString() ?? '',
  };
}

export function toAccountChanges(values: PreferencesValues) {
  return {
    profile: {
      full_name: values.fullName,
      household_size: values.householdSize,
      cooking_experience: values.experience,
      weekly_budget: values.weeklyBudget === '' ? null : Number(values.weeklyBudget),
    },
    preferences: {
      favorite_foods: uniqueTags(values.foods),
      favorite_cuisines: uniqueTags(values.cuisines),
      disliked_ingredients: uniqueTags(values.dislikes),
      dietary_preferences: uniqueTags(values.diets),
      allergies: uniqueTags(values.allergies),
      food_goals: values.goals,
      kitchen_equipment: values.equipment,
      always_home: uniqueTags(values.alwaysHome),
      refrigerator_spots: uniqueTags(values.refrigeratorSpots),
      freezer_spots: uniqueTags(values.freezerSpots),
      pantry_spots: uniqueTags(values.pantrySpots),
      kitchen_notes: values.notes,
      preferred_cooking_minutes: values.cookingMinutes ? Number(values.cookingMinutes) : null,
    },
  };
}
