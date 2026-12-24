import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { Pantry } from '@/components/inventory/pantry';
import { UseFirst } from '@/components/inventory/use-first';
import { colors, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { splitShelf, summarizeKitchen } from '@/features/inventory/freshness';
import { useKitchenOverview, useShelf } from '@/features/inventory/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useNow } from '@/hooks/use-now';
import { formatDate } from '@/utils/dates';

export default function KitchenScreen() {
  const { profile } = useAccount();
  const { today, greeting } = useNow();
  const overview = useKitchenOverview(today);
  const shelf = useShelf(today);
  const desktop = useBreakpoint() === 'desktop';
  const isEmpty = overview.data?.tracked_ingredients === 0;
  const firstName = profile.full_name.split(' ')[0];
  const { soon, past } = splitShelf(shelf.data ?? [], today);

  return (
    <Screen spread={desktop}>
      <View style={desktop && styles.spread}>
        <View style={desktop && styles.leftPage}>
          <AppText variant="mono">
            {formatDate(today, { weekday: 'long', month: 'long', day: 'numeric' })}
          </AppText>
          <AppText variant="title" headingLevel={1} style={styles.greeting}>
            {firstName ? `${greeting}, ${firstName}` : greeting}
          </AppText>
          {overview.data && shelf.data && !isEmpty && (
            <AppText style={styles.summary}>{summarizeKitchen(overview.data, past.length)}</AppText>
          )}
          <View style={styles.actions}>
            <Button label="Add ingredient" href="/ingredients/new" />
            {!isEmpty && (
              <>
                <Button variant="text" label="Add several" href="/ingredients/several" />
                <Button variant="text" label="Scan barcode" href="/ingredients/scan" />
              </>
            )}
          </View>
          <UseFirst soon={soon} past={past} today={today} />
        </View>
        {!isEmpty && (
          <View style={desktop ? styles.rightPage : styles.below}>
            <Pantry today={today} />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: { marginTop: spacing.sm },
  summary: { marginTop: spacing.xs },
  actions: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.lg,
    rowGap: spacing.xs,
  },
  below: { marginTop: spacing.xxl },
  spread: { flexGrow: 1, flexDirection: 'row' },
  leftPage: { flex: 2, paddingTop: spacing.xl, paddingRight: spacing.xl },
  rightPage: {
    flex: 3,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    paddingHorizontal: spacing.lg,
    marginRight: -spacing.lg,
    borderLeftWidth: 1,
    borderLeftColor: colors.rule,
  },
});
