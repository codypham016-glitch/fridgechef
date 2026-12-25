import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { fonts, radius, spacing } from '@/constants/theme';
import { freshnessStatus } from '@/features/inventory/freshness';
import { nameAndBrand } from '@/features/inventory/ingredient-form';
import { formatQuantity } from '@/features/inventory/quantity';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { DateMark } from './date-mark';
import { FoodPicture, tileColor } from './food-picture';

/** An ingredient at a glance: its picture, how long it has, and how much there is. */
export function IngredientTile(props: {
  ingredient: Ingredient;
  today: DateKey;
  /** Under the text, outside the link. */
  action?: ReactNode;
}) {
  const { ingredient, today } = props;
  const { expiration_date: date } = ingredient;
  const { name, brand } = nameAndBrand(ingredient);
  const status = date && freshnessStatus(date, today);
  // Food past its date gets no face: what to do with it is for people to decide.
  const mood = status === 'past' ? undefined : status === 'approaching' ? 'worried' : 'happy';
  const quantity = formatQuantity(ingredient);
  return (
    <View
      role="listitem"
      style={[styles.tile, { backgroundColor: tileColor(name, ingredient.category) }]}
    >
      <Touchable
        squish
        href={{ pathname: '/ingredients/[id]', params: { id: ingredient.id } }}
        baseStyle={styles.link}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <FoodPicture
          badged={date !== null}
          name={name}
          category={ingredient.category}
          mood={mood}
        />
        <View style={styles.text}>
          <AppText variant="strong" numberOfLines={2} style={styles.name}>
            {name}
          </AppText>
          {brand && (
            <AppText variant="fine" color="ink" numberOfLines={1}>
              {brand}
            </AppText>
          )}
          {quantity && (
            <AppText variant="label" color="ink">
              {quantity}
            </AppText>
          )}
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
    overflow: 'hidden',
  },
  link: { flexGrow: 1 },
  active: { opacity: 0.9 },
  badge: { position: 'absolute', top: spacing.sm, left: spacing.sm, right: spacing.sm },
  text: { paddingHorizontal: spacing.sm + 2, paddingBottom: spacing.md, gap: 2 },
  name: { fontFamily: fonts.display, fontSize: 16, lineHeight: 19 },
});
