import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, useRouter } from 'expo-router';
import ArrowLeft from 'lucide-react-native/icons/arrow-left';
import House from 'lucide-react-native/icons/house';
import Search from 'lucide-react-native/icons/search';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { IconButton } from '@/components/common/icon-button';
import { Section } from '@/components/common/list';
import { PillTabs } from '@/components/common/pill-tabs';
import { TabScreen } from '@/components/common/tab-screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { TypeGrid } from '@/components/groceries/type-grid';
import { spacing } from '@/constants/theme';
import {
  describePicks,
  keysIn,
  pickAsWritten,
  setBrand,
  toggle,
  toKitchenFields,
  type Pick,
} from '@/features/groceries/basket';
import {
  foodKey,
  groceries,
  searchGroceries,
  shelves,
  withBrand,
  type Found,
  type Grocery,
} from '@/features/groceries/catalog';
import { useAddIngredients } from '@/features/inventory/queries';
import { chooseAisle } from '@/features/shopping/list';
import { useAddItem, usePurchases, useShoppingList, useStock } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

const plainly = (grocery: Grocery): Found => ({ grocery, brand: null });

/** Every grocery to pick from, for the kitchen or, with `to=shopping`, for the shopping list. */
export default function GroceriesScreen() {
  const toShopping = useLocalSearchParams<{ to?: string }>().to === 'shopping';
  const router = useRouter();
  const close = useClose(toShopping ? '/shopping' : '/kitchen');
  const mobile = useBreakpoint() === 'mobile';
  const list = useShoppingList().data ?? [];
  const stock = useStock().data ?? [];
  const purchases = usePurchases().data ?? [];

  const choices = shelves.filter(({ foods }) => toShopping || foods.some(({ isFood }) => isFood));
  const [shelfId, setShelfId] = useState(choices[0]!.id);
  const [text, setText] = useState('');
  const typed = text.trim();
  const found = useMemo(
    () => searchGroceries(typed, { onlyFood: !toShopping }),
    [typed, toShopping],
  );

  const [picks, setPicks] = useState<readonly Pick[]>([]);
  const [asking, setAsking] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { busy, run } = useBusy();
  const toast = useToast();
  const addToKitchen = useAddIngredients();
  const addToList = useAddItem();

  const atHome = keysIn(stock.filter((item) => item.consumed_at === null).map(({ name }) => name));
  const listed = keysIn(
    list.filter((item) => !item.is_purchased).map((item) => item.ingredient_name),
  );
  const noteFor = ({ key }: Grocery) =>
    toShopping && listed.has(key) ? 'On your list' : atHome.has(key) ? 'In your kitchen' : null;

  function change(next: Found) {
    setError(null);
    const { key } = next.grocery;
    setAsking(picks.some((pick) => pick.key === key) ? null : key);
    setPicks(toggle(picks, next, randomUUID));
  }

  async function save() {
    setError(null);
    const count = pluralize(picks.length, 'item');
    try {
      if (toShopping) await putOnList();
      else await addToKitchen.mutateAsync(picks.map((p) => ({ id: p.id, ...toKitchenFields(p) })));
    } catch {
      setError(requestErrorMessage('add those')());
      return;
    }
    toast(toShopping ? `${count} added to your list` : `${count} added to your kitchen`);
    close();
  }

  /** One at a time. What is saved leaves the picks, so trying again only sends the rest. */
  async function putOnList() {
    for (const pick of picks) {
      const name = withBrand(pick.name, pick.brand?.trim() || null).slice(0, 120);
      const aisle = chooseAisle(name, null, { purchases, stock });
      await addToList.mutateAsync({ name, quantity: null, unit: null, aisle, request: pick.id });
      setPicks((current) => current.filter(({ id }) => id !== pick.id));
    }
  }

  const grid = {
    picks,
    asking,
    noteFor,
    onToggle: change,
    onBrand: (key: string, brand: string | null) => setPicks(setBrand(picks, key, brand)),
  };
  const total = toShopping ? groceries.length : groceries.filter(({ place }) => place).length;
  const shelf = choices.find(({ id }) => id === shelfId)!;
  return (
    <TabScreen
      title="Add groceries"
      summary={
        picks.length > 0
          ? describePicks(picks)
          : `${total.toLocaleString('en-US')} to pick from for your ${toShopping ? 'shopping list' : 'kitchen'}`
      }
      actions={
        <>
          <IconButton onHeader icon={ArrowLeft} label="Back" onPress={close} />
          <IconButton onHeader icon={House} label="Home" onPress={() => router.dismissTo('/')} />
        </>
      }
      tools={
        <>
          <TextField
            hideLabel
            label="Search groceries and brands"
            placeholder="Search groceries and brands"
            icon={Search}
            inputMode="search"
            autoCorrect={false}
            maxLength={80}
            value={text}
            onChangeText={setText}
          />
          {typed === '' && (
            <PillTabs
              label="Kind of grocery"
              wrap={!mobile}
              options={choices.map(({ id, label }) => ({ value: id, label }))}
              value={shelfId}
              onChange={setShelfId}
            />
          )}
        </>
      }
      floating={
        picks.length > 0 && (
          <Button
            label={`Add ${pluralize(picks.length, 'item')}`}
            loading={busy}
            loadingLabel="Adding"
            onPress={() => run(save)}
          />
        )
      }
    >
      {error && (
        <View style={styles.error}>
          <ErrorNote>{error}</ErrorNote>
        </View>
      )}
      {typed !== '' ? (
        <Section title={found.length > 0 ? 'Found' : 'Not in our list'} space="none">
          {found.length > 0 && <TypeGrid {...grid} label="Found" items={found} />}
          {found[0]?.grocery.key !== foodKey(typed) && (
            <Button
              variant="secondary"
              label={`Pick “${typed}” as written`}
              onPress={() => {
                setPicks(pickAsWritten(picks, typed, randomUUID));
                setText('');
              }}
              style={styles.written}
            />
          )}
        </Section>
      ) : (
        <>
          {!toShopping && (
            <View style={styles.otherWays}>
              <Button variant="text" label="Scan barcode" href="/ingredients/scan" />
              <Button variant="text" label="Add several" href="/ingredients/several" />
              <Button variant="text" label="Write it myself" href="/ingredients/new" />
            </View>
          )}
          {shelf.foods.map((food, index) => (
            <Section key={food.name} title={food.name} space={index === 0 ? 'none' : 'xl'}>
              <TypeGrid {...grid} folded label={food.name} items={food.types.map(plainly)} />
            </Section>
          ))}
        </>
      )}
      <AppText variant="fine" style={styles.fine}>
        Brand names belong to their owners. FridgeChef isn&apos;t connected with them, and the
        pictures are our own, not the real packages.
      </AppText>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  error: { marginBottom: spacing.lg },
  otherWays: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl },
  written: { alignSelf: 'flex-start', marginTop: spacing.lg },
  fine: { marginTop: spacing.xxl },
});
