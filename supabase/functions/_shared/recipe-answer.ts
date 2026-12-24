import { z } from 'npm:zod@4.6.7';

/** One recipe as the model writes it. cleanRecipes decides whether it can be used. */
export const recipeSchema = z.object({
  title: z.string(),
  description: z.string(),
  meals: z.array(z.enum(['breakfast', 'lunch', 'dinner', 'snack', 'dessert'])),
  prep_minutes: z.number(),
  cook_minutes: z.number(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  equipment: z.array(z.string()),
  ingredients: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().nullable(),
      unit: z.string().nullable(),
      essential: z.boolean(),
      swap: z.string().nullable(),
    }),
  ),
  steps: z.array(z.object({ text: z.string(), timer_minutes: z.number().nullable() })),
  contains: z.array(
    z.enum(['Milk', 'Eggs', 'Fish', 'Shellfish', 'Tree nuts', 'Peanuts', 'Wheat', 'Soy', 'Sesame']),
  ),
});

/** What the values of the food_goal enum ask for, for every feature that suggests recipes. */
export const GOAL_RULES = `- food_goals are general preferences, weaker than every limit above: balanced (vegetables or fruit, a grain
  and a protein in one dish), plant_forward (mostly dishes without meat or fish), heart_conscious (little
  salt, salty sauces and saturated fat), more_fiber (beans, whole grains, vegetables), active (protein and
  carbohydrates). Let them steer the choice. Never mention them, health or nutrition values in a recipe.`;

/** How to write a recipe, for every feature that asks for one. */
export const WRITING_RULES = `Writing each recipe:
- Title: a short, plain dish name. Description: one plain sentence about the taste or the texture. No sales
  talk, no health claims, and no claim that a dish is free of an allergen.
- Ingredients: when the food is in their kitchen, use exactly the name from the kitchen list. Give a
  quantity for the asked number of servings, with a singular unit, preferably the one the kitchen uses. Use a
  null unit for things simply counted, and a null quantity only for things added to taste.
- essential is false only when the dish still works without it.
- swap: a real alternative with its amount and what changes, such as "Greek yogurt, same amount, tangier".
  Null when there is no good one.
- Steps: in order, one action or a few that belong together, with the heat, the time and how to tell it is
  done. timer_minutes only when the step has a wait worth timing. Mention every ingredient.
- For meat, poultry, fish and eggs, give the safe internal temperature from USDA guidance.
- contains: every one of those allergens that is in the ingredients, hidden sources included.
- Write in the language of their food names. Use everyday words.`;
