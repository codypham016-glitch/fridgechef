import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

export type Notice = {
  /** Unique within its group. */
  id: string;
  at: Date;
  title: string;
  body: string;
  /** The page it opens. */
  href: string;
};
export type NoticeGroup = 'reminder' | 'timer';
export type NoticePermission = 'granted' | 'denied' | 'undetermined';

/** Phones can hold on to a notice and show it later. Browsers can't without a push service. */
export const canNotify = true;

const TIMER_SOUND = 'timer.wav';
const prefix = (group: NoticeGroup) => `${group}:`;

Notifications.setNotificationHandler({
  handleNotification: async ({ request }) => {
    // With the app open, a timer rings and shows by itself.
    const show = !request.identifier.startsWith(prefix('timer'));
    return {
      shouldShowBanner: show,
      shouldShowList: show,
      shouldPlaySound: false,
      shouldSetBadge: false,
    };
  },
});

async function prepareChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync('reminder', {
    name: 'Kitchen reminders',
    importance: AndroidImportance.DEFAULT,
  });
  await Notifications.setNotificationChannelAsync('timer', {
    name: 'Cooking timers',
    importance: AndroidImportance.MAX,
    sound: TIMER_SOUND,
    vibrationPattern: [0, 600, 300, 600, 300, 600],
  });
}

const toPermission = (response: { granted: boolean; canAskAgain: boolean; status: string }) =>
  response.granted
    ? 'granted'
    : response.status === 'undetermined' || response.canAskAgain
      ? 'undetermined'
      : 'denied';

export const getNoticePermission = async (): Promise<NoticePermission> =>
  toPermission(await Notifications.getPermissionsAsync());

/** Asks once. After a no, only the phone's settings can change it. */
export async function askNoticePermission(): Promise<NoticePermission> {
  // Android only asks once there is a channel to ask for.
  await prepareChannels();
  return toPermission(await Notifications.requestPermissionsAsync());
}

let queue: Promise<unknown> = Promise.resolve();

/** Makes the phone's planned notices of a group exactly these. */
export function setNotices(group: NoticeGroup, notices: readonly Notice[]): Promise<void> {
  // One at a time, or two quick changes would leave notices of both.
  const next = queue.then(() => replaceNotices(group, notices));
  queue = next.catch(() => {});
  return next;
}

async function replaceNotices(group: NoticeGroup, notices: readonly Notice[]): Promise<void> {
  const mine = ({ identifier }: { identifier: string }) => identifier.startsWith(prefix(group));
  const planned = (await Notifications.getAllScheduledNotificationsAsync()).filter(mine);
  await Promise.all(
    planned.map((notice) => Notifications.cancelScheduledNotificationAsync(notice.identifier)),
  );
  if (group === 'timer') {
    const shown = (await Notifications.getPresentedNotificationsAsync())
      .map((notice) => notice.request)
      .filter(mine);
    await Promise.all(
      shown.map((notice) => Notifications.dismissNotificationAsync(notice.identifier)),
    );
  }
  if (notices.length === 0 || (await getNoticePermission()) !== 'granted') return;
  await prepareChannels();
  for (const { id, at, title, body, href } of notices) {
    await Notifications.scheduleNotificationAsync({
      identifier: prefix(group) + id,
      content: {
        title,
        body,
        data: { href },
        sound: group === 'timer' ? TIMER_SOUND : false,
        ...(group === 'timer' && { interruptionLevel: 'timeSensitive' }),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: group,
        delivery: group === 'timer' ? 'alarmClock' : 'bestEffort',
      },
    });
  }
}

/** The page of the notice someone pressed, until `clear` is called. */
export function usePressedNotice(): { href: string | null; clear: () => void } {
  const response = Notifications.useLastNotificationResponse();
  const href = response?.notification.request.content.data?.href;
  return {
    href: typeof href === 'string' ? href : null,
    clear: Notifications.clearLastNotificationResponse,
  };
}
