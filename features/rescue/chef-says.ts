import { describeDate } from '@/features/inventory/freshness';
import { addDays, type DateKey } from '@/utils/dates';

import { weekEnd, weekStart, type RescueStreak } from './streak';

export type FridgeMood = 'happy' | 'cheering' | 'worried' | 'sleepy';

type Dated = { name: string; expiration_date: DateKey | null };

const sentence = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;

/** "Spinach", "Spinach and Milk", "Spinach and 2 more". */
function nameFoods(names: readonly string[]): string {
  const [first = '', second] = names;
  if (!second) return first;
  return names.length === 2 ? `${first} and ${second}` : `${first} and ${names.length - 1} more`;
}

/**
 * How the chef feels about the kitchen, and why. It only ever talks about using food, never about how
 * much anyone eats, and a passed date gets a plain reminder to look, not a verdict.
 */
export function fridgeMood(kitchen: {
  /** Food to use this week, soonest first. */
  soon: readonly Dated[];
  past: readonly Dated[];
  rescuedToday: readonly string[];
  isEmpty: boolean;
  today: DateKey;
}): { mood: FridgeMood; line: string } {
  const { soon, past, rescuedToday, isEmpty, today } = kitchen;
  const next = soon[0];
  const nextUp =
    next?.expiration_date && `Next up: ${next.name}, ${describeDate(next.expiration_date, today)}.`;
  const tomorrow = addDays(today, 1);
  const urgent = soon.filter((item) => item.expiration_date && item.expiration_date <= tomorrow);
  const mostUrgent = urgent[0]?.expiration_date;

  if (rescuedToday.length > 0) {
    const saved = `${nameFoods(rescuedToday)} saved!`;
    return { mood: 'cheering', line: mostUrgent && nextUp ? `${saved} ${nextUp}` : saved };
  }
  if (isEmpty) return { mood: 'sleepy', line: 'Wake me up with some food.' };
  if (mostUrgent) {
    const names = nameFoods(urgent.map(({ name }) => name));
    return {
      mood: 'worried',
      line: `${names} first, please! ${sentence(describeDate(mostUrgent, today))}`,
    };
  }
  if (nextUp) return { mood: 'happy', line: nextUp };
  if (past.length > 0) return { mood: 'happy', line: "Take a look at what's past its date." };
  return { mood: 'happy', line: 'Nothing to use up this week.' };
}

/** What the streak is and what keeps it going. Null when there is nothing to say yet. */
export function describeStreak(
  streak: RescueStreak,
  kitchen: { soon: readonly Dated[]; past: readonly Dated[]; today: DateKey },
): { title: string; detail: string } | null {
  const { soon, past, today } = kitchen;
  if (streak.weeks === 0) {
    if (soon.length === 0) return null;
    return {
      title: 'Start a rescue streak',
      detail: 'Use up one thing by its date each week.',
    };
  }
  const title = `${streak.weeks}-week rescue streak`;
  if (streak.savedThisWeek) return { title, detail: 'This week is in the bag.' };
  if (soon.length === 0 && past.length === 0) {
    return { title, detail: 'Nothing to use up, so it waits for you.' };
  }
  const from = weekStart(today);
  const until = weekEnd(today);
  const atStake = [...soon, ...past].some(
    ({ expiration_date: date }) => date !== null && date >= from && date <= until,
  );
  if (soon.length === 0) {
    return { title, detail: 'Use up one thing by its date to add a week.' };
  }
  const when = today === until ? 'today' : 'by Sunday';
  return {
    title,
    detail: `Use up one thing ${when} to ${atStake ? 'keep it going' : 'add a week'}.`,
  };
}
