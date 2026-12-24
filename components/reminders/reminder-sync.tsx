import { useRouter, type Href } from 'expo-router';
import { useEffect } from 'react';

import { useAccountQuery, useAccountStatus } from '@/features/auth/use-account';
import { useMealsBetween } from '@/features/planner/queries';
import {
  planReminders,
  REMINDER_DAYS,
  wantsReminders,
  type ReminderSettings,
} from '@/features/reminders/plan-reminders';
import { useShoppingList, useStock } from '@/features/shopping/queries';
import { useNow } from '@/hooks/use-now';
import { canNotify, setNotices, usePressedNotice } from '@/services/notifications';
import { addDays } from '@/utils/dates';

/** Keeps the phone's planned reminders in step with the kitchen, and opens the ones people press. */
export function ReminderSync() {
  const status = useAccountStatus();
  const settings = useAccountQuery().data?.preferences;
  const router = useRouter();
  const { href, clear } = usePressedNotice();
  const ready = status === 'ready';

  useEffect(() => {
    if (!ready || !href) return;
    clear();
    router.navigate(href as Href);
  }, [ready, href, clear, router]);

  const wanted = ready && settings !== undefined && wantsReminders(settings);
  // Also after signing out: reminders name the food of whoever was signed in.
  const unwanted = status === 'signedOut' || (ready && !wanted);
  useEffect(() => {
    if (unwanted) setNotices('reminder', []).catch(() => {});
  }, [unwanted]);

  return canNotify && wanted ? <Planned settings={settings} /> : null;
}

function Planned({ settings }: { settings: ReminderSettings }) {
  const { today } = useNow();
  const stock = useStock().data;
  const list = useShoppingList().data;
  // A Sunday reminder at the end looks at the week after it.
  const meals = useMealsBetween(today, addDays(today, REMINDER_DAYS + 7)).data;

  useEffect(() => {
    // Until everything is known, what was planned before is the best there is.
    if (!stock || !list || !meals) return;
    const toBuy = list.filter((item) => !item.is_purchased).length;
    setNotices('reminder', planReminders({ now: new Date(), settings, stock, meals, toBuy })).catch(
      () => {},
    );
  }, [settings, stock, list, meals, today]);
  return null;
}
