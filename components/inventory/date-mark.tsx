import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors, radius, spacing } from '@/constants/theme';
import {
  describeDate,
  describeDateBriefly,
  freshnessStatus,
  type FreshnessStatus,
} from '@/features/inventory/freshness';
import type { DateKey } from '@/utils/dates';

const looks: Record<FreshnessStatus, { background: string; text: 'ink' | 'white' | 'night' }> = {
  past: { background: colors.clay, text: 'white' },
  approaching: { background: colors.orange, text: 'night' },
  use_soon: { background: colors.orangeTint, text: 'ink' },
  fresh: { background: colors.forestTint, text: 'ink' },
};

/** A recorded date as a badge: stronger orange as it gets closer, clay once it has passed. */
export function DateMark(props: {
  date: DateKey;
  today: DateKey;
  /** Shorter, and white when there is time: for the corner of a picture. */
  brief?: boolean;
}) {
  const { date, today, brief } = props;
  const status = freshnessStatus(date, today);
  const { background, text } = looks[status];
  return (
    <View
      style={[
        styles.mark,
        { backgroundColor: brief && status === 'fresh' ? colors.raised : background },
      ]}
    >
      <AppText
        variant="label"
        color={text}
        maxFontSizeMultiplier={brief ? 1.4 : undefined}
        numberOfLines={brief ? 1 : undefined}
      >
        {brief ? describeDateBriefly(date, today) : describeDate(date, today)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
});
