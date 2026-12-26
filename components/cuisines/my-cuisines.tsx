import { ScrollView, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { useCookedMeals } from '@/features/cooking/queries';
import { allCuisines, chosenCuisines } from '@/features/cuisines/cuisine-of';
import { describeProgress, dishesOf, progressIn } from '@/features/cuisines/cuisines';
import type { RecipeCard } from '@/features/recipes/browse';

import { CuisineTile } from './cuisine-tile';

/** The cuisines someone specializes in, or every one of them to choose from. */
export function MyCuisines({ cards }: { cards: readonly RecipeCard[] }) {
  const { preferences } = useAccount();
  const history = useCookedMeals().data ?? [];
  const chosen = chosenCuisines(preferences);
  const title = chosen.length > 0 ? 'Your cuisines' : 'Pick a cuisine to get good at';
  return (
    <Section
      title={title}
      space="none"
      aside={<Button variant="text" label="See all" subject="cuisines" href="/cuisines" />}
    >
      <ScrollView
        horizontal
        role="list"
        aria-label={title}
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
        contentContainerStyle={styles.row}
      >
        {(chosen.length > 0 ? chosen : allCuisines).map((cuisine) => {
          const dishes = dishesOf(cards, cuisine.id);
          return (
            <View key={cuisine.id} role="listitem" style={styles.cell}>
              <CuisineTile
                cuisine={cuisine}
                detail={describeProgress(progressIn(dishes, history).done, dishes.length)}
              />
            </View>
          );
        })}
      </ScrollView>
    </Section>
  );
}

const styles = StyleSheet.create({
  strip: { marginHorizontal: -spacing.lg },
  row: { paddingHorizontal: spacing.lg, gap: spacing.md },
  cell: { width: 168 },
});
