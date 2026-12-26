import { brand } from '@/constants/brand';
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
import { Grid } from '@/components/common/grid';
import { IconButton } from '@/components/common/icon-button';
import { Section } from '@/components/common/list';
import { PillTabs } from '@/components/common/pill-tabs';
import { TabScreen } from '@/components/common/tab-screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { OwnItem } from '@/components/groceries/own-item';
import { TypeGrid } from '@/components/groceries/type-grid';
import { FoodToggle } from '@/components/inventory/food-toggles';
import { spacing } from '@/constants/theme';
import {
  describePicks,
  keysIn,
  ownPicks,
  pickOwn,
  setBrand,
  toggle,
  toKitchenFields,
  type Pick,
} from '@/features/groceries/basket';
import {
  groceries,
  searchGroceries,
  shelves,
  withBrand,
  type Found,
  type Grocery,
} from '@/features/groceries/catalog';
import { useAddIngredients } from '@/features/inventory/queries';
import { categoryOf } from '@/features/inventory/starters';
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
  const params = useLocalSearchParams<{ to?: string; own?: string }>();
  const toShopping = params.to === 'shopping';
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
  const own = ownPicks(picks);
  const [typing, setTyping] = useState(params.own !== undefined);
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

  function pickMine(name: string, brand: string | null) {
    setError(null);
    setPicks(pickOwn(picks, { name, brand }, randomUUID));
    setText('');
    toast(`${name} picked`);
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
      away
      room={toShopping ? 'shopping' : 'kitchen'}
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
      {own.length > 0 && (
        <View style={styles.typing}>
          <Section title="Your own" space="none">
            <Grid label="Your own">
              {own.map(({ key, name, brand }) => (
                <FoodToggle
                  key={key}
                  chosen
                  name={name}
                  category={categoryOf(name)}
                  note={brand}
                  size={mobile ? 80 : 100}
                  onPress={() => setPicks(picks.filter((pick) => pick.key !== key))}
                />
              ))}
            </Grid>
          </Section>
        </View>
      )}
      {typed !== '' ? (
        <Section title={found.length > 0 ? 'Found' : 'Not in our list'} space="none">
          {found.length > 0 && <TypeGrid {...grid} label="Found" items={found} />}
          <View style={found.length > 0 && styles.own}>
            <OwnItem
              title={found.length > 0 ? undefined : 'Type your own'}
              key={typed}
              start={typed}
              onPick={pickMine}
            />
          </View>
        </Section>
      ) : (
        <>
          <View style={styles.otherWays}>
            {!typing && (
              <Button variant="text" label="Type your own" onPress={() => setTyping(true)} />
            )}
            {!toShopping && (
              <>
                <Button variant="text" label="Scan barcode" href="/ingredients/scan" />
                <Button variant="text" label="Add several" href="/ingredients/several" />
                <Button variant="text" label="Add with amount and date" href="/ingredients/new" />
              </>
            )}
          </View>
          {typing && (
            <View style={styles.typing}>
              <OwnItem autoFocus onPick={pickMine} />
            </View>
          )}
          {shelf.foods.map((food, index) => (
            <Section key={food.name} title={food.name} space={index === 0 ? 'none' : 'xl'}>
              <TypeGrid {...grid} folded label={food.name} items={food.types.map(plainly)} />
            </Section>
          ))}
          {!typing && (
            <View style={styles.own}>
              <OwnItem onPick={pickMine} />
            </View>
          )}
        </>
      )}
      <AppText variant="fine" style={styles.fine}>
        Brand names belong to their owners. {brand.name} isn&apos;t connected with them, and the
        pictures are our own, not the real packages.
      </AppText>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  error: { marginBottom: spacing.lg },
  otherWays: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl },
  own: { marginTop: spacing.xl },
  typing: { marginBottom: spacing.xl },
  fine: { marginTop: spacing.xxl },
});
