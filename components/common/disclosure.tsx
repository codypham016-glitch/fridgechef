import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Touchable } from './touchable';

/** A white card that opens to show more. The current value stays readable while it is closed. */
export function Disclosure(props: {
  label: string;
  value?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const Icon = props.open ? ChevronUp : ChevronDown;
  return (
    <View style={styles.container}>
      <Touchable
        accessibilityRole="button"
        aria-expanded={props.open}
        onPress={props.onToggle}
        baseStyle={styles.line}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <AppText variant="strong" style={styles.label}>
          {props.label}
        </AppText>
        {props.value && (
          <AppText variant="label" style={styles.value}>
            {props.value}
          </AppText>
        )}
        <Icon size={18} color={colors.inkSoft} aria-hidden />
      </Touchable>
      {props.open && <View style={styles.content}>{props.children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.sm,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
    overflow: 'hidden',
  },
  line: {
    minHeight: MIN_TOUCH_TARGET + 8,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  active: { backgroundColor: colors.neutral },
  label: { flex: 1 },
  value: { flexShrink: 1, textAlign: 'right' },
  content: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
});
