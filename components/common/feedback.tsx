import CircleAlert from 'lucide-react-native/icons/circle-alert';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Button } from './button';
import { Chef, type ChefMood } from './chef';

/** Nothing here yet. Say what to do, in under eight words. */
export function EmptyState(props: { message: string; mood?: ChefMood; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Chef size={92} mood={props.mood} />
      <View style={styles.emptyText}>
        <AppText variant="heading">{props.message}</AppText>
        {props.children}
      </View>
    </View>
  );
}

export function ErrorState(props: { message: string; onRetry: () => void; retrying?: boolean }) {
  return (
    <View style={styles.error}>
      <ErrorNote>{props.message}</ErrorNote>
      <Button
        variant="secondary"
        label="Try again"
        loading={props.retrying}
        loadingLabel="Trying again"
        onPress={props.onRetry}
        style={styles.retry}
      />
    </View>
  );
}

/** Something failed. Announced to screen readers straight away. */
export function ErrorNote({ children }: { children: string }) {
  return (
    <View role="alert" style={styles.note}>
      <CircleAlert size={18} color={colors.rust} style={styles.icon} aria-hidden />
      <AppText color="rust" style={styles.text}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.lg,
  },
  emptyText: { flex: 1, minWidth: 0, alignItems: 'flex-start', gap: spacing.md },
  error: { gap: spacing.md, paddingVertical: spacing.md },
  retry: { alignSelf: 'flex-start' },
  note: { flexDirection: 'row', gap: spacing.sm },
  icon: { flexShrink: 0, marginTop: 3 },
  text: { flex: 1 },
});
