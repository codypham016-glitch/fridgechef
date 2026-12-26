import { AiError } from '@/services/ai';
import type { MealTime, NewLogEntry } from '@/services/food-log';
import type { FoodToChange, SeenFood } from '@/services/meal-reader';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

import { nothingKnown, type Eaten } from './diary';
import { describeAmount, eatenOfDish, findDescribed, type Dish, type DishTable } from './dishes';
import type { Amount, SaidFood } from './meal-words';

/** One food of a meal, waiting for the person to confirm it. */
export type MealDraft = {
  id: string;
  /** Ticked, so it will be added. */
  keep: boolean;
  certain: boolean;
  name: string;
  dish: Dish | null;
  amount: Amount | null;
  /** Nobody said or weighed the amount. */
  estimate: boolean;
};

export const fromWords = (foods: readonly SaidFood[], newId: () => string): MealDraft[] =>
  foods.map(({ name, dish, amount, said }) => ({
    id: newId(),
    keep: true,
    certain: true,
    name: name.replace(/^\p{L}/u, (letter) => letter.toUpperCase()),
    dish,
    amount,
    estimate: !said,
  }));

const sameFood = (draft: MealDraft, food: SeenFood) =>
  draft.name.toLowerCase() === food.name.toLowerCase() &&
  (draft.amount === null || Math.abs(gramsOf(draft.amount) - food.grams) < 1);

/** The AI says what and how much. The numbers come from the table, and food it can't find has none. */
export function fromSeen(
  table: DishTable,
  foods: readonly SeenFood[],
  newId: () => string,
  before: readonly MealDraft[] = [],
): MealDraft[] {
  return foods.map((food) => {
    const same = before.find((draft) => sameFood(draft, food));
    if (same) return same;
    const known = before.find((draft) => draft.name.toLowerCase() === food.name.toLowerCase());
    return {
      id: newId(),
      keep: food.certain,
      certain: food.certain,
      name: food.name,
      dish: known?.dish ?? findDescribed(table, [...food.usda_names, food.name]),
      amount: { portion: { label: food.amount || `${food.grams} g`, grams: food.grams }, count: 1 },
      estimate: true,
    };
  });
}

export const gramsOf = ({ portion, count }: Amount) => Math.round(portion.grams * count);

export const eatenOfDraft = ({ dish, amount }: MealDraft): Eaten =>
  dish && amount ? eatenOfDish(dish, portionWeight(amount)) : nothingKnown;
const portionWeight = ({ portion, count }: Amount) => portion.grams * count;

/** The ticked foods together. Some without numbers means there was more than this. */
export function totalOfDrafts(drafts: readonly MealDraft[]): Eaten {
  const parts = drafts.filter(({ keep }) => keep).map(eatenOfDraft);
  if (parts.every(({ calories }) => calories === null)) return nothingKnown;
  const sum = (key: 'calories' | 'protein' | 'carbs' | 'fat') =>
    parts.reduce((total, part) => total + (part[key] ?? 0), 0);
  return {
    calories: sum('calories'),
    protein: sum('protein'),
    carbs: sum('carbs'),
    fat: sum('fat'),
    is_partial: parts.some(({ calories }) => calories === null),
  };
}

export const toChange = (drafts: readonly MealDraft[]): FoodToChange[] =>
  drafts
    .filter(({ keep }) => keep)
    .map(({ name, amount }) => ({
      name,
      amount: amount ? describeAmount(amount.count, amount.portion).slice(0, 60) : '',
      grams: (amount && gramsOf(amount)) || null,
    }));

/** The ticked foods, each as a line of the diary. */
export const toEntries = (
  drafts: readonly MealDraft[],
  { date, meal }: { date: DateKey; meal: MealTime },
): NewLogEntry[] =>
  drafts
    .filter(({ keep }) => keep)
    .map((draft) => ({
      id: draft.id,
      eaten_on: date,
      meal,
      title: draft.name.slice(0, 200),
      portion: draft.amount
        ? describeAmount(draft.amount.count, draft.amount.portion).slice(0, 60)
        : null,
      source: draft.dish ? 'food' : 'own',
      is_estimate: draft.estimate,
      ...eatenOfDraft(draft),
    }));

/** What went wrong and what to do about it. */
export function readingErrorMessage(error: unknown, what: 'photo' | 'label' | 'change'): string {
  switch (error instanceof AiError ? error.code : null) {
    case 'ai_not_allowed':
      return 'AI features are off. You can turn them on in Profile.';
    case 'ai_daily_limit':
      return "You've reached today's limit for AI. Try again tomorrow.";
    case 'ai_too_fast':
      return 'Too many tries at once. Wait a minute and try again.';
    case 'ai_no_answer':
      return what === 'change'
        ? "We couldn't make that change. Say it another way, or tap a food to change it."
        : "We couldn't read that photo. Try a clearer one.";
    case 'ai_unavailable':
      return what === 'change'
        ? "Changing it with words isn't working right now. Tap a food to change it."
        : what === 'photo'
          ? "Reading photos isn't working right now. Describe your meal in words instead."
          : "Reading photos isn't working right now. Type the numbers from the label.";
    default:
      return requestErrorMessage(what === 'change' ? 'change that' : 'read that photo')();
  }
}
