import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { brand } from '@/constants/brand';
import { colors, fonts } from '@/constants/theme';

const mark = require('@/assets/brand/mark.svg') as number;
const MARK_RATIO = 164 / 212;

/** Up or down as a part of the letter's size, and turned: the letters hop along behind the chef. */
const HOPS = [
  [0, -4],
  [-0.035, 3],
  [0.02, -2],
  [-0.03, 2],
  [0.015, -3],
  [-0.03, 3],
  [0.02, -2],
  [-0.045, -5],
  [0.01, 6],
] as const;

/** The chef and the name beside it. The name is live text, so a new one needs no new drawing. */
export function Logo({
  height,
  onForest,
}: {
  height: number;
  /** White letters. */ onForest?: boolean;
}) {
  const size = height * 0.62;
  return (
    <View accessible role="img" aria-label={brand.name} style={styles.row}>
      <LogoMark height={height} />
      <View aria-hidden style={[styles.letters, { marginLeft: height * 0.02 }]}>
        {[...brand.name].map((letter, index) => {
          const [up, turn] = HOPS[index % HOPS.length]!;
          return (
            <Text
              key={index}
              allowFontScaling={false}
              style={[
                styles.letter,
                onForest && styles.onForest,
                {
                  fontSize: size,
                  lineHeight: size * 1.2,
                  letterSpacing: -size * 0.02,
                  transform: [{ translateY: up * size }, { rotate: `${turn}deg` }],
                },
              ]}
            >
              {letter}
            </Text>
          );
        })}
      </View>
    </View>
  );
}

/** The chef alone, where the name would be too small to read. Decorative. */
export function LogoMark({ height }: { height: number }) {
  return (
    <Image
      source={mark}
      aria-hidden
      contentFit="contain"
      style={{ width: height * MARK_RATIO, height }}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  letters: { flexDirection: 'row' },
  letter: { fontFamily: fonts.display, color: colors.ink },
  onForest: { color: colors.white },
});
