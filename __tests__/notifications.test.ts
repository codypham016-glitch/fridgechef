import * as Notifications from 'expo-notifications';

import { setNotices, type Notice } from '@/services/notifications';

type Request = { identifier: string; content: object; trigger: object };
const mockPhone = { scheduled: [] as Request[], shown: [] as string[], granted: true };

jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 3, MAX: 5 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  getPermissionsAsync: jest.fn(async () => ({
    granted: mockPhone.granted,
    canAskAgain: false,
    status: mockPhone.granted ? 'granted' : 'denied',
  })),
  getAllScheduledNotificationsAsync: jest.fn(async () => [...mockPhone.scheduled]),
  getPresentedNotificationsAsync: jest.fn(async () =>
    mockPhone.shown.map((identifier) => ({ request: { identifier } })),
  ),
  cancelScheduledNotificationAsync: jest.fn(async (id: string) => {
    mockPhone.scheduled = mockPhone.scheduled.filter((item) => item.identifier !== id);
  }),
  dismissNotificationAsync: jest.fn(async (id: string) => {
    mockPhone.shown = mockPhone.shown.filter((item) => item !== id);
  }),
  scheduleNotificationAsync: jest.fn(async (request: Request) => {
    mockPhone.scheduled.push(request);
  }),
}));

const notice = (id: string): Notice => ({
  id,
  at: new Date(2030, 0, 1, 9),
  title: 'Use soon',
  body: 'Milk',
  href: '/',
});
const ids = () => mockPhone.scheduled.map((item) => item.identifier);

beforeEach(() => {
  mockPhone.scheduled = [];
  mockPhone.shown = [];
  mockPhone.granted = true;
});

it('replaces the notices of one group and leaves the other alone', async () => {
  await setNotices('timer', [notice('1')]);
  await setNotices('reminder', [notice('a'), notice('b')]);
  await setNotices('reminder', [notice('b')]);
  expect(ids()).toEqual(['timer:1', 'reminder:b']);
  expect(mockPhone.scheduled[0]!.trigger).toMatchObject({ type: 'date', delivery: 'alarmClock' });
});

it('ends with the last change when two come at once', async () => {
  await Promise.all([
    setNotices('reminder', [notice('a'), notice('b')]),
    setNotices('reminder', [notice('c')]),
  ]);
  expect(ids()).toEqual(['reminder:c']);
});

it('takes away a timer that already rang', async () => {
  mockPhone.shown = ['timer:1', 'reminder:a'];
  await setNotices('timer', []);
  expect(mockPhone.shown).toEqual(['reminder:a']);
});

it('plans nothing without permission, and recovers from a failure', async () => {
  mockPhone.granted = false;
  await setNotices('reminder', [notice('a')]);
  expect(ids()).toEqual([]);
  mockPhone.granted = true;
  jest.mocked(Notifications.scheduleNotificationAsync).mockRejectedValueOnce(new Error('full'));
  await expect(setNotices('reminder', [notice('a')])).rejects.toThrow('full');
  await setNotices('reminder', [notice('a')]);
  expect(ids()).toEqual(['reminder:a']);
});
