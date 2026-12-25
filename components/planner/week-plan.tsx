import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { LoadingRows } from '@/components/common/list';
import { WeekInsights } from '@/components/nutrition/week-insights';
import { BuyMissing } from '@/components/recipes/buy-missing';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { usePlan } from '@/features/planner/queries';
import {
  describeShared,
  matchWeek,
  rangeLabel,
  WEEK_DAYS,
  type WeekMatch,
} from '@/features/planner/week';
import { useStock } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { StockItem } from '@/services/shopping';
import { addDays, type DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

import { WeekDays } from './week-days';
import { WeekGrid } from './week-grid';

/** Seven days of meals, and what they need from the store. */
export function WeekPlan(props: {
  start: DateKey;
  today: DateKey;
  onStartChange: (start: DateKey) => void;
}) {
  const { start, today, onStartChange } = props;
  const plan = usePlan(start);
  const stock = useStock();
  const { always_home } = useAccount().preferences;
  const desktop = useBreakpoint() === 'desktop';
  const failed = [plan, stock].filter((query) => query.isError && !query.data);
  const week = plan.data && stock.data && matchWeek(plan.data, stock.data, today, always_home);

  return (
    <View style={styles.page}>
      <View style={styles.range}>
        <IconButton
          icon={ChevronLeft}
          label="Earlier week"
          onPress={() => onStartChange(addDays(start, -WEEK_DAYS))}
        />
        <AppText variant="heading" headingLevel={2} aria-live="polite" style={styles.dates}>
          {rangeLabel(start)}
        </AppText>
        <IconButton
          icon={ChevronRight}
          label="Later week"
          onPress={() => onStartChange(addDays(start, WEEK_DAYS))}
        />
        {start !== today && (
          <Button variant="text" label="Today" onPress={() => onStartChange(today)} />
        )}
        <Button
          variant="text"
          label="Saved weeks"
          href={{ pathname: '/plan/saved', params: { start } }}
          style={styles.saved}
        />
      </View>
      {week ? (
        <>
          {week.meals.size > 0 && <Summary week={week} stock={stock.data!} />}
          <WeekInsights planned={plan.data!} stock={stock.data!} />
          {desktop ? (
            <WeekGrid
              start={start}
              today={today}
              planned={plan.data!}
              week={week}
              stock={stock.data!}
            />
          ) : (
            <WeekDays
              start={start}
              today={today}
              planned={plan.data!}
              week={week}
              stock={stock.data!}
            />
          )}
        </>
      ) : failed.length > 0 ? (
        <ErrorState
          message={requestErrorMessage('load your week')()}
          onRetry={() => failed.forEach((query) => query.refetch())}
          retrying={plan.isFetching || stock.isFetching}
        />
      ) : (
        <LoadingRows count={7} />
      )}
    </View>
  );
}

function Summary({ week, stock }: { week: WeekMatch; stock: readonly StockItem[] }) {
  const soon = [...week.meals.values()].filter((meal) => meal.usesSoon).length;
  const lines = [
    soon > 0 && `${pluralize(soon, 'meal uses', 'meals use')} food that's due soon.`,
    describeShared(week.shared) && `${describeShared(week.shared)}.`,
  ].filter(Boolean);
  return (
    <View role="region" aria-label="This week's food" style={styles.summary}>
      <AppText variant="strong">
        {pluralize(week.meals.size, 'meal')} to cook. You have {week.have} of {week.total}{' '}
        {week.total === 1 ? 'ingredient' : 'ingredients'}.
      </AppText>
      {lines.map((line) => (
        <AppText key={line as string}>{line}</AppText>
      ))}
      <BuyMissing missing={week.missing} stock={stock} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg },
  range: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: spacing.xs },
  dates: { flexShrink: 1 },
  saved: { marginLeft: 'auto' },
  summary: {
    padding: spacing.lg,
    gap: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
});
