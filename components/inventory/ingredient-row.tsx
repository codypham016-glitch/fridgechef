import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import { formatQuantity } from '@/features/inventory/ingredient-form';
import { ingredientCategories } from '@/features/inventory/options';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { CategoryIcon } from './category-icon';
import { FreshnessTag } from './freshness-tag';

export function IngredientRow({ ingredient, today }: { ingredient: Ingredient; today: DateKey }) {
  const details = [
    ingredient.brand,
    formatQuantity(ingredient),
    ingredientCategories[ingredient.category].label,
  ];
  const mobile = useBreakpoint() === 'mobile';
  const tag = ingredient.expiration_date && (
    <FreshnessTag expirationDate={ingredient.expiration_date} today={today} />
  );
  return (
    <View role="listitem" style={styles.item}>
      <Touchable
        href={{ pathname: '/ingredients/[id]', params: { id: ingredient.id } }}
        baseStyle={styles.row}
        hoverStyle={styles.hover}
        pressedStyle={styles.hover}
      >
        <CategoryIcon category={ingredient.category} />
        <View style={styles.text}>
          <AppText variant="bodyStrong">{ingredient.name}</AppText>
          <AppText variant="caption" color="inkMuted">
            {details.filter(Boolean).join(' · ')}
          </AppText>
          {/* Beside the name there is no room for both on a phone. */}
          {mobile && tag && <View style={styles.tagBelow}>{tag}</View>}
        </View>
        {!mobile && tag}
        <ChevronRight size={18} color={colors.inkMuted} aria-hidden />
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    marginHorizontal: -spacing.sm,
    borderRadius: radius.control,
  },
  hover: { backgroundColor: colors.sage },
  text: { flex: 1 },
  tagBelow: { alignSelf: 'flex-start', marginTop: spacing.xs },
});
