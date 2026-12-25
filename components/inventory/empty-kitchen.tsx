import { randomUUID } from 'expo-crypto';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { useAddIngredients } from '@/features/inventory/queries';
import { starterFields, type Starter } from '@/features/inventory/starters';
import { useBusy } from '@/hooks/use-busy';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

import { FoodToggles } from './food-toggles';

/** The first thing people see. A few taps fill the kitchen, and the other ways are beside it. */
export function EmptyKitchen() {
  const toast = useToast();
  const add = useAddIngredients();
  const { busy, run } = useBusy();
  const [chosen, setChosen] = useState<Starter[]>([]);
  // A food keeps its id, so trying again never adds it twice.
  const ids = useRef(new Map<Starter, string>());

  async function save() {
    const items = chosen.map((name) => {
      const id = ids.current.get(name) ?? randomUUID();
      ids.current.set(name, id);
      return { id, ...starterFields(name) };
    });
    try {
      await add.mutateAsync(items);
    } catch {
      return;
    }
    toast(`${pluralize(items.length, 'item')} added to your kitchen`);
  }

  return (
    <View style={styles.page}>
      <View>
        <AppText variant="heading" headingLevel={2}>
          What&apos;s in your kitchen?
        </AppText>
        <AppText>Tap what you have. Amounts and dates can come later.</AppText>
      </View>
      <FoodToggles label="Foods you have" value={chosen} onChange={setChosen} />
      {add.isError && <ErrorNote>{requestErrorMessage('add those')()}</ErrorNote>}
      <View style={styles.actions}>
        {chosen.length > 0 ? (
          <Button
            label={`Add ${pluralize(chosen.length, 'item')}`}
            loading={busy}
            loadingLabel="Adding"
            onPress={() => run(save)}
          />
        ) : (
          <Button label="Browse all groceries" href="/groceries" />
        )}
        <Button
          variant="secondary"
          label="Type your own"
          href={{ pathname: '/groceries', params: { own: '1' } }}
        />
        <Button variant="secondary" label="Add several" href="/ingredients/several" />
        <Button variant="text" label="Watch the tour" href="/tour" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.sm },
});
