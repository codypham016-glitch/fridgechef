import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { spacing } from '@/constants/theme';
import { findFood, type Nutrient } from '@/features/nutrition/foods';
import { formatTotal, recipeNutrition, type Total } from '@/features/nutrition/recipe';
import type { Recipe } from '@/services/recipes';

const labels: readonly { value: Nutrient; label: string }[] = [
  { value: 'protein', label: 'Protein' },
  { value: 'carbs', label: 'Carbohydrates' },
  { value: 'fiber', label: 'Fiber' },
  { value: 'fat', label: 'Fat' },
  { value: 'saturatedFat', label: 'Saturated fat' },
  { value: 'sodium', label: 'Sodium' },
];

export function NutrientRows(props: { label: string; totals: Record<Nutrient, Total> }) {
  return (
    <ListCard label={props.label}>
      {labels.map(({ value, label }) => (
        <ListRow
          key={value}
          title={label}
          end={<AppText variant="label">{formatTotal(value, props.totals[value])}</AppText>}
        />
      ))}
    </ListCard>
  );
}

/** One serving of a recipe, added up from its ingredients. Says what it couldn't count. */
export function NutritionFacts({ recipe }: { recipe: Recipe }) {
  const { perServing, unknown } = recipeNutrition(recipe);
  return (
    <Section title="Nutrition, estimated">
      <View style={styles.part}>
        {perServing ? (
          <NutrientRows label="In one serving" totals={perServing} />
        ) : (
          <AppText>We don&apos;t know enough about these ingredients to say.</AppText>
        )}
        <AppText variant="fine">
          {[
            perServing && `For one of ${recipe.servings} servings. Salt you add isn't counted.`,
            unknown.length > 0 && `Not counted: ${unknown.join(', ')}.`,
            'Added sugar: no reliable data.',
          ]
            .filter(Boolean)
            .join(' ')}
        </AppText>
        <Button variant="text" label="About nutrition" href="/nutrition" />
      </View>
    </Section>
  );
}

/** What 100 g of a food at home contains. Shows nothing for food without a value. */
export function FoodValues({ name }: { name: string }) {
  const food = findFood(name);
  if (!food) return null;
  return (
    <Section title="Nutrition in 100 g">
      <View style={styles.part}>
        <ListCard label="Nutrition in 100 g">
          {labels.map(({ value, label }) => {
            const amount = food.per100[value];
            return (
              <ListRow
                key={value}
                title={label}
                end={
                  <AppText variant="label">
                    {amount === null ? 'Not known' : formatTotal(value, { amount, atLeast: false })}
                  </AppText>
                }
              />
            );
          })}
        </ListCard>
        <AppText variant="fine">
          An estimate for this kind of food. The label on your package is more exact.
        </AppText>
        <Button variant="text" label="About nutrition" href="/nutrition" />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({ part: { gap: spacing.sm } });
