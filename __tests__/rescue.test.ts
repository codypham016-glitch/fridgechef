import { describeStreak, fridgeMood } from '@/features/rescue/chef-says';
import { isRescue, rescueStreak, weekStart, type DatedFood } from '@/features/rescue/streak';
import { addDays, fromDateKey, type DateKey } from '@/utils/dates';

/** A Wednesday. Its week runs from Monday the 28th to Sunday, January 3. */
const today = '2026-12-30';
const noon = (day: DateKey) => new Date(fromDateKey(day).getTime() + 12 * 3_600_000).toISOString();

const food = (due: DateKey, used: DateKey | null, added = addDays(due, -10)): DatedFood => ({
  name: 'Spinach',
  expiration_date: due,
  consumed_at: used && noon(used),
  created_at: noon(added),
});
/** Used the day before its date, `weeks` ago. */
const saved = (weeks: number) => food(addDays(today, 1 - 7 * weeks), addDays(today, -7 * weeks));
const left = (weeks: number) => food(addDays(today, -7 * weeks), null);
const weeksOf = (...foods: DatedFood[]) => rescueStreak(foods, today).weeks;

it('starts weeks on Monday', () => {
  expect(weekStart('2026-12-28')).toBe('2026-12-28');
  expect(weekStart('2027-01-03')).toBe('2026-12-28');
  expect(weekStart('2023-12-31')).toBe('2023-12-25');
});

it.each([
  [0, true],
  [6, true],
  [7, false],
  [-1, false],
])('food used with %i days left is a rescue: %s', (days, expected) => {
  expect(isRescue(addDays(today, days), today)).toBe(expected);
});

it('never counts undated food', () => expect(isRescue(null, today)).toBe(false));

describe('rescue streak', () => {
  it('counts a week once, however much was saved', () => {
    expect(weeksOf(saved(0), saved(0), saved(1))).toBe(2);
  });

  it('holds while this week is still open', () => {
    const streak = rescueStreak([saved(1), saved(2)], today);
    expect(streak).toMatchObject({ weeks: 2, savedThisWeek: false });
    expect(streak.recent.map(({ result }) => result)).toEqual([
      'quiet',
      'quiet',
      'saved',
      'saved',
      'open',
    ]);
  });

  it('ends at a week when food was left past its date', () => {
    expect(weeksOf(saved(0), left(1), saved(2))).toBe(1);
  });

  it('is kept by one rescue, even if other food was left', () => {
    expect(weeksOf(saved(0), saved(1), left(1), saved(2))).toBe(3);
  });

  it('waits through weeks with nothing to use up', () => {
    expect(weeksOf(saved(0), saved(4))).toBe(2);
  });

  it('gives nothing for food used after its date', () => {
    const late = food(addDays(today, -7), addDays(today, -5));
    expect(weeksOf(saved(0), late, saved(2))).toBe(1);
  });

  it('does not blame a week for food added after its date', () => {
    const addedLate = food(addDays(today, -7), null, addDays(today, -1));
    expect(weeksOf(saved(0), addedLate, saved(2))).toBe(2);
  });

  it('is nothing in a new kitchen', () => {
    expect(rescueStreak([], today)).toMatchObject({ weeks: 0, savedThisWeek: false, today: [] });
  });
});

describe('the chef', () => {
  const item = (name: string, days: number) => ({ name, expiration_date: addDays(today, days) });
  const mood = (kitchen: Partial<Parameters<typeof fridgeMood>[0]>) =>
    fridgeMood({ soon: [], past: [], rescuedToday: [], isEmpty: false, today, ...kitchen });

  it('worries about food for today and tomorrow, not later', () => {
    expect(mood({ soon: [item('Spinach', 1), item('Milk', 2)] })).toEqual({
      mood: 'worried',
      line: 'Spinach first, please! Use by tomorrow.',
    });
    expect(mood({ soon: [item('Spinach', 0), item('Milk', 1), item('Eggs', 1)] }).line).toBe(
      'Spinach and 2 more first, please! Use today.',
    );
    expect(mood({ soon: [item('Milk', 2)] })).toEqual({
      mood: 'happy',
      line: 'Next up: Milk, use by Fri.',
    });
  });

  it('cheers for a rescue today and still says what is urgent', () => {
    expect(mood({ rescuedToday: ['Eggs'], soon: [item('Milk', 0)] })).toEqual({
      mood: 'cheering',
      line: 'Eggs saved! Next up: Milk, use today.',
    });
    expect(mood({ rescuedToday: ['Eggs'], isEmpty: true })).toEqual({
      mood: 'cheering',
      line: 'Eggs saved!',
    });
  });

  it('sleeps in an empty kitchen, and asks to look at food past its date', () => {
    expect(mood({ isEmpty: true }).mood).toBe('sleepy');
    expect(mood({ past: [item('Yogurt', -1)] }).line).toBe("Take a look at what's past its date.");
  });

  it('explains what the streak needs', () => {
    const open = rescueStreak([saved(1)], today);
    const says = (soon: ReturnType<typeof item>[], streak = open) =>
      describeStreak(streak, { soon, past: [], today })?.detail;
    expect(says([item('Milk', 2)])).toBe('Use up one thing by Sunday to keep it going.');
    expect(says([item('Milk', 6)])).toBe('Use up one thing by Sunday to add a week.');
    expect(says([])).toBe('Nothing to use up, so it waits for you.');
    expect(says([], rescueStreak([], today))).toBeUndefined();
  });
});
