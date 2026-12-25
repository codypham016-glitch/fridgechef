import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { colors, radius, spacing } from '@/constants/theme';
import type { IngredientCategory } from '@/services/inventory';

import { FoodPicture } from './food-picture';

const examples: readonly [string, IngredientCategory][] = [
  ['Eggs', 'eggs'],
  ['Tomatoes', 'vegetables'],
  ['Milk', 'dairy'],
  ['Lemons', 'fruits'],
];

/** The first thing people see, so it shows what the kitchen will look like. */
export function EmptyKitchen() {
  return (
    <View style={styles.card}>
      <View style={styles.pictures}>
        {examples.map(([name, category]) => (
          <FoodPicture key={name} name={name} category={category} size={60} mood="happy" />
        ))}
      </View>
      <AppText variant="heading" headingLevel={2} style={styles.center}>
        What&apos;s in your kitchen?
      </AppText>
      <AppText style={styles.center}>Start with three things you want to use up.</AppText>
      <View style={styles.actions}>
        <Button label="Add ingredient" href="/ingredients/new" />
        <Button variant="secondary" label="Add several" href="/ingredients/several" />
        <Button variant="text" label="Watch the tour" href="/tour" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xxl,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  pictures: { flexDirection: 'row', gap: spacing.sm },
  center: { textAlign: 'center' },
  actions: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
  },
});
