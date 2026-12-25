import { addDays, daysBetween, formatDate, formatDay, type DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

/** Today and the six days after it: what the app means by "this week". */
export const ATTENTION_DAYS = 6;
const APPROACHING_DAYS = 2;

export type FreshnessStatus = 'past' | 'approaching' | 'use_soon' | 'fresh';

/**
 * Describes a recorded date. It says nothing about whether food is safe to eat, and
 * labels shown to users must not suggest that it does.
 */
export function freshnessStatus(expirationDate: DateKey, today: DateKey): FreshnessStatus {
  const days = daysBetween(today, expirationDate);
  if (days < 0) return 'past';
  if (days <= APPROACHING_DAYS) return 'approaching';
  if (days <= ATTENTION_DAYS) return 'use_soon';
  return 'fresh';
}

/** Small print for a recorded date: "use by Fri", "12 days left". */
export function describeDate(expirationDate: DateKey, today: DateKey): string {
  const days = daysBetween(today, expirationDate);
  if (days === -1) return 'dated yesterday';
  if (days < 0) return `dated ${-days} days ago`;
  if (days === 0) return 'use today';
  if (days === 1) return 'use by tomorrow';
  if (days <= ATTENTION_DAYS) return `use by ${formatDate(expirationDate, { weekday: 'short' })}`;
  if (days <= 30) return `${days} days left`;
  return `use by ${formatDay(expirationDate, today)}`;
}

/** The same in a word or two, for a badge: "today", "4 days left", "by Mar 3". */
export function describeDateBriefly(expirationDate: DateKey, today: DateKey): string {
  const days = daysBetween(today, expirationDate);
  if (days < 0) return 'past date';
  if (days === 0) return 'today';
  if (days === 1) return 'tomorrow';
  if (days <= 30) return `${days} days left`;
  return `by ${formatDay(expirationDate, today)}`;
}

/** Last date that counts as this week. */
export const shelfEnd = (today: DateKey) => addDays(today, ATTENTION_DAYS);

/** Parts what to use this week from what is already past its date. */
export function splitShelf<T extends { expiration_date: DateKey | null }>(
  ingredients: readonly T[],
  today: DateKey,
) {
  const isPast = (item: T) => item.expiration_date !== null && item.expiration_date < today;
  return {
    soon: ingredients.filter((item) => !isPast(item)),
    past: ingredients.filter(isPast),
  };
}

/** "6 things in, 2 to use this week." Zeros are left out. */
export function summarizeKitchen(
  overview: { tracked_ingredients: number; needs_attention: number },
  pastCount: number,
): string {
  const soonCount = overview.needs_attention - pastCount;
  return [
    `${pluralize(overview.tracked_ingredients, 'thing')} in`,
    soonCount > 0 && `${soonCount} to use this week`,
    pastCount > 0 && `${pastCount} past ${pastCount === 1 ? 'its' : 'their'} date`,
  ]
    .filter(Boolean)
    .join(', ')
    .concat('.');
}

/**
 * What is here to use, soonest first. Food past its date is left out: whether to use it is not for
 * the app to say.
 */
export function usableFoods<
  F extends { name: string; consumed_at: string | null; expiration_date: string | null },
>(stock: readonly F[], today: DateKey): F[] {
  return stock
    .filter(
      (food) =>
        food.consumed_at === null && (!food.expiration_date || food.expiration_date >= today),
    )
    .sort(
      (a, b) =>
        (a.expiration_date ?? '9').localeCompare(b.expiration_date ?? '9') ||
        a.name.localeCompare(b.name),
    );
}
