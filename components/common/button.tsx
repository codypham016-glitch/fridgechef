import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Touchable } from './touchable';

type Variant = 'primary' | 'secondary' | 'quiet' | 'danger';

type ButtonProps = {
  label: string;
  variant?: Variant;
  icon?: LucideIcon;
  /** Replaces the label while the action runs, and blocks repeat presses. */
  loadingLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  /** For a button that shows or hides something: whether it is showing. */
  expanded?: boolean;
  style?: StyleProp<ViewStyle>;
} & (
  | { onPress: () => void; href?: never; replace?: never }
  | { href: Href; replace?: boolean; onPress?: never }
);

const textColor = {
  primary: 'onForest',
  secondary: 'forest',
  quiet: 'forest',
  danger: 'onForest',
} as const;

export function Button({
  label,
  variant = 'primary',
  icon: Icon,
  loading = false,
  loadingLabel,
  disabled = false,
  expanded,
  style,
  ...action
}: ButtonProps) {
  const color = textColor[variant];
  const text = loading && loadingLabel ? loadingLabel : label;
  return (
    <Touchable
      {...action}
      accessibilityRole="button"
      accessibilityLabel={text}
      aria-busy={loading}
      aria-expanded={expanded}
      disabled={disabled || loading}
      baseStyle={[styles.base, styles[variant], disabled && styles.disabled, style]}
      hoverStyle={hoverStyles[variant]}
      pressedStyle={styles.pressed}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors[color]} />
      ) : (
        Icon && <Icon size={18} strokeWidth={2.25} color={colors[color]} aria-hidden />
      )}
      <View style={styles.label}>
        <AppText variant="label" color={color} style={styles.labelText}>
          {text}
        </AppText>
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET + 4,
    paddingHorizontal: spacing.lg + 2,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  primary: { backgroundColor: colors.forest },
  secondary: { backgroundColor: colors.surface, borderColor: colors.forest },
  quiet: { backgroundColor: 'transparent', paddingHorizontal: spacing.md },
  danger: { backgroundColor: colors.danger },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  label: { flexShrink: 1 },
  labelText: { textAlign: 'center' },
});

const hoverStyles = StyleSheet.create({
  primary: { backgroundColor: colors.forestHover },
  secondary: { backgroundColor: colors.sage },
  quiet: { backgroundColor: colors.sage },
  danger: { backgroundColor: colors.dangerHover },
});
