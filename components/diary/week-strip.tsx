import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import { formatCalories, totalOf, weekUpTo } from '@/features/diary/diary';
import type { LogEntry } from '@/services/food-log';
import { formatDate, type DateKey } from '@/utils/dates';

const BAR = 72;

/** Seven days side by side. Each is a bar of what was eaten, and opens that day. */
export function WeekStrip(props: {
  last: DateKey;
  chosen: DateKey;
  entries: readonly LogEntry[];
  onChoose: (day: DateKey) => void;
}) {
  const days = weekUpTo(props.last).map((date) => ({
    date,
    total: totalOf(props.entries.filter((entry) => entry.eaten_on === date)),
  }));
  const most = Math.max(...days.map(({ total }) => total.calories), 1);
  return (
    <View role="radiogroup" aria-label="Day" style={styles.strip}>
      {days.map(({ date, total }) => {
        const chosen = date === props.chosen;
        return (
          <Touchable
            key={date}
            role="radio"
            aria-checked={chosen}
            accessibilityLabel={`${formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' })}, ${
              total.entries > 0
                ? `${formatCalories(total.calories)} calories`
                : 'nothing written down'
            }`}
            onPress={() => props.onChoose(date)}
            baseStyle={[styles.day, chosen && styles.chosen]}
            hoverStyle={styles.hover}
          >
            <View style={styles.well}>
              <View
                style={[
                  styles.bar,
                  { height: Math.max((total.calories / most) * BAR, total.entries > 0 ? 6 : 0) },
                  chosen && styles.barChosen,
                ]}
              />
            </View>
            <AppText variant="label" color="ink">
              {formatDate(date, { weekday: 'short' })}
            </AppText>
            <AppText variant="fine">{formatDate(date, { day: 'numeric' })}</AppText>
          </Touchable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', gap: 2 },
  day: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderRadius: radius.control,
  },
  chosen: { backgroundColor: colors.raised },
  hover: { backgroundColor: colors.neutral },
  well: { height: BAR, justifyContent: 'flex-end', marginBottom: spacing.xs },
  bar: { width: 22, borderRadius: 7, backgroundColor: colors.header },
  barChosen: { backgroundColor: colors.forest },
});
