import { useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import { CheckMark } from '@/components/common/check-mark';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppText } from '@/components/common/app-text';
import { IconButton } from '@/components/common/icon-button';
import { useSpringTo } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, spacing } from '@/constants/theme';
import { FoodPicture } from '@/components/inventory/food-picture';
import { splitBrand } from '@/features/groceries/catalog';
import { formatQuantity } from '@/features/inventory/quantity';
import { kindOf } from '@/features/shopping/list';
import type { ShoppingItem } from '@/services/shopping';

/** One tap anywhere on the line crosses it off. */
export function ItemRow(props: {
  item: ShoppingItem;
  /** What the kitchen already holds, in words. */
  stock: string | null;
  onCrossOff: (bought: boolean) => void;
}) {
  const { item } = props;
  const router = useRouter();
  const spring = useSpringTo('opacity');
  const { name, brand } = splitBrand(item.ingredient_name);
  const bought = item.is_purchased;
  const quantity = formatQuantity(item);
  const stock = bought ? null : props.stock;

  return (
    <View role="listitem" style={styles.item}>
      <Touchable
        role="checkbox"
        aria-checked={bought}
        accessibilityLabel={[item.ingredient_name, quantity, stock].filter(Boolean).join(', ')}
        onPress={() => props.onCrossOff(!bought)}
        baseStyle={styles.line}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <Animated.View style={[{ opacity: bought ? 0.45 : 1 }, spring]}>
          <FoodPicture name={item.ingredient_name} category={kindOf(item).category} size={44} />
        </Animated.View>
        <View style={styles.text}>
          <AppText
            variant="strong"
            color={bought ? 'inkSoft' : 'ink'}
            style={bought && styles.crossedOff}
          >
            {name}
          </AppText>
          {brand && <AppText variant="fine">{brand}</AppText>}
          {quantity && (
            <AppText variant="label" style={bought && styles.crossedOff}>
              {quantity}
            </AppText>
          )}
          {stock && <AppText variant="fine">{stock}</AppText>}
        </View>
        <CheckMark checked={bought} />
      </Touchable>
      <IconButton
        quiet
        icon={Pencil}
        label={`Edit ${item.ingredient_name}`}
        onPress={() => router.push({ pathname: '/shopping/[id]', params: { id: item.id } })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    paddingRight: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_TARGET + 8,
    paddingLeft: spacing.sm,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  active: { backgroundColor: colors.neutral },
  text: { flex: 1, minWidth: 0 },
  crossedOff: { textDecorationLine: 'line-through' },
});
