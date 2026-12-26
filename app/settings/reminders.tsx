import { brand } from '@/constants/brand';
import { useEffect, useState } from 'react';
import { AppState, Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { CheckRow } from '@/components/common/check-row';
import { ErrorNote } from '@/components/common/feedback';
import { Screen } from '@/components/common/screen';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount, useSavePreferences } from '@/features/auth/use-account';
import type { ReminderSettings } from '@/features/reminders/plan-reminders';
import { useClose } from '@/hooks/use-close';
import {
  askNoticePermission,
  canNotify,
  getNoticePermission,
  type NoticePermission,
} from '@/services/notifications';
import { requestErrorMessage } from '@/utils/errors';

const choices: { key: keyof ReminderSettings; label: string; detail: string }[] = [
  {
    key: 'notify_expiring',
    label: 'Food to use',
    detail: 'The morning before something reaches its date',
  },
  { key: 'notify_planned_meals', label: "Today's meals", detail: 'The morning of a planned meal' },
  {
    key: 'notify_shopping',
    label: 'Shopping list',
    detail: 'Saturday morning, when there is something to buy',
  },
  {
    key: 'notify_weekly_planning',
    label: 'Planning the week',
    detail: 'Sunday evening, when nothing is planned',
  },
];

export default function RemindersScreen() {
  const { preferences } = useAccount();
  const save = useSavePreferences();
  const close = useClose('/profile');
  // What was just pressed, until the saved settings say the same.
  const [pressed, setPressed] = useState<Partial<ReminderSettings>>({});
  const [failed, setFailed] = useState(false);
  const [permission, setPermission] = useState<NoticePermission | null>(null);
  const settings = { ...preferences, ...pressed };
  const anyOn = choices.some(({ key }) => settings[key]);

  useEffect(() => {
    if (!canNotify) return;
    const check = () => getNoticePermission().then(setPermission, () => {});
    check();
    // They may come back from the phone's settings.
    const listener = AppState.addEventListener('change', (state) => state === 'active' && check());
    return () => listener.remove();
  }, []);

  async function toggle(key: keyof ReminderSettings) {
    const on = !settings[key];
    setFailed(false);
    setPressed((previous) => ({ ...previous, [key]: on }));
    try {
      if (on && canNotify) setPermission(await askNoticePermission());
      await save.mutateAsync({ [key]: on });
    } catch {
      setFailed(true);
      setPressed((previous) => ({ ...previous, [key]: !on }));
    }
  }

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Reminders
      </AppText>
      <View style={styles.page}>
        <View role="group" aria-label="Reminders" style={styles.card}>
          {choices.map(({ key, label, detail }) => (
            <CheckRow
              key={key}
              label={label}
              detail={detail}
              checked={settings[key]}
              onPress={() => toggle(key)}
            />
          ))}
        </View>
        {failed && <ErrorNote>{requestErrorMessage('save this')()}</ErrorNote>}
        {anyOn && permission !== null && permission !== 'granted' && (
          <View style={styles.blocked}>
            <ErrorNote>{`Your phone is blocking notifications from ${brand.name}.`}</ErrorNote>
            <Button
              variant="secondary"
              label="Open phone settings"
              onPress={() => Linking.openSettings()}
              style={styles.start}
            />
          </View>
        )}
        <AppText variant="fine">
          {canNotify
            ? 'One reminder a morning at most, at 9:00.'
            : "Reminders come from the phone app, one a morning at most. This website doesn't send them."}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.lg },
  page: { gap: spacing.lg },
  card: { borderRadius: radius.card, backgroundColor: colors.raised, overflow: 'hidden' },
  blocked: { gap: spacing.md },
  start: { alignSelf: 'flex-start' },
});
