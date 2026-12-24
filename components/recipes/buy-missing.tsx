import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { toShopping, type MatchedIngredient } from '@/features/recipes/match';
import { useAddMissing } from '@/features/recipes/queries';
import { usePurchases, useShoppingList } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import type { StockItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

/** Puts what is missing on the shopping list, leaving out what is there already. */
export function BuyMissing(props: {
  missing: readonly MatchedIngredient[];
  stock: readonly StockItem[];
  /** When something else is the main thing to do on the screen. */
  secondary?: boolean;
}) {
  const toast = useToast();
  const list = useShoppingList();
  const purchases = usePurchases();
  const add = useAddMissing();
  const { busy, run } = useBusy();
  if (props.missing.length === 0) return null;
  const items = toShopping(props.missing, {
    list: list.data ?? [],
    purchases: purchases.data ?? [],
    stock: props.stock,
  });

  async function addAll() {
    let count: number;
    try {
      count = await add.mutateAsync(items);
    } catch {
      return;
    }
    toast(count > 0 ? `${pluralize(count, 'item')} added to your list` : 'Already on your list');
  }

  if (items.length === 0) {
    return (
      <View style={styles.buy}>
        <AppText>What you need is on your shopping list.</AppText>
        <Button variant="text" label="Open shopping list" href="/shopping" />
      </View>
    );
  }
  return (
    <View style={styles.buy}>
      <Button
        variant={props.secondary ? 'secondary' : 'primary'}
        label={`Add ${pluralize(items.length, 'item')} to shopping list`}
        loading={busy}
        loadingLabel="Adding"
        onPress={() => run(addAll)}
      />
      {items.length < props.missing.length && (
        <AppText variant="fine">
          The rest is on your list already. Check that the amounts are enough.
        </AppText>
      )}
      {add.isError && <ErrorNote>{requestErrorMessage('add these')()}</ErrorNote>}
    </View>
  );
}

const styles = StyleSheet.create({
  buy: { marginTop: spacing.lg, gap: spacing.sm, alignItems: 'flex-start' },
});
