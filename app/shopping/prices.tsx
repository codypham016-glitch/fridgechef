import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ErrorState } from '@/components/common/feedback';
import { ListCard, ListRow, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { StoresNear } from '@/components/shopping/stores-near';
import { WebLink } from '@/components/shopping/web-link';
import { spacing } from '@/constants/theme';
import {
  describePrice,
  describeUnitPrice,
  mapLink,
  otherPriced,
  planStores,
  storeKey,
  type PricedItem,
} from '@/features/shopping/prices';
import { usePriceNotes, useShoppingList } from '@/features/shopping/queries';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { PriceNote } from '@/services/prices';
import { formatDay } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

const priceHref = (name: string) => ({ pathname: '/shopping/price', params: { name } }) as const;

/** The stores around, and where each thing on the list was cheapest before. */
export default function WhereToBuyScreen() {
  const close = useClose('/shopping');
  const list = useShoppingList();
  const notes = usePriceNotes();
  const failed = [list, notes].filter((query) => query.isLoadingError);
  const plan = planStores(list.data ?? [], notes.data ?? []);
  const known = plan.stores.length > 0;
  const near = (
    <StoresNear
      space={known ? 'xl' : 'none'}
      cheapestAt={new Map(plan.stores.map(({ store, items }) => [storeKey(store), items.length]))}
    />
  );

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Where to buy
      </AppText>
      {!known && near}
      {failed.length > 0 ? (
        <ErrorState
          message={requestErrorMessage('load your prices')()}
          onRetry={() => failed.forEach((query) => query.refetch())}
          retrying={failed.some((query) => query.isFetching)}
        />
      ) : !list.data || !notes.data ? (
        <View style={styles.loading}>
          <LoadingRows count={4} />
        </View>
      ) : (
        <Prices plan={plan} others={otherPriced(list.data, notes.data)} />
      )}
      {known && near}
    </Screen>
  );
}

function Prices(props: { plan: ReturnType<typeof planStores>; others: readonly string[] }) {
  const { stores, unclear, unpriced } = props.plan;
  return (
    <>
      {stores.map(({ store, items }, index) => (
        <Section
          key={store}
          title={store}
          space={index === 0 ? 'none' : 'lg'}
          aside={<WebLink label="Map" subject={store} url={mapLink(`${store} near me`)} />}
        >
          <ListCard label={`Cheapest at ${store}`}>
            {items.map((priced) => (
              <PricedRow key={priced.item.id} {...priced} />
            ))}
          </ListCard>
        </Section>
      ))}
      {stores.length > 0 && (
        <AppText variant="fine" style={styles.note}>
          Going by the prices you wrote down. Stores may have changed them since.
        </AppText>
      )}
      <Names title="Add sizes to compare" names={unclear.map((item) => item.ingredient_name)} />
      <Names
        title="No price yet"
        note="Write down what you pay. Next time, this page shows which store was cheapest."
        names={unpriced.map((item) => item.ingredient_name)}
      />
      <Names title="Other prices you wrote down" names={props.others} />
    </>
  );
}

function PricedRow({ item, best, others }: PricedItem) {
  const { today } = useNow();
  const next = others[0];
  return (
    <ListRow
      title={item.ingredient_name}
      href={priceHref(item.ingredient_name)}
      detail={
        <AppText variant="fine">
          {next ? compare(best, next) : 'The only store with a price so far'}
          {`. ${formatDay(best.noted_on, today)}`}
        </AppText>
      }
      end={<AppText variant="label">{describePrice(best)}</AppText>}
    />
  );
}

/** "2.99 for 12 at Target", with prices for the same amount when the packages differ. */
function compare(best: PriceNote, next: PriceNote): string {
  const [low, high] = [describeUnitPrice(best, best), describeUnitPrice(next, best)];
  const sameSize = best.quantity === next.quantity && best.unit === next.unit;
  if (sameSize || !low || !high) return `${describePrice(next)} at ${next.store}`;
  return `${low}, and ${high} at ${next.store}`;
}

function Names(props: { title: string; note?: string; names: readonly string[] }) {
  if (props.names.length === 0) return null;
  return (
    <Section title={props.title} space="xl">
      {props.note && (
        <AppText variant="fine" style={styles.above}>
          {props.note}
        </AppText>
      )}
      <ListCard label={props.title}>
        {props.names.map((name, index) => (
          <ListRow key={`${name}${index}`} title={name} href={priceHref(name)} />
        ))}
      </ListCard>
    </Section>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.lg },
  loading: { marginTop: spacing.xl },
  note: { marginTop: spacing.md },
  above: { marginBottom: spacing.md },
});
