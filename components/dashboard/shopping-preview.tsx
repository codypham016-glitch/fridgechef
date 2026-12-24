import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { EmptyState, ErrorState, Skeleton } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { colors, spacing } from '@/constants/theme';
import { useShoppingPreview } from '@/features/dashboard/queries';
import { formatQuantity } from '@/features/inventory/ingredient-form';
import { requestErrorMessage } from '@/utils/errors';

export function ShoppingPreview() {
  const shopping = useShoppingPreview();
  return (
    <Panel title="Still to buy" link={{ label: 'Shopping', href: '/shopping' }}>
      {shopping.isPending ? (
        <Skeleton height={140} />
      ) : shopping.isError ? (
        <ErrorState
          message={requestErrorMessage('load your shopping list')()}
          onRetry={() => shopping.refetch()}
          retrying={shopping.isFetching}
        />
      ) : shopping.data.total === 0 ? (
        <EmptyState
          icon={ShoppingBasket}
          title="Nothing to buy"
          message="Things left on your lists go here."
        />
      ) : (
        <View role="list">
          {shopping.data.items.map((item) => (
            <View role="listitem" key={item.id} style={styles.item}>
              <AppText style={styles.name}>{item.name}</AppText>
              <AppText variant="caption" color="inkMuted">
                {formatQuantity(item)}
              </AppText>
            </View>
          ))}
          {shopping.data.total > shopping.data.items.length && (
            <AppText variant="caption" color="inkMuted" style={styles.more}>
              {`and ${shopping.data.total - shopping.data.items.length} more`}
            </AppText>
          )}
        </View>
      )}
    </Panel>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  name: { flex: 1 },
  more: { paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
});
