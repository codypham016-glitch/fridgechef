import { randomUUID } from 'expo-crypto';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChefSays } from '@/components/common/chef';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote } from '@/components/common/feedback';
import { Section } from '@/components/common/list';
import { Stepper } from '@/components/common/stepper';
import { useToast } from '@/components/common/toast';
import { colors, foodColors, radius, spacing } from '@/constants/theme';
import { CheckRow } from '@/components/common/check-row';
import { useAccount } from '@/features/auth/use-account';
import { useCooking } from '@/features/cooking/cooking-provider';
import type { UsedFood } from '@/features/cooking/food';
import { LEFTOVER_DAYS, leftoverFields } from '@/features/cooking/leftovers';
import { useFinishCooking } from '@/features/cooking/queries';
import {
  describeCalories,
  describeServings,
  eatenOfRecipe,
  mealForRecipe,
} from '@/features/diary/diary';
import { useSaveEntry } from '@/features/diary/queries';
import { goToStep, type CookingSession } from '@/features/cooking/session';
import { useAddIngredients } from '@/features/inventory/queries';
import { MAX_SERVINGS } from '@/features/recipes/match';
import { formatAmount } from '@/features/recipes/units';
import { useBusy } from '@/hooks/use-busy';
import { useNow } from '@/hooks/use-now';
import type { CookingFeedback } from '@/services/cooking';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

import { FoodConfetti } from './food-confetti';

const feedbackOptions: { value: CookingFeedback; label: string }[] = [
  { value: 'loved', label: 'Loved it' },
  { value: 'liked', label: 'It was good' },
  { value: 'disliked', label: 'Not again' },
];

/** What happened to a food: an amount is left, nothing is, or the kitchen stays as it was. */
type Outcome = 'left' | 'gone' | 'same';

const suggested = (food: UsedFood): Outcome =>
  food.left === undefined ? 'same' : food.left === null ? 'gone' : 'left';

/** After the last step: how it was, and what is left in the kitchen. */
export function FinishCooking(props: { session: CookingSession; food: readonly UsedFood[] }) {
  const { session, food } = props;
  const { today } = useNow();
  const { stop, update } = useCooking();
  const router = useRouter();
  const toast = useToast();
  const finish = useFinishCooking();
  const { busy, run } = useBusy();
  const [feedback, setFeedback] = useState<CookingFeedback | null>(null);
  const { daily_calories: daily } = useAccount().preferences;
  const eaten = eatenOfRecipe(session.recipe, 1);
  // On without asking only for people who said they keep track.
  const [log, setLog] = useState(daily !== null);
  const saveEntry = useSaveEntry();
  const [choices, setChoices] = useState<Readonly<Record<string, Outcome>>>({});
  const [leftovers, setLeftovers] = useState(0);
  const [leftoverId] = useState(randomUUID);
  const addFood = useAddIngredients();
  const outcomeOf = (item: UsedFood) => choices[item.id] ?? suggested(item);

  async function save() {
    const changed = food.flatMap((item) => {
      const outcome = outcomeOf(item);
      if (outcome === 'same') return [];
      return [{ id: item.id, left: outcome === 'gone' ? null : (item.left ?? null) }];
    });
    try {
      await finish.mutateAsync({
        id: session.id,
        recipeId: session.recipe.id,
        title: session.recipe.title,
        servings: session.servings,
        feedback,
        food: changed,
        mealId: session.mealId,
        today,
      });
      if (leftovers > 0) {
        await addFood.mutateAsync([
          { id: leftoverId, ...leftoverFields(session.recipe.title, leftovers, today) },
        ]);
      }
      if (log) {
        await saveEntry.mutateAsync({
          // The same as the cooking's, so trying again never writes it down twice.
          id: session.id,
          eaten_on: today,
          meal: mealForRecipe(session.recipe.meals, new Date().getHours()),
          title: session.recipe.title,
          portion: describeServings(1),
          source: 'recipe',
          ...eaten,
        });
      }
    } catch {
      return;
    }
    toast(changed.length > 0 || leftovers > 0 ? 'Your kitchen is up to date' : 'Enjoy your meal');
    router.dismissTo('/');
    stop();
  }

  return (
    <View style={styles.page}>
      <FoodConfetti />
      <ChefSays mood="cheering">
        <AppText variant="title" headingLevel={1}>
          Ready to eat
        </AppText>
        <AppText>{session.recipe.title}</AppText>
      </ChefSays>
      <ChoiceChips
        label="How was it?"
        options={feedbackOptions}
        value={feedback}
        onChange={setFeedback}
      />
      {food.length > 0 && (
        <Section title="What's left?" space="none">
          <View style={styles.card}>
            {food.map((item) => {
              const amount =
                typeof item.left === 'number' ? formatAmount(item.left, item.unit) : null;
              const had = formatAmount(item.quantity, item.unit);
              return (
                <View key={item.id} style={styles.food}>
                  <View style={styles.name}>
                    <AppText variant="strong">{item.name}</AppText>
                    {had && <AppText variant="fine">You had {had}</AppText>}
                  </View>
                  <ChoiceChips
                    hideLabel
                    label={item.name}
                    options={[
                      ...(amount ? [{ value: 'left' as const, label: `${amount} left` }] : []),
                      { value: 'gone' as const, label: 'Used it up' },
                      { value: 'same' as const, label: had ? `Still ${had}` : 'Still have some' },
                    ]}
                    value={outcomeOf(item)}
                    onChange={(outcome) => setChoices({ ...choices, [item.id]: outcome })}
                  />
                </View>
              );
            })}
          </View>
        </Section>
      )}
      <View style={styles.leftovers}>
        <Stepper
          label="Any leftovers?"
          value={leftovers}
          min={0}
          max={MAX_SERVINGS}
          format={(value) => (value === 0 ? 'None' : pluralize(value, 'serving'))}
          onChange={setLeftovers}
        />
        <AppText variant="fine">
          {leftovers > 0
            ? `They go in your kitchen, to eat within ${LEFTOVER_DAYS} days.`
            : 'Cooked food keeps 3 to 4 days in the refrigerator.'}
        </AppText>
      </View>
      <CheckRow
        label="Add my serving to what I ate"
        detail={describeCalories(eaten)}
        checked={log}
        onPress={() => setLog(!log)}
      />
      {(finish.isError || saveEntry.isError || addFood.isError) && !busy && (
        <ErrorNote>{requestErrorMessage('save this')()}</ErrorNote>
      )}
      <View style={styles.actions}>
        <Button
          label={food.length > 0 ? 'Update my kitchen' : 'Finish'}
          loading={busy}
          loadingLabel="Saving"
          onPress={() => run(save)}
        />
        <Button
          variant="text"
          label="Back to the steps"
          disabled={busy}
          onPress={() => update((current) => goToStep(current, current.recipe.steps.length - 1))}
        />
      </View>
      <AppText variant="fine">Put leftovers in the refrigerator within 2 hours.</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.xl },
  leftovers: {
    padding: spacing.lg,
    gap: spacing.sm,
    borderRadius: radius.card,
    backgroundColor: foodColors.blue.tile,
  },
  card: { borderTopWidth: 1, borderTopColor: colors.rule },
  food: {
    gap: spacing.sm,
    paddingVertical: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  name: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.sm },
});
