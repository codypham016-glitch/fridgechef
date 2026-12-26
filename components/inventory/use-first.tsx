import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { spacing } from '@/constants/theme';
import { describeWorth, worthOf } from '@/features/inventory/worth';
import { usePriceNotes } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { DateMark } from './date-mark';
import { FoodPicture } from './food-picture';
import { IngredientTile } from './ingredient-tile';
import { Shelves } from './shelf';
import { useMarkUsed } from './use-mark-used';

const VISIBLE = 12;
/** Two full lines. */
const VISIBLE_WIDE = 8;
const TILE = 128;

/**
 * What to use this week, soonest first. A row that scrolls sideways under a thumb, and shelves of four on a
 * computer, where a mouse can't swipe.
 */
export function UseFirst({ items, today }: { items: readonly Ingredient[]; today: DateKey }) {
  const { markUsed, savingId, error } = useMarkUsed();
  const { width } = useWindowDimensions();
  const notes = usePriceNotes().data ?? [];
  const wide = useBreakpoint() === 'desktop';
  const limit = wide ? VISIBLE_WIDE : VISIBLE;
  if (items.length === 0) return null;
  const shown = items.slice(0, limit);
  const tiles = shown.map((item) => (
    <IngredientTile
      key={item.id}
      ingredient={item}
      today={today}
      action={
        <Button
          variant="text"
          label="Used it up"
          subject={item.name}
          loading={savingId === item.id}
          loadingLabel="Saving"
          disabled={savingId !== null}
          onPress={() => markUsed(item)}
          style={styles.action}
        />
      }
    />
  ));
  const worth = describeWorth(worthOf(items, notes));
  return (
    <Section
      title="Use first"
      space="xxl"
      aside={
        items.length > limit && (
          <Button variant="text" label="See all" subject="food to use first" href="/kitchen" />
        )
      }
    >
      {worth && <AppText style={styles.worth}>{worth}</AppText>}
      {wide ? (
        <Shelves label="Use first" place="refrigerator" columns={4}>
          {tiles}
        </Shelves>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.strip}
          contentContainerStyle={styles.stripContent}
        >
          <View style={{ width: Math.max(shown.length * TILE, width - 2 * spacing.lg) }}>
            <Shelves
              label="Use first"
              place="refrigerator"
              columns={Math.max(shown.length, Math.floor((width - 2 * spacing.lg) / TILE))}
            >
              {tiles}
            </Shelves>
          </View>
        </ScrollView>
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
    </Section>
  );
}

/**
 * Kept apart from "Use first", because a date alone does not say whether food is still good. It has
 * no shortcut for the same reason: its own page asks whether it was used or thrown away.
 */
export function PastDate({ items, today }: { items: readonly Ingredient[]; today: DateKey }) {
  if (items.length === 0) return null;
  const visible = items.slice(0, 5);
  const hidden = items.length - visible.length;
  return (
    <Section title="Past the date, check first">
      <ListCard label="Past the date, check first">
        {visible.map((item) => (
          <ListRow
            key={item.id}
            title={item.name}
            href={{ pathname: '/ingredients/[id]', params: { id: item.id } }}
            start={<FoodPicture name={item.name} category={item.category} size={44} />}
            end={item.expiration_date && <DateMark date={item.expiration_date} today={today} />}
          />
        ))}
        {hidden > 0 && <ListRow title={pluralize(hidden, 'more', 'more')} href="/kitchen" />}
      </ListCard>
    </Section>
  );
}

const styles = StyleSheet.create({
  /** Runs to the edges of the page, so a cut-off tile shows there is more. */
  strip: { marginHorizontal: -spacing.lg },
  stripContent: { paddingHorizontal: spacing.lg },
  worth: { marginBottom: spacing.md },
  action: { alignSelf: 'center', paddingHorizontal: spacing.sm },
});
