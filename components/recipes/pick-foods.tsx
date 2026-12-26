import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Touchable } from '@/components/common/touchable';
import { FoodPicture, tileColor } from '@/components/inventory/food-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { isLeftovers } from '@/features/cooking/leftovers';
import { usableFoods } from '@/features/inventory/freshness';
import type { StockItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';

const VISIBLE = 24;
const MAX_PICKED = 3;

/** Tap up to three foods to see what they can become together. What is due soonest comes first. */
export function PickFoods(props: {
  stock: readonly StockItem[];
  today: DateKey;
  /** Ids of the food. */
  value: readonly string[];
  onChange: (value: readonly string[]) => void;
}) {
  const { value, onChange } = props;
  const foods = usableFoods(props.stock, props.today)
    .filter(({ name }) => !isLeftovers(name))
    .slice(0, VISIBLE);
  if (foods.length < 2) return null;
  const full = value.length >= MAX_PICKED;
  return (
    <View role="group" aria-label="Cook with">
      <View style={styles.heading}>
        <View style={styles.words}>
          <AppText variant="heading" headingLevel={2}>
            What do you want to use?
          </AppText>
          <AppText color="inkSoft">Tap up to {MAX_PICKED} foods from your kitchen.</AppText>
        </View>
        {value.length > 0 && (
          <Button variant="text" label="Clear" subject="chosen food" onPress={() => onChange([])} />
        )}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
        contentContainerStyle={styles.foods}
      >
        {foods.map(({ id, name, category }) => {
          const chosen = value.includes(id);
          return (
            <Touchable
              key={id}
              squish
              role="checkbox"
              aria-checked={chosen}
              accessibilityLabel={name}
              disabled={full && !chosen}
              onPress={() => onChange(chosen ? value.filter((one) => one !== id) : [...value, id])}
              baseStyle={[styles.food, full && !chosen && styles.off]}
            >
              <View
                style={[
                  styles.round,
                  { backgroundColor: tileColor(name, category) },
                  chosen && styles.chosen,
                ]}
              >
                <FoodPicture name={name} category={category} size={52} mood="happy" />
              </View>
              <AppText
                variant={chosen ? 'strong' : 'label'}
                color="ink"
                numberOfLines={2}
                style={styles.name}
              >
                {name}
              </AppText>
            </Touchable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md },
  words: { flex: 1, minWidth: 0 },
  strip: { marginHorizontal: -spacing.lg, marginTop: spacing.md },
  foods: { paddingHorizontal: spacing.lg, gap: spacing.sm },
  food: { width: 84, alignItems: 'center', gap: spacing.xs },
  off: { opacity: 0.45 },
  round: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  chosen: { borderColor: colors.forest },
  name: { textAlign: 'center', fontSize: 14, lineHeight: 17 },
});
