import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Appear } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { stickersOf } from '@/components/recipes/recipe-card';
import { RecipePicture } from '@/components/recipes/recipe-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { chosenCuisines } from '@/features/cuisines/cuisine-of';
import { usePlan } from '@/features/planner/queries';
import { useRecipeCards } from '@/features/recipes/queries';
import { choicesFor, reasonsFor } from '@/features/today/today';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { RecipeMeal } from '@/services/recipes';
import type { DateKey } from '@/utils/dates';

/**
 * One answer to "what's for dinner?", with the reasons. "Something else" brings the next one, so nobody
 * has to read a list. Says nothing while loading or offline: Recipes does.
 */
export function NextMeal({ today, meal }: { today: DateKey; meal: RecipeMeal }) {
  const { preferences } = useAccount();
  const { cards, stock } = useRecipeCards(today);
  const plan = usePlan(today);
  const wide = useBreakpoint() !== 'mobile';
  const [turn, setTurn] = useState(0);
  if (!cards || !stock || plan.isPending) return null;

  const plannedIds = (plan.data ?? [])
    .filter((one) => one.scheduled_date === today && !one.cooked_at)
    .map((one) => one.recipe.id);
  const favorites = chosenCuisines(preferences);
  const choices = choicesFor(cards, preferences, meal, plannedIds, favorites);
  if (choices.length === 0) {
    return (
      <View style={[styles.panel, styles.alone]}>
        <AppText variant="title" color="white" headingLevel={2}>
          Let&apos;s find something to cook
        </AppText>
        <AppText color="forestSoft">Recipes that use what you already have.</AppText>
        <View style={styles.actions}>
          <Button variant="accent" label="Find recipes" href="/recipes/find" />
        </View>
      </View>
    );
  }
  const at = turn % choices.length;
  const card = choices[at]!;
  const { recipe } = card;
  const page = { pathname: '/recipes/[id]', params: { id: recipe.id } } as const;
  const planned = plannedIds.includes(recipe.id);
  return (
    <View role="region" aria-label="Your next meal" style={[styles.panel, wide && styles.wide]}>
      <Appear key={recipe.id} from="side" style={wide && styles.half}>
        <Touchable
          href={page}
          accessibilityLabel={`See the recipe for ${recipe.title}`}
          hoverStyle={styles.dim}
          pressedStyle={styles.dim}
        >
          <RecipePicture recipe={recipe} stickers={stickersOf(card)} ratio={wide ? 1.28 : 1.35} />
        </Touchable>
      </Appear>
      <View style={[styles.words, wide && styles.half]}>
        <View aria-live="polite" style={styles.said}>
          <AppText variant={wide ? 'display' : 'title'} color="white" headingLevel={2}>
            {recipe.title}
          </AppText>
          {reasonsFor(card, planned, favorites).map((reason) => (
            <View key={reason} style={styles.reason}>
              <Check size={18} strokeWidth={3} color={colors.header} aria-hidden />
              <AppText variant="strong" color="white" style={styles.fill}>
                {reason}
              </AppText>
            </View>
          ))}
        </View>
        <View style={styles.actions}>
          <Button
            variant="accent"
            label="Cook this"
            subject={recipe.title}
            href={{ pathname: '/cooking/[id]', params: { id: recipe.id } }}
          />
          {choices.length > 1 && (
            <Button onDark label="Something else" onPress={() => setTurn(at + 1)} />
          )}
        </View>
        {choices.length > 1 && (
          <AppText variant="label" color="forestSoft">
            Idea {at + 1} of {choices.length}
          </AppText>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: radius.sheet, padding: spacing.md, backgroundColor: colors.forest },
  alone: { padding: spacing.xl, gap: spacing.sm },
  wide: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.lg },
  half: { flex: 1, minWidth: 0 },
  words: {
    justifyContent: 'center',
    gap: spacing.lg,
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  said: { gap: spacing.sm },
  reason: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  fill: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  dim: { opacity: 0.92 },
});
