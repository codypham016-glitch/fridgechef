import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Grid } from '@/components/common/grid';
import { Section } from '@/components/common/list';
import { Touchable } from '@/components/common/touchable';
import { DateMark } from '@/components/inventory/date-mark';
import { foodLooks, FoodPicture } from '@/components/inventory/food-picture';
import { fonts, radius, spacing } from '@/constants/theme';
import { usableFoods } from '@/features/inventory/freshness';
import type { StockItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';

const VISIBLE = 6;

/** New ideas for one food: what is due soonest comes first. */
export function StartWithFood({ stock, today }: { stock: readonly StockItem[]; today: DateKey }) {
  const foods = usableFoods(stock, today).slice(0, VISIBLE);
  if (foods.length === 0) return null;
  return (
    <Section title="Start with something you have">
      <Grid label="Start with something you have">
        {foods.map(({ id, name, category, expiration_date: date }) => (
          <View
            key={id}
            role="listitem"
            style={[styles.tile, { backgroundColor: foodLooks[category].color.tile }]}
          >
            <Touchable
              squish
              href={{ pathname: '/recipes/find', params: { use: id } }}
              accessibilityLabel={`Find recipes with ${name}`}
              baseStyle={styles.link}
              hoverStyle={styles.active}
              pressedStyle={styles.active}
            >
              <FoodPicture name={name} category={category} size={84} mood="happy" />
              <AppText numberOfLines={2} style={styles.name}>
                {name}
              </AppText>
              {date && (
                <View style={styles.date}>
                  <DateMark brief date={date} today={today} />
                </View>
              )}
            </Touchable>
          </View>
        ))}
      </Grid>
    </Section>
  );
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, borderRadius: radius.card, overflow: 'hidden' },
  link: {
    flexGrow: 1,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  active: { opacity: 0.9 },
  date: { alignSelf: 'center', marginTop: spacing.xs },
  name: { fontFamily: fonts.display, fontSize: 16, lineHeight: 19, textAlign: 'center' },
});
