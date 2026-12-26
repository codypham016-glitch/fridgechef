import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Section } from '@/components/common/list';
import { Touchable } from '@/components/common/touchable';
import { radius, spacing } from '@/constants/theme';
import { useCookedMeals } from '@/features/cooking/queries';
import { describeMatch, type RecipeCard } from '@/features/recipes/browse';
import { usualsFrom } from '@/features/recipes/usuals';
import { pluralize } from '@/utils/text';

import { RecipePicture } from './recipe-picture';

const VISIBLE = 8;

/** What this home cooks again and again, one tap from the stove. Nothing until something was cooked. */
export function Usuals({ cards }: { cards: readonly RecipeCard[] }) {
  const usuals = usualsFrom(cards, useCookedMeals().data ?? [], VISIBLE);
  if (usuals.length === 0) return null;
  return (
    <Section title="Your usuals" space="none">
      <ScrollView
        horizontal
        role="list"
        aria-label="Your usuals"
        showsHorizontalScrollIndicator={false}
        style={styles.strip}
        contentContainerStyle={styles.row}
      >
        {usuals.map(({ card, times }) => (
          <View key={card.recipe.id} role="listitem">
            <Touchable
              squish
              href={{ pathname: '/recipes/[id]', params: { id: card.recipe.id } }}
              baseStyle={styles.usual}
              hoverStyle={styles.dim}
              pressedStyle={styles.dim}
            >
              <RecipePicture recipe={card.recipe} />
              <View style={styles.words}>
                <AppText variant="strong" numberOfLines={2}>
                  {card.recipe.title}
                </AppText>
                <AppText variant="label">
                  Cooked {pluralize(times, 'time')}. {describeMatch(card.match)}.
                </AppText>
              </View>
            </Touchable>
          </View>
        ))}
      </ScrollView>
    </Section>
  );
}

const styles = StyleSheet.create({
  strip: { marginHorizontal: -spacing.lg },
  row: { paddingHorizontal: spacing.lg, gap: spacing.md },
  usual: { width: 210, borderRadius: radius.card },
  words: { paddingTop: spacing.sm, gap: 2 },
  dim: { opacity: 0.88 },
});
