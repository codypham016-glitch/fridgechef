import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Chef } from '@/components/common/chef';
import { ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { TabScreen } from '@/components/common/tab-screen';
import { NowCooking } from '@/components/cooking/now-cooking';
import { TodayEaten } from '@/components/diary/today-eaten';
import { TodayFact } from '@/components/good-for/today-fact';
import { GameCards } from '@/components/games/game-card';
import { EmptyKitchen } from '@/components/inventory/empty-kitchen';
import { PastDate } from '@/components/inventory/past-date';
import { TodayLesson } from '@/components/lessons/today-lesson';
import { ComingMeals } from '@/components/planner/coming-meals';
import { RescueStreakCard } from '@/components/rescue/rescue-streak';
import { ShoppingPreview } from '@/components/shopping/shopping-preview';
import { EatFirst } from '@/components/today/eat-first';
import { NextMeal } from '@/components/today/next-meal';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { useChefOutfit } from '@/features/games/queries';
import { splitShelf } from '@/features/inventory/freshness';
import { useKitchenOverview, useShelf } from '@/features/inventory/queries';
import { fridgeMood } from '@/features/rescue/chef-says';
import { useRescueStreak } from '@/features/rescue/queries';
import { mealNow } from '@/features/today/today';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useNow } from '@/hooks/use-now';
import { formatDate } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

/** Today: one dish to cook next, what to eat first, and the rest of the day under it. */
export default function TodayScreen() {
  const { profile } = useAccount();
  const { today } = useNow();
  const overview = useKitchenOverview(today);
  const shelf = useShelf(today);
  const size = useBreakpoint();
  const desktop = size === 'desktop';
  const outfit = useChefOutfit();
  const isEmpty = overview.data?.tracked_ingredients === 0;
  const firstName = profile.full_name.split(' ')[0];
  const { soon, past } = splitShelf(shelf.data ?? [], today);
  const { data: streak } = useRescueStreak(today);
  const chef =
    overview.data && shelf.data
      ? fridgeMood({ soon, past, isEmpty, today, rescuedToday: streak?.today ?? [] })
      : null;
  const meal = mealNow(new Date().getHours());
  const failed = [overview, shelf].find((query) => query.isLoadingError);

  return (
    <TabScreen
      room="today"
      above={formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })}
      title={`What's for ${meal}${firstName ? `, ${firstName}` : ''}?`}
      tools={
        chef && (
          <AppText variant="strong" color="onHeader" aria-live="polite">
            {chef.line}
          </AppText>
        )
      }
      figure={
        <View style={styles.chef}>
          <Chef size={size === 'mobile' ? 104 : 190} mood={chef?.mood ?? 'happy'} outfit={outfit} />
        </View>
      }
    >
      <NowCooking />
      {failed ? (
        <ErrorState
          message={requestErrorMessage('load your kitchen')()}
          onRetry={() => failed.refetch()}
          retrying={failed.isFetching}
        />
      ) : overview.isPending || shelf.isPending ? (
        <LoadingRows count={3} />
      ) : isEmpty ? (
        <EmptyKitchen />
      ) : (
        <View style={styles.now}>
          <NextMeal today={today} meal={meal} />
          <EatFirst items={soon} today={today} />
          <PastDate items={past} today={today} />
        </View>
      )}
      <View style={[styles.rest, desktop && styles.columns]}>
        <View style={[styles.column, desktop && styles.side]}>
          <RescueStreakCard streak={streak} soon={soon} past={past} today={today} />
          {!isEmpty && <ComingMeals today={today} />}
          <TodayEaten today={today} />
        </View>
        <View style={[styles.column, desktop && styles.side]}>
          <TodayFact today={today} />
          <TodayLesson today={today} />
          <ShoppingPreview />
          <GameCards />
        </View>
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  /** Feet on the awning. */
  chef: { marginBottom: -spacing.lg - 4 },
  now: { gap: spacing.xxl },
  rest: { marginTop: spacing.xxxl, gap: spacing.xxl },
  columns: { flexDirection: 'row', gap: spacing.xxxl },
  column: { gap: spacing.xxl },
  side: { flex: 1, minWidth: 0 },
});
