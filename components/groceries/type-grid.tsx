import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { GRID_GAP, useGridColumns } from '@/components/common/grid';
import { FoodToggle } from '@/components/inventory/food-toggles';
import { spacing } from '@/constants/theme';
import type { Found, Grocery } from '@/features/groceries/catalog';
import type { Pick } from '@/features/groceries/basket';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { BrandPicker } from './brand-picker';

/** Types of food to tick. The one ticked last asks for its brand, right under its line. */
export function TypeGrid(props: {
  label: string;
  items: readonly Found[];
  picks: readonly Pick[];
  /** Whose brand is being asked for. */
  asking: string | null;
  /** Says so when something is already here. */
  noteFor: (grocery: Grocery) => string | null;
  onToggle: (found: Found) => void;
  onBrand: (key: string, brand: string | null) => void;
  /** Shows two lines, and the rest when asked. */
  folded?: boolean;
}) {
  const { items, picks } = props;
  const columns = useGridColumns();
  const mobile = useBreakpoint() === 'mobile';
  const [all, setAll] = useState(false);
  const limit = props.folded && !all ? columns * 2 : Infinity;
  const pickOf = (key: string) => picks.find((pick) => pick.key === key);
  // One more tile takes no more room than a button that says so.
  const shown =
    items.length <= limit + 1
      ? items
      : items.filter(({ grocery }, index) => index < limit || pickOf(grocery.key));
  const asked = shown.find(({ grocery }) => grocery.key === props.asking)?.grocery;
  const askedPick = asked && pickOf(asked.key);
  const at = shown.findIndex(({ grocery }) => grocery === asked);
  const endOfLine = Math.min(at + columns - (at % columns), shown.length) - 1;
  const picker = asked && askedPick && asked.brands.length > 0 && (
    <View key="brand" style={[styles.cell, styles.line]}>
      <BrandPicker
        key={asked.key}
        name={asked.name}
        brands={asked.brands}
        value={askedPick.brand}
        onChange={(brand) => props.onBrand(asked.key, brand)}
      />
    </View>
  );
  return (
    <View>
      <View role="group" aria-label={props.label} style={styles.grid}>
        {shown.map((found, index) => {
          const { grocery } = found;
          const pick = pickOf(grocery.key);
          const tile = (
            <View key={grocery.key} style={[styles.cell, { width: `${100 / columns}%` }]}>
              <FoodToggle
                name={grocery.name}
                category={grocery.category}
                note={pick?.brand ?? found.brand ?? props.noteFor(grocery)}
                chosen={pick !== undefined}
                size={mobile ? 80 : 100}
                onPress={() => props.onToggle(found)}
              />
            </View>
          );
          return picker && index === endOfLine ? [tile, picker] : tile;
        })}
      </View>
      {shown.length < items.length && (
        <Button
          variant="text"
          label={`Show all ${items.length}`}
          subject={props.label}
          onPress={() => setAll(true)}
          style={styles.more}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -GRID_GAP / 2 },
  cell: { padding: GRID_GAP / 2 },
  line: { width: '100%' },
  more: { marginTop: spacing.sm },
});
