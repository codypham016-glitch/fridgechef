import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { ListCard, LoadingRows, Section } from '@/components/common/list';
import { TextField } from '@/components/common/text-field';
import { colors, spacing } from '@/constants/theme';
import { mapLink } from '@/features/shopping/prices';
import { useStoresNear } from '@/features/shopping/queries';
import { describeMiles, nearbyStores, type NearbyStore } from '@/features/shopping/stores';
import { isZip, useZip } from '@/features/shopping/zip';
import { requestErrorMessage } from '@/utils/errors';

import { WebLink } from './web-link';

const PAGE = 10;

/** Asks for a ZIP code, then shows every grocery store around it with a way to its offers of this week. */
export function StoresNear({ children }: { children?: ReactNode }) {
  const { zip, setZip } = useZip();
  const [typed, setTyped] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [shown, setShown] = useState(PAGE);
  const query = useStoresNear(zip);
  const stores = query.data ? nearbyStores(query.data) : [];
  const value = typed ?? zip ?? '';

  function search() {
    const next = value.trim();
    if (!isZip(next)) return setError('Enter a five-digit US ZIP code.');
    setError(undefined);
    setShown(PAGE);
    setZip(next);
  }

  return (
    <>
      <View style={styles.search}>
        <View style={styles.zip}>
          <TextField
            label="ZIP code"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={5}
            value={value}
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
      {zip === null && (
        <AppText variant="fine">
          The ZIP code goes to the US government&apos;s public store list. We don&apos;t save it in
          your account.
        </AppText>
      )}
      {children}
      {zip !== null && (
        <Section title="This week's ads">
          {query.isPending ? (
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
                  <StoreRow key={store.id} store={store} />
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
                The nearest branch of each store that takes SNAP, from the US Department of
                Agriculture. Each ad opens on the store&apos;s own page, so it is the current one,
                or in a web search.
              </AppText>
            </>
          )}
        </Section>
      )}
    </>
  );
}

function StoreRow({ store }: { store: NearbyStore }) {
  return (
    <View role="listitem" style={styles.row}>
      <AppText variant="strong">{store.name}</AppText>
      <AppText variant="fine">
        {store.address}, {describeMiles(store.miles)}
      </AppText>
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
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl },
  more: { alignSelf: 'flex-start', marginTop: spacing.lg },
  source: { marginTop: spacing.md },
});
