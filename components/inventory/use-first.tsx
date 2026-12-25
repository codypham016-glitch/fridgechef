import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { Appear } from '@/components/common/motion';
import { spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { DateMark } from './date-mark';
import { FoodPicture } from './food-picture';
import { IngredientTile } from './ingredient-tile';
import { useMarkUsed } from './use-mark-used';

const VISIBLE = 12;
/** Two full lines. */
const VISIBLE_WIDE = 8;

/**
 * What to use this week, soonest first. A row that scrolls sideways under a thumb, and lines of four on a
 * computer, where a mouse can't swipe.
 */
export function UseFirst({ items, today }: { items: readonly Ingredient[]; today: DateKey }) {
  const { markUsed, savingId, error } = useMarkUsed();
  const wide = useBreakpoint() === 'desktop';
  const limit = wide ? VISIBLE_WIDE : VISIBLE;
  if (items.length === 0) return null;
  const tiles = items.slice(0, limit).map((item, index) => (
    <Appear
      key={item.id}
      role="presentation"
      leaves
      from={wide ? 'up' : 'side'}
      index={index}
      style={wide ? styles.cell : styles.tile}
    >
      <IngredientTile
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
    </Appear>
  ));
  return (
    <Section
      title="Use first"
      aside={
        items.length > limit && (
          <Button variant="text" label="See all" subject="food to use first" href="/kitchen" />
        )
      }
    >
      {wide ? (
        <View role="list" aria-label="Use first" style={styles.lines}>
          {tiles}
        </View>
      ) : (
        <ScrollView
          horizontal
          role="list"
          aria-label="Use first"
          showsHorizontalScrollIndicator={false}
          style={styles.strip}
          contentContainerStyle={styles.stripContent}
        >
          {tiles}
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
  stripContent: { paddingHorizontal: spacing.lg, gap: spacing.md },
  tile: { width: 156 },
  lines: { flexDirection: 'row', flexWrap: 'wrap', margin: -5 },
  cell: { width: '25%', padding: 5 },
  action: { paddingHorizontal: spacing.md },
});
