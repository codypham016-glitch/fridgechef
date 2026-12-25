import ChevronDown from 'lucide-react-native/icons/chevron-down';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Appear, useSpringTo } from './motion';
import { Touchable } from './touchable';

/** A white card that opens to show more. The current value stays readable while it is closed. */
export function Disclosure(props: {
  label: string;
  value?: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const spring = useSpringTo('transform');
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
        <Animated.View
          aria-hidden
          style={[{ transform: [{ rotate: props.open ? '180deg' : '0deg' }] }, spring]}
        >
          <ChevronDown size={18} color={colors.inkSoft} />
        </Animated.View>
      </Touchable>
      {props.open && <Appear style={styles.content}>{props.children}</Appear>}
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
