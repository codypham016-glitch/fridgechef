import type { SupabaseClient } from './auth.ts';

const MAX_KITCHEN = 150;
const MAX_TITLES = 20;
const DAY_MS = 86_400_000;

/** Everything about the person that a recipe depends on, read here so the app can't leave it out. */
export async function loadHousehold(admin: SupabaseClient, userId: string) {
  const recipes = () =>
    admin
      .from('recipes')
      .select('title')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  const [kitchen, preferences, profile, recent, saved, cooked] = await Promise.all([
    admin
      .from('ingredients')
      .select('id, name, quantity, unit, expiration_date')
      .eq('user_id', userId)
      .is('consumed_at', null)
      .order('expiration_date', { nullsFirst: false })
      .order('created_at', { ascending: false })
      .limit(MAX_KITCHEN),
    admin
      .from('user_preferences')
      .select(
        'allergies, dietary_preferences, disliked_ingredients, favorite_cuisines, favorite_foods, food_goals, kitchen_equipment, always_home, kitchen_notes',
      )
      .eq('user_id', userId)
      .single(),
    admin.from('profiles').select('cooking_experience').eq('id', userId).single(),
    recipes().limit(MAX_TITLES),
    recipes().eq('is_favorite', true).limit(MAX_TITLES),
    admin
      .from('cooking_history')
      .select('recipe_title, feedback')
      .eq('user_id', userId)
      .in('feedback', ['loved', 'disliked'])
      .order('cooked_at', { ascending: false })
      .limit(MAX_TITLES * 2),
  ]);
  for (const { error } of [kitchen, preferences, profile, recent, saved, cooked])
    if (error) throw error;
  const titled = (feedback: string) => [
    ...new Set(
      cooked.data!.filter((meal) => meal.feedback === feedback).map((meal) => meal.recipe_title),
    ),
  ];
  return {
    kitchen: kitchen.data!,
    preferences: preferences.data!,
    experience: profile.data!.cooking_experience,
    recent: recent.data!.map((recipe) => recipe.title),
    saved: saved.data!.map((recipe) => recipe.title),
    /** What they thought of dishes they cooked. */
    loved: titled('loved'),
    disliked: titled('disliked'),
  };
}

export type Household = Awaited<ReturnType<typeof loadHousehold>>;
type Food = Household['kitchen'][number];

/** Food past its date is left out: whether to use it is the person's call. */
export const usableFood = (kitchen: readonly Food[], today: string) =>
  kitchen.filter((food) => !food.expiration_date || food.expiration_date >= today);

/** What someone told us about their kitchen, as the model sees it. KITCHEN_RULES says what it means. */
export const describeHome = ({ preferences }: Household) => ({
  always_home: preferences.always_home.map((food: string) => food.slice(0, 60)),
  about_them: preferences.kitchen_notes,
});

/** The kitchen as the model sees it: names, amounts and days left. */
export const describeFood = (kitchen: readonly Food[], today: string) =>
  kitchen.map((food) => ({
    name: food.name,
    ...(food.quantity !== null && {
      amount: [food.quantity, food.unit].filter(Boolean).join(' '),
    }),
    ...(food.expiration_date && {
      days_left: Math.round((Date.parse(food.expiration_date) - Date.parse(today)) / DAY_MS),
    }),
  }));
