import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { colors, fonts, spacing } from '@/constants/theme';

import { AppText } from './app-text';

/**
 * A refrigerator whose freezer door is a chef's hat. Same artwork as
 * assets/brand/logo-mark.svg, which the app icons are made from.
 */
export function LogoMark({ size = 36, color = colors.forest }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <Path
        fill={color}
        d="M16 28.5V25a9.5 9.5 0 0 1 2.2-18.7A20 20 0 0 1 45.8 6.3 9.5 9.5 0 0 1 48 25v3.5a1.5 1.5 0 0 1-1.5 1.5h-29a1.5 1.5 0 0 1-1.5-1.5Z"
      />
      <Path
        fill={color}
        fillRule="evenodd"
        d="M17.5 34h29a1.5 1.5 0 0 1 1.5 1.5V56a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6V35.5a1.5 1.5 0 0 1 1.5-1.5Zm5.5 5.5a2 2 0 0 0-2 2v7a2 2 0 0 0 4 0v-7a2 2 0 0 0-2-2Z"
      />
    </Svg>
  );
}

export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <View style={styles.row}>
      <LogoMark size={32} color={inverted ? colors.onForest : colors.forest} />
      <AppText variant="title" color={inverted ? 'onForest' : 'forest'} style={styles.name}>
        FridgeChef
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm + 2 },
  name: { fontFamily: fonts.displayBold },
});
