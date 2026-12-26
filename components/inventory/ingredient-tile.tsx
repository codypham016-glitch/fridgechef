import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Fidget } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { fonts, spacing } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';
import { freshnessStatus } from '@/features/inventory/freshness';
import { nameAndBrand } from '@/features/inventory/ingredient-form';
import { formatQuantity } from '@/features/inventory/quantity';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';

import { DateMark } from './date-mark';
import { FoodDrawing } from './food-drawing';
import { foodLooks } from './food-picture';
import { SHELF_HEIGHT } from './shelf';

const DRAWING = 78;

/** An ingredient standing on a shelf: how long it has, what it is, and how much there is. */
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
  const drawing = findDrawing(name);
  const { icon: Icon, color } = foodLooks[ingredient.category];
  const food = drawing ? (
    <FoodDrawing drawing={drawing} size={DRAWING} mood={mood} />
  ) : (
    <Icon size={DRAWING * 0.7} color={color.line} strokeWidth={1.75} aria-hidden />
  );
  return (
    <View role="listitem" style={styles.tile}>
      <Touchable
        squish
        href={{ pathname: '/ingredients/[id]', params: { id: ingredient.id } }}
        baseStyle={styles.link}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <View aria-hidden style={styles.picture}>
          {mood === 'worried' ? (
            <Fidget move="shiver" index={name.length % 5}>
              {food}
            </Fidget>
          ) : (
            food
          )}
        </View>
        <View style={styles.text}>
          <AppText numberOfLines={2} style={styles.name}>
            {name}
          </AppText>
          {brand && (
            <AppText variant="fine" color="ink" numberOfLines={1} style={styles.center}>
              {brand}
            </AppText>
          )}
          {quantity && (
            <AppText variant="label" color="ink" style={styles.center}>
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
  tile: { flexGrow: 1, alignItems: 'stretch' },
  link: { flexGrow: 1 },
  active: { opacity: 0.8 },
  /** The drawings have a little air under them, so they sink onto the shelf. */
  picture: {
    height: SHELF_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginBottom: 7,
    transform: [{ translateY: 6 }],
  },
  badge: { position: 'absolute', top: spacing.sm, left: 4, right: 4, alignItems: 'center' },
  text: { paddingHorizontal: 6, paddingTop: spacing.sm, paddingBottom: spacing.md, gap: 1 },
  name: { fontFamily: fonts.display, fontSize: 16, lineHeight: 19, textAlign: 'center' },
  center: { textAlign: 'center' },
});
