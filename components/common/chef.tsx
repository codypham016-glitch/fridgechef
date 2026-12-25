import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react';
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
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import type { OutfitId } from '@/constants/game-art';
import { chefColors, colors, isDark, radius, spacing } from '@/constants/theme';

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
 * `size` is the width; it stands a fifth taller. It breathes, blinks and gestures by itself, hops
 * when its mood changes, and hops when poked. With reduced motion it stands still.
 */
export function Chef(props: {
  size: number;
  mood?: ChefMood;
  outfit?: OutfitId;
  /** Stands in a drawing that stays light in the dark, such as the kitchen of the games. */
  onLight?: boolean;
  /** One of many in a list: it doesn't move, and presses go to what it stands in. */
  still?: boolean;
}) {
  const { size, mood = 'happy', outfit = 'chef' } = props;
  const limb = props.onLight ? INK : LIMB;
  const reduced = useReducedMotion();
  const still = props.still || reduced;
  const height = useSharedValue(0);
  const jumping = useAnimatedStyle(() => ({ transform: [{ translateY: height.get() }] }));
  const shownMood = useRef(mood);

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

  const loop = still ? stillLoop : loops[mood];
  return (
    <Pressable
      aria-hidden
      accessible={false}
      focusable={false}
      tabIndex={-1}
      onPress={jump}
      style={[styles.chef, props.still && styles.untouched, { width: size, height: size * RATIO }]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, jumping]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.feet, loop.whole]}>
          <Layer>
            <Path d="M76 212v18M124 212v18" strokeWidth={12} stroke={limb} />
          </Layer>
          <Layer motion={loop.left} origin="25% 58%">
            <Path d={arms[mood].left} strokeWidth={10} stroke={limb} />
          </Layer>
          <Layer motion={loop.right} origin="75% 57%">
            <Path d={arms[mood].right} strokeWidth={10} stroke={limb} />
            {(mood === 'happy' || mood === 'cheering') && (
              <>
                <Path d="M178 98l4-44" strokeWidth={7} stroke={limb} />
                <Path d="M170 20h26l-3 36h-20z" fill={chefColors.scarf} />
              </>
            )}
          </Layer>
          <Layer motion={loop.body} origin="50% 89%">
            <ChefBody mood={mood} outfit={outfit} />
          </Layer>
          <Layer motion={loop.eyes} origin="50% 46.7%">
            <ChefEyes mood={mood} />
          </Layer>
          {mood === 'sleepy' && (
            <Layer motion={loop.dream}>
              <Path d="M160 58h14l-14 16h14M178 28h11l-11 13h11" strokeWidth={4} />
            </Layer>
          )}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

/** Everything but the arms, legs and eyes, on a 200 by 240 grid. */
export function ChefBody({ mood, outfit }: { mood: ChefMood; outfit: OutfitId }) {
  return (
    <>
      <Rect x={48} y={72} width={104} height={142} rx={24} fill={chefColors.door} />
      <Path d="M48 160h104v30a24 24 0 0 1-24 24H72a24 24 0 0 1-24-24z" fill={chefColors.drawer} />
      <Path d="M136 174v18" stroke={chefColors.cream} strokeWidth={7} />
      <Hat outfit={outfit} />
      <Mouth mood={mood} />
      <Scarf outfit={outfit} />
    </>
  );
}

const INK = chefColors.ink;
/** Arms and legs stand on the page itself, where ink disappears in the dark. */
const LIMB = isDark ? chefColors.door : INK;

const arms: Record<ChefMood, { left: string; right: string }> = {
  happy: { left: 'M50 140c-20 4-30 18-32 34', right: 'M150 136c18-4 28-20 28-38' },
  cheering: { left: 'M50 136c-18-4-28-20-28-40', right: 'M150 136c18-4 28-20 28-38' },
  // Both hands to the cheeks.
  worried: { left: 'M50 160c-24 2-32-14-22-34', right: 'M150 160c24 2 32-14 22-34' },
  sleepy: { left: 'M50 138c-14 8-18 24-14 40', right: 'M150 138c14 8 18 24 14 40' },
};

type Motion = CSSAnimationProperties<ViewStyle>;
type Loop = Partial<Record<'whole' | 'left' | 'right' | 'body' | 'eyes' | 'dream', Motion>>;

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

/** Kept small: a chest that rises, not a bouncing ball. */
const breath = (duration: number) =>
  forever(
    duration,
    { from: { transform: [{ scaleY: 1 }] }, to: { transform: [{ scaleY: 1.022 }] } },
    { animationDirection: 'alternate' },
  );

const open = { transform: [{ scaleY: 1 }] };
const shut = { transform: [{ scaleY: 0.08 }] };
/** One blink, then two quick ones. */
const blink = forever(6400, {
  '0%': open,
  '36%': open,
  '38%': shut,
  '40%': open,
  '88%': open,
  '90%': shut,
  '92%': open,
  '94%': shut,
  '96%': open,
  '100%': open,
});

const stillLoop: Loop = {};
const loops: Record<ChefMood, Loop> = {
  happy: {
    body: breath(1500),
    eyes: blink,
    // Waves the spatula hello, then again now and then.
    right: forever(7000, {
      '0%': turn(0),
      '4%': turn(16),
      '8%': turn(-8),
      '12%': turn(16),
      '16%': turn(-8),
      '21%': turn(0),
      '100%': turn(0),
    }),
    left: forever(1500, { from: turn(0), to: turn(5) }, { animationDirection: 'alternate' }),
  },
  cheering: {
    // Three jumps, then the arms carry on.
    whole: forever(
      560,
      {
        '0%': { transform: [{ translateY: 0 }, { scaleY: 0.95 }] },
        '45%': { transform: [{ translateY: -14 }, { scaleY: 1.03 }] },
        '100%': { transform: [{ translateY: 0 }, { scaleY: 0.95 }] },
      },
      { animationIterationCount: 3 },
    ),
    body: breath(900),
    left: forever(420, { from: turn(-8), to: turn(12) }, { animationDirection: 'alternate' }),
    right: forever(420, { from: turn(-10), to: turn(12) }, { animationDirection: 'alternate' }),
  },
  worried: {
    body: breath(900),
    eyes: blink,
    // Shakes its head over it.
    whole: forever(5200, {
      '0%': turn(0),
      '4%': turn(-3),
      '8%': turn(3),
      '12%': turn(-3),
      '16%': turn(2),
      '20%': turn(0),
      '100%': turn(0),
    }),
  },
  sleepy: {
    body: breath(2200),
    dream: forever(3600, {
      '0%': { opacity: 0, transform: [{ translateY: 8 }] },
      '35%': { opacity: 1, transform: [{ translateY: 0 }] },
      '75%': { opacity: 1, transform: [{ translateY: -5 }] },
      '100%': { opacity: 0, transform: [{ translateY: -10 }] },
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

export function ChefEyes({ mood }: { mood: ChefMood }) {
  if (mood === 'cheering') return <Path d="M71 114q9-12 18 0M111 114q9-12 18 0" />;
  if (mood === 'sleepy') return <Path d="M71 110q9 9 18 0M111 110q9 9 18 0" />;
  return (
    <G stroke="none">
      <Circle cx={80} cy={112} r={8} fill={INK} />
      <Circle cx={120} cy={112} r={8} fill={INK} />
      <Circle cx={83} cy={109} r={2.8} fill={chefColors.hat} />
      <Circle cx={123} cy={109} r={2.8} fill={chefColors.hat} />
    </G>
  );
}

function Mouth({ mood }: { mood: ChefMood }) {
  return (
    <>
      {mood === 'worried' && <Path d="M70 98l14-6M130 98l-14-6" strokeWidth={4} />}
      <G stroke="none" fill={chefColors.cheek}>
        <Ellipse cx={66} cy={127} rx={8} ry={5} />
        <Ellipse cx={134} cy={127} rx={8} ry={5} />
      </G>
      {mood === 'happy' && <Path d="M84 126q16 22 32 0z" fill={chefColors.mouth} />}
      {mood === 'cheering' && <Path d="M80 123q20 32 40 0z" fill={chefColors.mouth} />}
      {mood === 'worried' && <Path d="M88 136q12-10 24 0" />}
      {mood === 'sleepy' && <Ellipse cx={100} cy={133} rx={6} ry={5} fill={chefColors.mouth} />}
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
  feet: { transformOrigin: '50% 96%' },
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
