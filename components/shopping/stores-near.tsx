import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { ListCard, LoadingRows, Section } from '@/components/common/list';
import { TextField } from '@/components/common/text-field';
import { colors, spacing } from '@/constants/theme';
import { mapLink, storeKey } from '@/features/shopping/prices';
import { useStoresNear } from '@/features/shopping/queries';
import { describeMiles, nearbyStores, type NearbyStore } from '@/features/shopping/stores';
import { readDraft, writeDraft } from '@/services/drafts';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

import { WebLink } from './web-link';

const PAGE = 10;
const ZIP = /^\d{5}$/;

/** Every grocery store around a ZIP code, with a way to its offers of this week. */
export function StoresNear(props: {
  space: 'none' | 'xl';
  /** How many things on the list were cheapest at a store, by `storeKey`. */
  cheapestAt: ReadonlyMap<string, number>;
}) {
  const [typed, setTyped] = useState('');
  const [zip, setZip] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [shown, setShown] = useState(PAGE);
  const query = useStoresNear(zip);
  const stores = query.data ? nearbyStores(query.data) : [];

  useEffect(() => {
    let current = true;
    void readDraft('zip').then((kept) => {
      if (!current || typeof kept !== 'string' || !ZIP.test(kept)) return;
      setTyped(kept);
      setZip(kept);
    });
    return () => {
      current = false;
    };
  }, []);

  function search() {
    const next = typed.trim();
    if (!ZIP.test(next)) return setError('Enter a five-digit US ZIP code.');
    setError(undefined);
    setShown(PAGE);
    setZip(next);
    // Stays on this device until signing out.
    void writeDraft('zip', next);
  }

  return (
    <Section title="Stores near you" space={props.space}>
      <View style={styles.search}>
        <View style={styles.zip}>
          <TextField
            label="ZIP code"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={typed}
            onChangeText={setTyped}
            error={error}
            onSubmitEditing={search}
          />
        </View>
        <Button
          variant="secondary"
          label="Find stores"
          loading={query.isFetching}
          loadingLabel="Finding"
          onPress={search}
          style={styles.find}
        />
      </View>
      {zip === null ? (
        <AppText variant="fine">
          The ZIP code goes to the US government&apos;s public store list. We don&apos;t save it in
          your account.
        </AppText>
      ) : query.isPending ? (
        <LoadingRows count={4} />
      ) : query.isError ? (
        <ErrorState
          message={requestErrorMessage('find stores')()}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : stores.length === 0 ? (
        <AppText>No stores found for {zip}. Try a ZIP code next to it.</AppText>
      ) : (
        <>
          <ListCard label="Stores near you">
            {stores.slice(0, shown).map((store) => (
              <StoreRow
                key={store.id}
                store={store}
                cheapest={props.cheapestAt.get(storeKey(store.name)) ?? 0}
              />
            ))}
          </ListCard>
          {stores.length > shown && (
            <Button
              variant="secondary"
              label="Show more stores"
              onPress={() => setShown(shown + PAGE)}
              style={styles.more}
            />
          )}
          <AppText variant="fine" style={styles.source}>
            The nearest branch of each store that takes SNAP, from the US Department of Agriculture.
            Offers open on the store&apos;s own page or in a web search.
          </AppText>
        </>
      )}
    </Section>
  );
}

function StoreRow({ store, cheapest }: { store: NearbyStore; cheapest: number }) {
  return (
    <View role="listitem" style={styles.row}>
      <AppText variant="strong">{store.name}</AppText>
      <AppText variant="fine">
        {store.address}, {describeMiles(store.miles)}
      </AppText>
      {cheapest > 0 && (
        <AppText variant="fine">Cheapest for {pluralize(cheapest, 'thing')} on your list</AppText>
      )}
      <View style={styles.links}>
        {store.offers && (
          <WebLink label={store.offers.label} subject={store.name} url={store.offers.url} />
        )}
        <WebLink
          label="Map"
          subject={store.name}
          url={mapLink(`${store.name}, ${store.address}`)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  zip: { width: 140 },
  /** Level with the input, below its label. */
  find: { marginTop: 33 },
  row: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl },
  more: { alignSelf: 'flex-start', marginTop: spacing.lg },
  source: { marginTop: spacing.md },
});
