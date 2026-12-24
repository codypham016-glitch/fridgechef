import { planReminders, type ReminderSettings } from '@/features/reminders/plan-reminders';
import type { PlannedMeal } from '@/services/planner';
import type { StockItem } from '@/services/shopping';

const all: ReminderSettings = {
  notify_expiring: true,
  notify_planned_meals: true,
  notify_shopping: true,
  notify_weekly_planning: true,
};
const none: ReminderSettings = {
  notify_expiring: false,
  notify_planned_meals: false,
  notify_shopping: false,
  notify_weekly_planning: false,
};
/** A Thursday. */
const now = new Date(2026, 11, 24, 12, 0);

const food = (name: string, date: string | null, consumed: string | null = null) =>
  ({ name, expiration_date: date, consumed_at: consumed }) as StockItem;
const meal = (title: string, date: string, type = 'dinner', cooked: string | null = null) =>
  ({
    scheduled_date: date,
    meal_type: type,
    cooked_at: cooked,
    recipe: { title },
  }) as PlannedMeal;

const plan = (input: Partial<Parameters<typeof planReminders>[0]>) =>
  planReminders({ now, settings: all, stock: [], meals: [], toBuy: 0, ...input }).map((notice) => [
    `${notice.at.getMonth() + 1}/${notice.at.getDate()} ${notice.at.getHours()}`,
    notice.title,
    notice.body,
  ]);
const busy = [meal('Soup', '2026-12-29'), meal('Stew', '2027-01-05')];
const only = (key: keyof ReminderSettings) => ({ ...none, [key]: true });

describe('reminders', () => {
  it('names food the morning before its date', () => {
    const stock = [
      food('Milk', '2026-12-26'),
      food('Spinach', '2026-12-26'),
      food('Eggs', '2026-12-26', '2026-12-24T10:00:00Z'),
      food('Rice', null),
      food('Too late', '2026-12-25'),
      food('Far away', '2027-02-01'),
    ];
    expect(plan({ stock, settings: only('notify_expiring') })).toEqual([
      ['12/25 9', 'Use soon', 'Use by tomorrow: Milk and Spinach.'],
    ]);
  });

  it('shortens a long list', () => {
    const stock = ['A', 'B', 'C', 'D'].map((name) => food(name, '2026-12-26'));
    expect(plan({ stock, settings: only('notify_expiring') })[0]![2]).toBe(
      'Use by tomorrow: A, B and 2 more.',
    );
  });

  it('puts everything for a morning in one reminder', () => {
    expect(
      plan({
        stock: [food('Milk', '2026-12-27')],
        meals: [meal('Tacos', '2026-12-26'), meal('Toast', '2026-12-26', 'breakfast'), ...busy],
        toBuy: 2,
      })[0],
    ).toEqual([
      '12/26 9',
      'Today in your kitchen',
      'Use by tomorrow: Milk. Breakfast: Toast. Dinner: Tacos. 2 things to buy.',
    ]);
  });

  it('leaves out meals that are cooked', () => {
    const meals = [meal('Tacos', '2026-12-25', 'dinner', '2026-12-24T18:00:00Z')];
    expect(plan({ meals, settings: only('notify_planned_meals') })).toEqual([]);
  });

  it('mentions planning only when nothing is planned', () => {
    const settings = only('notify_weekly_planning');
    expect(plan({ settings }).map(([at]) => at)).toEqual(['12/27 17', '1/3 17']);
    expect(plan({ settings, meals: busy })).toEqual([]);
  });

  it('stays quiet when everything is off', () => {
    expect(plan({ settings: none, stock: [food('Milk', '2026-12-26')], toBuy: 3 })).toEqual([]);
  });
});
