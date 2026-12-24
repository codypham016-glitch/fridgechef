import { useRouter } from 'expo-router';
import Pencil from 'lucide-react-native/icons/pencil';
import Square from 'lucide-react-native/icons/square';
import SquareCheck from 'lucide-react-native/icons/square-check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { IconButton } from '@/components/common/icon-button';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, spacing } from '@/constants/theme';
import { formatQuantity } from '@/features/inventory/quantity';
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
  const bought = item.is_purchased;
  const quantity = formatQuantity(item);
  const stock = bought ? null : props.stock;
  const Box = bought ? SquareCheck : Square;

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
        <Box size={22} color={bought ? colors.inkSoft : colors.ink} aria-hidden />
        <View style={styles.text}>
          <AppText color={bought ? 'inkSoft' : 'ink'} style={bought && styles.crossedOff}>
            {item.ingredient_name}
          </AppText>
          {stock && <AppText variant="fine">{stock}</AppText>}
        </View>
        {quantity && (
          <AppText variant="mono" style={[styles.quantity, bought && styles.crossedOff]}>
            {quantity}
          </AppText>
        )}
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
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  active: { backgroundColor: colors.raised },
  text: { flex: 1, minWidth: 0 },
  crossedOff: { textDecorationLine: 'line-through' },
  quantity: { flexShrink: 1, maxWidth: '45%', textAlign: 'right' },
});
