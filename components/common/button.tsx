import type { Href } from 'expo-router';
import { ActivityIndicator, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Touchable } from './touchable';

/** One primary button per screen. `accent` adds things. `text` is a link that can also run an action. */
type Variant = 'primary' | 'accent' | 'secondary' | 'text' | 'danger';

type ButtonProps = {
  label: string;
  /** What it acts on, read aloud after the label when several buttons share one. */
  subject?: string;
  variant?: Variant;
  /** On the dark camera screen. */
  onDark?: boolean;
  /** Replaces the label while the action runs, and blocks repeat presses. */
  loadingLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
} & (
  | { onPress: () => void; href?: never; replace?: never }
  | { href: Href; replace?: boolean; onPress?: never }
);

const textColor = {
  primary: 'raised',
  accent: 'ink',
  secondary: 'ink',
  text: 'forest',
  danger: 'raised',
} as const;

export function Button({
  label,
  subject,
  variant = 'primary',
  onDark = false,
  loading = false,
  loadingLabel,
  disabled = false,
  style,
  ...action
}: ButtonProps) {
  const color = onDark ? 'raised' : textColor[variant];
  const text = loading && loadingLabel ? loadingLabel : label;
  return (
    <Touchable
      {...action}
      accessibilityRole="button"
      accessibilityLabel={subject ? `${text}, ${subject}` : text}
      aria-busy={loading}
      disabled={disabled || loading}
      baseStyle={[
        styles.base,
        styles[variant],
        onDark && variant === 'primary' && styles.outlinedOnDark,
        disabled && styles.disabled,
        style,
      ]}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      {loading && <ActivityIndicator size="small" color={colors[color]} aria-hidden />}
      <AppText variant="strong" color={color} style={styles.label}>
        {text}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET + 4,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  primary: { backgroundColor: colors.forest },
  accent: { backgroundColor: colors.orange },
  secondary: { backgroundColor: colors.raised, borderColor: colors.edge },
  text: {
    minWidth: MIN_TOUCH_TARGET,
    paddingHorizontal: 0,
    alignSelf: 'flex-start',
    justifyContent: 'flex-start',
  },
  danger: { backgroundColor: colors.clay },
  outlinedOnDark: { borderColor: colors.raised },
  disabled: { opacity: 0.45 },
  active: { opacity: 0.9 },
  label: { flexShrink: 1, textAlign: 'center' },
});
