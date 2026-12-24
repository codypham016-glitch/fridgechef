import { StyleSheet } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { KitchenPrint } from '@/components/common/kitchen-print';
import { Screen } from '@/components/common/screen';
import { spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** Recipes and the meal planner will live here. See docs/ROADMAP.md. */
export default function CookScreen() {
  const mobile = useBreakpoint() === 'mobile';
  return (
    <Screen image={<KitchenPrint height={mobile ? 300 : 460} />}>
      <AppText variant="title" headingLevel={1}>
        Cook
      </AppText>
      <AppText style={styles.status}>
        Recipes aren&apos;t ready yet. They&apos;ll start from what&apos;s in your kitchen.
      </AppText>
      <Button label="Add ingredient" href="/ingredients/new" style={styles.action} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  status: { marginTop: spacing.sm },
  action: { alignSelf: 'flex-start', marginTop: spacing.lg },
});
