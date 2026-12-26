import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Section } from '@/components/common/list';
import { useToast } from '@/components/common/toast';
import { Touchable } from '@/components/common/touchable';
import { DateMark } from '@/components/inventory/date-mark';
import { FoodPicture } from '@/components/inventory/food-picture';
import { useMarkUsed } from '@/components/inventory/use-mark-used';
import { colors, radius, shelfColors, spacing } from '@/constants/theme';
import { isLeftovers } from '@/features/cooking/leftovers';
import { describeDate, freshnessStatus } from '@/features/inventory/freshness';
import { useMoveIngredient } from '@/features/inventory/queries';
import { describeWorth, worthOf } from '@/features/inventory/worth';
import { usePriceNotes } from '@/features/shopping/queries';
import { canFreeze } from '@/features/today/today';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

const VISIBLE = 12;

/**
 * The box in the fridge that says "eat me first", soonest on the left. One food is picked up at a time,
 * and what can be done with it is right under the box.
 */
export function EatFirst({ items, today }: { items: readonly Ingredient[]; today: DateKey }) {
  const [chosenId, setChosenId] = useState<string | null>(null);
  const notes = usePriceNotes().data ?? [];
  if (items.length === 0) return null;
  const shown = items.slice(0, VISIBLE);
  const chosen = shown.find(({ id }) => id === chosenId) ?? shown[0]!;
  const worth = describeWorth(worthOf(items, notes));
  return (
    <Section
      title="Eat me first"
      space="none"
      aside={
        items.length > VISIBLE && (
          <Button variant="text" label="See all" subject="food to eat first" href="/kitchen" />
        )
      }
    >
      {worth && <AppText style={styles.worth}>{worth}</AppText>}
      <View style={styles.box}>
        <ScrollView
          horizontal
          role="radiogroup"
          aria-label="Eat me first"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.foods}
        >
          {shown.map((item) => {
            const picked = item.id === chosen.id;
            const urgent =
              item.expiration_date !== null &&
              freshnessStatus(item.expiration_date, today) === 'approaching';
            return (
              <Touchable
                key={item.id}
                squish
                role="radio"
                aria-checked={picked}
                accessibilityLabel={`${item.name}, ${describeDate(item.expiration_date!, today)}`}
                onPress={() => setChosenId(item.id)}
                baseStyle={[styles.food, picked && styles.picked]}
              >
                <FoodPicture
                  name={item.name}
                  category={item.category}
                  size={74}
                  mood={urgent ? 'worried' : 'happy'}
                />
                <AppText variant="strong" numberOfLines={1} style={styles.name}>
                  {item.name}
                </AppText>
                <DateMark brief date={item.expiration_date!} today={today} />
              </Touchable>
            );
          })}
        </ScrollView>
        <View style={styles.front}>
          <WhatToDo key={chosen.id} item={chosen} />
        </View>
      </View>
    </Section>
  );
}

function WhatToDo({ item }: { item: Ingredient }) {
  const toast = useToast();
  const { markUsed, savingId, error } = useMarkUsed();
  const move = useMoveIngredient();
  const leftovers = isLeftovers(item.name);
  const busy = savingId !== null || move.isPending;

  async function freeze() {
    const before = {
      storage_location: item.storage_location,
      spot: item.spot,
      expiration_date: item.expiration_date,
      expiration_date_type: item.expiration_date_type,
    };
    try {
      await move.mutateAsync({
        id: item.id,
        // The date was for the fridge. Nobody has said how long it keeps in the freezer.
        to: {
          storage_location: 'freezer',
          spot: null,
          expiration_date: null,
          expiration_date_type: null,
        },
      });
    } catch {
      return;
    }
    toast(`${item.name} is in the freezer now`, {
      action: {
        label: 'Undo',
        onPress: () =>
          move
            .mutateAsync({ id: item.id, to: before })
            .catch(() => toast(`We couldn't move ${item.name} back.`, { tone: 'error' })),
      },
    });
  }

  return (
    <>
      <AppText variant="heading" headingLevel={3}>
        {item.name}
      </AppText>
      <View style={styles.actions}>
        {!leftovers && (
          <Button
            label="Cook with it"
            subject={item.name}
            href={{ pathname: '/recipes', params: { use: item.id } }}
          />
        )}
        <Button
          variant={leftovers ? 'primary' : 'secondary'}
          label={leftovers ? 'Ate it' : 'Used it up'}
          subject={item.name}
          loading={savingId !== null}
          loadingLabel="Saving"
          disabled={busy}
          onPress={() => markUsed(item)}
        />
        {canFreeze(item) && (
          <Button
            variant="secondary"
            label="Freeze it"
            subject={item.name}
            loading={move.isPending}
            loadingLabel="Moving"
            disabled={busy}
            onPress={freeze}
          />
        )}
        <Button
          variant="text"
          label="Threw it away"
          subject={item.name}
          disabled={busy}
          href={{ pathname: '/ingredients/[id]', params: { id: item.id } }}
        />
      </View>
      {(error || move.isError) && (
        <ErrorNote>{error ?? requestErrorMessage(`move ${item.name}`)()}</ErrorNote>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  worth: { marginBottom: spacing.md },
  /** The inside of a wooden box, with its front under the food. */
  box: {
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: shelfColors.pantry.back,
  },
  foods: { padding: spacing.md, gap: spacing.xs, alignItems: 'flex-end' },
  food: {
    width: 112,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radius.control,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  picked: { borderColor: colors.forest, backgroundColor: colors.raised },
  name: { textAlign: 'center' },
  front: {
    padding: spacing.lg,
    gap: spacing.md,
    borderTopWidth: 8,
    borderTopColor: shelfColors.pantry.edge,
    backgroundColor: colors.raised,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.sm },
});
