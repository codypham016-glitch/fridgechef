import Minus from 'lucide-react-native/icons/minus';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { Section } from '@/components/common/list';
import { colors, foodColors, radius, spacing } from '@/constants/theme';
import { formatWater, glassOf, type Measures } from '@/features/diary/body';
import { useAddWater, useBodyDays } from '@/features/diary/queries';
import { requestErrorMessage } from '@/utils/errors';
import type { DateKey } from '@/utils/dates';

/** Water in glasses. One tap adds one. */
export function Water(props: {
  day: DateKey;
  last: DateKey;
  measures: Measures;
  goal: number | null;
}) {
  const { day, last, measures, goal } = props;
  const days = useBodyDays(last);
  const add = useAddWater(last);
  const [failed, setFailed] = useState(false);
  if (!days.data) return null;
  const ml = days.data.find((one) => one.day === day)?.water_ml ?? 0;
  const glass = glassOf(measures);

  function change(amount: number) {
    setFailed(false);
    add.mutate({ day, ml: amount }, { onError: () => setFailed(true) });
  }

  return (
    <Section title="Water">
      <View style={styles.line}>
        <AppText variant="heading" aria-live="polite" style={styles.amount}>
          {formatWater(ml, measures)}
          {goal ? ` of ${formatWater(goal, measures)}` : ''}
        </AppText>
        {ml > 0 && (
          <IconButton
            icon={Minus}
            label="Take a glass back"
            onPress={() => change(-Math.min(glass, ml))}
          />
        )}
        <Button
          variant="secondary"
          label={`Add ${formatWater(glass, measures)}`}
          subject="water"
          onPress={() => change(glass)}
        />
      </View>
      {goal !== null && (
        <View aria-hidden style={styles.bar}>
          <View style={[styles.fill, { width: `${Math.min(ml / goal, 1) * 100}%` }]} />
        </View>
      )}
      {failed && <ErrorNote>{requestErrorMessage('save your water')()}</ErrorNote>}
    </Section>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  amount: { flexGrow: 1 },
  bar: {
    height: 12,
    marginTop: spacing.md,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.neutral,
  },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: foodColors.blue.line },
});
