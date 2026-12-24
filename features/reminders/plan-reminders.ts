import type { Preferences } from '@/services/account';
import type { Notice } from '@/services/notifications';
import type { PlannedMeal } from '@/services/planner';
import type { StockItem } from '@/services/shopping';
import { addDays, daysBetween, fromDateKey, toDateKey, type DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

export type ReminderSettings = Pick<
  Preferences,
  'notify_expiring' | 'notify_planned_meals' | 'notify_shopping' | 'notify_weekly_planning'
>;

/** Planned this far ahead, so they keep coming when nobody opens the app for a while. */
export const REMINDER_DAYS = 14;
const WEEK = 7;
const MORNING = 9;
const EVENING = 17;
const SATURDAY = 6;
const SUNDAY = 0;
const MAX_NAMES = 3;
const WEEK_PAGE = '/recipes?section=week';

const mealNames = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner' } as const;
const mealOrder = Object.keys(mealNames);

export const wantsReminders = (settings: ReminderSettings) =>
  settings.notify_expiring ||
  settings.notify_planned_meals ||
  settings.notify_shopping ||
  settings.notify_weekly_planning;

function listNames(names: readonly string[]): string {
  const shown = names.length > MAX_NAMES ? names.slice(0, MAX_NAMES - 1) : names;
  const rest = names.length - shown.length;
  const parts = rest > 0 ? [...shown, `${rest} more`] : shown;
  return parts.length > 1
    ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
    : (parts[0] ?? '');
}

function atHour(day: DateKey, hour: number): Date {
  const date = fromDateKey(day);
  date.setHours(hour);
  return date;
}

/**
 * At most one reminder each morning, with everything for that day in it, and one on Sunday evening
 * when nothing is planned for the days after it.
 */
export function planReminders(input: {
  now: Date;
  settings: ReminderSettings;
  stock: readonly StockItem[];
  meals: readonly PlannedMeal[];
  /** How many things are still on the shopping list. */
  toBuy: number;
}): Notice[] {
  const { now, settings, stock, toBuy } = input;
  const meals = input.meals.filter((meal) => !meal.cooked_at);
  const today = toDateKey(now);
  const notices: Notice[] = [];

  for (let ahead = 0; ahead < REMINDER_DAYS; ahead += 1) {
    const day = addDays(today, ahead);
    const weekday = fromDateKey(day).getDay();
    const parts: { title: string; body: string; href: string }[] = [];

    if (settings.notify_expiring) {
      const names = stock
        .filter((food) => !food.consumed_at && food.expiration_date === addDays(day, 1))
        .map((food) => food.name);
      if (names.length > 0) {
        parts.push({ title: 'Use soon', body: `Use by tomorrow: ${listNames(names)}.`, href: '/' });
      }
    }
    if (settings.notify_planned_meals) {
      const planned = meals
        .filter((meal) => meal.scheduled_date === day)
        .sort((a, b) => mealOrder.indexOf(a.meal_type) - mealOrder.indexOf(b.meal_type));
      if (planned.length > 0) {
        parts.push({
          title: "Today's meals",
          body: planned
            .map((meal) => `${mealNames[meal.meal_type]}: ${meal.recipe.title}.`)
            .join(' '),
          href: WEEK_PAGE,
        });
      }
    }
    if (settings.notify_shopping && weekday === SATURDAY && toBuy > 0) {
      parts.push({
        title: 'Your shopping list',
        body: `${pluralize(toBuy, 'thing')} to buy.`,
        href: '/shopping',
      });
    }
    const [first] = parts;
    if (first) {
      notices.push({
        id: `morning-${day}`,
        at: atHour(day, MORNING),
        title: parts.length > 1 ? 'Today in your kitchen' : first.title,
        body: parts.map((part) => part.body).join(' '),
        href: parts.length > 1 ? '/' : first.href,
      });
    }

    const nothingPlanned = !meals.some((meal) => {
      const after = daysBetween(day, meal.scheduled_date);
      return after > 0 && after <= WEEK;
    });
    if (settings.notify_weekly_planning && weekday === SUNDAY && nothingPlanned) {
      notices.push({
        id: `week-${day}`,
        at: atHour(day, EVENING),
        title: 'Plan your week',
        body: 'Nothing is planned for the coming days.',
        href: WEEK_PAGE,
      });
    }
  }
  return notices.filter((notice) => notice.at > now);
}
