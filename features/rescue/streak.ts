import { ATTENTION_DAYS } from '@/features/inventory/freshness';
import { addDays, daysBetween, toDateKey, type DateKey } from '@/utils/dates';

/** Food with a date, used up or still here. */
export type DatedFood = {
  name: string;
  expiration_date: DateKey | null;
  consumed_at: string | null;
  created_at: string;
};

/** Past weeks are saved, missed, or quiet when nothing came due. This week is open until it is saved. */
export type WeekResult = 'saved' | 'missed' | 'quiet' | 'open';

export type RescueStreak = {
  /** Weeks with a rescue since the last missed one, this week included once it has one. */
  weeks: number;
  savedThisWeek: boolean;
  /** Names of the food rescued today, latest first. */
  today: string[];
  /** The last few weeks, oldest first, ending with this one. */
  recent: { start: DateKey; result: WeekResult }[];
};

const RECENT_WEEKS = 5;
const A_MONDAY: DateKey = '2024-01-01';

const localDay = (instant: string) => toDateKey(new Date(instant));

/** The Monday on or before a day. */
export function weekStart(day: DateKey): DateKey {
  const weekday = ((daysBetween(A_MONDAY, day) % 7) + 7) % 7;
  return addDays(day, -weekday);
}

export const weekEnd = (day: DateKey) => addDays(weekStart(day), 6);

/** A rescue is food used up by its date, in the days when the app says to use it first. */
export function isRescue(expirationDate: DateKey | null, usedOn: DateKey): boolean {
  if (!expirationDate) return false;
  const daysLeft = daysBetween(usedOn, expirationDate);
  return daysLeft >= 0 && daysLeft <= ATTENTION_DAYS;
}

/**
 * One rescue keeps a week. A week in which nothing came due neither adds to the streak nor ends it, so
 * nobody loses it to an empty fridge or a holiday. Food used after its date still counts as missed:
 * a streak must never be a reason to eat it. Food thrown away is not looked at, for the same reason.
 */
export function rescueStreak(foods: readonly DatedFood[], today: DateKey): RescueStreak {
  const saved = new Set<DateKey>();
  const missed = new Set<DateKey>();
  const rescuedToday: { name: string; at: string }[] = [];

  for (const food of foods) {
    const due = food.expiration_date;
    if (!due) continue;
    const usedOn = food.consumed_at && localDay(food.consumed_at);
    if (usedOn && isRescue(due, usedOn)) {
      saved.add(weekStart(usedOn));
      if (usedOn === today) rescuedToday.push({ name: food.name, at: food.consumed_at! });
    } else if ((!usedOn || usedOn > due) && due < today && localDay(food.created_at) <= due) {
      missed.add(weekStart(due));
    }
  }

  const thisWeek = weekStart(today);
  const resultOf = (start: DateKey): WeekResult => {
    if (saved.has(start)) return 'saved';
    if (start === thisWeek) return 'open';
    return missed.has(start) ? 'missed' : 'quiet';
  };

  const first = [...saved].sort()[0];
  let weeks = 0;
  for (let start = thisWeek; first && start >= first; start = addDays(start, -7)) {
    const result = resultOf(start);
    if (result === 'missed') break;
    if (result === 'saved') weeks += 1;
  }

  return {
    weeks,
    savedThisWeek: saved.has(thisWeek),
    today: rescuedToday.sort((a, b) => b.at.localeCompare(a.at)).map(({ name }) => name),
    recent: Array.from({ length: RECENT_WEEKS }, (_, index) => {
      const start = addDays(thisWeek, (index - RECENT_WEEKS + 1) * 7);
      return { start, result: resultOf(start) };
    }),
  };
}
