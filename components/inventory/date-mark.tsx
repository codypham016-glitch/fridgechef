import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors } from '@/constants/theme';
import {
  describeDate,
  freshnessStatus,
  type FreshnessStatus,
} from '@/features/inventory/freshness';
import type { DateKey } from '@/utils/dates';

const pencil: Record<FreshnessStatus, string> = {
  past: colors.clay,
  approaching: colors.clay,
  use_soon: colors.honey,
  fresh: colors.sage,
};

/** A date underlined in pencil: clay when it is urgent, honey soon, sage when there is time. */
export function DateMark({ date, today }: { date: DateKey; today: DateKey }) {
  const status = freshnessStatus(date, today);
  return (
    <View style={[styles.mark, { borderBottomColor: pencil[status] }]}>
      <AppText variant="mono" color="ink">
        {describeDate(date, today)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({ mark: { alignSelf: 'flex-start', borderBottomWidth: 2 } });
