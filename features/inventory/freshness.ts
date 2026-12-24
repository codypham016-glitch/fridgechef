import { addDays, daysBetween, formatDate, type DateKey } from '@/utils/dates';

/** Ingredients dated within this many days need attention, everywhere in the app. */
export const ATTENTION_DAYS = 5;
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

export function describeDate(expirationDate: DateKey, today: DateKey): string {
  const days = daysBetween(today, expirationDate);
  if (days === 0) return 'Dated today';
  if (days === 1) return 'Dated tomorrow';
  if (days === -1) return 'Dated yesterday';
  if (days < 0) return `Dated ${-days} days ago`;
  if (days <= ATTENTION_DAYS) return `${days} days left`;
  return formatDate(expirationDate, { month: 'short', day: 'numeric', year: 'numeric' });
}

export type ShelfSectionKey = 'past' | 'today' | 'tomorrow' | 'soon' | 'later';

export type ShelfSection<T> = { key: ShelfSectionKey; label: string; items: T[] };

const sections: readonly { key: ShelfSectionKey; label: string; lastDay: number }[] = [
  { key: 'past', label: 'Past date', lastDay: -1 },
  { key: 'today', label: 'Today', lastDay: 0 },
  { key: 'tomorrow', label: 'Tomorrow', lastDay: 1 },
  { key: 'soon', label: '2–3 days', lastDay: 3 },
  { key: 'later', label: '4–5 days', lastDay: ATTENTION_DAYS },
];

/** Last date that belongs on the "Use first" shelf. */
export const shelfEnd = (today: DateKey) => addDays(today, ATTENTION_DAYS);

/** Sorts ingredients onto the "Use first" shelf. Every section is returned, even if empty. */
export function arrangeShelf<T extends { expiration_date: DateKey | null }>(
  ingredients: readonly T[],
  today: DateKey,
): ShelfSection<T>[] {
  const shelf = sections.map(({ key, label }): ShelfSection<T> => ({ key, label, items: [] }));
  for (const ingredient of ingredients) {
    if (!ingredient.expiration_date) continue;
    const days = daysBetween(today, ingredient.expiration_date);
    const index = sections.findIndex((section) => days <= section.lastDay);
    shelf[index]?.items.push(ingredient);
  }
  return shelf;
}
