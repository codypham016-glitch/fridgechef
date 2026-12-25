import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { colors, MIN_TOUCH_TARGET, radius } from '@/constants/theme';

import { Touchable } from './touchable';

export function IconButton(props: {
  icon: LucideIcon;
  label: string;
  onPress?: () => void;
  href?: Href;
  disabled?: boolean;
  /** Smaller and softer, for an icon repeated on every row. The touch area stays the same. */
  quiet?: boolean;
  /** On the header of a main section, with a patch behind it. */
  onHeader?: boolean;
  /** For an icon that opens and closes something. */
  expanded?: boolean;
}) {
  const Icon = props.icon;
  return (
    <Touchable
      squish
      href={props.href}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      aria-expanded={props.expanded}
      onPress={props.onPress}
      disabled={props.disabled}
      baseStyle={[
        styles.base,
        props.onHeader && styles.onHeader,
        props.disabled && styles.disabled,
      ]}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <Icon
        size={props.quiet ? 18 : 22}
        color={props.onHeader ? colors.onHeaderLift : props.quiet ? colors.inkSoft : colors.ink}
        aria-hidden
      />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onHeader: { backgroundColor: colors.headerLift },
  active: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
});
