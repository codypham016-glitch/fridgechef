import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { colors, floatShadow, radius } from '@/constants/theme';

import { Touchable } from './touchable';

/** The main thing to do on a phone screen, always within reach of a thumb. */
export function FloatingButton(props: { icon: LucideIcon; label: string; href: Href }) {
  const Icon = props.icon;
  return (
    <Touchable
      squish
      href={props.href}
      accessibilityLabel={props.label}
      baseStyle={styles.button}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <Icon size={28} color={colors.night} strokeWidth={2.4} aria-hidden />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.orange,
    ...floatShadow,
  },
  active: { opacity: 0.85 },
});
