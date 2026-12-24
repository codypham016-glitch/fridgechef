import Check from 'lucide-react-native/icons/check';
import CircleHelp from 'lucide-react-native/icons/circle-question-mark';
import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ListRow } from '@/components/common/list';
import { FoodPicture } from '@/components/inventory/food-picture';
import { colors, spacing } from '@/constants/theme';
import { describeDate } from '@/features/inventory/freshness';
import { categoryOf, type MatchedIngredient, type Status } from '@/features/recipes/match';
import { formatAmount } from '@/features/recipes/units';
import type { StockItem } from '@/services/shopping';
import { addDays, type DateKey } from '@/utils/dates';

const icons: Record<Status, LucideIcon | null> = {
  have: Check,
  check: CircleHelp,
  past: CircleHelp,
  short: ShoppingBasket,
  missing: ShoppingBasket,
  staple: null,
};

function describeStatus(item: MatchedIngredient, today: DateKey): string | null {
  const due =
    item.daysLeft === null ? '' : `, ${describeDate(addDays(today, item.daysLeft), today)}`;
  switch (item.status) {
    case 'have':
      return `You have this${due}`;
    case 'check':
      return `You have some, check it's enough${due}`;
    case 'short':
      return `You have ${formatAmount(item.atHome, item.unit)}`;
    case 'past':
      return 'Yours is past its date';
    case 'missing':
      return item.is_essential ? 'You need this' : 'You don’t have this';
    case 'staple':
      return null;
  }
}

/** One ingredient: how much goes in, whether it is at home, and what could replace it. */
export function IngredientLine(props: {
  item: MatchedIngredient;
  stock: readonly StockItem[];
  today: DateKey;
}) {
  const { item } = props;
  const status = describeStatus(item, props.today);
  const Icon = icons[item.status];
  const amount = formatAmount(item.needed, item.unit) ?? 'to taste';
  return (
    <ListRow
      title={item.is_essential ? item.ingredient_name : `${item.ingredient_name} (optional)`}
      start={
        <FoodPicture
          name={item.ingredient_name}
          category={categoryOf(item.ingredient_name, props.stock)}
          size={44}
        />
      }
      detail={
        <>
          {status && Icon && (
            <View style={styles.status}>
              <Icon
                size={15}
                strokeWidth={2.4}
                color={item.status === 'have' ? colors.forest : colors.inkSoft}
                aria-hidden
              />
              <AppText
                variant="label"
                color={item.status === 'have' ? 'forest' : 'inkSoft'}
                style={styles.fill}
              >
                {status}
              </AppText>
            </View>
          )}
          {item.swap && <AppText variant="fine">Or use {item.swap}</AppText>}
        </>
      }
      end={<AppText variant="label">{amount}</AppText>}
    />
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  fill: { flex: 1 },
});
