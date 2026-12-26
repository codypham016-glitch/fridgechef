import Check from 'lucide-react-native/icons/check';
import CircleHelp from 'lucide-react-native/icons/circle-question-mark';
import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ListRow } from '@/components/common/list';
import { FoodPicture } from '@/components/inventory/food-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { describeDate } from '@/features/inventory/freshness';
import {
  categoryOf,
  matchKey,
  STAPLES,
  type MatchedIngredient,
  type Status,
} from '@/features/recipes/match';
import { swapsFor } from '@/features/recipes/swaps';
import { formatAmount } from '@/features/recipes/units';
import type { StockItem } from '@/services/shopping';
import { addDays, type DateKey } from '@/utils/dates';

const icons: Record<Status, LucideIcon> = {
  have: Check,
  check: CircleHelp,
  past: CircleHelp,
  short: ShoppingBasket,
  missing: ShoppingBasket,
  staple: Check,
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
      // Nobody needs to hear that they have water.
      return STAPLES.has(matchKey(item.ingredient_name)) ? null : 'You always have this';
  }
}

/** One ingredient: how much goes in, whether it is at home, and what could replace it. */
export function IngredientLine(props: {
  item: MatchedIngredient;
  stock: readonly StockItem[];
  today: DateKey;
  limits: Parameters<typeof swapsFor>[2];
}) {
  const { item } = props;
  const status = describeStatus(item, props.today);
  const Icon = icons[item.status];
  const here = item.status === 'have' || item.status === 'staple';
  const [swap] = here ? [] : swapsFor(item.ingredient_name, props.stock, props.limits, props.today);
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
          {status && (
            <View style={styles.status}>
              <Icon
                size={15}
                strokeWidth={2.4}
                color={here ? colors.leaf : colors.inkSoft}
                aria-hidden
              />
              <AppText variant="label" color={here ? 'leaf' : 'inkSoft'} style={styles.fill}>
                {status}
              </AppText>
            </View>
          )}
          {swap ? (
            <View style={[styles.swap, swap.atHome && styles.swapHere]}>
              <AppText variant="label" color="ink">
                Or use {swap.use.toLowerCase()}
                {swap.atHome && ', which you have'}
              </AppText>
              <AppText variant="fine">
                {swap.how}. {swap.effect}
              </AppText>
            </View>
          ) : (
            item.swap && <AppText variant="fine">Or use {item.swap}</AppText>
          )}
        </>
      }
      end={<AppText variant="label">{amount}</AppText>}
    />
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs + 2 },
  fill: { flex: 1 },
  swap: { marginTop: spacing.xs },
  swapHere: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    backgroundColor: colors.forestTint,
  },
});
