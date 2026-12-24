import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { PageHeader, Screen } from '@/components/common/screen';
import { OverviewStrip } from '@/components/dashboard/overview-strip';
import { ShoppingPreview } from '@/components/dashboard/shopping-preview';
import { UpcomingMeals } from '@/components/dashboard/upcoming-meals';
import { UseFirstShelf } from '@/components/dashboard/use-first-shelf';
import { AddActions } from '@/components/inventory/add-actions';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { useKitchenOverview } from '@/features/dashboard/queries';
import { summarizeKitchen } from '@/features/dashboard/summary';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useNow } from '@/hooks/use-now';
import { formatDate } from '@/utils/dates';

export default function HomeScreen() {
  const { profile } = useAccount();
  const { today, greeting } = useNow();
  const overview = useKitchenOverview(today);
  const desktop = useBreakpoint() === 'desktop';
  const kitchenIsEmpty = overview.data?.tracked_ingredients === 0;
  const firstName = profile.full_name.split(' ')[0];

  return (
    <Screen>
      <View style={styles.intro}>
        <AppText variant="label" color="amberInk">
          {formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })}
        </AppText>
        <PageHeader
          title={firstName ? `${greeting}, ${firstName}` : greeting}
          subtitle={overview.data ? summarizeKitchen(overview.data) : ' '}
        >
          {/* An empty shelf shows its own. */}
          {!kitchenIsEmpty && <AddActions />}
        </PageHeader>
      </View>
      <UseFirstShelf today={today} kitchenIsEmpty={kitchenIsEmpty} />
      <OverviewStrip today={today} />
      <View style={[styles.panels, desktop && styles.panelsWide]}>
        <View style={desktop && styles.meals}>
          <UpcomingMeals today={today} />
        </View>
        <View style={desktop && styles.shopping}>
          <ShoppingPreview />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { gap: spacing.xs },
  panels: { gap: spacing.xl },
  panelsWide: { flexDirection: 'row' },
  meals: { flex: 3 },
  shopping: { flex: 2 },
});
