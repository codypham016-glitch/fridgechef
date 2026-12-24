import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors, spacing } from '@/constants/theme';
import { formatQuantity } from '@/features/inventory/ingredient-form';
import { ingredientCategories } from '@/features/inventory/options';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { CategoryIcon } from './category-icon';
import { FreshnessTag } from './freshness-tag';

export function IngredientRow({ ingredient, today }: { ingredient: Ingredient; today: DateKey }) {
  const details = [formatQuantity(ingredient), ingredientCategories[ingredient.category].label];
  return (
    <View role="listitem" style={styles.row}>
      <CategoryIcon category={ingredient.category} />
      <View style={styles.text}>
        <AppText variant="bodyStrong">{ingredient.name}</AppText>
        <AppText variant="caption" color="inkMuted">
          {details.filter(Boolean).join(' · ')}
        </AppText>
      </View>
      {ingredient.expiration_date && (
        <FreshnessTag expirationDate={ingredient.expiration_date} today={today} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  text: { flex: 1 },
});
