import { createContext, use, type ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Awning } from '@/components/common/awning';
import { Chef, type ChefMood } from '@/components/common/chef';
import { colors, floatShadow, radius, rooms, spacing, type Room } from '@/constants/theme';

import { usePassed, useTrack } from './clock';

/** A screen without the chef over it. */
export const SCREEN = { width: 340, height: 400 } as const;
/** How much of the chef shows above a screen: down to the smile. */
const PEEK = 78;
/** Room above the chef for its hops, which the edge of the page would cut off. */
const HOP = 30;

/** Every picture is drawn at this size, then scaled to the room there is. */
export const STAGE = { width: SCREEN.width, height: SCREEN.height + PEEK + HOP } as const;

/** How the chef feels from each moment on. */
export type Moods = readonly (readonly [at: number, mood: ChefMood])[];

/** False where the page has its own chef: there is only ever one. */
export const ShowsChef = createContext(true);

/** A small copy of one of the app's screens, with the chef looking over the top of it. */
export function MiniScreen(props: {
  title: string;
  /** The color it has in the app. */
  room?: Room;
  tool?: ReactNode;
  moods?: Moods;
  /** The chef is in the screen itself, so it doesn't look over the top as well. */
  chefInside?: boolean;
  children: ReactNode;
}) {
  const showsChef = use(ShowsChef);
  const { room = 'today' } = props;
  const { wall, floor } = rooms[room];
  return (
    <View style={showsChef && styles.stage}>
      {showsChef && !props.chefInside && <PeekingChef moods={props.moods ?? []} />}
      <View style={[styles.screen, { backgroundColor: floor }]}>
        <View style={[styles.header, { backgroundColor: wall }]}>
          <AppText variant="heading" color="onHeader">
            {props.title}
          </AppText>
          {props.tool}
        </View>
        <Awning room={room} flap={26} />
        <View style={styles.sheet}>{props.children}</View>
      </View>
    </View>
  );
}

const RISE = [150, 700] as const;

/** Comes up from behind the screen. It hops by itself when its mood changes. */
function PeekingChef({ moods }: { moods: Moods }) {
  const passed = usePassed(moods.map(([at]) => at));
  const y = useTrack(RISE, [PEEK + 10, 0]);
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
  chef: { position: 'absolute', top: HOP - 2, right: 24 },
  screen: {
    ...floatShadow,
    width: STAGE.width,
    height: SCREEN.height,
    borderRadius: radius.sheet,
    overflow: 'hidden',
  },
  header: {
    height: 52,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheet: {
    flex: 1,
    padding: spacing.lg,
    paddingTop: spacing.sm,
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
