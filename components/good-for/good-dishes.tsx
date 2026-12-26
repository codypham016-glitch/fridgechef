import { View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Grid } from '@/components/common/grid';
import { Section } from '@/components/common/list';
import { RecipeCard } from '@/components/recipes/recipe-card';
import type { FoodFact } from '@/constants/food-facts';
import { spacing } from '@/constants/theme';
import { goodDishes } from '@/features/good-for/good-for';
import { useRecipeCards } from '@/features/recipes/queries';
import type { DateKey } from '@/utils/dates';

/** Dishes worth encouraging, with these foods in them when a topic is given. */
export function GoodDishes(props: {
  title: string;
  facts?: readonly FoodFact[];
  limit: number;
  today: DateKey;
}) {
  const { cards, stock } = useRecipeCards(props.today);
  if (!cards || !stock) return null;
  const dishes = goodDishes(cards, props.facts ?? null, props.limit);
  if (dishes.length === 0) return null;
  return (
    <Section title={props.title} space="xxl">
      <View style={{ gap: spacing.lg }}>
        <AppText>
          Each has vegetables, fruit, beans or fish in it, and none is heavy on butter, cream or
          cheese.
        </AppText>
        <Grid large label={props.title}>
          {dishes.map((card) => (
            <RecipeCard key={card.recipe.id} card={card} stock={stock} />
          ))}
        </Grid>
      </View>
    </Section>
  );
}
