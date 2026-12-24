import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius } from '@/constants/theme';

import { Touchable } from './touchable';

export function IconButton(props: {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const Icon = props.icon;
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      disabled={props.disabled}
      baseStyle={[styles.base, props.disabled && styles.disabled]}
      hoverStyle={styles.hover}
      pressedStyle={styles.hover}
    >
      <Icon size={22} color={colors.ink} aria-hidden />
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
  hover: { backgroundColor: colors.sage },
  disabled: { opacity: 0.4 },
});
