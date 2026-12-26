import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { AppText } from '@/components/common/app-text';
import { colors, spacing } from '@/constants/theme';
import { weightIn, weightUnit, type Measures, type Weighed } from '@/features/diary/body';
import { daysBetween, formatDate } from '@/utils/dates';

const HEIGHT = 96;
const DOT = 5;
const RING = 2;
const EDGE = DOT + RING;

/**
 * Weight over time as one line. The days are to scale, so a week without a number shows as a gap in the
 * points. Decorative: the numbers themselves are in the list under it.
 */
export function WeightLine({
  weighed,
  measures,
}: {
  weighed: readonly Weighed[];
  measures: Measures;
}) {
  const [width, setWidth] = useState(0);
  const [first, last] = [weighed[0], weighed.at(-1)];
  if (!first || !last || first === last) return null;
  const kilos = weighed.map(({ kg }) => kg);
  const low = Math.min(...kilos);
  // At least two kilos high, so a normal day-to-day change doesn't look like a cliff.
  const span = Math.max(Math.max(...kilos) - low, 2);
  const middle = (Math.max(...kilos) + low) / 2;
  const days = Math.max(daysBetween(first.day, last.day), 1);
  const points = weighed.map(({ day, kg }) => ({
    x: EDGE + (daysBetween(first.day, day) / days) * (width - 2 * EDGE),
    y: HEIGHT / 2 - ((kg - middle) / span) * (HEIGHT - 2 * EDGE),
  }));
  const end = points.at(-1)!;
  const date = (day: Weighed['day']) => formatDate(day, { month: 'short', day: 'numeric' });
  const value = (kg: number) => `${weightIn(kg, measures)} ${weightUnit(measures)}`;
  return (
    <View aria-hidden style={styles.chart}>
      <View style={styles.plot} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 && (
          <Svg width={width} height={HEIGHT}>
            <Path
              d={points.map(({ x, y }, index) => `${index ? 'L' : 'M'}${x} ${y}`).join('')}
              fill="none"
              stroke={colors.forest}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <Circle
              cx={end.x}
              cy={end.y}
              r={DOT}
              fill={colors.forest}
              stroke={colors.paper}
              strokeWidth={RING}
            />
          </Svg>
        )}
      </View>
      <View style={styles.ends}>
        <AppText variant="fine">{`${date(first.day)}, ${value(first.kg)}`}</AppText>
        <AppText variant="fine" style={styles.right}>
          {`${date(last.day)}, ${value(last.kg)}`}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { gap: spacing.xs },
  plot: { height: HEIGHT },
  ends: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  right: { textAlign: 'right' },
});
