import type { Href } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import Camera from 'lucide-react-native/icons/camera';
import Package from 'lucide-react-native/icons/package';
import Plus from 'lucide-react-native/icons/plus';
import Refrigerator from 'lucide-react-native/icons/refrigerator';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Snowflake from 'lucide-react-native/icons/snowflake';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import { TabScreen } from '@/components/common/tab-screen';
import { Touchable } from '@/components/common/touchable';
import { NowCooking } from '@/components/cooking/now-cooking';
import { GameCard } from '@/components/games/game-card';
import { ChefGreeting } from '@/components/inventory/chef-greeting';
import { EmptyKitchen } from '@/components/inventory/empty-kitchen';
import { MakeItLast } from '@/components/inventory/make-it-last';
import { PastDate, UseFirst } from '@/components/inventory/use-first';
import { ComingMeals } from '@/components/planner/coming-meals';
import { TodayRecipes } from '@/components/recipes/today-recipes';
import { RescueStreakCard } from '@/components/rescue/rescue-streak';
import { ShoppingPreview } from '@/components/shopping/shopping-preview';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { splitShelf, summarizeKitchen, usableFoods } from '@/features/inventory/freshness';
import { storageLocationOptions } from '@/features/inventory/options';
import { useKitchenOverview, useShelf } from '@/features/inventory/queries';
import { fridgeMood } from '@/features/rescue/chef-says';
import { useRescueStreak } from '@/features/rescue/queries';
import { useStock } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useNow } from '@/hooks/use-now';
import type { StorageLocation } from '@/services/inventory';
import { formatDate } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

const placeIcons: Record<StorageLocation, LucideIcon> = {
  refrigerator: Refrigerator,
  freezer: Snowflake,
  pantry: Package,
};

export default function HomeScreen() {
  const { profile } = useAccount();
  const { today, greeting } = useNow();
  const overview = useKitchenOverview(today);
  const shelf = useShelf(today);
  const desktop = useBreakpoint() === 'desktop';
  const isEmpty = overview.data?.tracked_ingredients === 0;
  const firstName = profile.full_name.split(' ')[0];
  const { soon, past } = splitShelf(shelf.data ?? [], today);
  const stock = useStock().data ?? [];
  const { data: streak } = useRescueStreak(today);
  const chef =
    overview.data && shelf.data
      ? fridgeMood({ soon, past, isEmpty, today, rescuedToday: streak?.today ?? [] })
      : null;
  const title = firstName ? `${greeting}, ${firstName}` : greeting;
  const failed = [overview, shelf].find((query) => query.isLoadingError);

  const quick = (
    <View style={[styles.quick, desktop && styles.quickWide]}>
      <QuickAction icon={Plus} label="Add item" href="/ingredients/new" />
      <QuickAction icon={ScanBarcode} label="Scan" href="/ingredients/scan" />
      <QuickAction icon={Camera} label="Photo or list" href="/ingredients/several" />
    </View>
  );

  return (
    <TabScreen
      above={formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })}
      title={title}
      hero={
        <View style={desktop && styles.top}>
          <View style={desktop && styles.main}>
            <ChefGreeting
              greeting={title}
              mood={chef?.mood ?? 'happy'}
              line={chef?.line}
              summary={
                overview.data &&
                shelf.data &&
                !isEmpty &&
                summarizeKitchen(overview.data, past.length)
              }
            />
          </View>
          {desktop && quick}
        </View>
      }
      tools={!desktop && quick}
    >
      <NowCooking />
      <View style={desktop && styles.columns}>
        <View style={desktop && styles.main}>
          {failed ? (
            <ErrorState
              message={requestErrorMessage('load your kitchen')()}
              onRetry={() => failed.refetch()}
              retrying={failed.isFetching}
            />
          ) : overview.isPending || shelf.isPending ? (
            <LoadingRows count={3} />
          ) : isEmpty ? (
            <>
              <RescueStreakCard streak={streak} soon={soon} past={past} today={today} />
              <EmptyKitchen />
            </>
          ) : (
            <>
              <RescueStreakCard streak={streak} soon={soon} past={past} today={today} />
              <TodayRecipes today={today} />
              <UseFirst items={soon} today={today} />
              <PastDate items={past} today={today} />
              <MakeItLast foods={usableFoods(stock, today)} limit={desktop ? 4 : 2} />
            </>
          )}
        </View>
        <View style={desktop ? styles.side : styles.below}>
          <GameCard />
          {!isEmpty && <ComingMeals today={today} />}
          <ShoppingPreview />
          {!isEmpty && (
            <Section
              title="Your kitchen"
              aside={
                <Button variant="text" label="See all" subject="your kitchen" href="/kitchen" />
              }
            >
              <ListCard label="Your kitchen">
                {storageLocationOptions.map(({ value, label }) => {
                  const Icon = placeIcons[value];
                  return (
                    <ListRow
                      key={value}
                      title={label}
                      href={{ pathname: '/kitchen', params: { place: value } }}
                      start={
                        <View style={styles.place}>
                          <Icon size={22} color={colors.leaf} aria-hidden />
                        </View>
                      }
                    />
                  );
                })}
              </ListCard>
            </Section>
          )}
        </View>
      </View>
    </TabScreen>
  );
}

function QuickAction(props: { icon: LucideIcon; label: string; href: Href }) {
  const Icon = props.icon;
  return (
    <Touchable
      squish
      href={props.href}
      accessibilityLabel={props.label}
      baseStyle={styles.action}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <View style={styles.actionIcon}>
        <Icon size={22} color={colors.night} aria-hidden />
      </View>
      <AppText variant="label" color="onHeaderLift" style={styles.actionLabel}>
        {props.label}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  quick: { flexDirection: 'row', gap: spacing.sm, maxWidth: 420 },
  /** Beside the greeting, as wide as the column under it. */
  quickWide: { flex: 2, maxWidth: undefined, alignItems: 'stretch' },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxl },
  action: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.headerLift,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.orange,
  },
  actionLabel: { textAlign: 'center' },
  active: { opacity: 0.9 },
  columns: { flexDirection: 'row', gap: spacing.xxl },
  main: { flex: 3, minWidth: 0 },
  side: { flex: 2, minWidth: 0, gap: spacing.xl },
  below: { marginTop: spacing.xl, gap: spacing.xl },
  place: {
    width: 40,
    height: 40,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.forestTint,
  },
});
