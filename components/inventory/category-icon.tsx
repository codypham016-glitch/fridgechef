import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/constants/theme';
import { ingredientCategories } from '@/features/inventory/options';
import type { IngredientCategory } from '@/services/inventory';

export function CategoryIcon({
  category,
  size = 40,
}: {
  category: IngredientCategory;
  size?: number;
}) {
  const { icon: Icon } = ingredientCategories[category];
  return (
    <View style={[styles.tile, { width: size, height: size }]}>
      <Icon size={size * 0.55} color={colors.forest} aria-hidden />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderRadius: radius.control - 2,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
