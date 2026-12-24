import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { PlaceFields, type Place } from '@/components/planner/place-fields';
import { RecipePicture } from '@/components/recipes/recipe-picture';
import { radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import {
  usePlanMeal,
  usePlannedMeal,
  useRemoveMeals,
  useUpdateMeal,
} from '@/features/planner/queries';
import { dayLabel } from '@/features/planner/week';
import { conflictsWith } from '@/features/recipes/browse';
import { useStock } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { AlreadyPlannedError, type PlannedMeal } from '@/services/planner';
import { requestErrorMessage } from '@/utils/errors';

const week = { pathname: '/recipes', params: { section: 'week' } } as const;

export default function PlannedMealScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const meal = usePlannedMeal(id);
  const close = useClose(week);

  if (meal.data === null) {
    return (
      <Screen>
        <AppText variant="title" headingLevel={1}>
          This meal isn&apos;t planned anymore
        </AppText>
        <Button label="Go to my week" href={week} replace style={styles.start} />
      </Screen>
    );
  }
  return (
    <Screen>
      <Button variant="text" label="Back" onPress={close} />
      {meal.data ? (
        <MealForm key={meal.data.id} meal={meal.data} onDone={close} />
      ) : meal.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load this meal')()}
          onRetry={() => meal.refetch()}
          retrying={meal.isFetching}
        />
      ) : (
        <LoadingRows count={4} />
      )}
    </Screen>
  );
}

function MealForm({ meal, onDone }: { meal: PlannedMeal; onDone: () => void }) {
  const { today } = useNow();
  const { preferences } = useAccount();
  const stock = useStock();
  const toast = useToast();
  const update = useUpdateMeal();
  const remove = useRemoveMeals();
  const planAgain = usePlanMeal();
  const { busy, run } = useBusy();
  const [error, setError] = useState<string | null>(null);
  const { recipe } = meal;
  const [place, setPlace] = useState<Place>({
    date: meal.scheduled_date,
    meal: meal.meal_type,
    servings: meal.servings,
  });
  const changed =
    place.date !== meal.scheduled_date ||
    place.meal !== meal.meal_type ||
    place.servings !== meal.servings;

  async function save() {
    setError(null);
    try {
      await update.mutateAsync({
        id: meal.id,
        changes: { scheduled_date: place.date, meal_type: place.meal, servings: place.servings },
      });
    } catch (failure) {
      setError(
        failure instanceof AlreadyPlannedError
          ? `${recipe.title} is already planned for that meal.`
          : requestErrorMessage('save this change')(),
      );
      return;
    }
    toast(
      place.date === meal.scheduled_date
        ? 'Meal updated'
        : `Moved to ${dayLabel(place.date, today)}`,
    );
    onDone();
  }

  async function takeOff() {
    setError(null);
    try {
      await remove.mutateAsync([meal.id]);
    } catch {
      setError(requestErrorMessage('remove this meal')());
      return;
    }
    toast(`${recipe.title} removed`, {
      action: {
        label: 'Undo',
        onPress: () =>
          planAgain.mutate(
            {
              recipe_id: recipe.id,
              scheduled_date: meal.scheduled_date,
              meal_type: meal.meal_type,
              servings: meal.servings,
            },
            { onError: () => toast(requestErrorMessage('put it back')(), { tone: 'error' }) },
          ),
      },
    });
    onDone();
  }

  return (
    <View style={styles.form}>
      <View>
        <View style={styles.picture}>
          <RecipePicture recipe={recipe} stock={stock.data ?? []} height={150} />
        </View>
        <AppText variant="title" headingLevel={1} style={styles.title}>
          {recipe.title}
        </AppText>
        {conflictsWith(recipe, preferences).map(({ restriction, found }) => (
          <ErrorNote key={restriction}>
            {`Contains ${found}. You told us: ${restriction}.`}
          </ErrorNote>
        ))}
        <View style={styles.links}>
          <Button
            variant="secondary"
            label="Open recipe"
            href={{
              pathname: '/recipes/[id]',
              params: { id: recipe.id, servings: String(meal.servings), meal: meal.id },
            }}
          />
          <Button
            variant="secondary"
            label="Choose another"
            href={{ pathname: '/plan/add', params: { replace: meal.id } }}
          />
        </View>
      </View>
      <PlaceFields value={place} from={today} today={today} onChange={setPlace} />
      {error && <ErrorNote>{error}</ErrorNote>}
      <View style={styles.links}>
        <Button
          label="Save changes"
          disabled={!changed}
          loading={busy && !remove.isPending}
          loadingLabel="Saving"
          onPress={() => run(save)}
        />
        <Button
          variant="text"
          label="Remove from week"
          disabled={busy}
          onPress={() => run(takeOff)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  form: { marginTop: spacing.sm, gap: spacing.xl },
  picture: { borderRadius: radius.card, overflow: 'hidden' },
  title: { marginTop: spacing.lg, marginBottom: spacing.sm },
  links: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.md,
    rowGap: spacing.sm,
    marginTop: spacing.sm,
  },
});
