import CloudOff from 'lucide-react-native/icons/cloud-off';
import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';
import { useOnline } from '@/services/online';

import { AppText } from './app-text';

/** Says why things may be out of date or not save. Shows on every screen while there is no connection. */
export function OfflineNote() {
  if (useOnline()) return null;
  return (
    <View role="status" style={styles.note}>
      <CloudOff size={18} color={colors.ink} aria-hidden />
      <AppText variant="label" color="ink" style={styles.text}>
        You&apos;re offline. This is what was here last time.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.control,
    backgroundColor: colors.orangeTint,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  text: { flex: 1 },
});
