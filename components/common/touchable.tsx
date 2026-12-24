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

import { isWeb } from '@/constants/theme';

type TouchableProps = Omit<PressableProps, 'style' | 'ref'> & {
  /** Makes this a real link: an anchor on web, in-app navigation everywhere. */
  href?: Href;
  replace?: boolean;
  baseStyle?: StyleProp<ViewStyle>;
  hoverStyle?: StyleProp<ViewStyle>;
  pressedStyle?: StyleProp<ViewStyle>;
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
  onHoverIn,
  onHoverOut,
  // Link passes its own style; appearance always comes from baseStyle.
  style: _style,
  ...props
}: Omit<TouchableProps, 'href' | 'replace'> & { style?: unknown }) {
  const [hovered, setHovered] = useState(false);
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
  return (
    <Pressable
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
      style={({ pressed }) =>
        StyleSheet.flatten([
          baseStyle,
          hovered && !props.disabled && hoverStyle,
          pressed && !props.disabled && pressedStyle,
        ])
      }
    />
  );
}
