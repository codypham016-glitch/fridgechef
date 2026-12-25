import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  cubicBezier,
  LinearTransition,
  useReducedMotion,
  ZoomOut,
  type CSSAnimationKeyframes,
  type CSSTransitionProperties,
} from 'react-native-reanimated';

/** Overshoots a little and settles, like something with weight. For things that arrive or change. */
const springy = cubicBezier(0.34, 1.56, 0.64, 1);
const settle = cubicBezier(0.22, 1, 0.36, 1);

/**
 * For an `Animated` view whose style changes between renders: it moves to the new one instead of
 * jumping. Never runs when something first shows. Changes at once with reduced motion.
 */
export function useSpringTo(
  ...properties: ('transform' | 'opacity' | 'backgroundColor')[]
): CSSTransitionProperties {
  const still = useReducedMotion();
  if (still) return {};
  return {
    transitionProperty: properties,
    transitionDuration: 260,
    transitionTimingFunction: springy,
  };
}

/** Between two things that arrive one after the other. */
const STAGGER_MS = 40;
/** Later ones come together, so nobody waits for a long list. */
const LAST_STAGGERED = 7;

const arrivals = {
  up: { from: { opacity: 0, transform: [{ translateY: 26 }] } },
  side: { from: { opacity: 0, transform: [{ translateX: 36 }] } },
  pop: { from: { opacity: 0, transform: [{ scale: 0.85 }] } },
} satisfies Record<string, CSSAnimationKeyframes>;

/**
 * Comes in once, when it is first shown. Give things in a row their `index`, so they follow each
 * other. The content can be pressed and read from the start. Still with reduced motion.
 */
export function Appear(props: {
  from?: keyof typeof arrivals;
  index?: number;
  style?: StyleProp<ViewStyle>;
  /** Shrinks away when it is removed, and the others close the gap. */
  leaves?: boolean;
  role?: 'presentation';
  children: ReactNode;
}) {
  const { from = 'up', index = 0 } = props;
  const still = useReducedMotion();
  return (
    <Animated.View
      role={props.role}
      exiting={props.leaves ? ZoomOut.duration(240) : undefined}
      layout={props.leaves ? LinearTransition.duration(280) : undefined}
      style={[
        props.style,
        !still && {
          animationName: arrivals[from],
          animationDuration: from === 'side' ? 280 : 340,
          animationDelay: Math.min(index, LAST_STAGGERED) * STAGGER_MS,
          animationTimingFunction: from === 'pop' ? springy : settle,
          animationFillMode: 'backwards',
        },
      ]}
    >
      {props.children}
    </Animated.View>
  );
}

const hop: CSSAnimationKeyframes = {
  '0%': { transform: [{ translateY: 0 }, { scaleY: 1 }] },
  '3%': { transform: [{ translateY: 0 }, { scaleY: 0.9 }] },
  '7%': { transform: [{ translateY: -16 }, { scaleY: 1.05 }] },
  '11%': { transform: [{ translateY: 0 }, { scaleY: 0.93 }] },
  '14%': { transform: [{ translateY: 0 }, { scaleY: 1 }] },
  '100%': { transform: [{ translateY: 0 }, { scaleY: 1 }] },
};

const shiver: CSSAnimationKeyframes = {
  '0%': { transform: [{ rotate: '0deg' }] },
  '3%': { transform: [{ rotate: '-6deg' }] },
  '6%': { transform: [{ rotate: '6deg' }] },
  '9%': { transform: [{ rotate: '-4deg' }] },
  '12%': { transform: [{ rotate: '3deg' }] },
  '15%': { transform: [{ rotate: '0deg' }] },
  '100%': { transform: [{ rotate: '0deg' }] },
};

/**
 * Moves for a moment every few seconds and rests in between. `shiver` asks for attention: food to use
 * very soon. `hop` is for show, and goes along a row by `index`.
 */
export function Fidget(props: { move: 'hop' | 'shiver'; index?: number; children: ReactNode }) {
  const { move, index = 0 } = props;
  const still = useReducedMotion();
  return (
    <Animated.View
      style={[
        styles.standing,
        !still && {
          animationName: move === 'hop' ? hop : shiver,
          animationDuration: 5200,
          animationDelay: 900 + index * 170,
          animationIterationCount: 'infinite',
          animationTimingFunction: 'ease-in-out',
        },
      ]}
    >
      {props.children}
    </Animated.View>
  );
}

const breathe: CSSAnimationKeyframes = { from: { opacity: 1 }, to: { opacity: 0.45 } };

/** Something is on its way. */
export function Pulse({ children }: { children: ReactNode }) {
  const still = useReducedMotion();
  return (
    <Animated.View
      style={
        !still && {
          animationName: breathe,
          animationDuration: 800,
          animationIterationCount: 'infinite',
          animationDirection: 'alternate',
          animationTimingFunction: 'ease-in-out',
        }
      }
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ standing: { transformOrigin: 'bottom' } });
