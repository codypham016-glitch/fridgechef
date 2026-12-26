import { StyleSheet } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ErrorState } from '@/components/common/feedback';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import { spacing } from '@/constants/theme';
import { staplesToBuy } from '@/features/inventory/starters';
import { useKrogerSales, useShoppingList, useStoresNear } from '@/features/shopping/queries';
import { describeMiles, milesBetween } from '@/features/shopping/stores';
import { useZip } from '@/features/shopping/zip';
import type { SaleItem } from '@/services/kroger';
import { requestErrorMessage } from '@/utils/errors';

import { WebLink } from './web-link';

const MOST = 12;

/**
 * What the nearest Kroger store has on sale from the list, or from everyday foods without one. Names and
 * prices stay exactly as Kroger sends them, as its rules ask.
 */
export function KrogerSales() {
  const { zip } = useZip();
  const list = useShoppingList();
  const wanted = (list.data ?? [])
    .filter((item) => !item.is_purchased)
    .map((item) => item.ingredient_name);
  const own = wanted.length > 0;
  const foods = !list.data ? [] : (own ? [...new Set(wanted)] : staplesToBuy([], 8)).slice(0, MOST);
  const sales = useKrogerSales(zip, foods);
  const center = useStoresNear(zip).data?.center;

  if (zip === null || foods.length === 0) return null;
  if (sales.isError) {
    return (
      <Section title="On sale at Kroger">
        <ErrorState
          message={requestErrorMessage("load Kroger's sale prices")()}
          onRetry={() => sales.refetch()}
          retrying={sales.isFetching}
        />
      </Section>
    );
  }
  // Loading shows no title yet: there may be no Kroger store around at all.
  if (!sales.data || sales.data.status !== 'ok') {
    return sales.isLoading ? <LoadingRows count={2} /> : null;
  }

  const { store, foods: found } = sales.data;
  const distance = center && store.place && describeMiles(milesBetween(center, store.place));
  return (
    <Section title={`On sale at ${store.name}`}>
      <AppText variant="fine" style={styles.where}>
        {[store.address, distance].filter(Boolean).join(', ')}
      </AppText>
      {found.length === 0 ? (
        <AppText>
          {own ? 'Nothing from your list is on sale there today.' : 'No sales found there today.'}
        </AppText>
      ) : (
        found.map(({ food, items }) => (
          <Section key={food} title={food} space="sm">
            <ListCard label={`${food} on sale`}>
              {items.map((item) => (
                <SaleRow key={item.id} item={item} />
              ))}
            </ListCard>
          </Section>
        ))
      )}
      <AppText variant="fine" style={styles.source}>
        {own ? 'For the first things on your list. ' : 'For a few everyday foods. '}
        Prices come from Kroger and can change in the store.
      </AppText>
    </Section>
  );
}

function SaleRow({ item }: { item: SaleItem }) {
  return (
    <ListRow
      title={item.name}
      detail={
        <AppText variant="fine">
          {[item.size, `usually $${item.regular.toFixed(2)}`].filter(Boolean).join(', ')}
        </AppText>
      }
      end={
        <>
          <AppText variant="label">${item.promo.toFixed(2)}</AppText>
          {item.url && <WebLink label="Open" subject={item.name} url={item.url} />}
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  where: { marginBottom: spacing.md },
  source: { marginTop: spacing.md },
});
