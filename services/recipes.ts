import { z } from 'zod';

import { Constants, type Database } from '@/types/database';
import type { DateKey } from '@/utils/dates';

import { callAi } from './ai';
import type { Aisle } from './shopping';
import { getSupabase } from './supabase/client';

type Public = Database['public'];
type RecipeRow = Public['Tables']['recipes']['Row'];
type IngredientRow = Public['Tables']['recipe_ingredients']['Row'];
export type RecipeMeal = Public['Enums']['recipe_meal'];
export type Difficulty = Public['Enums']['recipe_difficulty'];

export type RecipeIngredient = Pick<
  IngredientRow,
  'id' | 'ingredient_name' | 'quantity' | 'unit' | 'is_essential' | 'swap'
>;

export type Recipe = Pick<
  RecipeRow,
  | 'id'
  | 'title'
  | 'description'
  | 'meals'
  | 'prep_minutes'
  | 'cook_minutes'
  | 'difficulty'
  | 'servings'
  | 'equipment'
  | 'source'
  | 'is_favorite'
  | 'source_url'
  | 'created_at'
> & {
  steps: { text: string; timer_seconds: number | null }[];
  ingredients: RecipeIngredient[];
};

/** What someone wants to cook. Allergies and diets are not here: the server reads them itself. */
export type RecipeWishes = {
  today: DateKey;
  /** Ingredient ids. Empty means anything in the kitchen. */
  use: string[];
  meal: RecipeMeal | null;
  /** Left out when any will do. */
  cuisine?: string;
  max_minutes: number | null;
  servings: number;
  shopping: 'none' | 'few' | 'any';
  easy_only: boolean;
  leave_out: string[];
  equipment: string[];
  leftovers: boolean;
  leftover_amount: string | null;
};

export const RECIPE_COLUMNS =
  `id, title, description, meals, prep_minutes, cook_minutes, difficulty, servings,
  equipment, source, is_favorite, source_url, created_at, steps:instructions,
  ingredients:recipe_ingredients(id, ingredient_name, quantity, unit, is_essential, swap)` as const;
const LIMIT = 200;
/** Postgres: text that cannot be read as the column's type. */
const INVALID_ID = '22P02';

const stepsSchema = z.array(
  z.object({ text: z.string(), timer_seconds: z.number().positive().nullable().default(null) }),
);

export const toRecipe = <T extends { steps: unknown }>(row: T) => ({
  ...row,
  steps: stepsSchema.parse(row.steps),
});

/** Saved recipes and recent suggestions, newest first. */
export async function fetchRecipes(): Promise<Recipe[]> {
  const { data, error } = await getSupabase()
    .from('recipes')
    .select(RECIPE_COLUMNS)
    .order('created_at', { ascending: false })
    .order('id')
    .order('position', { referencedTable: 'recipe_ingredients' })
    .limit(LIMIT);
  if (error) throw error;
  return data.map(toRecipe);
}

/** Null when it does not exist, was replaced by newer suggestions, or belongs to someone else. */
export async function fetchRecipe(id: string): Promise<Recipe | null> {
  const { data, error } = await getSupabase()
    .from('recipes')
    .select(RECIPE_COLUMNS)
    .eq('id', id)
    .order('position', { referencedTable: 'recipe_ingredients' })
    .maybeSingle();
  if (error?.code === INVALID_ID) return null;
  if (error) throw error;
  return data && toRecipe(data);
}

export async function setRecipeSaved(id: string, saved: boolean): Promise<void> {
  const { error } = await getSupabase()
    .from('recipes')
    .update({ is_favorite: saved })
    .eq('id', id)
    .select('id')
    .single();
  if (error) throw error;
}

/**
 * Stores a cookbook recipe as this person's own, so it can be saved, planned and cooked. The ids are
 * made by the app, so doing it twice changes nothing.
 */
export async function keepRecipe(recipe: Recipe): Promise<void> {
  const { error } = await getSupabase().from('recipes').upsert(
    {
      id: recipe.id,
      source: recipe.source,
      title: recipe.title,
      description: recipe.description,
      meals: recipe.meals,
      prep_minutes: recipe.prep_minutes,
      cook_minutes: recipe.cook_minutes,
      difficulty: recipe.difficulty,
      servings: recipe.servings,
      equipment: recipe.equipment,
      instructions: recipe.steps,
      source_url: recipe.source_url,
      is_favorite: recipe.is_favorite,
    },
    { ignoreDuplicates: true },
  );
  if (error) throw error;
  const ingredients = await getSupabase()
    .from('recipe_ingredients')
    .upsert(
      recipe.ingredients.map((item, position) => ({ ...item, recipe_id: recipe.id, position })),
      { ignoreDuplicates: true },
    );
  if (ingredients.error) throw ingredients.error;
}

/** Removes a recipe of one's own. Meals planned with it go too, meals cooked with it stay. */
export async function deleteRecipe(id: string): Promise<void> {
  const { error } = await getSupabase().from('recipes').delete().eq('id', id).select('id').single();
  if (error) throw error;
}

const pageSchema = z.object({
  url: z.string().startsWith('https://'),
  recipe: z.object({
    title: z.string(),
    description: z.string(),
    ingredients: z.array(z.string()),
    steps: z.array(z.string()),
    servings: z.number().int().positive().nullable(),
    prep_minutes: z.number().nullable(),
    cook_minutes: z.number().nullable(),
    text: z.string().nullable(),
  }),
});
export type RecipePage = z.infer<typeof pageSchema>;

/** Has the server read the recipe on a web page. Browsers may not open other people's pages. */
export async function readRecipeLink(url: string): Promise<RecipePage> {
  return pageSchema.parse(await callAi('import-recipe', { url }));
}

const answerSchema = z.object({ ids: z.array(z.uuid()).min(1) });

/** Asks for new recipes, which are stored as suggestions. Returns their ids. */
export async function suggestRecipes(wishes: RecipeWishes): Promise<string[]> {
  return answerSchema.parse(await callAi('suggest-recipes', wishes)).ids;
}

export type MissingItem = {
  name: string;
  category: Aisle;
  quantity: number | null;
  unit: string | null;
};

/** Returns how many were added. Anything already on the list is skipped. */
export async function addMissingToList(items: readonly MissingItem[]): Promise<number> {
  const { data, error } = await getSupabase().rpc('add_missing_to_list', { p_items: [...items] });
  if (error) throw error;
  return data;
}

export const recipeMeals = Constants.public.Enums.recipe_meal;
