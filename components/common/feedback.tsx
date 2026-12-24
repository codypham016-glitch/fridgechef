import CircleAlert from 'lucide-react-native/icons/circle-alert';
import CircleCheck from 'lucide-react-native/icons/circle-check';
import Info from 'lucide-react-native/icons/info';
import type { LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';

import { colors, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Button } from './button';

/** Nothing here yet: says what will appear and offers the action that creates it. */
export function EmptyState(props: {
  icon: LucideIcon;
  title: string;
  message: string;
  children?: ReactNode;
}) {
  const Icon = props.icon;
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon size={26} color={colors.forest} aria-hidden />
      </View>
      <View style={styles.emptyText}>
        <AppText variant="heading" style={styles.centered}>
          {props.title}
        </AppText>
        <AppText color="inkMuted" style={styles.centered}>
          {props.message}
        </AppText>
      </View>
      {props.children}
    </View>
  );
}

export function ErrorState(props: { message: string; onRetry: () => void; retrying?: boolean }) {
  return (
    <View style={styles.error}>
      <Notice tone="error">{props.message}</Notice>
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

const tones = {
  info: { icon: Info, color: 'forest', background: colors.sage },
  success: { icon: CircleCheck, color: 'forest', background: colors.sage },
  warning: { icon: CircleAlert, color: 'amberInk', background: colors.amberSoft },
  error: { icon: CircleAlert, color: 'danger', background: colors.dangerSoft },
} as const;

/** An inline message. Errors are announced to screen readers straight away. */
export function Notice(props: { tone: keyof typeof tones; children: string }) {
  const { icon: Icon, color, background } = tones[props.tone];
  return (
    <View
      role={props.tone === 'error' ? 'alert' : undefined}
      style={[styles.notice, { backgroundColor: background }]}
    >
      <Icon size={20} color={colors[color]} style={styles.noticeIcon} aria-hidden />
      <AppText variant="caption" style={styles.noticeText}>
        {props.children}
      </AppText>
    </View>
  );
}

/** Holds a panel's space while it loads. */
export function Skeleton(props: { height: number; width?: DimensionValue }) {
  return (
    <View
      role="status"
      aria-label="Loading"
      style={[styles.skeleton, { height: props.height, width: props.width ?? '100%' }]}
    />
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xl },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.control,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: { gap: spacing.xs, maxWidth: 380 },
  centered: { textAlign: 'center' },
  error: { gap: spacing.md },
  retry: { alignSelf: 'flex-start' },
  notice: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.control,
  },
  noticeIcon: { flexShrink: 0 },
  noticeText: { flex: 1 },
  skeleton: { backgroundColor: colors.sage, borderRadius: radius.control },
});
