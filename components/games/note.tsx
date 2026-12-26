import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { chefColors, colors, radius, spacing } from '@/constants/theme';

export type NoteTone = 'plain' | 'great' | 'bad';

/** A few words about what just happened, rising from where it happened. */
export function Note(props: { text: string; tone?: NoteTone; x: number; y: number }) {
  const { tone = 'plain' } = props;
  const [risen] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const run = Animated.timing(risen, {
      toValue: 1,
      duration: tone === 'great' ? 950 : 750,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    run.start();
    return () => run.stop();
  }, [risen, tone]);
  return (
    <Animated.View
      style={[
        styles.note,
        {
          left: props.x - WIDTH / 2,
          top: props.y,
          opacity: risen.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }),
          transform: [
            { translateY: risen.interpolate({ inputRange: [0, 1], outputRange: [0, -46] }) },
            {
              scale: risen.interpolate({
                inputRange: [0, 0.2, 1],
                outputRange: [0.6, tone === 'great' ? 1.3 : 1.1, 1],
              }),
            },
          ],
        },
      ]}
    >
      <View style={[styles.text, tone === 'great' && styles.great, tone === 'bad' && styles.bad]}>
        <AppText
          variant="button"
          numberOfLines={1}
          style={tone === 'bad' ? styles.onBad : styles.onGood}
        >
          {props.text}
        </AppText>
      </View>
    </Animated.View>
  );
}

const WIDTH = 190;

const styles = StyleSheet.create({
  note: { position: 'absolute', width: WIDTH, alignItems: 'center', pointerEvents: 'none' },
  text: {
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: chefColors.hat,
  },
  great: { backgroundColor: colors.orange, borderWidth: 2, borderColor: chefColors.ink },
  bad: { backgroundColor: colors.clay },
  onGood: { color: chefColors.ink },
  onBad: { color: colors.white },
});
