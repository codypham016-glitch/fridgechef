import type { ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Chef, type ChefMood } from '@/components/common/chef';
import { colors, floatShadow, radius, spacing } from '@/constants/theme';

import { usePassed, useTrack } from './clock';

const SCREEN_HEIGHT = 400;
/** How much of the chef shows above a screen: down to the smile. */
const PEEK = 78;

/** Every picture is drawn at this size, then scaled to the room there is. */
export const STAGE = { width: 340, height: SCREEN_HEIGHT + PEEK } as const;

/** How the chef feels from each moment on. */
export type Moods = readonly (readonly [at: number, mood: ChefMood])[];

/** A small copy of one of the app's screens, with the chef looking over the top of it. */
export function MiniScreen(props: {
  title: string;
  tool?: ReactNode;
  moods?: Moods;
  children: ReactNode;
}) {
  return (
    <View style={styles.stage}>
      <PeekingChef moods={props.moods ?? []} />
      <View style={styles.screen}>
        <View style={styles.header}>
          <AppText variant="heading" color="onHeader">
            {props.title}
          </AppText>
          {props.tool}
        </View>
        <View style={styles.sheet}>{props.children}</View>
      </View>
    </View>
  );
}

const RISE = [150, 700] as const;

/** Comes up from behind the screen, and hops when something happens. */
function PeekingChef({ moods }: { moods: Moods }) {
  const passed = usePassed(moods.map(([at]) => at));
  const hops = moods.flatMap(([at]) => [at, at + 160, at + 360]);
  const y = useTrack([...RISE, ...hops], [PEEK + 10, 0, ...moods.flatMap(() => [0, -12, 0])]);
  return (
    <Animated.View style={[styles.chef, { transform: [{ translateY: y }] }]}>
      <Chef size={104} mood={moods[passed - 1]?.[1]} />
    </Animated.View>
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
  stage: { width: STAGE.width, height: STAGE.height, justifyContent: 'flex-end' },
  chef: { position: 'absolute', top: -2, right: 24 },
  screen: {
    ...floatShadow,
    width: STAGE.width,
    height: SCREEN_HEIGHT,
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
