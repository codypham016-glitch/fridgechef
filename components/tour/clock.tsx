import { createContext, use, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius } from '@/constants/theme';

/**
 * The time within a chapter, in milliseconds. Everything a chapter draws follows from it, so playing,
 * pausing and jumping to the last picture are all just setting the time.
 */
export type Clock = {
  value: Animated.Value;
  now: () => number;
  subscribe: (onChange: () => void) => () => void;
};

function createClock(): Clock {
  const value = new Animated.Value(0);
  let now = 0;
  value.addListener((state) => {
    now = state.value;
  });
  return {
    value,
    now: () => now,
    subscribe(onChange) {
      const id = value.addListener(onChange);
      return () => value.removeListener(id);
    },
  };
}

export const useNewClock = () => useState(createClock)[0];

const ClockContext = createContext<Clock | null>(null);

export const ClockProvider = (props: { clock: Clock; children: ReactNode }) => (
  <ClockContext value={props.clock}>{props.children}</ClockContext>
);

function useTourClock() {
  const clock = use(ClockContext);
  if (!clock) throw new Error('Tour pictures must be inside ClockProvider');
  return clock;
}

/** How many of these moments have passed. Renders again only when that changes. */
export function usePassed(moments: readonly number[]) {
  const clock = useTourClock();
  return useSyncExternalStore(
    clock.subscribe,
    () => moments.filter((moment) => clock.now() >= moment).length,
    () => 0,
  );
}

export const useAfter = (moment: number) => usePassed([moment]) > 0;

const settle = Easing.out(Easing.cubic);
const glide = Easing.inOut(Easing.cubic);
const spring = Easing.out(Easing.back(1.6));

/** A value that goes through `values` at `times`, and holds the first and the last. */
export function useTrack(
  times: readonly number[],
  values: readonly number[],
  easing: (value: number) => number = glide,
) {
  return useTourClock().value.interpolate({
    inputRange: [...times],
    outputRange: [...values],
    extrapolate: 'clamp',
    easing,
  });
}

const starts = {
  up: { y: 24, scale: 1 },
  down: { y: -36, scale: 1 },
  pop: { y: 0, scale: 0.6 },
  fade: { y: 0, scale: 1 },
} as const;

/** Comes in at `at`, and leaves again at `until`. */
export function Enter(props: {
  at: number;
  until?: number;
  from?: keyof typeof starts;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}) {
  const { at, until, from = 'up' } = props;
  const start = starts[from];
  const landed = at + 420;
  const shown = useTrack(
    until ? [at, at + 260, until, until + 220] : [at, at + 260],
    until ? [0, 1, 1, 0] : [0, 1],
    settle,
  );
  const moved = useTrack([at, landed], [0, 1], from === 'pop' || from === 'down' ? spring : settle);
  return (
    <Animated.View
      style={[
        props.style,
        {
          opacity: shown,
          transform: [
            { translateY: moved.interpolate({ inputRange: [0, 1], outputRange: [start.y, 0] }) },
            { scale: moved.interpolate({ inputRange: [0, 1], outputRange: [start.scale, 1] }) },
          ],
        },
      ]}
    >
      {props.children}
    </Animated.View>
  );
}

/** Shows a finger pressing what is inside it. */
export function Tapped(props: { at: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const { at } = props;
  const pressed = useTrack([at - 120, at, at + 180], [1, 0.95, 1]);
  const finger = useTrack([at - 520, at - 300, at + 120, at + 380], [0, 0.6, 0.6, 0]);
  const size = useTrack([at - 520, at - 120, at, at + 380], [1.5, 1, 0.75, 1.7]);
  return (
    <Animated.View style={[props.style, { transform: [{ scale: pressed }] }]}>
      {props.children}
      <View style={styles.over}>
        <Animated.View style={[styles.finger, { opacity: finger, transform: [{ scale: size }] }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  over: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  finger: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: colors.white,
    backgroundColor: colors.scrim,
  },
});
