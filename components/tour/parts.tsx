import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors, floatShadow, radius, spacing } from '@/constants/theme';

/** Every picture is drawn at this size, then scaled to the room there is. */
export const STAGE = { width: 340, height: 400 } as const;

/** A small copy of one of the app's screens: green header, light sheet. */
export function MiniScreen(props: { title: string; tool?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <AppText variant="heading" color="onHeader">
          {props.title}
        </AppText>
        {props.tool}
      </View>
      <View style={styles.sheet}>{props.children}</View>
    </View>
  );
}

const looks = {
  primary: { background: colors.forest, text: 'white' },
  accent: { background: colors.orange, text: 'night' },
  quiet: { background: colors.forestTint, text: 'ink' },
} as const;

/** Looks like a button or a chip, but only in the picture. */
export function MiniButton(props: {
  label: string;
  look?: keyof typeof looks;
  icon?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const look = looks[props.look ?? 'primary'];
  return (
    <View style={[styles.button, { backgroundColor: look.background }, props.style]}>
      {props.icon}
      <AppText variant="label" color={look.text}>
        {props.label}
      </AppText>
    </View>
  );
}

export const ComingSoon = () => (
  <View style={styles.soon}>
    <AppText variant="label" color="night">
      Coming soon
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  screen: {
    ...floatShadow,
    width: STAGE.width,
    height: STAGE.height,
    borderRadius: radius.sheet,
    overflow: 'hidden',
    backgroundColor: colors.header,
  },
  header: {
    height: 60,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheet: {
    flex: 1,
    padding: spacing.lg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.paper,
  },
  button: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  soon: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
  },
});
