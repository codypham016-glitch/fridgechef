import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationKeyframes } from 'react-native-reanimated';

import { FoodDrawing } from '@/components/inventory/food-drawing';

const foods = ['tomato', 'carrot', 'lemon', 'egg', 'strawberry', 'cheddar', 'spinach'] as const;

/** Where each piece flies to and how far it turns. Fixed, so every finish looks the same. */
const pieces = Array.from({ length: 14 }, (_, index) => {
  const side = index % 2 === 0 ? -1 : 1;
  // The chef stands at the right, so there is more room to the left.
  const reach = (40 + ((index * 53) % 130)) * (side < 0 ? 1.7 : 0.6);
  const peak = -(90 + ((index * 37) % 110));
  const flight: CSSAnimationKeyframes = {
    '0%': {
      opacity: 0,
      transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }, { scale: 0.3 }],
    },
    '8%': {
      opacity: 1,
      transform: [
        { translateX: side * reach * 0.3 },
        { translateY: peak * 0.6 },
        { rotate: `${side * 40}deg` },
        { scale: 1 },
      ],
    },
    '30%': {
      opacity: 1,
      transform: [
        { translateX: side * reach * 0.7 },
        { translateY: peak },
        { rotate: `${side * 120}deg` },
        { scale: 1 },
      ],
    },
    '100%': {
      opacity: 0,
      transform: [
        { translateX: side * reach * 1.3 },
        { translateY: 420 },
        { rotate: `${side * 360}deg` },
        { scale: 1 },
      ],
    },
  };
  return { food: foods[index % foods.length]!, size: 26 + ((index * 7) % 14), flight };
});

/** Food flies up once when a meal is finished. Decorative, never in the way of a tap. */
export function FoodConfetti() {
  if (useReducedMotion()) return null;
  return (
    <View aria-hidden pointerEvents="none" style={styles.origin}>
      {pieces.map(({ food, size, flight }, index) => (
        <Animated.View
          key={index}
          style={[
            styles.piece,
            {
              animationName: flight,
              animationDuration: 2100,
              animationDelay: 150 + index * 25,
              animationTimingFunction: 'ease-in',
              animationFillMode: 'both',
            },
          ]}
        >
          <FoodDrawing drawing={food} size={size} />
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  origin: { position: 'absolute', top: 120, right: 80 },
  piece: { position: 'absolute' },
});
