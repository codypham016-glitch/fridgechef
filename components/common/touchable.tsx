import { Link, type Href } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import Animated, { useReducedMotion } from 'react-native-reanimated';

import { isWeb } from '@/constants/theme';

import { useSpringTo } from './motion';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TouchableProps = Omit<PressableProps, 'style' | 'ref'> & {
  /** Makes this a real link: an anchor on web, in-app navigation everywhere. */
  href?: Href;
  replace?: boolean;
  baseStyle?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
  /** Gives under the finger and springs back. For what stands by itself, not for rows of a list. */
  squish?: boolean;
};

/** The one pressable primitive. Handles hover, press and link behaviour for every control. */
export function Touchable({ href, replace, ...props }: TouchableProps) {
  if (href === undefined) return <Surface {...props} />;
  return (
    <Link href={href} replace={replace} asChild>
      <Surface {...props} accessibilityRole="link" />
    </Link>
  );
}

function Surface({
  baseStyle,
  hoverStyle,
  pressedStyle,
  squish = false,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  // Link passes its own style; appearance always comes from baseStyle.
  style: _style,
  ...props
}: Omit<TouchableProps, 'href' | 'replace'> & { style?: unknown }) {
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const still = useReducedMotion();
  const spring = useSpringTo('transform', 'opacity', 'backgroundColor');
  // React Native Web presses checkboxes and radio buttons with Enter only. Browsers use Space.
  const pressWithSpace: Pick<PressableProps, 'onKeyDown'> = {
    onKeyDown: (event) => {
      // On web this is a browser event, which carries more than the native type says.
      const { key, repeat } = event as unknown as KeyboardEvent;
      if (key !== ' ') return;
      event.preventDefault();
      if (!repeat) props.onPress?.(event as unknown as GestureResponderEvent);
    },
  };
  const isChoice = props.role === 'checkbox' || props.role === 'radio';
  const lively = squish && !still;
  // The animated one takes the same style and also reads transitions from it.
  const Base = (lively ? AnimatedPressable : Pressable) as typeof Pressable;
  const pressed = held && !props.disabled;
  // Down at once, so the press is felt, and back with a spring.
  const give = {
    ...spring,
    ...(pressed && { transitionDuration: 110, transitionTimingFunction: 'ease-out' }),
    transform: [{ scale: pressed ? 0.95 : 1 }],
  };
  return (
    <Base
      {...props}
      {...(isWeb && isChoice && !props.disabled && pressWithSpace)}
      onHoverIn={(event) => {
        setHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setHovered(false);
        onHoverOut?.(event);
      }}
      onPressIn={(event) => {
        setHeld(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setHeld(false);
        onPressOut?.(event);
      }}
      style={StyleSheet.flatten([
        baseStyle,
        hovered && !props.disabled && hoverStyle,
        held && !props.disabled && pressedStyle,
        lively && (give as ViewStyle),
      ])}
    />
  );
}
