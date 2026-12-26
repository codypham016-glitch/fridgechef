import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors, fonts, foodColors, radius, spacing } from '@/constants/theme';
import {
  describeAgainst,
  formatCalories,
  type DayTotal,
  type Targets,
} from '@/features/diary/diary';

const macros = [
  { key: 'protein', label: 'Protein', color: colors.forest },
  { key: 'carbs', label: 'Carbs', color: colors.orange },
  { key: 'fat', label: 'Fat', color: colors.header },
] as const;

/** Protein, carbohydrates and fat in grams, each behind the color it has in the bar. */
export function Macros(props: {
  values: Record<'protein' | 'carbs' | 'fat', number | null>;
  atLeast?: boolean;
  /** Grams someone chose for a day. */
  targets?: Targets;
}) {
  return (
    <View style={styles.macros}>
      {macros.map(({ key, label, color }) => {
        const value = props.values[key];
        const target = props.targets?.[`daily_${key}`];
        return (
          <View key={key} style={styles.macro}>
            <View style={[styles.dot, { backgroundColor: color }]} />
            <AppText variant="strong">
              {value === null
                ? 'Not known'
                : `${props.atLeast ? 'at least ' : ''}${Math.round(value)}${target ? ` of ${target}` : ''} g`}
            </AppText>
            <AppText color="inkSoft">{label}</AppText>
          </View>
        );
      })}
    </View>
  );
}

/** The day's calories as one big number, and where they came from. */
export function DayTotalFigure(props: {
  total: DayTotal;
  daily: number | null;
  targets?: Targets;
}) {
  const { total, daily } = props;
  const parts = { protein: total.protein * 4, carbs: total.carbs * 4, fat: total.fat * 9 };
  const sum = parts.protein + parts.carbs + parts.fat;
  // With a number of one's own the bar fills up to it. Without one it only shows the mix.
  const filled = daily ? Math.min(total.calories / daily, 1) : 1;
  return (
    <View style={styles.figure}>
      <View style={styles.line}>
        <AppText style={styles.number}>{formatCalories(total.calories)}</AppText>
        <AppText variant="strong">{total.atLeast ? 'calories or more' : 'calories'}</AppText>
      </View>
      {daily !== null && <AppText>{describeAgainst(total, daily)}</AppText>}
      <View aria-hidden style={styles.bar}>
        {sum > 0 &&
          macros.map(({ key, color }) => (
            <View
              key={key}
              style={{ width: `${(parts[key] / sum) * filled * 100}%`, backgroundColor: color }}
            />
          ))}
      </View>
      <Macros values={total} targets={props.targets} />
    </View>
  );
}

/** The sky blue ground that everything about a day of eating lies on. */
export const DayBlock = ({ children }: { children: ReactNode }) => (
  <View style={styles.block}>{children}</View>
);

const styles = StyleSheet.create({
  block: {
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: foodColors.blue.tile,
  },
  figure: { gap: spacing.sm },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.sm },
  number: { fontFamily: fonts.display, fontSize: 52, lineHeight: 56, letterSpacing: -1 },
  bar: {
    height: 16,
    marginVertical: spacing.xs,
    flexDirection: 'row',
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.raised,
  },
  macros: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl, rowGap: spacing.xs },
  macro: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 12, height: 12, borderRadius: radius.pill },
});
