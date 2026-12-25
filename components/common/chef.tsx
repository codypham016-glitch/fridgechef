import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type CSSAnimationKeyframes,
  type CSSAnimationProperties,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import type { OutfitId } from '@/constants/game-art';
import { chefColors, colors, radius, spacing } from '@/constants/theme';

import { Hat, Scarf } from './chef-outfit';
import { Appear } from './motion';

const RATIO = 240 / 200;

/**
 * - `happy`: the everyday face.
 * - `cheering`: something went well, such as food used in time or a finished meal.
 * - `worried`: food to use very soon, or something that didn't work.
 * - `sleepy`: nothing to do yet, such as an empty kitchen.
 */
export type ChefMood = 'happy' | 'cheering' | 'worried' | 'sleepy';

/**
 * The little fridge who cooks. Decorative: what it means is always said in words beside it.
 * `size` is the width; it stands a fifth taller. It is never quite still: it sways, breathes, looks
 * around and gestures, each at its own pace, so no two moments look the same. It hops when its mood
 * changes, and hops and beams when poked. With reduced motion it stands still.
 */
export function Chef(props: {
  size: number;
  mood?: ChefMood;
  outfit?: OutfitId;
  /** One of many in a list: it doesn't move, and presses go to what it stands in. */
  still?: boolean;
}) {
  const { size, mood = 'happy', outfit = 'chef' } = props;
  const reduced = useReducedMotion();
  const still = props.still || reduced;
  const height = useSharedValue(0);
  const jumping = useAnimatedStyle(() => ({ transform: [{ translateY: height.get() }] }));
  const shownMood = useRef(mood);
  const [poked, setPoked] = useState(false);

  function jump() {
    if (still) return;
    height.set(
      withSequence(
        withTiming(-size * 0.16, { duration: 170, easing: Easing.out(Easing.quad) }),
        withSpring(0, { mass: 1, damping: 14, stiffness: 320 }),
      ),
    );
  }
  const onMoodChange = useEffectEvent(jump);
  useEffect(() => {
    if (shownMood.current === mood) return;
    shownMood.current = mood;
    onMoodChange();
  }, [mood]);

  useEffect(() => {
    if (!poked) return;
    const calmDown = setTimeout(() => setPoked(false), 1100);
    return () => clearTimeout(calmDown);
  }, [poked]);
  function poke() {
    jump();
    setPoked(true);
  }

  const face = poked ? 'cheering' : mood;
  const loop = still ? stillLoop : loops[mood];
  return (
    <Pressable
      aria-hidden
      accessible={false}
      focusable={false}
      tabIndex={-1}
      onPress={poke}
      style={[styles.chef, props.still && styles.untouched, { width: size, height: size * RATIO }]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, jumping]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.onFeet, loop.whole]}>
          <Layer>
            <ChefFeet />
          </Layer>
          <Animated.View style={[StyleSheet.absoluteFill, styles.onFeet, loop.squash]}>
            <Layer motion={loop.left} origin="27% 61%">
              <ChefLimb d={arms[mood].left} />
            </Layer>
            <Layer motion={loop.right} origin="73% 61%">
              {(mood === 'happy' || mood === 'cheering') && (
                <>
                  <Path d="M173 120l5-44" strokeWidth={7} />
                  <Path d="M166 42h25l-4 35h-18z" fill={chefColors.scarf} />
                </>
              )}
              <ChefLimb d={arms[mood].right} />
            </Layer>
            <Layer>
              <Trunk />
            </Layer>
            <Layer motion={loop.hat} origin="50% 33%">
              <Hat outfit={outfit} />
            </Layer>
            <Layer>
              <Face mood={face} />
              <Scarf outfit={outfit} />
            </Layer>
            <Layer motion={loop.eyes} origin="50% 47.5%">
              <ChefEyes mood={face} />
            </Layer>
            {mood === 'sleepy' && (
              <Layer motion={loop.dream}>
                <Path d="M160 58h14l-14 16h14M178 28h11l-11 13h11" strokeWidth={4} />
              </Layer>
            )}
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

/** Everything but the arms, feet and eyes, on a 200 by 240 grid. */
export function ChefBody({ mood, outfit }: { mood: ChefMood; outfit: OutfitId }) {
  return (
    <>
      <Trunk />
      <Hat outfit={outfit} />
      <Face mood={mood} />
      <Scarf outfit={outfit} />
    </>
  );
}

/** A fridge, but soft: narrower at the top, with a round bottom that sits heavily. */
function Trunk() {
  return (
    <>
      <Path
        d="M50 104C50 82 60 72 80 72H120C140 72 150 82 150 104C151 134 162 152 162 182C162 204 148 214 126 214H74C52 214 38 204 38 182C38 152 49 134 50 104z"
        fill={chefColors.door}
      />
      <Path
        d="M41 160H159Q162 171 162 182C162 204 148 214 126 214H74C52 214 38 204 38 182Q38 171 41 160z"
        fill={chefColors.drawer}
      />
      <Path d="M142 177v14" stroke={chefColors.cream} strokeWidth={7} />
    </>
  );
}

export function ChefFeet() {
  return (
    <>
      <Ellipse cx={78} cy={218} rx={17} ry={11} fill={chefColors.drawer} />
      <Ellipse cx={122} cy={218} rx={17} ry={11} fill={chefColors.drawer} />
    </>
  );
}

/** A soft, stubby arm along a line. Goes under the body, which hides the shoulder. */
export function ChefLimb({ d }: { d: string }) {
  return (
    <>
      <Path d={d} strokeWidth={22} />
      <Path d={d} strokeWidth={12.5} stroke={chefColors.door} />
    </>
  );
}

const INK = chefColors.ink;

const arms: Record<ChefMood, { left: string; right: string }> = {
  happy: { left: 'M50 150c-14 2-22 9-26 18', right: 'M146 146c16-2 24-12 27-26' },
  cheering: { left: 'M54 146c-16-4-24-14-27-28', right: 'M146 146c16-2 24-12 27-26' },
  // Both hands to the cheeks.
  worried: { left: 'M54 162c-20 2-26-10-20-24', right: 'M146 162c20 2 26-10 20-24' },
  sleepy: { left: 'M54 148c-12 6-16 16-14 28', right: 'M146 148c12 6 16 16 14 28' },
};

type Motion = CSSAnimationProperties<ViewStyle>;
type Loop = Partial<
  Record<'whole' | 'squash' | 'left' | 'right' | 'hat' | 'eyes' | 'dream', Motion>
>;

const forever = (
  animationDuration: number,
  animationName: CSSAnimationKeyframes<ViewStyle>,
  extra?: Partial<Motion>,
): Motion => ({
  animationName,
  animationDuration,
  animationIterationCount: 'infinite',
  animationTimingFunction: 'ease-in-out',
  ...extra,
});

const turn = (degrees: number) => ({ transform: [{ rotate: `${degrees}deg` }] });

/** Back and forth without a stop, `degrees` to each side. */
const rock = (duration: number, degrees: number) =>
  forever(
    duration,
    { from: turn(-degrees), to: turn(degrees) },
    { animationDirection: 'alternate' },
  );

/** Soft, like a full belly: as it rises it gets a little narrower. */
const breath = (duration: number, depth = 0.035) =>
  forever(
    duration,
    {
      from: { transform: [{ scaleX: 1 + depth / 2 }, { scaleY: 1 - depth / 2 }] },
      to: { transform: [{ scaleX: 1 - depth / 2 }, { scaleY: 1 + depth / 2 }] },
    },
    { animationDirection: 'alternate' },
  );

/** On the feet: how far it leans, how high it is, and how tall it stands. Heights are parts of its own. */
const pose = (degrees: number, up = 0, tall = 1) => ({
  transform: [{ rotate: `${degrees}deg` }, { translateY: `${-up}%` }, { scaleY: tall }],
});

const gaze = (x: number, tall = 1) => ({
  transform: [{ translateX: `${x}%` }, { scaleY: tall }],
});
const SHUT = 0.16;
/** Blinks, looks to one side, then the other, and blinks twice. */
const lookAround = forever(7300, {
  '0%': gaze(0),
  '14%': gaze(0),
  '16%': gaze(0, SHUT),
  '18%': gaze(0),
  '30%': gaze(0),
  '34%': gaze(-2.5),
  '46%': gaze(-2.5),
  '51%': gaze(2.5),
  '64%': gaze(2.5),
  '66%': gaze(1, SHUT),
  '68%': gaze(0),
  '86%': gaze(0),
  '88%': gaze(0, SHUT),
  '90%': gaze(0),
  '92%': gaze(0, SHUT),
  '94%': gaze(0),
  '100%': gaze(0),
});

const stillLoop: Loop = {};
/**
 * Every part keeps moving to the end of its loop: a rest is a small move, never a stop. The lengths of
 * one mood don't divide each other, so the parts never start over together.
 */
const loops: Record<ChefMood, Loop> = {
  happy: {
    // Sways from foot to foot, and gives a little double hop now and then.
    whole: forever(9100, {
      '0%': pose(-2),
      '12%': pose(2.5),
      '24%': pose(-2.5),
      '36%': pose(2.5),
      '48%': pose(-2),
      '56%': pose(0, 0, 0.93),
      '60%': pose(1, 7, 1.04),
      '64%': pose(0, 0, 0.94),
      '68%': pose(-1, 5, 1.03),
      '72%': pose(0, 0, 0.96),
      '86%': pose(2.5),
      '100%': pose(-2),
    }),
    squash: breath(1150),
    eyes: lookAround,
    hat: rock(1700, 1.6),
    left: rock(1300, 7),
    // Waves the spatula, and swings it along in between.
    right: forever(6200, {
      '0%': turn(0),
      '5%': turn(16),
      '10%': turn(-10),
      '15%': turn(16),
      '20%': turn(-10),
      '25%': turn(12),
      '40%': turn(-5),
      '55%': turn(6),
      '70%': turn(-6),
      '85%': turn(6),
      '100%': turn(0),
    }),
  },
  cheering: {
    // Two jumps and a happy wiggle, over and over.
    whole: forever(2900, {
      '0%': pose(0, 0, 0.92),
      '10%': pose(-3, 10, 1.05),
      '20%': pose(0, 0, 0.92),
      '30%': pose(3, 10, 1.05),
      '40%': pose(0, 0, 0.93),
      '52%': pose(-5),
      '64%': pose(5),
      '76%': pose(-5),
      '88%': pose(4),
      '100%': pose(0, 0, 0.92),
    }),
    squash: breath(700),
    hat: rock(450, 3),
    left: rock(420, 12),
    right: rock(380, 12),
  },
  worried: {
    // Shifts about, and shakes its head over it.
    whole: forever(5300, {
      '0%': pose(-1.5),
      '6%': pose(3),
      '12%': pose(-3),
      '18%': pose(3),
      '24%': pose(-3),
      '40%': pose(1.5),
      '60%': pose(-1.5),
      '80%': pose(1.5),
      '100%': pose(-1.5),
    }),
    squash: breath(800),
    eyes: lookAround,
    hat: rock(1100, 1.2),
    left: rock(600, 2.5),
    right: rock(670, 2.5),
  },
  sleepy: {
    // Nods off to one side, and catches itself.
    whole: forever(6700, {
      '0%': pose(0),
      '55%': pose(6),
      '62%': pose(-2),
      '72%': pose(1.5),
      '100%': pose(0),
    }),
    squash: breath(1900, 0.06),
    hat: rock(1900, 2),
    left: rock(1900, 3),
    right: rock(2100, 3),
    dream: forever(3600, {
      '0%': { opacity: 0, transform: [{ translateY: '4%' }] },
      '35%': { opacity: 1, transform: [{ translateY: '0%' }] },
      '75%': { opacity: 1, transform: [{ translateY: '-3%' }] },
      '100%': { opacity: 0, transform: [{ translateY: '-6%' }] },
    }),
  },
};

/** One part of the drawing, on the chef's own 200 by 240 grid, that can move by itself. */
function Layer(props: { motion?: Motion; origin?: string; children: ReactNode }) {
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        props.origin !== undefined && { transformOrigin: props.origin },
        props.motion,
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 200 240">
        <G stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none">
          {props.children}
        </G>
      </Svg>
    </Animated.View>
  );
}

/** Big, low and far apart, with two lights in each. That and the round cheeks are what make it cute. */
export function ChefEyes({ mood }: { mood: ChefMood }) {
  if (mood === 'cheering')
    return <Path d="M66 118q11-17 22 0M112 118q11-17 22 0" strokeWidth={6} />;
  if (mood === 'sleepy') return <Path d="M67 114q10 10 20 0M113 114q10 10 20 0" />;
  return (
    <G stroke="none">
      <Ellipse cx={77} cy={114} rx={11.5} ry={13.5} fill={INK} />
      <Ellipse cx={123} cy={114} rx={11.5} ry={13.5} fill={INK} />
      <G fill={chefColors.hat}>
        <Circle cx={81} cy={108} r={4.8} />
        <Circle cx={127} cy={108} r={4.8} />
        <Circle cx={73} cy={120} r={2.4} />
        <Circle cx={119} cy={120} r={2.4} />
      </G>
    </G>
  );
}

/** The face without its eyes. */
function Face({ mood }: { mood: ChefMood }) {
  return (
    <>
      {mood === 'worried' && <Path d="M66 97l13-5M134 97l-13-5" strokeWidth={4} />}
      <G stroke="none" fill={chefColors.cheek}>
        <Ellipse cx={61} cy={135} rx={10} ry={7} />
        <Ellipse cx={139} cy={135} rx={10} ry={7} />
      </G>
      <G strokeWidth={4}>
        {mood === 'happy' && (
          <>
            <Path d="M93 129h14q-1 13-7 13t-7-13z" fill={chefColors.mouth} />
            <Path d="M88 127q6 6 12 0q6 6 12 0" />
          </>
        )}
        {mood === 'cheering' && (
          <Path d="M86 126q14 4 28 0q-1 20-14 20t-14-20z" fill={chefColors.mouth} />
        )}
        {mood === 'worried' && <Path d="M92 137q8-9 16 0" />}
        {mood === 'sleepy' && <Ellipse cx={100} cy={134} rx={5} ry={5.5} fill={chefColors.mouth} />}
      </G>
    </>
  );
}

/** What the chef says, in a bubble that points at it. */
export function ChefSays(props: {
  mood?: ChefMood;
  outfit?: OutfitId;
  /** Width of the chef. */
  size?: number;
  children: ReactNode;
}) {
  const { mood, outfit, size = 132, children } = props;
  // Large text needs the full width, so the chef moves below it.
  const stacked = useWindowDimensions().fontScale > 1.3;
  return (
    <View style={stacked ? styles.stack : styles.row}>
      <Appear from="pop" index={2} style={[styles.bubble, !stacked && styles.beside]}>
        {children}
        <View style={[styles.tail, stacked && styles.hidden]}>
          <Svg width={18} height={22} viewBox="0 0 18 22">
            <Path d="M0 0L18 13L0 22z" fill={colors.raised} />
          </Svg>
        </View>
      </Appear>
      <Chef size={size} mood={mood} outfit={outfit} />
    </View>
  );
}

const styles = StyleSheet.create({
  chef: { flexShrink: 0 },
  untouched: { pointerEvents: 'none' },
  onFeet: { transformOrigin: '50% 95%' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stack: { alignItems: 'flex-start', gap: spacing.md },
  beside: { flex: 1, minWidth: 0 },
  hidden: { display: 'none' },
  bubble: {
    maxWidth: 460,
    padding: spacing.lg,
    gap: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  tail: { position: 'absolute', right: -16, bottom: 28 },
});
