import { StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';
import { ingredientCategories } from '@/features/inventory/options';
import type { IngredientCategory } from '@/services/inventory';

const shelves: readonly { category: IngredientCategory; width: number; height: number }[][] = [
  [
    { category: 'dairy', width: 64, height: 104 },
    { category: 'eggs', width: 104, height: 64 },
    { category: 'condiments', width: 60, height: 84 },
  ],
  [
    { category: 'vegetables', width: 112, height: 76 },
    { category: 'fruits', width: 76, height: 76 },
    { category: 'seafood', width: 92, height: 56 },
  ],
];

/** Decorative stocked shelves, drawn from the same parts as the "Use first" shelf. */
export function ShelfIllustration() {
  return (
    <View aria-hidden style={styles.cabinet}>
      {shelves.map((items, index) => (
        <View key={index}>
          <View style={styles.items}>
            {items.map(({ category, width, height }) => {
              const { icon: Icon } = ingredientCategories[category];
              const highlighted = category === 'fruits' || category === 'dairy';
              return (
                <View
                  key={category}
                  style={[styles.item, highlighted && styles.highlighted, { width, height }]}
                >
                  <Icon size={30} color={colors.forestDeep} />
                </View>
              );
            })}
          </View>
          <View style={styles.board} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cabinet: { maxWidth: 400, gap: spacing.xxl },
  items: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    minHeight: 110,
    paddingHorizontal: spacing.md,
  },
  item: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlighted: { backgroundColor: colors.amber },
  board: { height: 8, borderRadius: 2, backgroundColor: colors.forestDeep },
});
