import type { Account } from '@/services/account';
import { AiError } from '@/services/ai';
import type { RecipeMeal, RecipeWishes } from '@/services/recipes';
import { checkability } from '@/supabase/functions/_shared/food-rules';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

export type WishValues = {
  use: string[];
  meal: RecipeMeal | 'any';
  /** The name of a cuisine. */
  cuisine: string;
  minutes: '15' | '30' | '45' | '60' | 'any';
  servings: number;
  shopping: RecipeWishes['shopping'];
  easyOnly: 'yes' | 'no';
  leaveOut: string[];
  equipment: string[];
  leftovers: 'yes' | 'no';
  leftoverAmount: string;
};

export const MAX_CHOSEN = 20;
const MAX_LEAVE_OUT = 20;

export const minuteOptions = [
  { value: 'any', label: 'Any' },
  { value: '15', label: '15 min' },
  { value: '30', label: '30 min' },
  { value: '45', label: '45 min' },
  { value: '60', label: '1 hour' },
] as const;

export const shoppingOptions = [
  { value: 'none', label: 'Nothing' },
  { value: 'few', label: 'One or two things' },
  { value: 'any', label: 'Whatever it takes' },
] as const;

/** Starts from what the person told us, so most of the time there is nothing to fill in. */
export function startingWishes(account: Account, use: string[], cuisine = 'any'): WishValues {
  const usual = account.preferences.preferred_cooking_minutes?.toString();
  const known = minuteOptions.find((option) => option.value === usual)?.value;
  return {
    use,
    meal: 'any',
    cuisine,
    // "An hour or more" is no limit.
    minutes: known && known !== '60' ? known : 'any',
    servings: account.profile.household_size,
    shopping: 'few',
    easyOnly: account.profile.cooking_experience === 'beginner' ? 'yes' : 'no',
    leaveOut: [],
    equipment: [...account.preferences.kitchen_equipment],
    leftovers: 'no',
    leftoverAmount: '',
  };
}

export function toRecipeWishes(values: WishValues, today: DateKey): RecipeWishes {
  const leftovers = values.leftovers === 'yes' && values.use.length > 0;
  return {
    today,
    use: values.use,
    meal: values.meal === 'any' ? null : values.meal,
    ...(values.cuisine !== 'any' && { cuisine: values.cuisine }),
    max_minutes: values.minutes === 'any' ? null : Number(values.minutes),
    servings: values.servings,
    shopping: values.shopping,
    easy_only: values.easyOnly === 'yes',
    leave_out: values.leaveOut.slice(0, MAX_LEAVE_OUT).map((food) => food.slice(0, 60)),
    equipment: values.equipment,
    leftovers,
    leftover_amount: (leftovers && values.leftoverAmount.trim()) || null,
  };
}

/** Honest small print about limits that names alone can't settle. Null when there are none. */
export function describeUnchecked(limits: readonly string[]): string | null {
  const by = (level: ReturnType<typeof checkability>) =>
    limits.filter((limit) => checkability(limit) === level);
  const named = by('name');
  const none = by('none');
  const lines = [
    named.length > 0 &&
      `For ${named.join(', ')}, we can only look for the name itself. Read those recipes with extra care.`,
    none.length > 0 && `We ask for ${none.join(', ')} but can't check it.`,
  ].filter(Boolean);
  return lines.length > 0 ? lines.join(' ') : null;
}

/** What went wrong and what to do about it. */
export function recipeErrorMessage(error: unknown, attempt = 'find recipes'): string {
  switch (error instanceof AiError ? error.code : null) {
    case 'ai_not_allowed':
      return 'AI features are off. You can turn them on in Profile.';
    case 'ai_daily_limit':
      return "You've reached today's limit for new recipes. Try again tomorrow.";
    case 'ai_too_fast':
      return 'Too many tries at once. Wait a minute and try again.';
    case 'no_recipes':
    case 'ai_no_answer':
      return 'Nothing fit those choices. Try more time, more shopping or other food.';
    case 'food_changed':
      return 'That food is no longer in your kitchen. Choose something else.';
    case 'ai_unavailable':
      return "New recipes aren't working right now. Your saved recipes still are.";
    default:
      return requestErrorMessage(attempt)();
  }
}
