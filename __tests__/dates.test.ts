import { addDays, daysBetween, greetingFor, isDateKey, toDateKey } from '@/utils/dates';

it('uses the local calendar day, not the UTC one', () => {
  expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  expect(toDateKey(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
});

it('adds days across months, years and leap days', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
});

it('counts whole days across a daylight-saving change', () => {
  expect(daysBetween('2026-03-07', '2026-03-09')).toBe(2);
  expect(daysBetween('2026-03-09', '2026-03-07')).toBe(-2);
});

it('rejects dates that do not exist', () => {
  expect(isDateKey('2026-02-28')).toBe(true);
  expect(isDateKey('2026-02-30')).toBe(false);
  expect(isDateKey('28/02/2026')).toBe(false);
});

it('greets by time of day', () => {
  expect([4, 5, 11, 12, 17, 18].map(greetingFor)).toEqual([
    'Good evening',
    'Good morning',
    'Good morning',
    'Good afternoon',
    'Good afternoon',
    'Good evening',
  ]);
});
