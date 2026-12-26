// Pure rules with no imports, so the app's unit tests can cover them.

export type SeenFood = {
  name: string;
  /** How the USDA would call it, best first. The app looks the numbers up under these names. */
  usda_names: string[];
  amount: string;
  grams: number;
  certain: boolean;
};

export type LabelAnswer = {
  name: string | null;
  serving: string | null;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
};

export const MAX_FOODS = 25;
const MAX_NAME = 120;
const MAX_AMOUNT = 60;
const MAX_GRAMS = 5000;
const tidy = (text: string, length: number) => text.replace(/\s+/g, ' ').trim().slice(0, length);

/** Drops food without a name or with an impossible weight. */
export function cleanMeal(foods: readonly SeenFood[]): SeenFood[] {
  return foods
    .map((food) => ({
      name: tidy(food.name, MAX_NAME),
      usda_names: food.usda_names
        .map((name) => tidy(name, MAX_NAME))
        .filter(Boolean)
        .slice(0, 3),
      amount: tidy(food.amount, MAX_AMOUNT),
      grams: Math.round(food.grams),
      certain: food.certain,
    }))
    .filter(({ name, grams }) => name && grams >= 1 && grams <= MAX_GRAMS)
    .slice(0, MAX_FOODS);
}

const within = (value: number | null, max: number) =>
  value !== null && value >= 0 && value <= max ? Math.round(value * 10) / 10 : null;

/** Null when the photo has no calories to read, because then there is nothing to add. */
export function cleanLabel(label: LabelAnswer): LabelAnswer | null {
  const calories = within(label.calories, 5000);
  if (calories === null) return null;
  return {
    name: tidy(label.name ?? '', MAX_NAME) || null,
    serving: tidy(label.serving ?? '', MAX_AMOUNT) || null,
    calories,
    protein: within(label.protein, 1000),
    carbs: within(label.carbs, 1000),
    fat: within(label.fat, 1000),
  };
}
