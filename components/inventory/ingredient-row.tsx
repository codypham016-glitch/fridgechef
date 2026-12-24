import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { LedgerRow } from '@/components/common/ledger';
import { spacing } from '@/constants/theme';
import { formatQuantity } from '@/features/inventory/quantity';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { DateMark } from './date-mark';

export function IngredientRow({ ingredient, today }: { ingredient: Ingredient; today: DateKey }) {
  const { brand, expiration_date: date } = ingredient;
  const quantity = formatQuantity(ingredient);
  return (
    <LedgerRow
      title={ingredient.name}
      href={{ pathname: '/ingredients/[id]', params: { id: ingredient.id } }}
      detail={
        (brand || date) && (
          <View style={styles.detail}>
            {date && <DateMark date={date} today={today} />}
            {brand && <AppText variant="fine">{brand}</AppText>}
          </View>
        )
      }
      end={
        quantity && (
          <AppText variant="mono" style={styles.quantity}>
            {quantity}
          </AppText>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  detail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
    rowGap: spacing.xs,
    marginTop: spacing.xs,
  },
  quantity: { textAlign: 'right' },
});
