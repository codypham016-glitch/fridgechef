import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, isDark, radius, spacing } from '@/constants/theme';

// Both are cut from assets/brand/logo.webp, and need a light background: the lettering is dark green.
const logo = require('@/assets/images/logo.webp') as number;
const mark = require('@/assets/images/logo-mark.webp') as number;
const LOGO_RATIO = 1209 / 828;
const MARK_RATIO = 618 / 549;

/** The whole logo, name included. */
export function Logo({ width }: { width: number }) {
  return (
    <Plate>
      <Image
        source={logo}
        accessible
        accessibilityLabel="FridgeChef"
        contentFit="contain"
        style={{ width, height: width / LOGO_RATIO }}
      />
    </Plate>
  );
}

/** The picture alone, for places too small to read the name. Decorative. */
export function LogoMark({ width }: { width: number }) {
  return (
    <Plate>
      <Image
        source={mark}
        aria-hidden
        contentFit="contain"
        style={{ width, height: width / MARK_RATIO }}
      />
    </Plate>
  );
}

/** Keeps white behind the logo in dark mode. */
function Plate({ children }: { children: ReactNode }) {
  return isDark ? <View style={styles.plate}>{children}</View> : children;
}

const styles = StyleSheet.create({
  plate: {
    alignSelf: 'flex-start',
    padding: spacing.sm,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
});
