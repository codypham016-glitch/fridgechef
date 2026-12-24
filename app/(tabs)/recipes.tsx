import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { TabScreen } from '@/components/common/tab-screen';
import { FoodPicture } from '@/components/inventory/food-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { useIngredients } from '@/features/inventory/queries';

const VISIBLE = 12;

/** Recipes and the meal planner will live here. See docs/ROADMAP.md. */
export default function RecipesScreen() {
  const query = useIngredients({ location: null, category: null, search: '', sort: 'date' });
  const ingredients = query.data?.pages.flat().slice(0, VISIBLE) ?? [];
  return (
    <TabScreen title="Recipes">
      <View style={styles.card}>
        <AppText variant="heading" headingLevel={2}>
          Recipes aren&apos;t ready yet
        </AppText>
        <AppText>
          {ingredients.length > 0
            ? "They'll start from what you have, like these."
            : "They'll start from what's in your kitchen."}
        </AppText>
        {ingredients.length > 0 && (
          <View role="list" aria-label="From your kitchen" style={styles.foods}>
            {ingredients.map((item) => (
              <View role="listitem" key={item.id} style={styles.food}>
                <FoodPicture name={item.name} category={item.category} size={36} />
                <AppText style={styles.name}>{item.name}</AppText>
              </View>
            ))}
          </View>
        )}
        <Button label="Add ingredient" href="/ingredients/new" style={styles.action} />
      </View>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.xl,
    gap: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  foods: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginVertical: spacing.sm },
  food: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: spacing.md,
    borderRadius: radius.control,
    backgroundColor: colors.paper,
  },
  name: { flexShrink: 1 },
  action: { alignSelf: 'flex-start' },
});
