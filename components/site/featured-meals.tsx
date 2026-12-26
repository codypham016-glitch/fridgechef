import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { IngredientStickers, MealPhotoFrame } from '@/components/recipes/meal-picture';
import { cookbook } from '@/constants/cookbook';
import { mealPhotos } from '@/constants/meal-photos';
import { radius, spacing } from '@/constants/theme';
import { formatMinutes } from '@/features/recipes/browse';
import { useBreakpoint } from '@/hooks/use-breakpoint';

const [first, ...rest] = ['grilled-cheese', 'chicken-soup', 'banana-pancakes'].map((slug) => {
  const recipe = cookbook.find((one) => one.slug === slug)!;
  return { ...recipe, photo: mealPhotos[slug]! };
});

/** Three of our recipes on the front page: one large, two beside it. */
export function FeaturedMeals() {
  const wide = useBreakpoint() !== 'mobile';
  return (
    <View role="list" aria-label="Some of our recipes" style={[styles.meals, wide && styles.row]}>
      <View role="presentation" style={wide && styles.first}>
        <Meal meal={first!} large />
      </View>
      <View role="presentation" style={[styles.rest, wide && styles.second]}>
        {rest.map((meal) => (
          <Meal key={meal.slug} meal={meal} />
        ))}
      </View>
    </View>
  );
}

function Meal({ meal, large }: { meal: NonNullable<typeof first>; large?: boolean }) {
  const essential = meal.ingredients.filter(([, , , optional]) => !optional);
  return (
    <View role="listitem">
      <View style={styles.photo}>
        <MealPhotoFrame photo={meal.photo} ratio={large ? 5 / 4 : 2} />
      </View>
      <View style={styles.edge}>
        <IngredientStickers
          size={large ? 72 : 52}
          foods={essential.map(([, , name]) => ({ name, missing: false }))}
        />
      </View>
      <AppText variant={large ? 'title' : 'heading'} headingLevel={3}>
        {meal.title}
      </AppText>
      <AppText>
        {large ? `${meal.description} ` : ''}
        {formatMinutes(meal.prep + meal.cook)}, {essential.length} ingredients.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  meals: { gap: spacing.xxl },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xxl },
  first: { flex: 1.35, minWidth: 0 },
  second: { flex: 1, minWidth: 0 },
  rest: { gap: spacing.xl },
  photo: { borderRadius: radius.sheet, overflow: 'hidden' },
  edge: { marginTop: -36, marginLeft: spacing.lg, marginBottom: spacing.sm },
});
