import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ErrorState, Skeleton } from '@/components/common/feedback';
import { colors, spacing } from '@/constants/theme';
import { useKitchenOverview } from '@/features/dashboard/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

/** The kitchen in four numbers, counted by the database. */
export function OverviewStrip({ today }: { today: DateKey }) {
  const mobile = useBreakpoint() === 'mobile';
  const overview = useKitchenOverview(today);

  if (overview.isPending) return <Skeleton height={mobile ? 132 : 72} />;
  if (overview.isError) {
    return (
      <ErrorState
        message={requestErrorMessage('load your kitchen overview')()}
        onRetry={() => overview.refetch()}
        retrying={overview.isFetching}
      />
    );
  }

  const figures = [
    { label: 'Ingredients tracked', value: overview.data.tracked_ingredients },
    { label: 'Need attention', value: overview.data.needs_attention },
    { label: 'Recipes ready to cook', value: overview.data.ready_recipes },
    { label: 'Meals this week', value: overview.data.upcoming_meals },
  ];
  return (
    <View role="region" aria-label="Kitchen overview" style={styles.strip}>
      {figures.map((figure, index) => (
        <View
          key={figure.label}
          accessible
          accessibilityLabel={`${figure.label}: ${figure.value}`}
          style={[
            styles.figure,
            mobile && styles.figureMobile,
            index % (mobile ? 2 : 4) !== 0 && styles.divided,
          ]}
        >
          <AppText variant="displayCompact" color="forest">
            {figure.value}
          </AppText>
          <AppText variant="caption" color="inkMuted">
            {figure.label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', flexWrap: 'wrap', rowGap: spacing.lg },
  figure: { flexBasis: '25%', flexShrink: 1, paddingRight: spacing.md },
  figureMobile: { flexBasis: '50%' },
  divided: { borderLeftWidth: 1, borderLeftColor: colors.border, paddingLeft: spacing.lg },
});
