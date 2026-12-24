import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius } from '@/constants/theme';

import { Touchable } from './touchable';

export function IconButton(props: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Smaller and softer, for an icon repeated on every row. The touch area stays the same. */
  quiet?: boolean;
  /** For an icon that opens and closes something. */
  expanded?: boolean;
}) {
  const Icon = props.icon;
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      aria-expanded={props.expanded}
      onPress={props.onPress}
      disabled={props.disabled}
      baseStyle={[styles.base, props.disabled && styles.disabled]}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <Icon
        size={props.quiet ? 18 : 22}
        color={props.quiet ? colors.inkSoft : colors.ink}
        aria-hidden
      />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});
