// Pure rules with no npm imports, so the app's unit tests can cover them.
import { findConflicts, findDisliked, type CheckedRecipe } from '../_shared/food-rules.ts';

export type RawRecipe = {
  title: string;
  description: string;
  meals: string[];
  prep_minutes: number;
  cook_minutes: number;
  difficulty: string;
  equipment: string[];
  ingredients: {
    name: string;
    quantity: number | null;
    unit: string | null;
    essential: boolean;
    swap: string | null;
  }[];
  steps: { text: string; timer_minutes: number | null }[];
  /** The allergens the model itself says are in it. */
  contains: string[];
};

export type Limits = {
  servings: number;
  maxMinutes: number | null;
  easyOnly: boolean;
  allergies: readonly string[];
  diets: readonly string[];
  dislikes: readonly string[];
};

const MAX_INGREDIENTS = 40;
const MAX_STEPS = 30;
const MAX_MINUTES = 2880;
const MAX_TIMER_MINUTES = 1440;

const tidy = (text: string, max: number) => text.replace(/\s+/g, ' ').trim().slice(0, max).trim();
const optional = (text: string | null, max: number) => (text ? tidy(text, max) || null : null);
const minutes = (value: number) => Math.min(MAX_MINUTES, Math.max(0, Math.round(value)));

function amount(quantity: number | null, unit: string | null) {
  const rounded = quantity === null ? 0 : Math.round(quantity * 1000) / 1000;
  if (!(rounded > 0 && rounded < 1e6)) return { quantity: null, unit: null };
  return { quantity: rounded, unit: optional(unit, 24) };
}

/**
 * Tidies the model's recipes and drops every one that breaks a limit. Allergies and diets are
 * checked twice: against the ingredient names, and against what the model says is in the recipe.
 */
export function cleanRecipes(recipes: readonly RawRecipe[], limits: Limits) {
  const restricted = [...limits.allergies, ...limits.diets];
  const allergies = limits.allergies.map((allergy) => allergy.toLowerCase());
  const titles = new Set<string>();

  return recipes.flatMap((raw) => {
    const recipe = {
      title: tidy(raw.title, 120),
      description: tidy(raw.description, 400),
      meals: [...new Set(raw.meals)],
      prep_minutes: minutes(raw.prep_minutes),
      cook_minutes: minutes(raw.cook_minutes),
      difficulty: raw.difficulty,
      servings: limits.servings,
      equipment: [...new Set(raw.equipment.map((item) => tidy(item, 60)).filter(Boolean))].slice(
        0,
        12,
      ),
      ingredients: raw.ingredients
        .map((item) => ({
          name: tidy(item.name, 120),
          ...amount(item.quantity, item.unit),
          essential: item.essential,
          swap: optional(item.swap, 160),
        }))
        .filter((item) => item.name),
      steps: raw.steps
        .map((step) => ({
          text: tidy(step.text, 1000),
          timer_seconds:
            step.timer_minutes && step.timer_minutes > 0 && step.timer_minutes <= MAX_TIMER_MINUTES
              ? Math.round(step.timer_minutes * 60)
              : null,
        }))
        .filter((step) => step.text),
    };

    // A swap that breaks a limit goes. The recipe itself can still be fine without it.
    for (const item of recipe.ingredients) {
      if (!item.swap) continue;
      const alone = { title: '', ingredients: [{ name: item.swap, swap: null }], steps: [] };
      if (findConflicts(alone, restricted).length || findDisliked(alone, limits.dislikes).length) {
        item.swap = null;
      }
    }

    const total = recipe.prep_minutes + recipe.cook_minutes;
    const checked: CheckedRecipe = {
      title: recipe.title,
      ingredients: recipe.ingredients,
      steps: recipe.steps.map((step) => step.text),
    };
    const usable =
      recipe.title !== '' &&
      !titles.has(recipe.title.toLowerCase()) &&
      total > 0 &&
      recipe.steps.length > 0 &&
      recipe.steps.length <= MAX_STEPS &&
      recipe.ingredients.length <= MAX_INGREDIENTS &&
      recipe.ingredients.some((item) => item.essential) &&
      (limits.maxMinutes === null || total <= limits.maxMinutes) &&
      (!limits.easyOnly || recipe.difficulty === 'easy') &&
      !raw.contains.some((allergen) => allergies.includes(allergen.toLowerCase())) &&
      findConflicts(checked, restricted).length === 0 &&
      findDisliked(checked, limits.dislikes).length === 0;
    if (!usable) return [];
    titles.add(recipe.title.toLowerCase());
    return [recipe];
  });
}
