import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { pickForToday } from '@/features/recipes/browse';
import { useRecipeCards } from '@/features/recipes/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { DateKey } from '@/utils/dates';

import { RecipeCard } from './recipe-card';

/** The recipes that fit today best, the first one large. Says nothing while loading or offline: Recipes does. */
export function TodayRecipes({ today }: { today: DateKey }) {
  const { preferences } = useAccount();
  const { cards, stock } = useRecipeCards(today);
  const wide = useBreakpoint() !== 'mobile';
  if (!cards || !stock) return null;
  const picks = pickForToday(cards, preferences, 3);
  return (
    <Section
      title="Cook today"
      space="none"
      aside={
        picks.length > 0 && (
          <Button variant="text" label="See all" subject="recipes" href="/recipes" />
        )
      }
    >
      {picks.length === 0 ? (
        <View style={styles.invite}>
          <AppText>Get ideas from what you already have.</AppText>
          <Button label="Find recipes" href="/recipes/find" style={styles.start} />
        </View>
      ) : (
        <View role="list" aria-label="Cook today" style={styles.list}>
          <RecipeCard card={picks[0]!} stock={stock} lead={wide ? 'beside' : 'stacked'} />
          {picks.length > 1 && (
            <View role="presentation" style={styles.row}>
              {picks.slice(1).map((card) => (
                <View key={card.recipe.id} role="presentation" style={styles.pick}>
                  <RecipeCard card={card} stock={stock} />
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </Section>
  );
}

const styles = StyleSheet.create({
  invite: {
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  start: { alignSelf: 'flex-start' },
  list: { gap: spacing.md },
  row: { flexDirection: 'row', gap: spacing.lg },
  pick: { flex: 1, minWidth: 0 },
});
