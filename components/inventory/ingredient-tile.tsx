import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import { formatQuantity } from '@/features/inventory/quantity';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { DateMark } from './date-mark';
import { FoodPicture } from './food-picture';

/** An ingredient at a glance: its picture, how long it has, and how much there is. */
export function IngredientTile(props: {
  ingredient: Ingredient;
  today: DateKey;
  /** Under the text, outside the link. */
  action?: ReactNode;
}) {
  const { ingredient, today } = props;
  const { name, expiration_date: date } = ingredient;
  const quantity = formatQuantity(ingredient);
  return (
    <View role="listitem" style={styles.tile}>
      <Touchable
        href={{ pathname: '/ingredients/[id]', params: { id: ingredient.id } }}
        baseStyle={styles.link}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <FoodPicture badged={date !== null} name={name} category={ingredient.category} />
        <View style={styles.text}>
          <AppText variant="strong" numberOfLines={2} style={styles.name}>
            {name}
          </AppText>
          {quantity && <AppText variant="label">{quantity}</AppText>}
        </View>
        {/* After the text, so screen readers start with the name. */}
        {date && (
          <View style={styles.badge}>
            <DateMark brief date={date} today={today} />
          </View>
        )}
      </Touchable>
      {props.action}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
    overflow: 'hidden',
  },
  link: { flexGrow: 1 },
  active: { opacity: 0.9 },
  badge: { position: 'absolute', top: spacing.sm, left: spacing.sm, right: spacing.sm },
  text: { padding: spacing.md, gap: 2 },
  name: { fontSize: 15, lineHeight: 20 },
});
