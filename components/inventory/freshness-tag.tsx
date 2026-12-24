import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors, radius, spacing } from '@/constants/theme';
import {
  describeDate,
  freshnessStatus,
  type FreshnessStatus,
} from '@/features/inventory/freshness';
import type { DateKey } from '@/utils/dates';

const tones = {
  past: { color: 'danger', background: colors.dangerSoft },
  approaching: { color: 'amberInk', background: colors.amberSoft },
  use_soon: { color: 'amberInk', background: colors.amberSoft },
  fresh: { color: 'inkMuted', background: 'transparent' },
} as const satisfies Record<FreshnessStatus, unknown>;

export function FreshnessTag(props: { expirationDate: DateKey; today: DateKey }) {
  const tone = tones[freshnessStatus(props.expirationDate, props.today)];
  return (
    <View style={[styles.tag, { backgroundColor: tone.background }]}>
      <AppText variant="captionStrong" color={tone.color}>
        {describeDate(props.expirationDate, props.today)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: { borderRadius: radius.small, paddingHorizontal: spacing.sm, paddingVertical: 2 },
});
