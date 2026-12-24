import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { CheckMark } from '@/components/common/check-mark';
import { Field } from '@/components/common/field';
import { Touchable } from '@/components/common/touchable';
import { FoodPicture } from '@/components/inventory/food-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { describeDateBriefly } from '@/features/inventory/freshness';
import { MAX_CHOSEN } from '@/features/recipes/wishes';
import type { StockItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';

const VISIBLE = 6;

/** Tap the food to cook with. What should be used soonest comes first. */
export function FoodChooser(props: {
  foods: readonly StockItem[];
  today: DateKey;
  value: readonly string[];
  onChange: (value: string[]) => void;
}) {
  const { foods, value } = props;
  const [showAll, setShowAll] = useState(false);
  // Chosen ones stay in view, or a food picked on another page would be hidden.
  const visible = foods.filter(
    (food, index) => showAll || index < VISIBLE || value.includes(food.id),
  );
  const full = value.length >= MAX_CHOSEN;

  return (
    <Field
      label="What do you want to use?"
      hint="Leave it open to use anything you have."
      group="group"
    >
      <View style={styles.foods}>
        {visible.map((food) => {
          const chosen = value.includes(food.id);
          return (
            <Touchable
              key={food.id}
              role="checkbox"
              aria-checked={chosen}
              accessibilityLabel={food.name}
              disabled={full && !chosen}
              onPress={() =>
                props.onChange(chosen ? value.filter((id) => id !== food.id) : [...value, food.id])
              }
              baseStyle={[styles.food, chosen && styles.chosen]}
              hoverStyle={styles.hover}
            >
              <FoodPicture name={food.name} category={food.category} size={40} />
              <View style={styles.text}>
                <AppText variant="strong" style={styles.name}>
                  {food.name}
                </AppText>
                {food.expiration_date && (
                  <AppText variant="fine">
                    {describeDateBriefly(food.expiration_date, props.today)}
                  </AppText>
                )}
              </View>
              <CheckMark checked={chosen} />
            </Touchable>
          );
        })}
      </View>
      {!showAll && visible.length < foods.length && (
        <Button
          variant="text"
          label={`Show all ${foods.length}`}
          subject="foods"
          onPress={() => setShowAll(true)}
        />
      )}
    </Field>
  );
}

const styles = StyleSheet.create({
  foods: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  food: {
    flexGrow: 1,
    flexBasis: 230,
    maxWidth: '100%',
    minHeight: 60,
    padding: spacing.sm,
    paddingRight: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.edge,
    backgroundColor: colors.raised,
  },
  chosen: { borderColor: colors.forest, backgroundColor: colors.forestTint },
  hover: { borderColor: colors.ink },
  text: { flex: 1, minWidth: 0 },
  name: { fontSize: 15, lineHeight: 20 },
});
